import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { ChunkManager, chunkKey } from '../src/game/world/ChunkManager';
import { generateChunk, mod } from '../src/game/world/chunkGenerator';
import { CHUNK_SIZE } from '../src/game/world/constants';
import { obstacleBounds, rectsOverlap } from '../src/game/world/obstacles';

const SEED = 12345;
const rect = () => ({ minX: 0, minY: 0, maxX: 0, maxY: 0 });

describe('generateChunk', () => {
  it('is deterministic for the same seed and coordinates', () => {
    expect(generateChunk(SEED, 3, -7, ABANDONED_CITY)).toEqual(generateChunk(SEED, 3, -7, ABANDONED_CITY));
  });

  it('does not depend on generation order', () => {
    const a = generateChunk(SEED, 5, 5, ABANDONED_CITY);
    for (let i = 0; i < 20; i++) generateChunk(SEED, i, -i, ABANDONED_CITY);
    expect(generateChunk(SEED, 5, 5, ABANDONED_CITY)).toEqual(a);
  });

  it('differs between seeds', () => {
    const a = generateChunk(1, 2, 2, ABANDONED_CITY);
    const b = generateChunk(2, 2, 2, ABANDONED_CITY);
    expect(a.obstacles).not.toEqual(b.obstacles);
  });

  it('keeps obstacles inside their chunk, apart by minGap, and off the start area', () => {
    for (let cy = -6; cy <= 6; cy++) {
      for (let cx = -6; cx <= 6; cx++) {
        const c = generateChunk(SEED, cx, cy, ABANDONED_CITY);
        const bounds = c.obstacles.map((o) => obstacleBounds(o, 0, rect()));
        for (const b of bounds) {
          expect(b.minX).toBeGreaterThanOrEqual(c.bounds.minX);
          expect(b.maxX).toBeLessThanOrEqual(c.bounds.maxX);
          expect(b.minY).toBeGreaterThanOrEqual(c.bounds.minY);
          expect(b.maxY).toBeLessThanOrEqual(c.bounds.maxY);
          const dx = Math.max(b.minX, 0, -b.maxX);
          const dy = Math.max(b.minY, 0, -b.maxY);
          expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(ABANDONED_CITY.startClearRadius);
        }
        const padded = c.obstacles.map((o) => obstacleBounds(o, ABANDONED_CITY.minGap / 2 - 1e-6, rect()));
        for (let i = 0; i < padded.length; i++) {
          for (let j = i + 1; j < padded.length; j++) {
            expect(rectsOverlap(padded[i]!, padded[j]!)).toBe(false);
          }
        }
      }
    }
  });

  it('only allows cars on roads', () => {
    for (let cy = -6; cy <= 6; cy++) {
      for (let cx = -6; cx <= 6; cx++) {
        const c = generateChunk(SEED, cx, cy, ABANDONED_CITY);
        for (const o of c.obstacles) {
          const b = obstacleBounds(o, 0, rect());
          const onRoad = (c.roadH && rectsOverlap(b, c.roadH)) || (c.roadV && rectsOverlap(b, c.roadV));
          if (onRoad) expect(['carH', 'carV']).toContain(o.prop);
        }
      }
    }
  });

  it('lays roads on a regular grid, including negative coordinates', () => {
    expect(mod(-3, 3)).toBe(0);
    expect(mod(-1, 4)).toBe(3);
    expect(generateChunk(SEED, 0, -3, ABANDONED_CITY).roadH).not.toBeNull();
    expect(generateChunk(SEED, -4, 1, ABANDONED_CITY).roadV).not.toBeNull();
    expect(generateChunk(SEED, 1, 1, ABANDONED_CITY).roadH).toBeNull();
  });
});

describe('ChunkManager', () => {
  it('gives unique keys to nearby chunks', () => {
    const keys = new Set<number>();
    for (let y = -50; y <= 50; y++) for (let x = -50; x <= 50; x++) keys.add(chunkKey(x, y));
    expect(keys.size).toBe(101 * 101);
  });

  it('loads every visible chunk immediately and keeps the loaded set bounded while travelling', () => {
    const m = new ChunkManager(SEED, ABANDONED_CITY);
    let maxLoaded = 0;
    for (let step = 0; step < 400; step++) {
      const x = step * 60; // travel ~24 000 units east
      const view = { minX: x - 240, maxX: x + 240, minY: -500, maxY: 500 };
      m.update(view);
      for (let cy = Math.floor(view.minY / CHUNK_SIZE); cy <= Math.floor(view.maxY / CHUNK_SIZE); cy++) {
        for (let cx = Math.floor(view.minX / CHUNK_SIZE); cx <= Math.floor(view.maxX / CHUNK_SIZE); cx++) {
          expect(m.get(cx, cy)).toBeDefined();
        }
      }
      maxLoaded = Math.max(maxLoaded, m.loadedCount);
    }
    expect(maxLoaded).toBeLessThanOrEqual(7 * 8);
    expect(m.generatedCount).toBeGreaterThan(100);
  });

  it('regenerates an evicted chunk identically', () => {
    const m = new ChunkManager(SEED, ABANDONED_CITY);
    const first = structuredClone(m.ensure(0, 0));
    m.update({ minX: 100_000, maxX: 100_500, minY: 0, maxY: 900 });
    expect(m.get(0, 0)).toBeUndefined();
    expect(m.ensure(0, 0)).toEqual(first);
  });
});
