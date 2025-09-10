import React, { createContext, useState, useContext, ReactNode } from 'react';
import { translations, TranslationKeys } from '../utils/translations';

export type Language = 'uz-Latn' | 'uz-Cyrl' | 'ru' | 'en';

export const languageOptions: Record<Language, string> = {
  'uz-Latn': "O'zbek Latin",
  'uz-Cyrl': "Ўзбек Кирилл",
  'ru': 'Русский',
  'en': 'English',
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKeys) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('uz-Latn');

  const t = (key: TranslationKeys): string => {
    const translationSet = translations[language] || translations['uz-Latn'];
    // Fallback to the key itself if not found, useful for development
    return translationSet[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
