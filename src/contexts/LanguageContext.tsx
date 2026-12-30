import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from '../locales/en.json';
import es from '../locales/es.json';
import { readStored, writeStored } from '../lib/storage';

export type Language = 'es' | 'en';
export type Dictionary = typeof es;
const STORAGE_KEY = 'portfolio-language';
const LANGUAGES = ['es', 'en'] as const;

// El tipo obliga a que ambos idiomas tengan exactamente las mismas claves.
const dictionaries: Record<Language, Dictionary> = { es, en };

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Dictionary;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrent] = useState<Language>(() => readStored(STORAGE_KEY, LANGUAGES) ?? 'es');
  const t = dictionaries[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [language, t]);

  const setLanguage = useCallback((next: Language) => {
    writeStored(STORAGE_KEY, next);
    setCurrent(next);
  }, []);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
