import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { usePrefs } from '../store/prefs';
import { useT } from '../i18n/useT';
import { Language } from '../i18n/translations';
import { AreaUnit } from '../../../shared/constants';
import { Settings as SettingsIcon, RotateCcw, Globe, Sliders } from 'lucide-react';

export default function Settings() {
  const { prefs, updatePrefs } = usePrefs();
  const { lang, setLang } = useT();

  const handleResetDemo = () => {
    if (window.confirm('Kya aap demo state ko fir se seed karna chahte hain?')) {
      localStorage.clear();
      window.location.href = '/?demo=1';
    }
  };

  return (
    <PageShell title="Settings">
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-indigo-400" />
          <h1 className="text-xl font-bold text-slate-100">Settings & Preferences</h1>
        </div>

        {/* Language Selection */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Globe className="w-4 h-4 text-indigo-400" />
            <h3>Language (Bhasha)</h3>
          </div>
          <Select
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            options={[
              { value: 'hinglish', label: 'Hinglish (Recommended for Indian Farmers)' },
              { value: 'hi', label: 'हिंदी (Hindi)' },
              { value: 'en', label: 'English' },
            ]}
          />
        </GlassCard>

        {/* Unit Preference */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h3>Plot Area Display Unit</h3>
          </div>
          <Select
            value={prefs.areaUnit}
            onChange={(e) => updatePrefs({ areaUnit: e.target.value as AreaUnit })}
            options={[
              { value: 'hectare', label: 'Hectares (ha)' },
              { value: 'acre', label: 'Acres' },
              { value: 'bigha', label: 'Bigha (Pucca)' },
            ]}
          />
        </GlassCard>

        {/* Demo Controls */}
        <GlassCard className="p-5 space-y-3 border-amber-500/30">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <RotateCcw className="w-4 h-4" />
            <h3>Demo Hardening Controls</h3>
          </div>
          <p className="text-xs text-agri-muted">
            Reset demo state to restore initial Punjab wheat plot, moisture decline, and active IoT sensors.
          </p>
          <Button variant="danger" size="sm" onClick={handleResetDemo}>
            Reset Demo State (?demo=1)
          </Button>
        </GlassCard>
      </div>
    </PageShell>
  );
}
