import { describe, expect, it } from 'vitest';
import { detectLang, getLang, LANGS, setLang, t } from '../src/i18n';
import { STRINGS } from '../src/i18n/strings';
import { ALL_STAGES } from '../src/data/maps';
import { chestOdds } from '../src/meta/gear';
import { SaveRepository } from '../src/persistence/SaveRepository';

const SOURCES = import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });

describe('i18n', () => {
  it('offers 15 languages', () => {
    expect(LANGS).toHaveLength(15);
    expect(new Set(LANGS.map((l) => l.code)).size).toBe(15);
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
    expect(t('At least one in {n}', { n: 5 })).toBe('Pelo menos um em 5');
    setLang('en');
    expect(t('Play')).toBe('Play');
  });

  it('detects the device language', () => {
    expect(detectLang(['pt-BR', 'en'])).toBe('pt');
    expect(detectLang(['ar-EG', 'ja-JP'])).toBe('ja');
    expect(detectLang(['ar'])).toBe('en');
  });

  it('old saves get the device-language setting', () => {
    const old = JSON.stringify({ version: 2, settings: { music: false, sfx: true } });
    const repo = new SaveRepository({ getItem: () => old, setItem: () => {} });
    expect(repo.data.settings).toEqual({ music: false, sfx: true, lang: '' });
  });
});

describe('crate odds', () => {
  it('never drops mythic and sums to 100%', () => {
    for (const kind of ['basic', 'elite', 'legend'] as const) {
      const odds = chestOdds(kind);
      expect(odds.find((o) => o.rarity === 'mythic')!.per).toBe(0);
      expect(odds.reduce((a, o) => a + o.per, 0)).toBeCloseTo(1);
    }
  });

  it('5 elite crates give a legendary about 1 time in 20', () => {
    const leg = chestOdds('elite', 5).find((o) => o.rarity === 'legendary')!;
    expect(leg.per).toBeCloseTo(0.01);
    expect(leg.atLeast).toBeCloseTo(0.049, 3);
  });
});
