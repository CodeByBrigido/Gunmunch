import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { CHALLENGES } from '../src/data/challenges';
import { ENEMIES } from '../src/data/enemies';
import { CACHE_RULES } from '../src/data/pickups';
import { SPAWN_RULES } from '../src/data/spawnTimeline';
import { XP_CURVE, xpToNextLevel } from '../src/data/xpCurve';
import { PLAYER_BASE } from '../src/data/player';
import { MISSION_1, MISSION_3 } from '../src/data/missions';
import { CAMPAIGN, CHAPTER_1, findMission } from '../src/data/maps';
import { challengeUnlocked, missionStatus } from '../src/game/campaign';
import { applyRun, type RunRewards } from '../src/meta/profile';
import { Random } from '../src/core/Random';
import { missionRunConfig, Run } from '../src/game/Run';
import { calculateRewards, type RunReport } from '../src/game/rewards';
import { triggerBomb, triggerMagnet, updateCaches } from '../src/game/systems/caches';
import { dropXp } from '../src/game/systems/pickups';
import { circleOverlaps } from '../src/game/world/obstacles';
import { generateChunk } from '../src/game/world/chunkGenerator';
import { emptySave, migrate, SAVE_KEY, SaveRepository, type StorageLike } from '../src/persistence/SaveRepository';

const DT = 1 / 60;
const R = (gold: number, accountXp: number): RunRewards => ({ gold, accountXp, gems: 0, extra: null, crate: null });
const rec = (save: ReturnType<typeof emptySave>, r: RunReport, rw: RunRewards): void => void applyRun(save, r, rw, 1, new Random(1));
const still = { x: 0, y: 0 };

function memory(initial?: string): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  if (initial !== undefined) map.set(SAVE_KEY, initial);
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

const report = (over: Partial<RunReport> = {}): RunReport => ({
  missionId: 'city-01',
  outcome: 'victory',
  time: 250,
  kills: 300,
  elitesKilled: 1,
  bossDefeated: true,
  level: 10,
  challenge: false,
  caches: 0,
  ...over,
});

describe('save data', () => {
  it('round-trips through storage', () => {
    const storage = memory();
    const repo = new SaveRepository(storage);
    repo.update((d) => (d.wallet.gold = 42));
    const again = new SaveRepository(storage);
    expect(again.data.wallet.gold).toBe(42);
    expect(again.data.version).toBe(2);
  });

  it('survives corrupted, foreign or partial saves', () => {
    expect(new SaveRepository(memory('{not json')).data).toEqual(emptySave());
    expect(migrate({ version: 99, wallet: { gold: 5 } })).toEqual(emptySave());
    expect(migrate(null)).toEqual(emptySave());
    const partial = migrate({ version: 1, missions: { 'city-01': { clears: 2 } }, wallet: { gold: 70, battleXp: 30 } });
    expect(partial.missions['city-01']).toEqual({ clears: 2, challengeClears: 0, bestTime: 0, bestKills: 0 });
    expect(partial.wallet).toEqual({ gold: 70, gems: 50, runes: 0 });
    expect(partial.account.xp).toBe(30);
    expect(partial.gear.items.length).toBe(2);
  });

  it('a storage that refuses writes does not crash the game', () => {
    const repo = new SaveRepository({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(() => repo.update((d) => (d.wallet.gold = 1))).not.toThrow();
    expect(repo.data.wallet.gold).toBe(1);
  });
});

describe('campaign progression', () => {
  it('missions unlock in order', () => {
    const save = emptySave();
    expect([0, 1, 2].map((i) => missionStatus(CHAPTER_1, i, save))).toEqual(['available', 'locked', 'locked']);
    rec(save, report({ missionId: 'city-01' }), R(1, 1));
    expect([0, 1, 2].map((i) => missionStatus(CHAPTER_1, i, save))).toEqual(['cleared', 'available', 'locked']);
    expect(challengeUnlocked(MISSION_1, save)).toBe(true);
    expect(challengeUnlocked(CHAPTER_1.missions[1]!, save)).toBe(false);
  });

  it('defeats pay rewards but do not clear; best time keeps the fastest win', () => {
    const save = emptySave();
    rec(save, report({ outcome: 'defeat', bossDefeated: false, kills: 500 }), R(10, 5));
    expect(save.wallet.gold).toBe(10);
    expect(save.account.xp).toBe(5);
    expect(save.missions['city-01']!.clears).toBe(0);
    expect(save.missions['city-01']!.bestKills).toBe(500);
    rec(save, report({ time: 300 }), R(1, 1));
    rec(save, report({ time: 260, challenge: true }), R(1, 1));
    rec(save, report({ time: 280 }), R(1, 1));
    expect(save.missions['city-01']).toMatchObject({ clears: 3, challengeClears: 1, bestTime: 260 });
  });

  it('debug unlock-all opens every mission', () => {
    const save = emptySave();
    save.unlockAll = true;
    expect(missionStatus(CHAPTER_1, 2, save)).toBe('available');
  });

  it('Challenge mode multiplies rewards', () => {
    const normal = calculateRewards(report());
    const hard = calculateRewards(report({ challenge: true }));
    expect(hard.gold).toBe(Math.floor(normal.gold * 1.5));
    expect(hard.battleXp).toBe(Math.floor(normal.battleXp * 1.5));
  });
});

describe('chapter 1 missions', () => {
  it('every mission is well-formed: contiguous segments, 4 beats in order, boss last', () => {
    for (const ch of CAMPAIGN) {
      for (const m of ch.missions) {
        expect(findMission(m.id)).toBe(m);
        expect(m.segments[0]!.from).toBe(0);
        for (let i = 1; i < m.segments.length; i++) expect(m.segments[i]!.from).toBe(m.segments[i - 1]!.to);
        expect(m.segments[m.segments.length - 1]!.to).toBe(Infinity);
        expect(m.events.map((e) => e.at)).toEqual([60, 120, 180, 240]);
        expect(m.events[3]!.kind).toBe('boss');
        for (const e of m.events) expect(e.warning).toMatch(/30 seconds/);
        expect(m.challenges.length).toBeGreaterThan(0);
      }
    }
    expect(CHAPTER_1.missions.map((m) => m.title).slice(0, 3)).toEqual(['Outskirts', 'Gridlock', 'Last Light']);
  });

  it('an elite beat can spawn several elites (Mission 3: two Elite Crushers)', () => {
    const run = new Run(missionRunConfig(3, MISSION_3));
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    run.debugSkip(120);
    run.tick(DT, still);
    const elites = run.state.enemies.active.filter((e) => e.elite && e.def.id === 'crusher');
    expect(elites.length).toBe(2);
  });
});

describe('challenge modifiers', () => {
  it('apply to enemies and the player', () => {
    const normal = new Run(missionRunConfig(5, MISSION_1));
    const hard = new Run({ ...missionRunConfig(5, MISSION_1), challenges: ['swiftFoes', 'toughFoes', 'fragile'] });
    expect(hard.state.player.maxHp).toBe(Math.round(PLAYER_BASE.maxHp * 0.7));
    expect(normal.state.player.maxHp).toBe(PLAYER_BASE.maxHp);
    for (const run of [normal, hard]) {
      run.setViewSize(480, 960);
      for (let i = 0; i < 120; i++) run.tick(DT, still);
    }
    const husk = hard.state.enemies.active.find((e) => e.def.id === 'husk')!;
    expect(husk.speed).toBeCloseTo(ENEMIES.husk.speed * CHALLENGES.swiftFoes.enemySpeedMul!);
    expect(husk.maxHp).toBe(Math.round(ENEMIES.husk.maxHp * CHALLENGES.toughFoes.enemyHpMul!));
  });

  it('missionRunConfig turns on the mission challenges only in Challenge mode', () => {
    expect(missionRunConfig(1, MISSION_1).challenges).toEqual([]);
    expect(missionRunConfig(1, MISSION_1, true).challenges).toEqual(MISSION_1.challenges);
  });
});

describe('supply caches', () => {
  it('are generated deterministically and never overlap obstacles', () => {
    let total = 0;
    for (let cx = -6; cx <= 6; cx++) {
      for (let cy = -6; cy <= 6; cy++) {
        const a = generateChunk(77, cx, cy, ABANDONED_CITY);
        const b = generateChunk(77, cx, cy, ABANDONED_CITY);
        expect(b.caches).toEqual(a.caches);
        for (const c of a.caches) {
          total++;
          for (const o of a.obstacles) expect(circleOverlaps(c.x, c.y, 16, o)).toBe(false);
        }
      }
    }
    expect(total).toBeGreaterThan(20);
  });

  it('open once when touched and drop an item', () => {
    const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
    run.setViewSize(480, 960);
    const s = run.state;
    // Find the nearest cache and stand on it.
    let cache = null;
    for (let r = 300; !cache && r < 4000; r += 300) cache = s.world.cachesNear(0, 0, r, [])[0] ?? null;
    expect(cache).not.toBeNull();
    s.player.x = cache!.x;
    s.player.y = cache!.y;
    let opened = 0;
    s.events.on('cacheOpened', () => opened++);
    updateCaches(s);
    updateCaches(s);
    expect(opened).toBe(1);
    expect(s.openedCaches.has(cache!.id)).toBe(true);
    expect(s.pickups.active.some((p) => p.kind !== 'xp')).toBe(true);
  });

  it('never drop a medkit while the player is healthy', () => {
    const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
    const s = run.state;
    const drops = new Set<string>();
    s.events.on('cacheOpened', ({ drop }) => drops.add(drop));
    for (let i = 0; i < 200; i++) {
      s.openedCaches.clear();
      s.pickups.clear();
      const c = s.world.cachesNear(0, 0, 4000, [])[0]!;
      s.player.x = c.x;
      s.player.y = c.y;
      updateCaches(s);
    }
    expect(drops.has('medkit')).toBe(false);
    expect(drops.has('magnet') && drops.has('bomb')).toBe(true);
  });

  it('magnet pulls every crystal; bomb hits only enemies on screen', () => {
    const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
    run.setViewSize(480, 960);
    run.tick(DT, still);
    const s = run.state;
    dropXp(s, 1500, 0, 1);
    dropXp(s, -900, 400, 1);
    triggerMagnet(s);
    expect(s.pickups.active.every((p) => p.magnetized)).toBe(true);
    for (let i = 0; i < 60 * 5; i++) run.tick(DT, still);
    expect(s.stats.xp).toBe(2);

    const near = s.enemies.acquire()!;
    near.reset(ENEMIES.crusher, s.nextUid(), 100, 0, 10);
    const far = s.enemies.acquire()!;
    far.reset(ENEMIES.crusher, s.nextUid(), 900, 0, 10);
    triggerBomb(s);
    const dmg = CACHE_RULES.bombDamage + CACHE_RULES.bombDamagePerLevel * s.progress.level;
    expect(near.maxHp - near.hp).toBe(dmg);
    expect(far.hp).toBe(far.maxHp);
  });
});

describe('owner tuning after Phase 5', () => {
  it('boss has double HP, runners give half XP', () => {
    expect(ENEMIES.gorgemaw.maxHp).toBe(4400);
    expect(ENEMIES.skitter.xp).toBe(0.5);
    expect(ENEMIES.mite.xp).toBe(0.5);
    expect(ENEMIES.husk.xp).toBe(1);
  });

  it('each level costs 30% more XP than the previous one', () => {
    for (let l = 1; l < 20; l++) {
      const ratio = (XP_CURVE.base * XP_CURVE.growth ** l) / (XP_CURVE.base * XP_CURVE.growth ** (l - 1));
      expect(ratio).toBeCloseTo(1.3);
      expect(xpToNextLevel(l + 1)).toBeGreaterThan(xpToNextLevel(l));
    }
    expect(xpToNextLevel(1)).toBe(7);
  });

  it('every stage spawns 20% more enemies (rate and cap)', () => {
    expect(SPAWN_RULES.densityMul).toBe(1.2);
    const timeline = [{ from: 0, to: Infinity, rate: 10, maxAlive: 50, weights: { husk: 1 } }];
    const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline, startingWeapons: [] });
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    for (let i = 0; i < 60 * 10; i++) run.tick(1 / 60, { x: 0, y: 0 });
    expect(run.state.enemies.count).toBe(60);
  });
});
