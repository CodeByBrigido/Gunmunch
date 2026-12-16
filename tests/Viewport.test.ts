import { describe, expect, it } from 'vitest';
import { computeViewScale } from '../src/rendering/Viewport';
import { damp } from '../src/core/math';

const OPTS = { worldWidth: 480, maxWorldHeight: 1100 };

describe('computeViewScale (portrait)', () => {
  const phones: Array<[string, number, number]> = [
    ['iPhone SE', 375, 667],
    ['iPhone 14 (browser chrome)', 390, 664],
    ['Pixel 7', 412, 839],
    ['tall Android', 360, 800],
    ['small tablet portrait', 744, 1133],
  ];

  it.each(phones)('%s shows exactly the configured world width', (_n, w, h) => {
    const scale = computeViewScale(w, h, OPTS);
    expect(w / scale).toBeCloseTo(OPTS.worldWidth, 6);
    expect(h / scale).toBeLessThanOrEqual(OPTS.maxWorldHeight + 1e-6);
  });

  it('caps the visible height on extremely tall screens', () => {
    const scale = computeViewScale(300, 1200, OPTS);
    expect(1200 / scale).toBeCloseTo(OPTS.maxWorldHeight, 6);
    expect(300 / scale).toBeLessThan(OPTS.worldWidth);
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
