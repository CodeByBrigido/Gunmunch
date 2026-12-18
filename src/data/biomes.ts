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
  | 'ruin'
  | 'rock'
  | 'crystal'
  | 'pine'
  | 'cactus'
  | 'mushroom'
  | 'log'
  | 'barrel'
  | 'bones'
  | 'pool'
  | 'pod'
  | 'spire';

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

/** Colour transform applied to a sprite when it is rasterised (hue in degrees). */
export interface Tint {
  hue: number;
  sat: number;
  bright: number;
}

/** Three colours a themed prop is drawn with. */
export interface Material {
  main: string;
  dark: string;
  light: string;
}

export type AccessoryKind = 'spores' | 'horns' | 'frost' | 'bolts' | 'crystals' | 'embers';

/** How a biome looks: pure data, read by the renderer. */
export interface BiomeLook {
  /** Cache key for the renderer's themed sprites. */
  key: string;
  ground: string;
  speckLight: string;
  speckDark: string;
  road: string;
  curb: string;
  /** Centre-line dashes (null = none). */
  lane: string | null;
  /** Recolours the shared city props and the ground decals. */
  propTint: Tint | null;
  /** Colours of the themed props (rock, crystal, ...). */
  materials: Partial<Record<PropId, Material>>;
  /** Enemy skin: recolour plus an accessory drawn on their backs. */
  enemy: { tint: Tint | null; accessory: { kind: AccessoryKind; color: string } | null };
}

export const CITY_LOOK: BiomeLook = {
  key: 'city',
  ground: '#3c4945',
  speckLight: 'rgba(200, 215, 195, 0.05)',
  speckDark: 'rgba(10, 18, 20, 0.08)',
  road: '#2e3739',
  curb: '#5a665f',
  lane: 'rgba(214, 168, 80, 0.55)',
  propTint: null,
  materials: {},
  enemy: { tint: null, accessory: null },
};

export interface BiomeDef {
  look: BiomeLook;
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
  look: CITY_LOOK,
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
