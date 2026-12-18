import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import { hash2, hashString, hashToUnit } from '../src/core/hash';

describe('Random', () => {
  it('produces the same sequence for the same seed', () => {
    const a = new Random(1234);
    const b = new Random(1234);
    for (let i = 0; i < 1000; i++) expect(a.nextUint32()).toBe(b.nextUint32());
  });

  it('produces different sequences for different seeds', () => {
    const a = new Random(1);
    const b = new Random(2);
    let same = 0;
    for (let i = 0; i < 100; i++) if (a.nextUint32() === b.nextUint32()) same++;
    expect(same).toBeLessThan(3);
  });

  it('keeps values in range and is roughly uniform', () => {
    const r = new Random(99);
    const buckets = new Array<number>(10).fill(0);
    for (let i = 0; i < 100_000; i++) {
      const v = r.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      buckets[Math.floor(v * 10)]!++;
    }
    for (const count of buckets) expect(Math.abs(count - 10_000)).toBeLessThan(500);
  });

  it('int() is inclusive on both ends', () => {
    const r = new Random(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = r.int(1, 4);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(4);
      seen.add(v);
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4]);
  });

  it('pick() throws on an empty array', () => {
    expect(() => new Random(1).pick([])).toThrow();
  });

  it('fork() gives a deterministic, independent stream', () => {
    const a = new Random(5).fork();
    const b = new Random(5).fork();
    expect(a.nextUint32()).toBe(b.nextUint32());
  });
});

describe('hash', () => {
  it('hash2 is stable and order-independent of calls', () => {
    const first = hash2(42, 3, -7);
    hash2(42, 100, 100);
    expect(hash2(42, 3, -7)).toBe(first);
  });

  it('hash2 differs between neighbouring cells and seeds', () => {
    const values = new Set<number>();
    for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) values.add(hash2(1, x, y));
    expect(values.size).toBe(21 * 21);
    expect(hash2(1, 0, 0)).not.toBe(hash2(2, 0, 0));
    expect(hash2(1, 1, 2)).not.toBe(hash2(1, 2, 1));
  });

  it('hashToUnit maps into [0, 1)', () => {
    expect(hashToUnit(0)).toBe(0);
    expect(hashToUnit(0xffffffff)).toBeLessThan(1);
  });

  it('hashString is stable', () => {
    expect(hashString('gunmunch')).toBe(hashString('gunmunch'));
    expect(hashString('a')).not.toBe(hashString('b'));
  });
});
