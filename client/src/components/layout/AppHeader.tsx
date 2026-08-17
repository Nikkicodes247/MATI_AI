import React from 'react';
import { useLocation } from 'wouter';
import { BrandLogo } from './BrandLogo';
import { useT } from '../../i18n/useT';
import { Language } from '../../i18n/translations';
import { ArrowLeft, Globe, RotateCcw } from 'lucide-react';

interface AppHeaderProps {
  showBack?: boolean;
  title?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ showBack, title }) => {
  const [location, setLocation] = useLocation();
  const { lang, setLang } = useT();

  const isHome = location === '/';

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation('/');
    }
  };

  const handleResetDemo = () => {
    if (window.confirm('Kya aap demo state ko reset karna chahte hain?')) {
      localStorage.clear();
      window.location.href = '/?demo=1';
    }
  };

  const nextLang: Record<Language, Language> = {
    en: 'hi',
    hi: 'hinglish',
    hinglish: 'en',
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#0b0c1b]/80 backdrop-blur-xl border-b border-indigo-500/15 z-40 px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {!isHome && (showBack ?? true) && (
          <button
            onClick={handleBack}
            className="p-1.5 rounded-lg bg-slate-800/60 border border-indigo-500/20 text-slate-300 hover:text-white hover:bg-slate-700/60 transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div onClick={() => setLocation('/')} className="cursor-pointer">
          {title ? (
            <span className="font-semibold text-slate-100 text-base">{title}</span>
          ) : (
            <BrandLogo size="sm" />
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleResetDemo}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 transition-colors"
          title="Reset Demo State (?demo=1)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset Demo</span>
        </button>

        <button
          onClick={() => setLang(nextLang[lang])}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/25 transition-colors"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang.toUpperCase()}</span>
        </button>
      </div>
    </header>
  );
};
