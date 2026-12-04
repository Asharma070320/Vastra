import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRequiredContext } from '../utils/createRequiredContext';
import { readJson, writeJson } from '../utils/storage';
import { Language, normalizeLanguage, translate } from './translate';

const LANGUAGE_KEY = 'vastra.language.v1';

type LanguageState = {
  language: Language;
  setLanguage: (language: Language) => void;
  /** The text in the chosen language, or as given when there is no translation. */
  t: (text: string) => string;
};

const [LanguageContextProvider, useLanguage] =
  createRequiredContext<LanguageState>('Language');

export { useLanguage };

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    readJson<unknown>(LANGUAGE_KEY, 'en').then(saved =>
      setLanguageState(normalizeLanguage(saved)),
    );
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    writeJson(LANGUAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: (text: string) => translate(language, text),
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContextProvider value={value}>{children}</LanguageContextProvider>
  );
}
