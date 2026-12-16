import { describe, expect, it } from 'vitest';
import { damageEnemy } from '../src/combat/damage';
import { ABANDONED_CITY } from '../src/data/biomes';
import { GORGEMAW } from '../src/data/bosses';
import { ELITE_RULES, ENEMIES } from '../src/data/enemies';
import { MISSION_1, type MissionDef } from '../src/data/missions';
import type { SpawnSegment } from '../src/data/spawnTimeline';
import { defaultRunConfig, Run } from '../src/game/Run';
import { calculateRewards, type RunReport } from '../src/game/rewards';
import { startBossAttack } from '../src/game/systems/bossAI';
import { damagePlayer } from '../src/game/systems/contactDamage';
import { dropMedkit } from '../src/game/systems/pickups';
import { PICKUP_RULES } from '../src/data/pickups';

const DT = 1 / 60;
const still = { x: 0, y: 0 };

function sandbox(timeline: readonly SpawnSegment[] = [], weapons: Array<'seekerDart'> = []): Run {
  const run = new Run({ seed: 21, biome: ABANDONED_CITY, timeline, startingWeapons: weapons });
  run.setViewSize(480, 960);
  return run;
}

/** A mission with no regular spawns and the boss arriving immediately. */
function bossRun(): Run {
  const mission: MissionDef = {
    ...MISSION_1,
    segments: [],
    events: [{ at: 0, kind: 'boss', label: 'Boss', banner: 'Boss', enemy: 'gorgemaw' }],
  };
  const run = new Run({ seed: 4, biome: ABANDONED_CITY, timeline: [], startingWeapons: [], mission });
  run.setViewSize(480, 960);
  run.tick(DT, still);
  const s = run.state;
  s.player.maxHp = s.player.hp = 10_000;
  return run;
}

function ticks(run: Run, seconds: number, intent = still): void {
  for (let i = 0; i < Math.round(seconds / DT); i++) run.tick(DT, intent);
}

describe('auto-aim only targets visible enemies', () => {
  it('ignores an enemy in range but off-screen, fires once it is visible', () => {
    const run = sandbox([], ['seekerDart']);
    const s = run.state;
    const e = s.enemies.acquire()!;
    // Range 380, but the view is only 240 to each side.
    e.reset(ENEMIES.husk, s.nextUid(), 300, 0, 50);
    e.speed = 0;
    ticks(run, 1.5);
    expect(s.projectiles.count).toBe(0);
    e.teleport(200, 0);
    ticks(run, 1);
    expect(s.stats.kills + s.projectiles.count).toBeGreaterThan(0);
  });
});

describe('mission data', () => {
  it('Mission 1: rush 1:00, miniboss 2:00, mini rush 3:00, boss 4:00', () => {
    expect(MISSION_1.events.map((e) => [e.at, e.kind])).toEqual([
      [60, 'rush'],
      [120, 'elite'],
      [180, 'rush'],
      [240, 'boss'],
    ]);
  });

  it('segments cover the whole run without gaps and use real enemies', () => {
    const seg = MISSION_1.segments;
    expect(seg[0]!.from).toBe(0);
    for (let i = 1; i < seg.length; i++) expect(seg[i]!.from).toBe(seg[i - 1]!.to);
    expect(seg[seg.length - 1]!.to).toBe(Infinity);
    for (const s of seg) for (const id of Object.keys(s.weights)) expect(ENEMIES).toHaveProperty(id);
    // All four archetypes appear in a normal run.
    const used = new Set(seg.flatMap((s) => Object.keys(s.weights)).map((id) => ENEMIES[id as keyof typeof ENEMIES].archetype));
    for (const a of ['basic', 'runner', 'brute', 'swarm']) expect(used.has(a as never)).toBe(true);
  });
});

describe('enemies, elites and packs', () => {
  it('elites are tougher, bigger and drop a scatter of XP', () => {
    const run = sandbox();
    const s = run.state;
    const e = s.enemies.acquire()!;
    e.reset(ENEMIES.husk, s.nextUid(), 100, 0, 1, true);
    expect(e.maxHp).toBe(ENEMIES.husk.maxHp * ELITE_RULES.hpMul);
    expect(e.radius).toBeCloseTo(ENEMIES.husk.radius * ELITE_RULES.radiusMul);
    expect(e.contactDamage).toBeGreaterThan(ENEMIES.husk.contactDamage);
    damageEnemy(s, e, 1e6, 1, 0, 0);
    expect(s.stats.elitesKilled).toBe(1);
    const crystals = s.pickups.active.filter((p) => p.kind === 'xp');
    expect(crystals.length).toBeGreaterThan(1);
    expect(crystals.reduce((sum, p) => sum + p.value, 0)).toBe(ENEMIES.husk.xp * ELITE_RULES.xpMul);
    expect(s.pickups.active.filter((p) => p.kind === 'medkit')).toHaveLength(1);
  });

  it('mites spawn in packs, every body fully off-screen', () => {
    const run = sandbox([{ from: 0, to: Infinity, rate: 30, maxAlive: 200, weights: { mite: 1 } }]);
    const s = run.state;
    run.tick(DT, still);
    run.tick(DT, still);
    expect(s.enemies.count).toBeGreaterThanOrEqual(5);
    const v = s.view;
    for (const e of s.enemies.active) {
      const inside = e.x + e.radius > v.minX && e.x - e.radius < v.maxX && e.y + e.radius > v.minY && e.y - e.radius < v.maxY;
      expect(inside).toBe(false);
    }
  });

  it('a segment elite chance produces elites', () => {
    const run = sandbox([{ from: 0, to: Infinity, rate: 40, maxAlive: 300, weights: { husk: 1 }, eliteChance: 0.2 }]);
    ticks(run, 3);
    const elites = run.state.enemies.active.filter((e) => e.elite).length;
    expect(elites).toBeGreaterThan(3);
  });
});

describe('mission beats', () => {
  it('fires rush, miniboss and boss in order as the clock passes them', () => {
    const run = new Run(defaultRunConfig(8));
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    const seen: string[] = [];
    run.state.events.on('missionEvent', (e) => seen.push(e.kind));
    expect(run.mission.upcoming?.at).toBe(60);
    run.debugSkip(61);
    run.tick(DT, still);
    expect(seen).toEqual(['rush']);
    run.debugSkip(60);
    run.tick(DT, still);
    expect(seen).toEqual(['rush', 'elite']);
    expect(run.state.enemies.active.some((e) => e.elite && e.def.id === 'crusher')).toBe(true);
    run.debugSkip(120);
    for (let i = 0; i < 10 && !run.state.boss; i++) run.tick(DT, still);
    expect(seen).toEqual(['rush', 'elite', 'rush', 'boss']);
    expect(run.state.boss?.alive).toBe(true);
    expect(run.mission.upcoming).toBeNull();
  });
});

describe('boss', () => {
  it('spawns off-screen and catches up with a fleeing player', () => {
    const run = bossRun();
    const s = run.state;
    const boss = s.boss!.enemy;
    const v = s.view;
    expect(boss.x < v.minX || boss.x > v.maxX || boss.y < v.minY || boss.y > v.maxY).toBe(true);
    boss.teleport(s.player.x + 1500, s.player.y);
    s.boss!.timer = 99; // keep chasing
    const d0 = Math.hypot(boss.x - s.player.x, boss.y - s.player.y);
    ticks(run, 2);
    const d1 = Math.hypot(boss.x - s.player.x, boss.y - s.player.y);
    expect(d0 - d1).toBeGreaterThan(ENEMIES.gorgemaw.speed * 2 * 1.5);
  });

  it('slam: no damage during the telegraph, damage when it lands on the player', () => {
    const run = bossRun();
    const s = run.state;
    s.boss!.enemy.teleport(s.player.x + 400, s.player.y);
    startBossAttack(s, 'slam');
    expect(s.boss!.action).toBe('slamWindup');
    const hp = s.player.hp;
    ticks(run, GORGEMAW.slam.telegraph - 0.1);
    expect(s.player.hp).toBe(hp);
    ticks(run, 0.2);
    expect(hp - s.player.hp).toBe(GORGEMAW.slam.damage);
  });

  it('slam: walking out of the marked circle avoids it', () => {
    const run = bossRun();
    const s = run.state;
    s.boss!.enemy.teleport(s.player.x - 400, s.player.y + 400);
    startBossAttack(s, 'slam');
    // Remove the scattered circles: only the one on the player remains.
    s.boss!.slams.length = 2;
    const hp = s.player.hp;
    ticks(run, GORGEMAW.slam.telegraph + 0.1, { x: 0, y: -1 });
    expect(s.player.hp).toBe(hp);
  });

  it('charge: telegraphed lane, then a fast dash that hits', () => {
    const run = bossRun();
    const s = run.state;
    s.boss!.enemy.teleport(s.player.x + 250, s.player.y);
    startBossAttack(s, 'charge');
    const hp = s.player.hp;
    ticks(run, GORGEMAW.charge.telegraph - 0.05);
    expect(s.player.hp).toBe(hp);
    ticks(run, 0.8);
    expect(hp - s.player.hp).toBeGreaterThanOrEqual(GORGEMAW.charge.damage);
  });

  it('volley: a ring of shots after the telegraph', () => {
    const run = bossRun();
    const s = run.state;
    s.boss!.enemy.teleport(s.player.x + 300, s.player.y);
    startBossAttack(s, 'volley');
    ticks(run, GORGEMAW.volley.telegraph - 0.05);
    expect(s.hostileShots.count).toBe(0);
    ticks(run, 0.1);
    expect(s.hostileShots.count).toBe(GORGEMAW.volley.count[0]);
    ticks(run, GORGEMAW.volley.life + 0.2);
    expect(s.hostileShots.count).toBe(0);
  });

  it('enrages below half HP, and killing it wins the mission', () => {
    const run = bossRun();
    const s = run.state;
    let phase = 0;
    s.events.on('bossPhase', () => phase++);
    const boss = s.boss!.enemy;
    damageEnemy(s, boss, boss.maxHp * 0.55, 1, 0, 0);
    run.tick(DT, still);
    expect(s.boss!.phase).toBe(2);
    expect(phase).toBe(1);
    damageEnemy(s, boss, 1e6, 1, 0, 0);
    run.tick(DT, still);
    expect(s.outcome).toBe('victory');
    expect(s.stats.bossesKilled).toBe(1);
    const t = s.time;
    ticks(run, 1);
    expect(s.time).toBe(t);
  });

  it('a full boss fight runs without errors and the boss attacks', () => {
    const run = bossRun();
    const s = run.state;
    const actions = new Set<string>();
    for (let i = 0; i < 60 * 40; i++) {
      run.tick(DT, { x: Math.cos(i / 70), y: Math.sin(i / 90) });
      if (s.boss) actions.add(s.boss.action);
    }
    for (const a of ['chase', 'recover']) expect(actions.has(a)).toBe(true);
    expect([...actions].filter((a) => a.endsWith('Windup')).length).toBeGreaterThanOrEqual(2);
  });
});

describe('medkits', () => {
  it('heal a share of max HP on pickup, capped at max', () => {
    const run = sandbox();
    const s = run.state;
    s.player.hp = 40;
    dropMedkit(s, 30, 0);
    ticks(run, 1);
    expect(s.player.hp).toBe(40 + Math.round(s.player.maxHp * PICKUP_RULES.medkitHeal));
    expect(s.stats.xp).toBe(0);
  });
});

describe('pause, player damage and rewards', () => {
  it('pause freezes the simulation', () => {
    const run = sandbox();
    run.paused = true;
    ticks(run, 1, { x: 1, y: 0 });
    expect(run.state.time).toBe(0);
    expect(run.state.player.x).toBe(0);
    run.paused = false;
    ticks(run, 0.5, { x: 1, y: 0 });
    expect(run.state.player.x).toBeGreaterThan(0);
  });

  it('player damage respects invulnerability frames', () => {
    const run = sandbox();
    const s = run.state;
    expect(damagePlayer(s, 10)).toBe(true);
    expect(damagePlayer(s, 10)).toBe(false);
    expect(s.player.hp).toBe(s.player.maxHp - 10);
  });

  it('rewards: deterministic, victory pays more, defeat keeps a share', () => {
    const base: RunReport = { missionId: 'city-01', outcome: 'victory', time: 260, kills: 400, elitesKilled: 2, bossDefeated: true, level: 12 };
    const win = calculateRewards(base);
    expect(calculateRewards(base)).toEqual(win);
    expect(win.gold).toBe(400 + 30 + 150 + 8 * 5);
    const loss = calculateRewards({ ...base, outcome: 'defeat', bossDefeated: false });
    expect(loss.gold).toBe(Math.floor((400 + 30 + 8 * 5) * 0.6));
    expect(loss.battleXp).toBeLessThan(win.battleXp);
  });
});
