import type { BiomeDef } from '../../data/biomes';
import type { Rect } from '../types';
import { CHUNK_SIZE } from './constants';
import { generateChunk, type Chunk, type SupplyCache } from './chunkGenerator';
import { circleOverlaps, type Obstacle } from './obstacles';

const KEY_OFFSET = 0x8000;
const KEY_STRIDE = 0x10000;

/** Unique numeric key for chunk coordinates in [-32768, 32767] (±16M world units). */
export function chunkKey(cx: number, cy: number): number {
  return (cx + KEY_OFFSET) * KEY_STRIDE + (cy + KEY_OFFSET);
}

export function worldToChunk(v: number): number {
  return Math.floor(v / CHUNK_SIZE);
}

/**
 * Streams world chunks around the camera. The world is unbounded:
 * chunks are generated on demand and dropped when far away, and a dropped
 * chunk regenerates identically if the player returns.
 */
export class ChunkManager {
  private readonly scratch: Obstacle[] = [];
  private readonly chunks = new Map<number, Chunk>();
  /** Obstacles smashed this run (by position), kept out when a chunk regenerates. */
  private readonly destroyed = new Set<string>();
  /** Total chunks generated since start (debug metric). */
  generatedCount = 0;

  constructor(
    readonly seed: number,
    readonly biome: BiomeDef,
    /** Max prefetch chunks generated per update, to avoid frame spikes. */
    private readonly prefetchBudget = 2,
    /** Chunks kept loaded beyond the view, in chunk units. */
    private readonly prefetchRing = 1,
    /** Chunks further than this ring beyond the view are evicted. */
    private readonly keepRing = 2,
  ) {}

  get loadedCount(): number {
    return this.chunks.size;
  }

  get(cx: number, cy: number): Chunk | undefined {
    return this.chunks.get(chunkKey(cx, cy));
  }

  /** Returns the chunk, generating it immediately if needed. */
  ensure(cx: number, cy: number): Chunk {
    const key = chunkKey(cx, cy);
    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = generateChunk(this.seed, cx, cy, this.biome);
      if (this.destroyed.size > 0) chunk.obstacles = chunk.obstacles.filter((o) => !this.destroyed.has(obstacleKey(o)));
      this.chunks.set(key, chunk);
      this.generatedCount++;
    }
    return chunk;
  }

  /**
   * Call once per tick with the camera's visible world rectangle.
   * Visible chunks are generated immediately; the prefetch ring is filled a
   * few chunks per call; far chunks are evicted.
   */
  update(view: Rect): void {
    const minCX = worldToChunk(view.minX);
    const maxCX = worldToChunk(view.maxX);
    const minCY = worldToChunk(view.minY);
    const maxCY = worldToChunk(view.maxY);

    for (let cy = minCY; cy <= maxCY; cy++) {
      for (let cx = minCX; cx <= maxCX; cx++) this.ensure(cx, cy);
    }

    let budget = this.prefetchBudget;
    const p = this.prefetchRing;
    for (let cy = minCY - p; cy <= maxCY + p && budget > 0; cy++) {
      for (let cx = minCX - p; cx <= maxCX + p && budget > 0; cx++) {
        if (!this.chunks.has(chunkKey(cx, cy))) {
          this.ensure(cx, cy);
          budget--;
        }
      }
    }

    const k = this.keepRing;
    for (const [key, c] of this.chunks) {
      if (c.cx < minCX - k || c.cx > maxCX + k || c.cy < minCY - k || c.cy > maxCY + k) {
        this.chunks.delete(key);
      }
    }
  }

  /** Removes an obstacle for the rest of the run (a boss walked through it). */
  destroyObstacle(o: Obstacle): void {
    this.destroyed.add(obstacleKey(o));
    const chunk = this.chunks.get(chunkKey(worldToChunk(o.x), worldToChunk(o.y)));
    if (chunk) chunk.obstacles = chunk.obstacles.filter((x) => x !== o);
  }

  /**
   * Collects obstacles whose chunk overlaps the circle's bounding box into
   * `out` (cleared first). Chunks are generated if missing, so collision is
   * always correct even before streaming catches up.
   */
  queryObstacles(x: number, y: number, r: number, out: Obstacle[]): Obstacle[] {
    out.length = 0;
    const minCX = worldToChunk(x - r);
    const maxCX = worldToChunk(x + r);
    const minCY = worldToChunk(y - r);
    const maxCY = worldToChunk(y + r);
    for (let cy = minCY; cy <= maxCY; cy++) {
      for (let cx = minCX; cx <= maxCX; cx++) {
        const obs = this.ensure(cx, cy).obstacles;
        for (let i = 0; i < obs.length; i++) out.push(obs[i] as Obstacle);
      }
    }
    return out;
  }

  /** Supply caches within `r` of (x, y), written into `out` (cleared). */
  cachesNear(x: number, y: number, r: number, out: SupplyCache[]): SupplyCache[] {
    out.length = 0;
    for (let cy = worldToChunk(y - r); cy <= worldToChunk(y + r); cy++) {
      for (let cx = worldToChunk(x - r); cx <= worldToChunk(x + r); cx++) {
        for (const c of this.ensure(cx, cy).caches) if ((c.x - x) ** 2 + (c.y - y) ** 2 <= r * r) out.push(c);
      }
    }
    return out;
  }

  /** True if a circle overlaps any obstacle (shots use this to stop at walls). */
  blocksCircle(x: number, y: number, r: number): boolean {
    const list = this.queryObstacles(x, y, r, this.scratch);
    for (let i = 0; i < list.length; i++) if (circleOverlaps(x, y, r, list[i] as Obstacle)) return true;
    return false;
  }

  /** Collects loaded chunks overlapping `view` into `out` (cleared first). */
  visibleChunks(view: Rect, out: Chunk[]): Chunk[] {
    out.length = 0;
    const minCX = worldToChunk(view.minX);
    const maxCX = worldToChunk(view.maxX);
    const minCY = worldToChunk(view.minY);
    const maxCY = worldToChunk(view.maxY);
    for (let cy = minCY; cy <= maxCY; cy++) {
      for (let cx = minCX; cx <= maxCX; cx++) {
        const c = this.chunks.get(chunkKey(cx, cy));
        if (c) out.push(c);
      }
    }
    return out;
  }
}

const obstacleKey = (o: Obstacle): string => `${Math.round(o.x)},${Math.round(o.y)}`;
