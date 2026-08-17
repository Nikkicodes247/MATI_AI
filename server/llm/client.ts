import dotenv from 'dotenv';
import { buildSystemPrompt, TEMPLATE_RESPONSES } from './prompts.js';
import { sanitizeLLMResponse } from './guard.js';

dotenv.config();

export interface LLMRequestOptions {
  message: string;
  lang: 'en' | 'hi' | 'hinglish';
  farmContext: any;
  engineNumbers: number[];
}

export interface LLMResponse {
  reply: string;
  mode: 'live-llm' | 'offline';
}

export async function generateAssistantReply(opts: LLMRequestOptions): Promise<LLMResponse> {
  const { message, lang, farmContext, engineNumbers } = opts;
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Fallback keyword matcher if no API key or API call fails
  const getFallbackReply = (): string => {
    const q = message.toLowerCase();
    if (q.includes('crop') || q.includes('fasal') || q.includes('grow') || q.includes('plant')) {
      return TEMPLATE_RESPONSES.crop;
    }
    if (q.includes('water') || q.includes('paani') || q.includes('irrigat') || q.includes('sinchai')) {
      return TEMPLATE_RESPONSES.moisture;
    }
    if (q.includes('fertiliz') || q.includes('khaad') || q.includes('urea') || q.includes('dap') || q.includes('npk')) {
      return TEMPLATE_RESPONSES.fertilizer;
    }
    if (q.includes('ph') || q.includes('acid') || q.includes('alkaline')) {
      return TEMPLATE_RESPONSES.ph;
    }
    return TEMPLATE_RESPONSES.default;
  };

  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    return {
      reply: getFallbackReply(),
      mode: 'offline',
    };
  }

  try {
    const systemPrompt = buildSystemPrompt(lang, JSON.stringify(farmContext));
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: 'user', content: message }],
      }),
    });

    if (!response.ok) {
      console.warn('Anthropic API error, using template fallback');
      return { reply: getFallbackReply(), mode: 'offline' };
    }

    const data = await response.json();
    const rawText = data.content?.[0]?.text || getFallbackReply();
    const sanitized = sanitizeLLMResponse(rawText, engineNumbers);

    return {
      reply: sanitized,
      mode: 'live-llm',
    };
  } catch (error) {
    console.error('LLM client error:', error);
    return { reply: getFallbackReply(), mode: 'offline' };
  }
}
