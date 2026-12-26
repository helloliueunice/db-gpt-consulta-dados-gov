import en from '@/locales/en';
import dashboardEn from '@/locales/en/dashboard';
import pt from '@/locales/pt';
import dashboardPt from '@/locales/pt/dashboard';
import zh from '@/locales/zh';
import dashboardZh from '@/locales/zh/dashboard';
import { DEFAULT_UI_LANGUAGE } from '@/utils/locale';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export type I18nKeys = keyof typeof en;
interface Resources {
  translation: Record<I18nKeys, string>;
  dashboard: Record<string, string>;
}

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
      dashboard: dashboardEn,
    },
    zh: {
      translation: zh,
      dashboard: dashboardZh,
    },
    pt: {
      translation: pt,
      dashboard: dashboardPt,
    },
    'pt-BR': {
      translation: pt,
      dashboard: dashboardPt,
    },
  },
  lng: DEFAULT_UI_LANGUAGE,
  fallbackLng: {
    'pt-BR': ['pt'],
    pt: ['pt', 'en'],
    default: ['en'],
  },
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: Resources;
  }
}
