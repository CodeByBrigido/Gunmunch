import { describe, expect, it } from 'vitest';
import { FixedStepper } from '../src/core/GameLoop';

const STEP = 1 / 60;

describe('FixedStepper', () => {
  it('runs one step per 60 Hz frame and keeps alpha in [0, 1)', () => {
    const s = new FixedStepper(STEP);
    let total = 0;
    for (let i = 0; i < 600; i++) {
      total += s.advance(STEP);
      expect(s.alpha).toBeGreaterThanOrEqual(0);
      expect(s.alpha).toBeLessThan(1);
    }
    expect(total).toBeGreaterThanOrEqual(599);
    expect(total).toBeLessThanOrEqual(600);
  });

  it('is frame-rate independent: 120 Hz and 30 Hz simulate the same time', () => {
    const fast = new FixedStepper(STEP);
    const slow = new FixedStepper(STEP);
    let fastSteps = 0;
    let slowSteps = 0;
    for (let i = 0; i < 1200; i++) fastSteps += fast.advance(1 / 120);
    for (let i = 0; i < 300; i++) slowSteps += slow.advance(1 / 30);
    // 10 simulated seconds either way, within one step of rounding.
    expect(Math.abs(fastSteps - 600)).toBeLessThanOrEqual(1);
    expect(Math.abs(slowSteps - 600)).toBeLessThanOrEqual(1);
  });

  it('clamps long stalls instead of simulating them', () => {
    const s = new FixedStepper(STEP, 0.25, 100);
    // A 5-second stall (e.g. tab in background) only simulates 0.25 s.
    expect(s.advance(5)).toBe(15);
  });

  it('caps steps per frame and drops the backlog (no spiral of death)', () => {
    const s = new FixedStepper(STEP, 0.25, 5);
    expect(s.advance(0.25)).toBe(5);
    expect(s.alpha).toBe(0);
    expect(s.advance(STEP)).toBe(1);
  });

  it('ignores negative frame times and resets cleanly', () => {
    const s = new FixedStepper(STEP);
    expect(s.advance(-1)).toBe(0);
    s.advance(STEP * 0.5);
    s.reset();
    expect(s.alpha).toBe(0);
  });
});
