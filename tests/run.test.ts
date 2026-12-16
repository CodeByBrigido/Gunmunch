import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { PLAYER_BASE } from '../src/data/player';
import { Run } from '../src/game/Run';
import { circleOverlaps, type Obstacle } from '../src/game/world/obstacles';

const DT = 1 / 60;

function newRun(seed = 777): Run {
  // No spawns: these tests are about movement, camera and world only.
  const run = new Run({ seed, biome: ABANDONED_CITY, timeline: [], startingWeapons: [] });
  run.setViewSize(480, 1000);
  return run;
}

describe('Run: movement and camera', () => {
  it('reaches full speed equally in every direction', () => {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const run = newRun();
      const intent = { x: Math.cos(a), y: Math.sin(a) };
      for (let i = 0; i < 30; i++) run.tick(DT, intent);
      const p = run.state.player;
      // Start area is clear of obstacles, so speed is unobstructed here.
      expect(Math.hypot(p.vx, p.vy)).toBeCloseTo(PLAYER_BASE.moveSpeed, 0);
    }
  });

  it('clamps intents longer than 1', () => {
    const run = newRun();
    for (let i = 0; i < 30; i++) run.tick(DT, { x: 5, y: 5 });
    const p = run.state.player;
    expect(Math.hypot(p.vx, p.vy)).toBeLessThanOrEqual(PLAYER_BASE.moveSpeed + 1e-6);
  });

  it('stops when the stick is released', () => {
    const run = newRun();
    for (let i = 0; i < 30; i++) run.tick(DT, { x: 1, y: 0 });
    for (let i = 0; i < 60; i++) run.tick(DT, { x: 0, y: 0 });
    expect(Math.hypot(run.state.player.vx, run.state.player.vy)).toBeLessThan(1);
  });

  it('camera follows the player and settles on it', () => {
    const run = newRun();
    for (let i = 0; i < 60; i++) run.tick(DT, { x: 1, y: 0 });
    const { camera, player } = run.state;
    expect(camera.x).toBeLessThan(player.x);
    expect(player.x - camera.x).toBeLessThan(30);
    for (let i = 0; i < 120; i++) run.tick(DT, { x: 0, y: 0 });
    expect(Math.abs(camera.x - player.x)).toBeLessThan(0.5);
  });

  it('travels far through the endless world without ever ending up inside an obstacle', () => {
    const run = newRun();
    const nearby: Obstacle[] = [];
    let travelled = 0;
    let furthest = 0;
    // Five minutes of wandering in shifting directions.
    for (let i = 0; i < 60 * 300; i++) {
      const a = Math.sin(i / 400) * 2.5 + i / 2000;
      run.tick(DT, { x: Math.cos(a), y: Math.sin(a) });
      const p = run.state.player;
      travelled += Math.hypot(p.x - p.prevX, p.y - p.prevY);
      furthest = Math.max(furthest, Math.hypot(p.x, p.y));
      if (i % 10 === 0) {
        run.state.world.queryObstacles(p.x, p.y, p.radius, nearby);
        for (const o of nearby) expect(circleOverlaps(p.x, p.y, p.radius - 0.5, o)).toBe(false);
      }
    }
    // ~45 000 units at full speed; obstacles slow it a little.
    expect(travelled).toBeGreaterThan(35_000);
    expect(furthest).toBeGreaterThan(1500);
    expect(run.state.world.loadedCount).toBeLessThan(60);
  });

  it('is deterministic: same seed and inputs give the same position', () => {
    const a = newRun(9);
    const b = newRun(9);
    for (let i = 0; i < 600; i++) {
      const intent = { x: Math.cos(i / 50), y: Math.sin(i / 70) };
      a.tick(DT, intent);
      b.tick(DT, intent);
    }
    expect(a.state.player.x).toBe(b.state.player.x);
    expect(a.state.player.y).toBe(b.state.player.y);
  });
});
