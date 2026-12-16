/**
 * Biome definitions: what the procedural world generator places in each chunk.
 * Pure data; the drawing for each prop lives in src/rendering/sprites.ts.
 */

export type PropId =
  | 'carH'
  | 'carV'
  | 'barrierH'
  | 'barrierV'
  | 'crate'
  | 'rubble'
  | 'pillar'
  | 'tree'
  | 'ruin';

export type DecalId = 'crack' | 'grass' | 'pebbles' | 'stain';

export type ColliderDef = { shape: 'circle'; r: number } | { shape: 'box'; w: number; h: number };

export interface PropDef {
  id: PropId;
  collider: ColliderDef;
  weight: number;
  /** Number of visual variants (colours, damage states). */
  variants: number;
}

export interface DecalDef {
  id: DecalId;
  weight: number;
  variants: number;
  /** Whether this decal may appear on road surfaces. */
  onRoad: boolean;
}

export interface BiomeDef {
  id: string;
  name: string;
  /** Obstacles placed off-road per chunk (inclusive range). */
  obstaclesPerChunk: readonly [number, number];
  decalsPerChunk: readonly [number, number];
  /** Minimum free space between obstacles, so the player (and later enemies) can pass. */
  minGap: number;
  /** No obstacles within this distance of the world origin, where runs start. */
  startClearRadius: number;
  roads: {
    /** A vertical road runs through every chunk column where cx % everyX === 0. */
    everyX: number;
    /** A horizontal road runs through every chunk row where cy % everyY === 0. */
    everyY: number;
    /** Asphalt width in world units. */
    width: number;
    /** Chance that a road segment in a chunk has wrecked cars on it. */
    wreckChance: number;
  };
  props: readonly PropDef[];
  decals: readonly DecalDef[];
  /** Chance that a chunk holds a supply cache (point of interest). */
  cacheChance: number;
}

export const ABANDONED_CITY: BiomeDef = {
  id: 'abandoned-city',
  name: 'Abandoned City',
  obstaclesPerChunk: [3, 6],
  decalsPerChunk: [14, 24],
  minGap: 56,
  startClearRadius: 240,
  cacheChance: 0.3,
  roads: { everyX: 4, everyY: 3, width: 120, wreckChance: 0.55 },
  props: [
    { id: 'carH', collider: { shape: 'box', w: 84, h: 42 }, weight: 3, variants: 4 },
    { id: 'carV', collider: { shape: 'box', w: 42, h: 84 }, weight: 3, variants: 4 },
    { id: 'barrierH', collider: { shape: 'box', w: 76, h: 20 }, weight: 2, variants: 2 },
    { id: 'barrierV', collider: { shape: 'box', w: 20, h: 76 }, weight: 2, variants: 2 },
    { id: 'crate', collider: { shape: 'box', w: 34, h: 34 }, weight: 3, variants: 2 },
    { id: 'rubble', collider: { shape: 'circle', r: 24 }, weight: 3, variants: 3 },
    { id: 'pillar', collider: { shape: 'circle', r: 16 }, weight: 2, variants: 2 },
    { id: 'tree', collider: { shape: 'circle', r: 13 }, weight: 3, variants: 3 },
    { id: 'ruin', collider: { shape: 'box', w: 132, h: 96 }, weight: 1, variants: 2 },
  ],
  decals: [
    { id: 'crack', weight: 4, variants: 3, onRoad: true },
    { id: 'grass', weight: 4, variants: 3, onRoad: false },
    { id: 'pebbles', weight: 3, variants: 2, onRoad: true },
    { id: 'stain', weight: 2, variants: 2, onRoad: true },
  ],
};
