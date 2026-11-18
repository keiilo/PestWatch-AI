import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { DEFAULT_LANGUAGE, LANGUAGES, Language, translations } from './translations';

const STORAGE_KEY = 'pestwatch_language';

// Dito hawak ang kasalukuyang wika, para magamit ang translate() kahit sa labas ng component.
let currentLanguage: Language = DEFAULT_LANGUAGE;

// Para sa labas ng component (hal. Accept-Language ng bawat API request)
export function getCurrentLanguage(): Language {
  return currentLanguage;
}

export function translate(key: string, vars?: Record<string, string | number>): string {
  let text = translations[currentLanguage]?.[key] ?? translations.en[key] ?? key;

  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }

  return text;
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: typeof translate;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [ready, setReady] = useState(false);

  // Ibalik ang huling napiling wika.
  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(STORAGE_KEY);
        if (saved && LANGUAGES.some((l) => l.code === saved)) {
          currentLanguage = saved as Language;
          setLanguageState(saved as Language);
        }
      } catch {
        // Gagamitin ang default na wika.
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const setLanguage = useCallback((next: Language) => {
    currentLanguage = next;
    setLanguageState(next);
    SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const value = useMemo(() => ({ language, setLanguage, t: translate }), [language, setLanguage]);

  if (!ready) {
    return null;
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage ay dapat nasa loob ng LanguageProvider');
  }
  return ctx;
}