import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { SPAWN_RULES } from '../src/data/spawnTimeline';
import { Random } from '../src/core/Random';
import { Run } from '../src/game/Run';
import { findSpawnPoint, type PlacementParams } from '../src/game/spawn/spawnPlacement';
import { circleOverlaps, type Obstacle } from '../src/game/world/obstacles';

const DT = 1 / 60;
const view = { minX: -240, maxX: 240, minY: -480, maxY: 480 };

function params(over: Partial<PlacementParams> = {}): PlacementParams {
  return { view, margin: 40, band: 80, radius: 15, dirX: 0, dirY: 0, aheadBias: 0.6, attempts: 8, ...over };
}

/** Distance from a point to the outside of the view rectangle (0 if inside). */
function outsideDistance(x: number, y: number): number {
  const dx = Math.max(view.minX - x, 0, x - view.maxX);
  const dy = Math.max(view.minY - y, 0, y - view.maxY);
  return Math.max(dx, dy);
}

describe('findSpawnPoint', () => {
  it('never places a body inside or touching the visible rectangle', () => {
    const rng = new Random(1);
    const out = { x: 0, y: 0 };
    for (let i = 0; i < 5000; i++) {
      const a = rng.range(0, Math.PI * 2);
      const p = params({ dirX: Math.cos(a), dirY: Math.sin(a) });
      expect(findSpawnPoint(p, rng, () => false, out)).toBe(true);
      expect(outsideDistance(out.x, out.y)).toBeGreaterThanOrEqual(p.margin + p.radius - 1e-6);
      expect(outsideDistance(out.x, out.y)).toBeLessThanOrEqual(p.margin + p.radius + p.band + 1e-6);
    }
  });

  it('favours the movement direction', () => {
    const rng = new Random(2);
    const out = { x: 0, y: 0 };
    let ahead = 0;
    for (let i = 0; i < 2000; i++) {
      findSpawnPoint(params({ dirX: 1, dirY: 0 }), rng, () => false, out);
      if (out.x > 0) ahead++;
    }
    expect(ahead / 2000).toBeGreaterThan(0.7);
  });

  it('respects blocked points and fails cleanly when everything is blocked', () => {
    const rng = new Random(3);
    const out = { x: 0, y: 0 };
    let ok = 0;
    for (let i = 0; i < 500; i++) {
      // With half the band blocked, 8 attempts can rarely all fail (1 in 256): allowed.
      if (!findSpawnPoint(params(), rng, (x) => x < 0, out)) continue;
      ok++;
      expect(out.x).toBeGreaterThanOrEqual(0);
    }
    expect(ok).toBeGreaterThan(490);
    expect(findSpawnPoint(params(), rng, () => true, out)).toBe(false);
  });
});

describe('SpawnDirector in a run', () => {
  it('spawns only off-screen and outside obstacles, and respects maxAlive', () => {
    const timeline = [{ from: 0, to: Infinity, rate: 30, maxAlive: 60, weights: { husk: 1 } }];
    // The dart kills enemies, so new ones keep spawning after the cap is reached.
    const run = new Run({ seed: 5, biome: ABANDONED_CITY, timeline, startingWeapons: ['seekerDart'] });
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    const nearby: Obstacle[] = [];
    const seen = new Set<number>();
    for (let i = 0; i < 60 * 20; i++) {
      const a = i / 300;
      run.tick(DT, { x: Math.cos(a), y: Math.sin(a) });
      const s = run.state;
      expect(s.enemies.count).toBeLessThanOrEqual(Math.round(60 * SPAWN_RULES.densityMul));
      for (const e of s.enemies.active) {
        if (seen.has(e.uid)) continue;
        seen.add(e.uid);
        // A brand-new enemy, after one tick of movement, is still off-screen.
        const v = s.camera.viewRect({ minX: 0, minY: 0, maxX: 0, maxY: 0 });
        const dx = Math.max(v.minX - e.x, 0, e.x - v.maxX);
        const dy = Math.max(v.minY - e.y, 0, e.y - v.maxY);
        expect(Math.max(dx, dy)).toBeGreaterThan(e.radius);
        s.world.queryObstacles(e.x, e.y, e.radius, nearby);
        for (const o of nearby) expect(circleOverlaps(e.x, e.y, e.radius - 0.5, o)).toBe(false);
      }
    }
    expect(seen.size).toBeGreaterThan(60);
  });

  it('never exceeds the hard cap even if a timeline asks for more', () => {
    const timeline = [{ from: 0, to: Infinity, rate: 500, maxAlive: 10_000, weights: { husk: 1 } }];
    const run = new Run({ seed: 6, biome: ABANDONED_CITY, timeline, startingWeapons: [] });
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    for (let i = 0; i < 60 * 5; i++) run.tick(DT, { x: 0, y: 0 });
    expect(run.state.enemies.count).toBeLessThanOrEqual(SPAWN_RULES.hardCap);
    expect(run.state.enemies.count).toBeGreaterThan(SPAWN_RULES.hardCap * 0.9);
  });

  it('recycles enemies left far behind so pressure follows a running player', () => {
    const timeline = [{ from: 0, to: 5, rate: 20, maxAlive: 40, weights: { husk: 1 } }];
    const run = new Run({ seed: 7, biome: ABANDONED_CITY, timeline, startingWeapons: [] });
    run.setViewSize(480, 960);
    run.state.player.godMode = true;
    for (let i = 0; i < 60 * 5; i++) run.tick(DT, { x: 0, y: 0 });
    // Now sprint east for 30 s: without recycling, every enemy would fall far behind.
    for (let i = 0; i < 60 * 30; i++) run.tick(DT, { x: 1, y: 0 });
    const s = run.state;
    expect(s.stats.recycled).toBeGreaterThan(0);
    const halfDiag = Math.hypot(480, 960) / 2;
    const leash = halfDiag * SPAWN_RULES.leash + SPAWN_RULES.margin + SPAWN_RULES.band;
    for (const e of s.enemies.active) {
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeLessThan(leash + 20);
    }
  });
});
