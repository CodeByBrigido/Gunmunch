import { describe, expect, it } from 'vitest';
import { detectLang, getLang, isRtl, LANGS, setLang, t } from '../src/i18n';
import { COLS, STRINGS } from '../src/i18n/strings';
import { ALL_STAGES } from '../src/data/maps';
import { chestOdds } from '../src/meta/gear';
import { SaveRepository } from '../src/persistence/SaveRepository';

const SOURCES = import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });

describe('i18n', () => {
  it('offers 20 languages, each with a translation column', () => {
    expect(LANGS).toHaveLength(20);
    expect(new Set(LANGS.map((l) => l.code)).size).toBe(20);
    expect([...COLS].sort()).toEqual(LANGS.map((l) => l.code).filter((c) => c !== 'en').sort());
  });

  it('has every translation filled for each key', () => {
    for (const [key, row] of Object.entries(STRINGS)) {
      expect(row, key).toHaveLength(LANGS.length - 1);
      for (const s of row) expect(s.trim(), key).not.toBe('');
    }
  });

  it('translates every literal t() key used in the UI', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(50);
    const missing = new Set<string>();
    for (const text of Object.values(SOURCES)) {
      for (const m of text.matchAll(/\bt\('([^']+)'/g)) if (!STRINGS[m[1]!]) missing.add(m[1]!);
    }
    expect([...missing]).toEqual([]);
  });

  it('translates mission banners and warnings', () => {
    for (const m of ALL_STAGES)
      for (const e of m.events) {
        if (e.warning) expect(STRINGS[e.warning], e.warning).toBeDefined();
        if (!e.banner.startsWith('BOSS')) expect(STRINGS[e.banner], e.banner).toBeDefined();
      }
  });

  it('falls back to English and fills variables', () => {
    setLang('pt');
    expect(getLang()).toBe('pt');
    expect(t('Play')).toBe('Jogar');
    expect(t('Not a key')).toBe('Not a key');
    setLang('zh-Hant');
    expect(t('Settings')).toBe('設定');
    setLang('fil');
    expect(t('Play')).toBe('Laro');
    setLang('ar');
    expect(isRtl()).toBe(true);
    setLang('en');
    expect(isRtl()).toBe(false);
    expect(t('Play')).toBe('Play');
  });

  it('detects the device language', () => {
    expect(detectLang(['pt-BR', 'en'])).toBe('pt');
    expect(detectLang(['sw-KE', 'ja-JP'])).toBe('ja');
    expect(detectLang(['sw'])).toBe('en');
    expect(detectLang(['ar-EG'])).toBe('ar');
    expect(detectLang(['zh-CN'])).toBe('zh');
    expect(detectLang(['zh-Hans-HK'])).toBe('zh');
    expect(detectLang(['zh-TW'])).toBe('zh-Hant');
    expect(detectLang(['zh-Hant'])).toBe('zh-Hant');
    expect(detectLang(['zh-HK'])).toBe('zh-Hant');
    expect(detectLang(['in-ID'])).toBe('id');
    expect(detectLang(['tl-PH'])).toBe('fil');
    expect(detectLang(['fil-PH'])).toBe('fil');
    expect(detectLang(['ms-MY'])).toBe('ms');
    expect(detectLang(['th_TH'])).toBe('th');
  });

  it('old saves get the device-language setting', () => {
    const old = JSON.stringify({ version: 2, settings: { music: false, sfx: true } });
    const repo = new SaveRepository({ getItem: () => old, setItem: () => {} });
    expect(repo.data.settings).toEqual({ music: false, sfx: true, lang: '', haptics: true });
  });
});

describe('crate odds', () => {
  it('never drops mythic and sums to 100%', () => {
    for (const kind of ['basic', 'elite', 'epic'] as const) {
      const odds = chestOdds(kind);
      expect(odds.find((o) => o.rarity === 'mythic')!.per).toBe(0);
      expect(odds.reduce((a, o) => a + o.per, 0)).toBeCloseTo(1);
    }
  });

  it('elite gives 10% epic, the epic crate 5% legendary', () => {
    expect(chestOdds('elite').find((o) => o.rarity === 'epic')!.per).toBeCloseTo(0.1);
    expect(chestOdds('epic').find((o) => o.rarity === 'legendary')!.per).toBeCloseTo(0.05);
  });
});
