import { describe, expect, it } from 'vitest';
import { circleOverlaps, pushCircleOut, type Obstacle } from '../src/game/world/obstacles';

const box: Obstacle = { shape: 'box', x: 0, y: 0, r: 0, hw: 50, hh: 20, prop: 'carH', variant: 0 };
const pillar: Obstacle = { shape: 'circle', x: 0, y: 0, r: 16, hw: 0, hh: 0, prop: 'pillar', variant: 0 };

describe('pushCircleOut', () => {
  it('pushes a circle out of a box face', () => {
    const p = { x: 10, y: 30 };
    expect(pushCircleOut(p, 18, box)).toBe(true);
    expect(p.y).toBeCloseTo(38, 6);
    expect(p.x).toBe(10);
    expect(circleOverlaps(p.x, p.y, 18 - 1e-6, box)).toBe(false);
  });

  it('pushes a circle out of a box corner diagonally', () => {
    const p = { x: 58, y: 28 };
    pushCircleOut(p, 18, box);
    expect(Math.hypot(p.x - 50, p.y - 20)).toBeCloseTo(18, 6);
  });

  it('ejects a centre that is inside the box through the nearest face', () => {
    const p = { x: 45, y: 0 };
    pushCircleOut(p, 18, box);
    expect(p.x).toBe(68);
  });

  it('pushes a circle out of a circle', () => {
    const p = { x: 20, y: 0 };
    pushCircleOut(p, 18, pillar);
    expect(p.x).toBeCloseTo(34, 6);
  });

  it('does nothing when not touching', () => {
    const p = { x: 200, y: 200 };
    expect(pushCircleOut(p, 18, box)).toBe(false);
    expect(p).toEqual({ x: 200, y: 200 });
  });

  it('keeps tangential motion: moving diagonally into a wall slides along it', () => {
    // Start touching the top face, move down-right. Y is blocked, X keeps going.
    const p = { x: 0, y: -38 };
    for (let i = 0; i < 10; i++) {
      p.x += 2;
      p.y += 2;
      pushCircleOut(p, 18, box);
    }
    expect(p.x).toBeCloseTo(20, 6);
    expect(p.y).toBeCloseTo(-38, 6);
  });
});
