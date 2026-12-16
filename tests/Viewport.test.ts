import { describe, expect, it } from 'vitest';
import { computeViewScale } from '../src/rendering/Viewport';
import { damp } from '../src/core/math';

const OPTS = { targetVisibleArea: 1_000_000, minShortSideWorld: 600 };

describe('computeViewScale', () => {
  const screens: Array<[string, number, number]> = [
    ['phone portrait', 390, 844],
    ['phone landscape', 844, 390],
    ['tablet', 820, 1180],
    ['desktop 1080p', 1920, 1080],
    ['ultrawide', 3440, 1440],
  ];

  it.each(screens)('%s keeps visible area near target and short side >= minimum', (_n, w, h) => {
    const scale = computeViewScale(w, h, OPTS);
    const worldW = w / scale;
    const worldH = h / scale;
    expect(Math.min(worldW, worldH)).toBeGreaterThanOrEqual(OPTS.minShortSideWorld - 1e-6);
    // The area only grows above target when the short-side rule kicks in.
    expect(worldW * worldH).toBeGreaterThanOrEqual(OPTS.targetVisibleArea * 0.999);
  });

  it('gives a square screen exactly the target area', () => {
    const scale = computeViewScale(1000, 1000, OPTS);
    expect((1000 / scale) ** 2).toBeCloseTo(OPTS.targetVisibleArea, 3);
  });

  it('survives zero-sized screens', () => {
    expect(Number.isFinite(computeViewScale(0, 0, OPTS))).toBe(true);
  });
});

describe('damp', () => {
  it('converges the same way regardless of step size', () => {
    let a = 0;
    let b = 0;
    for (let i = 0; i < 60; i++) a = damp(a, 100, 5, 1 / 60);
    for (let i = 0; i < 240; i++) b = damp(b, 100, 5, 1 / 240);
    expect(a).toBeCloseTo(b, 6);
    expect(a).toBeGreaterThan(99);
  });
});
