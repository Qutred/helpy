'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from '@/locales/en.json';
import uk from '@/locales/uk.json';
import ru from '@/locales/ru.json';

export const SUPPORTED_LANGUAGES = ['uk', 'en', 'ru'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        uk: { translation: uk },
        en: { translation: en },
        ru: { translation: ru },
      },
      fallbackLng: 'uk',
      supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
      interpolation: { escapeValue: false },
      detection: {
        order: ['localStorage', 'navigator', 'htmlTag'],
        lookupLocalStorage: 'helpy_lang',
        caches: ['localStorage'],
      },
      react: { useSuspense: false },
    });
}

export default i18n;
