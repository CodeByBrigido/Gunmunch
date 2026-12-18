import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import { ENEMIES } from '../src/data/enemies';
import { ABANDONED_CITY } from '../src/data/biomes';
import { Run, missionRunConfig } from '../src/game/Run';
import type { RunReport } from '../src/game/rewards';
import { updateEliteAttacks } from '../src/game/systems/eliteAI';
import { accountXpToNext, addAccountXp } from '../src/meta/account';
import { DUNGEONS, dungeonMission, DUNGEON_RULES } from '../src/meta/dungeons';
import { activeEvent, EVENTS } from '../src/meta/events';
import { gearModifiers, gearUpgradeCost, gearValue, rollGear } from '../src/meta/gear';
import {
  addVideoKey,
  applyRun,
  buyOffer,
  claimQuest,
  countAd,
  dungeonKeysLeft,
  dungeonStage,
  dungeonUnlocked,
  equipGear,
  grant,
  playerModifiers,
  refreshProfile,
  runRewards,
  salvageGear,
  upgradeGear,
  upgradeTalent,
  videosLeft,
} from '../src/meta/profile';
import { DAILY_QUESTS, WEEKLY_QUESTS } from '../src/meta/quests';
import { RANKING_SIZE, rankReward, rivalSessions, runScore, weeklyBoard } from '../src/meta/ranking';
import { victoryCrate } from '../src/meta/profile';
import { BossBrain } from '../src/game/entities/BossBrain';
import { GORGEMAW } from '../src/data/bosses';
import { updateBoss } from '../src/game/systems/bossAI';
import type { Obstacle } from '../src/game/world/obstacles';
import { SHOP } from '../src/meta/shop';
import { TALENTS, talentState } from '../src/meta/talents';
import { dayKey, weekKey } from '../src/meta/time';
import { emptySave, migrate } from '../src/persistence/SaveRepository';

const NOW = new Date(2026, 11, 16, 12, 0, 0);
const rng = (): Random => new Random(3);
const report = (over: Partial<RunReport> = {}): RunReport => ({
  missionId: 'city-01',
  outcome: 'victory',
  time: 250,
  kills: 300,
  elitesKilled: 2,
  bossDefeated: true,
  level: 10,
  challenge: false,
  caches: 2,
  ...over,
});

describe('account', () => {
  it('levels up across thresholds and pays gems', () => {
    const s = emptySave();
    const gems = s.wallet.gems;
    const r = grant(s, { accountXp: accountXpToNext(1) + accountXpToNext(2) + 5 }, rng());
    expect(r.levelsGained).toBe(2);
    expect(s.account).toEqual({ level: 3, xp: 5 });
    expect(s.wallet.gems).toBeGreaterThan(gems);
    expect(addAccountXp({ level: 1, xp: 0 }, 1)).toBe(0);
  });
});

describe('shop', () => {
  it('every section has 6 offers and exactly one video offer first', () => {
    for (const sec of SHOP) {
      expect(sec.offers).toHaveLength(6);
      expect('video' in sec.offers[0]!.price).toBe(true);
      expect(sec.offers.filter((o) => 'video' in o.price)).toHaveLength(1);
    }
  });

  it('buys with gems/gold, refuses without funds, limits videos per day', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    expect(buyOffer(s, 'g-1', rng())).toMatchObject({ ok: true });
    expect(s.wallet.gold).toBe(1000);
    expect(s.wallet.gems).toBe(0);
    expect(buyOffer(s, 'g-1', rng())).toEqual({ ok: false, reason: 'funds' });
    expect(buyOffer(s, 'e-1', rng())).toEqual({ ok: false, reason: 'store' });
    for (let i = 0; i < 3; i++) expect(buyOffer(s, 'g-v', rng()).ok).toBe(true);
    expect(buyOffer(s, 'g-v', rng())).toEqual({ ok: false, reason: 'limit' });
    expect(videosLeft(s, 'gold')).toBe(0);
    refreshProfile(s, new Date(2026, 11, 17, 9));
    expect(videosLeft(s, 'gold')).toBe(3);
  });

  it('crates add gear to the bag', () => {
    const s = emptySave();
    s.wallet.gems = 1000;
    const r = buyOffer(s, 'c-5', rng());
    expect(r.ok && r.grant.gear.length).toBe(5);
    expect(s.gear.items).toHaveLength(7);
  });
});

describe('gear', () => {
  it('rarity and level raise the stat; equipped items become run modifiers', () => {
    expect(gearValue({ slot: 'weapon', rarity: 'epic', level: 1 })).toBeGreaterThan(gearValue({ slot: 'weapon', rarity: 'common', level: 5 }));
    const s = emptySave();
    const mods = gearModifiers(s.gear.items, s.gear.equipped);
    expect(mods.map((m) => m.stat).sort()).toEqual(['attack', 'damage', 'defense', 'maxHp']);
    const run = new Run(missionRunConfig(1, dungeonMission(DUNGEONS[0]!, 1), false, playerModifiers(s)));
    expect(run.state.player.maxHp).toBe(80 + 10);
  });

  it('upgrades cost gold and runes; salvage refuses equipped items', () => {
    const s = emptySave();
    expect(upgradeGear(s, 1)).toBe(false);
    s.wallet.gold = 10_000;
    s.wallet.runes = 100;
    const cost = gearUpgradeCost(s.gear.items[0]!);
    expect(upgradeGear(s, 1)).toBe(true);
    expect(s.gear.items[0]!.level).toBe(2);
    expect(s.wallet.gold).toBe(10_000 - cost.gold);
    expect(salvageGear(s, 1)).toBeNull();
    const extra = rollGear('elite', rng(), 99);
    expect(extra.rarity).not.toBe('common');
    s.gear.items.push(extra);
    equipGear(s, 99);
    expect(s.gear.equipped[extra.slot]).toBe(99);
  });
});

describe('talents', () => {
  it('tiers open by account level and the node above', () => {
    const s = emptySave();
    const t0 = TALENTS.find((t) => t.id === 'sharpRounds')!;
    const t1 = TALENTS.find((t) => t.id === 'quickHands')!;
    expect(talentState(t0, s.talents, 1)).toBe('open');
    expect(talentState(t1, s.talents, 5)).toBe('locked');
    s.wallet.gold = 100_000;
    expect(upgradeTalent(s, 'sharpRounds')).toBe(true);
    expect(talentState(t1, s.talents, 1)).toBe('locked');
    expect(talentState(t1, s.talents, 2)).toBe('open');
    expect(playerModifiers(s).some((m) => m.source === 'talent:sharpRounds')).toBe(true);
  });

  it('converging nodes need every parent', () => {
    const s = emptySave();
    s.wallet.gold = 100_000;
    s.account.level = 30;
    const keen = TALENTS.find((t) => t.id === 'keenEye')!;
    expect(keen.parents).toEqual(['sharpRounds', 'toughness']);
    upgradeTalent(s, 'sharpRounds');
    expect(talentState(keen, s.talents, 30)).toBe('locked');
    upgradeTalent(s, 'toughness');
    expect(talentState(keen, s.talents, 30)).toBe('open');
  });

  it('tree rows alternate 2-3-2-4 and every parent sits one row up', () => {
    const widths = Array.from({ length: 10 }, (_, r) => TALENTS.filter((t) => t.row === r).length);
    expect(widths.slice(0, 4)).toEqual([2, 3, 2, 4]);
    for (const t of TALENTS) for (const p of t.parents) expect(TALENTS.find((x) => x.id === p)!.row).toBe(t.row - 1);
  });

  it('an old-tree save is reset with its gold refunded', () => {
    const raw = { ...emptySave(), talents: { sharpRounds: 2, bulwark: 1 } } as Record<string, unknown>;
    delete raw.talentTree;
    const gold = (raw.wallet as { gold: number }).gold;
    const out = migrate(raw);
    expect(out.talents).toEqual({});
    expect(out.wallet.gold).toBe(gold + 80 + Math.round(80 * 2 ** 1.35) + 320);
  });
});

describe('quests', () => {
  it('runs count toward quests; claim once when complete', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    applyRun(s, report({ kills: 450 }), runRewards(s, report(), NOW), 1, rng());
    const gems = s.wallet.gems;
    expect(claimQuest(s, 'd-kills', rng())).not.toBeNull();
    expect(s.wallet.gems).toBe(gems + 10);
    expect(claimQuest(s, 'd-kills', rng())).toBeNull();
    expect(claimQuest(s, 'd-runs', rng())).toBeNull();
    countAd(s);
    countAd(s);
    expect(claimQuest(s, 'd-ads', rng())).not.toBeNull();
    expect(DAILY_QUESTS.length).toBe(6);
    expect(WEEKLY_QUESTS.length).toBe(6);
  });

  it('daily quests reset next day, weekly next week', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    applyRun(s, report(), runRewards(s, report(), NOW), 1, rng());
    refreshProfile(s, new Date(2026, 11, 17, 9));
    expect(s.quests.daily).toEqual({});
    expect(Object.keys(s.quests.weekly).length).toBeGreaterThan(0);
    refreshProfile(s, new Date(2026, 11, 22, 9));
    expect(s.quests.weekly).toEqual({});
    expect(s.quests.day).toBe(dayKey(new Date(2026, 11, 22, 9)));
  });
});

describe('dungeons', () => {
  it('unlock by campaign clears, 2 keys a day plus one video key', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    const d = DUNGEONS[0]!;
    expect(d.unlockMission).toBe('city-04');
    expect(dungeonUnlocked(s, d)).toBe(false);
    s.missions['city-04'] = { clears: 1, challengeClears: 0, bestTime: 0, bestKills: 0 };
    expect(dungeonUnlocked(s, d)).toBe(true);
    expect(DUNGEONS.map((x) => x.unlockMission)).toEqual(['city-04', 'swamp-05', 'desert-06']);
    expect(dungeonKeysLeft(s, d)).toBe(DUNGEON_RULES.keysPerDay);
    s.dungeons.used[d.id] = 2;
    expect(dungeonKeysLeft(s, d)).toBe(0);
    addVideoKey(s, d);
    expect(dungeonKeysLeft(s, d)).toBe(1);
  });

  it('a survival run wins at the time limit and advances the stage', () => {
    const s = emptySave();
    const d = DUNGEONS[0]!;
    const m = dungeonMission(d, 1);
    const run = new Run(missionRunConfig(4, m));
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    for (let i = 0; i < 60 * (DUNGEON_RULES.surviveTime + 1) && run.state.outcome === 'running'; i++) {
      if (run.state.offer) run.chooseUpgrade(0);
      run.tick(1 / 60, { x: 0, y: 0 });
    }
    expect(run.state.outcome).toBe('victory');
    const r = report({ missionId: m.id, bossDefeated: false });
    const rw = runRewards(s, r, NOW, { dungeon: { def: d, stage: 1 } });
    expect(rw.extra).toEqual({ gold: 400 });
    applyRun(s, r, rw, 2, rng(), { dungeon: { def: d, stage: 1 } });
    expect(dungeonStage(s, d)).toBe(2);
    expect(s.missions[m.id]).toBeUndefined();
  });
});

describe('run rewards', () => {
  it('video doubles everything; events and talents apply', () => {
    const s = emptySave();
    const rw = runRewards(s, report(), NOW);
    const a = emptySave();
    const b = emptySave();
    applyRun(a, report(), rw, 1, rng());
    applyRun(b, report(), rw, 2, rng());
    expect(b.wallet.gold).toBe(2 * a.wallet.gold);
    const ev = activeEvent(NOW);
    expect(EVENTS).toContain(ev);
    if (ev.gemsPerElite > 0) expect(rw.gems).toBe(2 * ev.gemsPerElite);
  });
});

describe('ranking and calendar', () => {
  it('board is stable per week and includes the player', () => {
    const w = weekKey(NOW);
    const a = weeklyBoard(w, 1000, 5);
    expect(a).toHaveLength(RANKING_SIZE);
    expect(weeklyBoard(w, 1000, 5)).toEqual(a);
    expect(a.filter((e) => e.isPlayer)).toHaveLength(1);
    for (let i = 1; i < a.length; i++) expect(a[i - 1]!.score).toBeGreaterThanOrEqual(a[i]!.score);
  });

  it('the week rollover pays the ranking reward once', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    s.ranking.best = 99_999;
    const gems = s.wallet.gems;
    const notice = refreshProfile(s, new Date(2026, 11, 22, 9));
    expect(notice.rank?.position).toBe(1);
    expect(s.wallet.gems).toBe(gems + 300);
    expect(refreshProfile(s, new Date(2026, 11, 22, 10)).rank).toBeUndefined();
  });

  it('rivals climb during the week and only the top 10 win gems', () => {
    const w = weekKey(NOW);
    const sum = (p: number): number => weeklyBoard(w, 0, 9, p).reduce((a, e) => a + e.score, 0);
    expect(sum(0)).toBe(0);
    expect(sum(0.3)).toBeLessThan(sum(0.7));
    expect(sum(0.7)).toBeLessThan(sum(1));
    expect(rankReward(10)).toBe(100);
    expect(rankReward(11)).toBe(0);
    // About 5 good runs (~1.8k each) reach the top 10 at level 9; one run does not.
    const pos = (pts: number): number => weeklyBoard(w, pts, 9).findIndex((e) => e.isPlayer) + 1;
    expect(pos(9500)).toBeLessThanOrEqual(10);
    expect(pos(1800)).toBeGreaterThan(10);
  });

  it('every run adds to the weekly total', () => {
    const s = emptySave();
    refreshProfile(s, NOW);
    s.ranking.best = 500;
    s.ranking.best += runScore({ kills: 100, elitesKilled: 1, bossDefeated: false, outcome: 'defeat' });
    expect(s.ranking.best).toBe(640);
  });
});

describe('ranking sessions, victory crate, boss smash', () => {
  it('rivals gain whole runs of points, a few players at a time', () => {
    const rng = new Random(4);
    for (let k = 0; k < 50; k++) {
      const final = 800 + rng.next() * 10000;
      const ss = rivalSessions(final, rng);
      expect(ss.reduce((a, x) => a + x.points, 0)).toBe(Math.round(final));
      for (const x of ss) expect(x.points).toBeGreaterThanOrEqual(400);
    }
    const w = weekKey(NOW);
    let changes = 0;
    let prev = weeklyBoard(w, 0, 9, 0.3);
    for (let h = 1; h <= 24; h++) {
      const cur = weeklyBoard(w, 0, 9, 0.3 + h / 168);
      const before = new Map(prev.map((e) => [e.name, e.score]));
      changes += cur.filter((e) => !e.isPlayer && before.get(e.name) !== e.score).length;
      prev = cur;
    }
    // About one or two players move per hour, not everyone at once.
    expect(changes / 24).toBeGreaterThan(0.2);
    expect(changes / 24).toBeLessThan(4);
    // Nobody shows a tiny score: either not started yet or a run's worth.
    for (const e of weeklyBoard(w, 0, 9, 0.5)) if (!e.isPlayer) expect(e.score === 0 || e.score >= 400).toBe(true);
  });

  it('victory crate odds: 84% supply, 12% elite, 4% epic', () => {
    expect(victoryCrate(0)).toBe('basic');
    expect(victoryCrate(0.839)).toBe('basic');
    expect(victoryCrate(0.84)).toBe('elite');
    expect(victoryCrate(0.959)).toBe('elite');
    expect(victoryCrate(0.96)).toBe('epic');
    const s = emptySave();
    const win = report({ outcome: 'victory' });
    const rw = runRewards(s, win, NOW, {}, 0.5);
    expect(rw.crate).toBe('basic');
    expect(runRewards(s, report({ outcome: 'defeat' }), NOW, {}, 0.5).crate).toBeNull();
    const items = s.gear.items.length;
    applyRun(s, win, rw, 1, rng());
    expect(s.gear.items.length).toBe(items + 1);
  });

  it('a boss walking into an obstacle smashes it for good', () => {
    const run = new Run({ seed: 5, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
    run.setViewSize(480, 960);
    run.tick(1 / 60, { x: 0, y: 0 });
    const s = run.state;
    const found: Obstacle[] = [];
    s.world.queryObstacles(0, 0, 1500, found);
    const o = found[0]!;
    const body = s.enemies.acquire()!;
    body.reset(ENEMIES[GORGEMAW.enemy], s.nextUid(), o.x, o.y, 1, false);
    s.boss = new BossBrain(GORGEMAW, body, body.uid);
    let smashed = 0;
    s.events.on('obstacleSmashed', () => smashed++);
    updateBoss(s, 1 / 60);
    expect(smashed).toBeGreaterThan(0);
    const after: Obstacle[] = [];
    s.world.queryObstacles(o.x, o.y, 10, after);
    expect(after.some((x) => x.x === o.x && x.y === o.y)).toBe(false);
  });
});

describe('elites shoot', () => {
  it('an on-screen elite winds up, then fires at the player', () => {
    const run = new Run({ seed: 2, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
    run.setViewSize(480, 960);
    run.tick(1 / 60, { x: 0, y: 0 });
    const s = run.state;
    const e = s.enemies.acquire()!;
    e.reset(ENEMIES.husk, s.nextUid(), s.player.x + 120, s.player.y, 1, true);
    expect(s.hostileShots.count).toBe(0);
    for (let i = 0; i < 60 * 2; i++) updateEliteAttacks(s, 1 / 60);
    expect(s.hostileShots.count).toBe(3);
    const shot = s.hostileShots.active[0]!;
    expect(shot.vx).toBeLessThan(0);
  });
});
