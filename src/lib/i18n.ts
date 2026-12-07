import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '@/locales/en/common.json';
import viCommon from '@/locales/vi/common.json';
import zhCommon from '@/locales/zh/common.json';

export const SUPPORTED_LANGUAGES = ['vi', 'en', 'zh'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = 'vi';
export const LANGUAGE_COOKIE = 'app_lang';

export function isSupportedLanguage(value: string | undefined): value is AppLanguage {
  return SUPPORTED_LANGUAGES.includes(value as AppLanguage);
}

/**
 * Creates an isolated i18next instance initialized synchronously for the given
 * language so SSR and client hydration produce identical markup.
 */
export function createI18nInstance(language: AppLanguage): i18n {
  const instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    resources: {
      vi: { common: viCommon },
      en: { common: enCommon },
      zh: { common: zhCommon }
    },
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    defaultNS: 'common',
    ns: ['common'],
    interpolation: { escapeValue: false }
  });
  return instance;
}
