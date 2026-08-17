import React, { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ConfidenceBar } from '../components/ui/ConfidenceBar';

export default function TokenPreview() {
  const [lang, setLang] = useState<'en' | 'hi' | 'hinglish'>('hinglish');

  const textMap = {
    en: {
      title: 'Design System & Tokens Preview',
      subtitle: 'Testing typography, WCAG AA contrast (14px base), and UI components',
      sampleInput: 'Sample Input Label',
      placeholder: 'Enter Khasra number...',
    },
    hi: {
      title: 'डिजाइन सिस्टम और टोकन पूर्वावलोकन',
      subtitle: 'टाइपोग्राफी, WCAG AA कंट्रास्ट (14px बेस) और UI घटकों का परीक्षण',
      sampleInput: 'नमूना इनपुट लेबल',
      placeholder: 'खसरा नंबर दर्ज करें...',
    },
    hinglish: {
      title: 'Design System & Tokens Preview',
      subtitle: 'Typography, WCAG AA contrast (14px base) aur UI components test kar rahe hain',
      sampleInput: 'Khet ka naam ya Khasra',
      placeholder: 'Jaise: 1234',
    },
  };

  const t = textMap[lang];

  return (
    <div id="dev-tokens-page" className="min-h-screen p-4 sm:p-8 bg-[#0b0c1b] text-slate-100 space-y-8 max-w-5xl mx-auto">
      {/* Header & Language Switcher */}
      <GlassCard className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-300 to-violet-400 bg-clip-text text-transparent">
            {t.title}
          </h1>
          <p className="text-sm text-agri-muted">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          {(['en', 'hi', 'hinglish'] as const).map((l) => (
            <Button
              key={l}
              size="sm"
              variant={lang === l ? 'primary' : 'outline'}
              onClick={() => setLang(l)}
            >
              {l.toUpperCase()}
            </Button>
          ))}
        </div>
      </GlassCard>

      {/* Buttons & Chips */}
      <GlassCard className="space-y-4">
        <h2 className="text-lg font-semibold text-indigo-300">1. Buttons & Chips</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="outline">Outline Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button variant="ghost">Ghost Button</Button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <Chip label="IoT Sensors" color="indigo" />
          <Chip label="Soil Optimal" color="green" />
          <Chip label="Moisture Warning" color="amber" />
          <Chip label="Critical Deficit" color="red" />
          <Chip label="AQI Moderate" color="blue" />
        </div>
      </GlassCard>

      {/* Form Controls */}
      <GlassCard className="space-y-4">
        <h2 className="text-lg font-semibold text-indigo-300">2. Inputs & Selects</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label={t.sampleInput} placeholder={t.placeholder} />
          <Select
            label="State / Region"
            options={[
              { value: 'punjab', label: 'Punjab (Alluvial)' },
              { value: 'raipur', label: 'Raipur (Red Laterite)' },
            ]}
          />
        </div>
      </GlassCard>

      {/* Badges & Confidence */}
      <GlassCard className="space-y-4">
        <h2 className="text-lg font-semibold text-indigo-300">3. Status Badges & Confidence</h2>
        <div className="flex flex-wrap gap-3">
          <StatusBadge severity="info" />
          <StatusBadge severity="success" />
          <StatusBadge severity="warning" />
          <StatusBadge severity="danger" />
        </div>
        <div className="space-y-2 max-w-md">
          <ConfidenceBar confidence={0.88} />
          <ConfidenceBar confidence={0.45} />
        </div>
      </GlassCard>

      {/* States & Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="space-y-4">
          <h2 className="text-lg font-semibold text-indigo-300">4. Loading Skeletons</h2>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-20 w-full" />
        </GlassCard>
        <ErrorState title="Sample Error State" message="Verification error message test" />
      </div>

      <EmptyState />
    </div>
  );
}
