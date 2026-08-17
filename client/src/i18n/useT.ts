import { usePrefs } from '../store/prefs';
import { translations, Language } from './translations';

export function useT() {
  const { prefs, updatePrefs } = usePrefs();
  const lang: Language = prefs.lang || 'hinglish';
  const t = translations[lang] || translations.hinglish;

  return { t, lang, setLang: (l: Language) => updatePrefs({ lang: l }) };
}
