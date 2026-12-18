import { describe, expect, it } from 'vitest';
import { EntityPool, type Poolable } from '../src/core/EntityPool';
import { SpatialGrid } from '../src/core/SpatialGrid';
import { Random } from '../src/core/Random';

class Thing implements Poolable {
  poolSlot = -1;
  alive = true;
  id = 0;
}

describe('EntityPool', () => {
  it('acquires up to capacity, then returns null', () => {
    const pool = new EntityPool(3, () => new Thing());
    expect(pool.acquire()).not.toBeNull();
    expect(pool.acquire()).not.toBeNull();
    expect(pool.acquire()).not.toBeNull();
    expect(pool.acquire()).toBeNull();
    expect(pool.count).toBe(3);
  });

  it('swap-removes and keeps poolSlot consistent', () => {
    const pool = new EntityPool(5, () => new Thing());
    const items = [0, 1, 2, 3].map((i) => {
      const t = pool.acquire()!;
      t.id = i;
      return t;
    });
    pool.release(items[1]!);
    expect(pool.count).toBe(3);
    pool.active.forEach((t, i) => expect(t.poolSlot).toBe(i));
    expect(pool.active.map((t) => t.id).sort()).toEqual([0, 2, 3]);
    expect(items[1]!.poolSlot).toBe(-1);
  });

  it('reuses released objects without allocating', () => {
    const pool = new EntityPool(2, () => new Thing());
    const a = pool.acquire()!;
    pool.release(a);
    expect(pool.acquire()).toBe(a);
  });

  it('ignores double release', () => {
    const pool = new EntityPool(2, () => new Thing());
    const a = pool.acquire()!;
    pool.acquire();
    pool.release(a);
    pool.release(a);
    expect(pool.count).toBe(1);
  });

  it('releaseWhere removes exactly the matching items', () => {
    const pool = new EntityPool(10, () => new Thing());
    for (let i = 0; i < 10; i++) {
      const t = pool.acquire()!;
      t.id = i;
      t.alive = i % 3 !== 0;
    }
    pool.releaseWhere((t) => !t.alive);
    expect(pool.active.map((t) => t.id).sort((a, b) => a - b)).toEqual([1, 2, 4, 5, 7, 8]);
  });
});

describe('SpatialGrid', () => {
  it('finds exactly the points a brute-force search finds (including negative coordinates)', () => {
    const rng = new Random(3);
    const points = Array.from({ length: 400 }, () => ({ x: rng.range(-3000, 3000), y: rng.range(-3000, 3000) }));
    const grid = new SpatialGrid(64, 500);
    grid.build(points);
    const out = new Int32Array(500);
    for (let q = 0; q < 200; q++) {
      const x = rng.range(-3000, 3000);
      const y = rng.range(-3000, 3000);
      const r = rng.range(10, 300);
      const n = grid.query(x, y, r, out);
      const found = new Set<number>();
      for (let k = 0; k < n; k++) {
        const i = out[k]!;
        expect(found.has(i)).toBe(false); // no duplicates
        found.add(i);
      }
      points.forEach((p, i) => {
        if ((p.x - x) ** 2 + (p.y - y) ** 2 <= r * r) expect(found.has(i)).toBe(true);
      });
    }
  });

  it('returns nothing for an empty grid', () => {
    const grid = new SpatialGrid(64, 10);
    grid.build([]);
    expect(grid.query(0, 0, 100, new Int32Array(10))).toBe(0);
  });
});
