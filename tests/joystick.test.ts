import { describe, expect, it } from 'vitest';
import { DEFAULT_STICK, followBase, stickVector } from '../src/input/joystickMath';

const T = DEFAULT_STICK;

describe('stickVector', () => {
  it('returns zero inside the dead zone', () => {
    const v = stickVector(T.radius * T.deadZone * 0.9, 0, T, { x: 9, y: 9 });
    expect(v).toEqual({ x: 0, y: 0 });
  });

  it('reaches full magnitude at fullAt and never exceeds 1', () => {
    const out = { x: 0, y: 0 };
    stickVector(T.radius * T.fullAt, 0, T, out);
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(1, 6);
    stickVector(T.radius * 5, T.radius * 5, T, out);
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(1, 6);
  });

  it('gives equal magnitude in every direction (no faster diagonals)', () => {
    const out = { x: 0, y: 0 };
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      stickVector(Math.cos(a) * T.radius, Math.sin(a) * T.radius, T, out);
      expect(Math.hypot(out.x, out.y)).toBeCloseTo(1, 6);
      expect(Math.atan2(out.y, out.x)).toBeCloseTo(Math.atan2(Math.sin(a), Math.cos(a)), 6);
    }
  });

  it('ramps smoothly between dead zone and full speed', () => {
    const out = { x: 0, y: 0 };
    const mid = (T.deadZone + T.fullAt) / 2;
    stickVector(T.radius * mid, 0, T, out);
    expect(out.x).toBeGreaterThan(0.4);
    expect(out.x).toBeLessThan(0.6);
  });
});

describe('followBase', () => {
  it('drags the base so the finger stays on the ring', () => {
    const base = { x: 0, y: 0 };
    followBase(base, 200, 0, 56);
    expect(base.x).toBeCloseTo(144, 6);
    expect(base.y).toBe(0);
  });

  it('leaves the base alone inside the radius', () => {
    const base = { x: 10, y: 10 };
    followBase(base, 30, 30, 56);
    expect(base).toEqual({ x: 10, y: 10 });
  });
});
