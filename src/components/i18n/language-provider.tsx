import { createContext, useContext, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import {
  type AppLanguage,
  createI18nInstance,
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE
} from '@/lib/i18n';

function setLanguageCookie(lang: AppLanguage) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? ' Secure;' : '';
  document.cookie = `${LANGUAGE_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax;${secure}`;
}

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({
  children,
  initialLanguage = DEFAULT_LANGUAGE
}: {
  children: ReactNode;
  initialLanguage?: AppLanguage;
}) {
  const [i18n] = useState(() => createI18nInstance(initialLanguage));
  const [language, setLanguageState] = useState<AppLanguage>(initialLanguage);

  const setLanguage = (next: AppLanguage) => {
    if (next === language) return;
    setLanguageState(next);
    setLanguageCookie(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    void i18n.changeLanguage(next);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
