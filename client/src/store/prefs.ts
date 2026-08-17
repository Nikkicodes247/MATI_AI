import { useState, useEffect } from 'react';
import { Language } from '../i18n/translations';
import { AreaUnit } from '../../../shared/constants';

export interface Prefs {
  lang: Language;
  theme: 'dark' | 'light';
  areaUnit: AreaUnit;
  activeFarmId: string | null;
}

const STORAGE_KEY = 'agrisense_prefs_v1';

const defaultPrefs: Prefs = {
  lang: 'hinglish',
  theme: 'dark',
  areaUnit: 'hectare',
  activeFarmId: 'f_demo_punjab', // Default seed farm for easy demo
};

export function getStoredPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...defaultPrefs, ...JSON.parse(raw) };
    }
  } catch (e) {
    // fallback
  }
  return defaultPrefs;
}

export function saveStoredPrefs(prefs: Partial<Prefs>) {
  try {
    const current = getStoredPrefs();
    const updated = { ...current, ...prefs };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('agrisense_prefs_changed'));
  } catch (e) {
    // ignore
  }
}

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(getStoredPrefs());

  useEffect(() => {
    const handler = () => setPrefs(getStoredPrefs());
    window.addEventListener('agrisense_prefs_changed', handler);
    return () => window.removeEventListener('agrisense_prefs_changed', handler);
  }, []);

  const updatePrefs = (newPrefs: Partial<Prefs>) => {
    saveStoredPrefs(newPrefs);
  };

  return { prefs, updatePrefs };
}
