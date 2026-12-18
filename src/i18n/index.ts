import { STRINGS } from './strings';

/**
 * UI translations. English text is the key: `t('Play')`. Other languages
 * come from STRINGS, one entry per language in LANGS order (English left out).
 * A missing key falls back to English, so new text never breaks a screen.
 */
export const LANGS = [
  { code: 'en', name: 'English' },
  { code: 'pt', name: 'Português' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'ru', name: 'Русский' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'pl', name: 'Polski' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '简体中文' },
  { code: 'hi', name: 'हिन्दी' },
] as const;

export type LangCode = (typeof LANGS)[number]['code'];

let current = 0;

export function isLang(code: string): code is LangCode {
  return LANGS.some((l) => l.code === code);
}

/** Device language if supported, else English. */
export function detectLang(list: readonly string[] = typeof navigator !== 'undefined' ? navigator.languages : []): LangCode {
  for (const tag of list) {
    const base = tag.toLowerCase().split('-')[0] ?? '';
    if (isLang(base)) return base;
  }
  return 'en';
}

/** '' means "follow the device". */
export function setLang(code: string): LangCode {
  const lang = isLang(code) ? code : detectLang();
  current = LANGS.findIndex((l) => l.code === lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  return lang;
}

export function getLang(): LangCode {
  return LANGS[current]!.code;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  let s = current === 0 ? key : (STRINGS[key]?.[current - 1] ?? key);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
