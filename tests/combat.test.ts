import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { ENEMIES } from '../src/data/enemies';
import { PICKUP_RULES } from '../src/data/pickups';
import { PLAYER_BASE } from '../src/data/player';
import { WEAPONS } from '../src/data/weapons';
import { defaultRunConfig, Run } from '../src/game/Run';
import { dropXp } from '../src/game/systems/pickups';

const DT = 1 / 60;
const still = { x: 0, y: 0 };

function quietRun(weapons: Array<'seekerDart'> = ['seekerDart']): Run {
  const run = new Run({ seed: 11, biome: ABANDONED_CITY, timeline: [], startingWeapons: weapons });
  run.setViewSize(480, 960);
  return run;
}

function placeEnemy(run: Run, x: number, y: number, hpScale = 1) {
  const e = run.state.enemies.acquire()!;
  e.reset(ENEMIES.husk, run.state.nextUid(), x, y, hpScale);
  return e;
}

describe('combat', () => {
  it('the Seeker Dart fires automatically, kills an enemy in range and it drops XP', () => {
    const run = quietRun();
    placeEnemy(run, 150, 0);
    for (let i = 0; i < 60 * 2 && run.state.stats.kills === 0; i++) run.tick(DT, still);
    expect(run.state.stats.kills).toBe(1);
    expect(run.state.enemies.count).toBe(0);
    expect(run.state.pickups.count).toBe(1);
  });

  it('does not fire when nothing is in range', () => {
    const run = quietRun();
    placeEnemy(run, WEAPONS.seekerDart.base.range + 200, 0);
    for (let i = 0; i < 30; i++) run.tick(DT, still);
    expect(run.state.projectiles.count).toBe(0);
  });

  it('targets the nearest enemy', () => {
    const run = quietRun();
    const far = placeEnemy(run, 300, 0, 100);
    const near = placeEnemy(run, -120, 0, 100);
    for (let i = 0; i < 30 && run.state.projectiles.count === 0; i++) run.tick(DT, still);
    const shot = run.state.projectiles.active[0]!;
    expect(shot.target).toBe(near);
    expect(shot.vx).toBeLessThan(0);
    expect(far.hp).toBe(far.maxHp);
  });

  it('collects XP crystals inside the pickup radius', () => {
    const run = quietRun([]);
    dropXp(run.state, PLAYER_BASE.pickupRadius - 10, 0, 3);
    dropXp(run.state, 400, 0, 5);
    for (let i = 0; i < 60; i++) run.tick(DT, still);
    expect(run.state.stats.xp).toBe(3);
    expect(run.state.pickups.count).toBe(1);
  });

  it('merges XP into existing crystals past the cap', () => {
    const run = quietRun([]);
    for (let i = 0; i < PICKUP_RULES.maxXpCrystals + 50; i++) dropXp(run.state, 1000 + i, 1000, 1);
    expect(run.state.pickups.count).toBe(PICKUP_RULES.maxXpCrystals);
    const total = run.state.pickups.active.reduce((sum, p) => sum + p.value, 0);
    expect(total).toBe(PICKUP_RULES.maxXpCrystals + 50);
  });

  it('contact damage is gated by invulnerability frames', () => {
    const run = quietRun([]);
    placeEnemy(run, 20, 0);
    run.tick(DT, still);
    const afterFirst = run.state.player.hp;
    expect(afterFirst).toBe(PLAYER_BASE.maxHp - ENEMIES.husk.contactDamage);
    for (let i = 0; i < 10; i++) run.tick(DT, still);
    expect(run.state.player.hp).toBe(afterFirst);
    for (let i = 0; i < 60; i++) run.tick(DT, still);
    expect(run.state.player.hp).toBeLessThan(afterFirst);
  });

  it('the player is defeated at 0 HP and the world freezes', () => {
    const run = quietRun([]);
    for (let i = 0; i < 6; i++) placeEnemy(run, Math.cos(i) * 25, Math.sin(i) * 25);
    for (let i = 0; i < 60 * 20 && run.state.outcome === 'running'; i++) run.tick(DT, still);
    expect(run.state.outcome).toBe('defeat');
    expect(run.state.player.hp).toBe(0);
    const t = run.state.time;
    run.tick(DT, still);
    expect(run.state.time).toBe(t);
  });

  it('god mode (stress test) ignores damage', () => {
    const run = quietRun([]);
    run.setStress(true);
    placeEnemy(run, 20, 0);
    for (let i = 0; i < 120; i++) run.tick(DT, still);
    expect(run.state.player.hp).toBe(PLAYER_BASE.maxHp);
  });

  it('a full default run is deterministic for the same seed and inputs', () => {
    const play = () => {
      const run = new Run(defaultRunConfig(99));
      run.setViewSize(480, 960);
      for (let i = 0; i < 60 * 60; i++) {
        if (run.isChoosingUpgrade) run.chooseUpgrade(0);
        run.tick(DT, { x: Math.cos(i / 90), y: Math.sin(i / 130) });
      }
      const s = run.state;
      return [s.player.x, s.player.y, s.player.hp, s.stats.kills, s.stats.xp, s.enemies.count, s.progress.level];
    };
    const a = play();
    expect(play()).toEqual(a);
    expect(a[3]).toBeGreaterThan(0); // kills happened
  });

  it('keeps pools bounded during a long stress run', () => {
    const run = new Run(defaultRunConfig(5));
    run.setViewSize(480, 960);
    run.setStress(true);
    let maxEnemies = 0;
    for (let i = 0; i < 60 * 90; i++) {
      if (run.isChoosingUpgrade) run.chooseUpgrade(0);
      run.tick(DT, { x: Math.cos(i / 200), y: Math.sin(i / 260) });
      maxEnemies = Math.max(maxEnemies, run.state.enemies.count);
    }
    const s = run.state;
    expect(maxEnemies).toBeGreaterThan(350);
    expect(s.pickups.count).toBeLessThanOrEqual(PICKUP_RULES.maxXpCrystals);
    expect(s.projectiles.count).toBeLessThan(s.projectiles.capacity);
    expect(s.world.loadedCount).toBeLessThan(60);
  });
});
