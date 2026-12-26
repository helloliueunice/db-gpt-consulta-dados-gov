export type UiLanguage = 'pt' | 'en' | 'zh';

export const DEFAULT_UI_LANGUAGE: UiLanguage = 'pt';

export const UI_LANGUAGE_OPTIONS: { key: UiLanguage; label: string; moment: string }[] = [
  { key: 'pt', label: 'Português', moment: 'pt-br' },
  { key: 'en', label: 'English', moment: 'en' },
  { key: 'zh', label: '中文', moment: 'zh-cn' },
];

/** Normalize browser, storage or i18n language tags to pt / en / zh. */
export function normalizeUiLanguage(language?: string | null): UiLanguage {
  const value = (language || '').trim().toLowerCase().replace('_', '-');
  if (!value) return DEFAULT_UI_LANGUAGE;
  if (value.startsWith('pt')) return 'pt';
  if (value.startsWith('zh')) return 'zh';
  if (value.startsWith('en')) return 'en';
  return DEFAULT_UI_LANGUAGE;
}

export function isEnglishLanguage(language?: string | null): boolean {
  return normalizeUiLanguage(language) === 'en';
}

export function isChineseLanguage(language?: string | null): boolean {
  return normalizeUiLanguage(language) === 'zh';
}

export function isPortugueseLanguage(language?: string | null): boolean {
  return normalizeUiLanguage(language) === 'pt';
}

/** Prefer English suite metadata for English and Portuguese; keep Chinese for zh. */
export function prefersEnglishMetadata(language?: string | null): boolean {
  return normalizeUiLanguage(language) !== 'zh';
}

export function pickByLanguage<T>(language: string | null | undefined, texts: Record<UiLanguage, T>): T {
  return texts[normalizeUiLanguage(language)];
}

export function dateLocaleFor(language?: string | null): string {
  const lang = normalizeUiLanguage(language);
  if (lang === 'en') return 'en-US';
  if (lang === 'zh') return 'zh-CN';
  return 'pt-BR';
}

export function momentLocaleFor(language?: string | null): string {
  const lang = normalizeUiLanguage(language);
  if (lang === 'en') return 'en';
  if (lang === 'zh') return 'zh-cn';
  return 'pt-br';
}
