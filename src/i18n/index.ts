import { COLS, STRINGS } from './strings';

/**
 * UI translations. English text is the key: `t('Play')`. Other languages
 * come from STRINGS, one column per language in COLS order (English left out).
 * LANGS is the picker order.
 * A missing key falls back to English, so new text never breaks a screen.
 */
export const LANGS = [
  { code: 'en', name: 'English' },
  { code: 'pt', name: 'Português' },
  { code: 'es', name: 'Español' },
  { code: 'zh', name: '简体中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'ru', name: 'Русский' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ar', name: 'العربية' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'th', name: 'ไทย' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'it', name: 'Italiano' },
  { code: 'pl', name: 'Polski' },
  { code: 'zh-Hant', name: '繁體中文' },
  { code: 'ms', name: 'Bahasa Melayu' },
  { code: 'fil', name: 'Filipino' },
] as const;

export type LangCode = (typeof LANGS)[number]['code'];

let current = 0;
/** STRINGS column of the current language, -1 for English. */
let col = -1;

export function isLang(code: string): code is LangCode {
  return LANGS.some((l) => l.code === code);
}

/** Android and browsers use a few other tags for the same languages. */
const ALIASES: Record<string, LangCode> = { in: 'id', tl: 'fil' };

/** Maps one BCP 47 tag (pt-BR, zh-Hant-TW, zh-HK, in-ID…) to a game language, or null. */
export function langFromTag(tag: string): LangCode | null {
  const parts = tag.toLowerCase().replace(/_/g, '-').split('-');
  const base = parts[0] ?? '';
  if (base === 'zh') {
    const trad = parts.includes('hant') || parts.some((p) => p === 'tw' || p === 'hk' || p === 'mo');
    return parts.includes('hans') ? 'zh' : trad ? 'zh-Hant' : 'zh';
  }
  if (isLang(base)) return base;
  return ALIASES[base] ?? null;
}

/** Device language if supported, else English. */
export function detectLang(list: readonly string[] = typeof navigator !== 'undefined' ? navigator.languages : []): LangCode {
  for (const tag of list) {
    const lang = langFromTag(tag);
    if (lang) return lang;
  }
  return 'en';
}

const RTL = new Set<string>(['ar']);

export function isRtl(code: string = getLang()): boolean {
  return RTL.has(code);
}

/** '' means "follow the device". */
export function setLang(code: string): LangCode {
  const lang = isLang(code) ? code : detectLang();
  current = LANGS.findIndex((l) => l.code === lang);
  col = (COLS as readonly string[]).indexOf(lang);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle('is-rtl', isRtl(lang));
  }
  return lang;
}

export function getLang(): LangCode {
  return LANGS[current]!.code;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  let s = col < 0 ? key : (STRINGS[key]?.[col] ?? key);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
