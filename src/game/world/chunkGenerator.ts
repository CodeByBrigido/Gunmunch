import type { BiomeDef, DecalId, PropDef } from '../../data/biomes';
import { hash2 } from '../../core/hash';
import { Random } from '../../core/Random';
import type { Rect } from '../types';
import { CHUNK_SIZE } from './constants';
import { obstacleBounds, rectsOverlap, type Obstacle } from './obstacles';

export interface Decal {
  id: DecalId;
  variant: number;
  x: number;
  y: number;
}

/** A supply cache: opened by walking into it, drops a medkit, magnet or bomb. */
export interface SupplyCache {
  /** Unique per world position (stable across chunk regeneration). */
  id: number;
  x: number;
  y: number;
}

export const CACHE_RADIUS = 16;

export interface Chunk {
  cx: number;
  cy: number;
  /** World-space bounds of the chunk. */
  bounds: Rect;
  /** Road bands crossing this chunk (world space), if any. */
  roadH: Rect | null;
  roadV: Rect | null;
  obstacles: Obstacle[];
  decals: Decal[];
  caches: SupplyCache[];
}

/** Euclidean modulo, correct for negative chunk coordinates. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function pickWeighted<T extends { weight: number }>(rng: Random, items: readonly T[]): T {
  let total = 0;
  for (const it of items) total += it.weight;
  let roll = rng.next() * total;
  for (const it of items) {
    roll -= it.weight;
    if (roll < 0) return it;
  }
  return items[items.length - 1] as T;
}

function makeObstacle(def: PropDef, x: number, y: number, variant: number): Obstacle {
  const c = def.collider;
  return c.shape === 'circle'
    ? { shape: 'circle', x, y, r: c.r, hw: 0, hh: 0, prop: def.id, variant }
    : { shape: 'box', x, y, r: 0, hw: c.w / 2, hh: c.h / 2, prop: def.id, variant };
}

function halfExtents(def: PropDef): [number, number] {
  const c = def.collider;
  return c.shape === 'circle' ? [c.r, c.r] : [c.w / 2, c.h / 2];
}

/** Closest distance from the world origin to a rectangle. */
function distanceFromOrigin(r: Rect): number {
  const dx = Math.max(r.minX, 0, -r.maxX);
  const dy = Math.max(r.minY, 0, -r.maxY);
  return Math.hypot(dx, dy);
}

/**
 * Builds one chunk's static content. The result depends ONLY on
 * (seed, cx, cy, biome): visiting chunks in any order, or regenerating an
 * evicted chunk, always gives the same world.
 */
export function generateChunk(seed: number, cx: number, cy: number, biome: BiomeDef): Chunk {
  const rng = new Random(hash2(seed, cx, cy));
  const ox = cx * CHUNK_SIZE;
  const oy = cy * CHUNK_SIZE;
  const mid = CHUNK_SIZE / 2;
  const roads = biome.roads;
  const halfRoad = roads.width / 2;

  const roadH: Rect | null =
    roads.width > 0 && mod(cy, roads.everyY) === 0
      ? { minX: ox, maxX: ox + CHUNK_SIZE, minY: oy + mid - halfRoad, maxY: oy + mid + halfRoad }
      : null;
  const roadV: Rect | null =
    roads.width > 0 && mod(cx, roads.everyX) === 0
      ? { minX: ox + mid - halfRoad, maxX: ox + mid + halfRoad, minY: oy, maxY: oy + CHUNK_SIZE }
      : null;

  const obstacles: Obstacle[] = [];
  const placed: Rect[] = [];
  const halfGap = biome.minGap / 2;
  const scratch: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  const fits = (o: Obstacle, allowRoad: boolean): boolean => {
    const b = obstacleBounds(o, 0, scratch);
    // Colliders stay fully inside their own chunk (simplifies queries and streaming).
    if (b.minX < ox + 4 || b.maxX > ox + CHUNK_SIZE - 4) return false;
    if (b.minY < oy + 4 || b.maxY > oy + CHUNK_SIZE - 4) return false;
    if (distanceFromOrigin(b) < biome.startClearRadius) return false;
    const padded = obstacleBounds(o, halfGap, { minX: 0, minY: 0, maxX: 0, maxY: 0 });
    if (!allowRoad) {
      if (roadH && rectsOverlap(padded, roadH)) return false;
      if (roadV && rectsOverlap(padded, roadV)) return false;
    }
    for (const p of placed) if (rectsOverlap(padded, p)) return false;
    placed.push(padded);
    return true;
  };

  // 1. Wrecked cars along the roads, aligned with the lanes.
  const carH = biome.props.find((p) => p.id === 'carH');
  const carV = biome.props.find((p) => p.id === 'carV');
  if (roadH && carH && rng.chance(roads.wreckChance)) {
    const n = rng.int(1, 2);
    for (let i = 0; i < n; i++) {
      const lane = rng.chance(0.5) ? -halfRoad / 2 : halfRoad / 2;
      const o = makeObstacle(carH, ox + rng.range(60, CHUNK_SIZE - 60), oy + mid + lane, rng.int(0, carH.variants - 1));
      if (!fits(o, true)) continue;
      obstacles.push(o);
    }
  }
  if (roadV && carV && rng.chance(roads.wreckChance)) {
    const n = rng.int(1, 2);
    for (let i = 0; i < n; i++) {
      const lane = rng.chance(0.5) ? -halfRoad / 2 : halfRoad / 2;
      const o = makeObstacle(carV, ox + mid + lane, oy + rng.range(60, CHUNK_SIZE - 60), rng.int(0, carV.variants - 1));
      if (!fits(o, true)) continue;
      obstacles.push(o);
    }
  }

  // 2. Off-road props.
  const target = rng.int(biome.obstaclesPerChunk[0], biome.obstaclesPerChunk[1]);
  let added = 0;
  for (let attempt = 0; attempt < target * 12 && added < target; attempt++) {
    const def = pickWeighted(rng, biome.props);
    const [hx, hy] = halfExtents(def);
    const x = ox + rng.range(hx + 4, CHUNK_SIZE - hx - 4);
    const y = oy + rng.range(hy + 4, CHUNK_SIZE - hy - 4);
    const o = makeObstacle(def, x, y, rng.int(0, def.variants - 1));
    if (!fits(o, false)) continue;
    obstacles.push(o);
    added++;
  }

  // 3. Ground decals (purely visual, no collision).
  const decals: Decal[] = [];
  const decalCount = rng.int(biome.decalsPerChunk[0], biome.decalsPerChunk[1]);
  for (let i = 0; i < decalCount; i++) {
    const def = pickWeighted(rng, biome.decals);
    const x = ox + rng.range(8, CHUNK_SIZE - 8);
    const y = oy + rng.range(8, CHUNK_SIZE - 8);
    const variant = rng.int(0, def.variants - 1);
    if (!def.onRoad) {
      const onH = roadH && y > roadH.minY - 6 && y < roadH.maxY + 6;
      const onV = roadV && x > roadV.minX - 6 && x < roadV.maxX + 6;
      if (onH || onV) continue;
    }
    decals.push({ id: def.id, variant, x, y });
  }

  // 4. Supply cache (point of interest), clear of obstacles.
  const caches: SupplyCache[] = [];
  if (rng.chance(biome.cacheChance)) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const x = ox + rng.range(40, CHUNK_SIZE - 40);
      const y = oy + rng.range(40, CHUNK_SIZE - 40);
      const probe: Obstacle = { shape: 'circle', x, y, r: CACHE_RADIUS, hw: 0, hh: 0, prop: 'crate', variant: 0 };
      if (!fits(probe, true)) continue;
      caches.push({ id: ((cx + 32768) * 65536 + (cy + 32768)) * 4, x, y });
      break;
    }
  }

  return {
    cx,
    cy,
    bounds: { minX: ox, minY: oy, maxX: ox + CHUNK_SIZE, maxY: oy + CHUNK_SIZE },
    roadH,
    roadV,
    obstacles,
    decals,
    caches,
  };
}
