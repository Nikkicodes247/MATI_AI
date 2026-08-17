import React, { useEffect, useState, useRef } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useT } from '../i18n/useT';
import { apiFetch } from '../lib/api';
import { Send, Bot, User, Sparkles, WifiOff } from 'lucide-react';

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function Assistant() {
  const [, params] = useRoute('/farm/:id/assistant');
  const farmId = params?.id || 'f_demo_punjab';
  const { lang } = useT();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'live-llm' | 'offline'>('offline');

  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchHistory = async () => {
    try {
      const res = await apiFetch<{ data: ChatMessage[] }>(`/api/farms/${farmId}/conversations`);
      if (res.data && res.data.length > 0) {
        setMessages(res.data);
      } else {
        setMessages([
          {
            role: 'assistant',
            content: 'Namaste! Main AgriSense AI Sallaahkar hoon. Aapke khet ke live soil sensor data, maasam aur mandi bhav par aadharit sallaah de sakta hoon. Aapka sawal batayein!',
          },
        ]);
      }
    } catch (err) {
      setMessages([
        {
          role: 'assistant',
          content: 'Namaste! Aapke khet ke baare mein koi bhi sawal poochhein.',
        },
      ]);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [farmId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputMsg('');
    setLoading(true);

    try {
      const res = await apiFetch<{ data: { reply: string; mode: 'live-llm' | 'offline' } }>(
        `/api/farms/${farmId}/assistant`,
        {
          method: 'POST',
          body: JSON.stringify({ message: text.trim(), lang }),
        }
      );

      setMode(res.data.mode);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.reply },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Khed hai, abhi reply nahi mil paya. Punah prayas karein.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedPrompts = [
    'Kaun si fasal sabse achhi hai?',
    'Mitti kaise sudhare?',
    'Paani kab dena hai?',
    'Mandi bhav kya hai?',
  ];

  return (
    <PageShell title="AI Assistant">
      <div className="space-y-4 max-w-3xl mx-auto flex flex-col h-[calc(100vh-140px)]">
        {/* Header Bar */}
        <div className="flex items-center justify-between p-3 glass-card shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">AgriSense AI Assistant</h2>
              <p className="text-[10px] text-agri-muted">Contextual advisory in {lang.toUpperCase()}</p>
            </div>
          </div>

          {mode === 'offline' ? (
            <Chip
              label="Offline Mode (Engine Fallback)"
              icon={<WifiOff className="w-3 h-3 text-amber-300" />}
              color="amber"
              size="sm"
            />
          ) : (
            <Chip
              label="Live Claude 3.5 LLM"
              icon={<Sparkles className="w-3 h-3 text-purple-300" />}
              color="purple"
              size="sm"
            />
          )}
        </div>

        {/* Chat Messages Area */}
        <GlassCard className="flex-1 p-4 overflow-y-auto space-y-3 flex flex-col">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gradient-to-tr from-purple-500/30 to-indigo-500/30 text-purple-300 border border-purple-500/30'
                }`}
              >
                {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-900/80 text-slate-200 border border-indigo-500/20 rounded-tl-none space-y-1'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-agri-muted mr-auto p-2">
              <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
              <span>AI sallaah tyar kar raha hai...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </GlassCard>

        {/* Suggested Prompts & Input Bar */}
        <div className="space-y-2 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {suggestedPrompts.map((p, i) => (
              <Chip
                key={i}
                label={p}
                color="indigo"
                size="sm"
                onClick={() => handleSend(p)}
              />
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              placeholder="Apne khet ke baare mein poochhein (Hinglish/Hindi/English)..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              className="bg-slate-900/90 text-xs py-3"
            />
            <Button type="submit" disabled={loading || !inputMsg.trim()} icon={<Send className="w-4 h-4" />}>
              Send
            </Button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
