import type { BiomeDef, BiomeLook, Material, PropDef, PropId } from './biomes';
import { ABANDONED_CITY, CITY_LOOK } from './biomes';
import type { EnemyId } from './enemies';

/**
 * Map themes. Each of the 10 maps has a look (ground, roads, prop set,
 * enemy skin) and seven stages; every stage is a different scene built from
 * the theme (ground shade, which props dominate, density, roads).
 */
export interface ThemeDef {
  id: string;
  name: string;
  /** Hub card colours. */
  color: string;
  color2: string;
  icon: string;
  bossName: string;
  look: BiomeLook;
  roads: BiomeDef['roads'];
  props: readonly (readonly [PropId, number])[];
  /** Enemy mix bias: weights in this theme's spawn tables are multiplied by these. */
  bias: Partial<Record<EnemyId, number>>;
  stageNames: readonly [string, string, string, string, string, string, string];
}

const COLLIDERS: Record<PropId, Pick<PropDef, 'collider' | 'variants'>> = {
  carH: { collider: { shape: 'box', w: 84, h: 42 }, variants: 4 },
  carV: { collider: { shape: 'box', w: 42, h: 84 }, variants: 4 },
  barrierH: { collider: { shape: 'box', w: 76, h: 20 }, variants: 2 },
  barrierV: { collider: { shape: 'box', w: 20, h: 76 }, variants: 2 },
  crate: { collider: { shape: 'box', w: 34, h: 34 }, variants: 2 },
  rubble: { collider: { shape: 'circle', r: 24 }, variants: 3 },
  pillar: { collider: { shape: 'circle', r: 16 }, variants: 2 },
  tree: { collider: { shape: 'circle', r: 13 }, variants: 3 },
  ruin: { collider: { shape: 'box', w: 132, h: 96 }, variants: 2 },
  rock: { collider: { shape: 'circle', r: 22 }, variants: 3 },
  crystal: { collider: { shape: 'circle', r: 18 }, variants: 3 },
  pine: { collider: { shape: 'circle', r: 12 }, variants: 3 },
  cactus: { collider: { shape: 'circle', r: 11 }, variants: 3 },
  mushroom: { collider: { shape: 'circle', r: 17 }, variants: 3 },
  log: { collider: { shape: 'box', w: 86, h: 24 }, variants: 2 },
  barrel: { collider: { shape: 'circle', r: 13 }, variants: 3 },
  bones: { collider: { shape: 'circle', r: 18 }, variants: 2 },
  pool: { collider: { shape: 'circle', r: 30 }, variants: 2 },
  pod: { collider: { shape: 'circle', r: 15 }, variants: 3 },
  spire: { collider: { shape: 'circle', r: 15 }, variants: 3 },
};

const m = (main: string, dark: string, light: string): Material => ({ main, dark, light });

export const THEMES: readonly ThemeDef[] = [
  {
    id: 'city',
    name: 'Abandoned City',
    color: '#5e8f88',
    color2: '#2e3739',
    icon: 'battle',
    bossName: 'Gorgemaw',
    look: CITY_LOOK,
    roads: ABANDONED_CITY.roads,
    props: ABANDONED_CITY.props.map((p) => [p.id, p.weight] as const),
    bias: {},
    stageNames: ['Outskirts', 'Gridlock', 'Last Light', 'Overpass', 'Mall Ruins', 'Rail Yard', 'City Heart'],
  },
  {
    id: 'swamp',
    name: 'Toxic Bog',
    color: '#7fae4a',
    color2: '#233322',
    icon: 'flame',
    bossName: 'Bogmaw',
    look: {
      key: 'swamp',
      ground: '#37473a',
      speckLight: 'rgba(190, 230, 150, 0.06)',
      speckDark: 'rgba(8, 20, 10, 0.1)',
      road: '#5a4630',
      curb: '#33281c',
      lane: 'rgba(30, 20, 12, 0.55)',
      propTint: { hue: 30, sat: 0.85, bright: 0.85 },
      enemy: { tint: { hue: 95, sat: 0.9, bright: 0.95 }, accessory: { kind: 'spores', color: '#c6ec5c' } },
      materials: {
        mushroom: m('#9b5aa8', '#3d1f45', '#e8d6a0'),
        log: m('#5e4630', '#2c2016', '#7d6244'),
        pool: m('#7fbf3a', '#2f4a17', '#d6ff8a'),
        rock: m('#5d6d55', '#2c3628', '#7f9372'),
        barrel: m('#6f8a3a', '#2c3816', '#c6ec5c'),
      },
    },
    roads: { everyX: 5, everyY: 4, width: 70, wreckChance: 0 },
    props: [['mushroom', 3], ['log', 2], ['pool', 2], ['tree', 3], ['rock', 2], ['barrel', 1]],
    bias: { mite: 1.6, husk: 1.1 },
    stageNames: ['Mire Gate', 'Rot Fields', 'Sludge Pits', 'Drowned Grove', 'Spore Hollow', 'Leech Banks', 'Bog Throne'],
  },
  {
    id: 'desert',
    name: 'Scorched Dunes',
    color: '#e0a756',
    color2: '#5a4128',
    icon: 'coin',
    bossName: 'Dunejaw',
    look: {
      key: 'desert',
      ground: '#8a6e48',
      speckLight: 'rgba(255, 235, 190, 0.09)',
      speckDark: 'rgba(60, 40, 20, 0.1)',
      road: '#6d5537',
      curb: '#7c6342',
      lane: null,
      propTint: { hue: 22, sat: 0.75, bright: 1.15 },
      enemy: { tint: { hue: 28, sat: 0.85, bright: 1.1 }, accessory: { kind: 'horns', color: '#efe2c4' } },
      materials: {
        cactus: m('#5f8f4e', '#284021', '#9cc46f'),
        rock: m('#b08155', '#5e4026', '#d4a874'),
        bones: m('#efe2c4', '#7c6a4c', '#fffaf0'),
      },
    },
    roads: { everyX: 6, everyY: 5, width: 90, wreckChance: 0 },
    props: [['cactus', 3], ['rock', 3], ['bones', 2], ['ruin', 1], ['pillar', 2], ['crate', 1]],
    bias: { skitter: 1.6 },
    stageNames: ['Sun Road', 'Bone Flats', 'Mirage', 'Sandstone Maze', 'Dry Wells', 'Glass Dunes', 'Dune Crown'],
  },
  {
    id: 'tundra',
    name: 'Frozen Reach',
    color: '#9fd6ef',
    color2: '#36505e',
    icon: 'gem',
    bossName: 'Frostmaw',
    look: {
      key: 'tundra',
      ground: '#b9c7ce',
      speckLight: 'rgba(255, 255, 255, 0.18)',
      speckDark: 'rgba(60, 90, 110, 0.08)',
      road: '#7f8f99',
      curb: '#dfe8ec',
      lane: 'rgba(255, 255, 255, 0.55)',
      propTint: { hue: 180, sat: 0.35, bright: 1.25 },
      enemy: { tint: { hue: 185, sat: 0.75, bright: 1.1 }, accessory: { kind: 'frost', color: '#effaff' } },
      materials: {
        pine: m('#3f6b5c', '#1c3029', '#f4fbff'),
        rock: m('#8fa3ad', '#4a5c66', '#f4fbff'),
        crystal: m('#9fdcf5', '#3f7a96', '#f4fbff'),
      },
    },
    roads: { everyX: 4, everyY: 4, width: 110, wreckChance: 0.45 },
    props: [['pine', 4], ['rock', 2], ['crystal', 2], ['carH', 1], ['carV', 1], ['barrierH', 1], ['crate', 1]],
    bias: { crusher: 1.5 },
    stageNames: ['Snowline', 'White Pass', 'Ice Field', 'Frozen Lot', 'Pine Hollow', 'Glacier Gate', 'Frost Heart'],
  },
  {
    id: 'jungle',
    name: 'Verdant Ruins',
    color: '#4fbf6a',
    color2: '#1e3a24',
    icon: 'tree',
    bossName: 'Thornmaw',
    look: {
      key: 'jungle',
      ground: '#2e4a32',
      speckLight: 'rgba(170, 230, 150, 0.07)',
      speckDark: 'rgba(5, 20, 8, 0.12)',
      road: '#5b4b33',
      curb: '#3b3122',
      lane: null,
      propTint: { hue: 12, sat: 1.5, bright: 1.05 },
      enemy: { tint: { hue: 110, sat: 1.05, bright: 0.9 }, accessory: { kind: 'spores', color: '#f0d24a' } },
      materials: {
        log: m('#6b4f33', '#33241a', '#7da35a'),
        rock: m('#5d7058', '#2a3627', '#8cb46a'),
        mushroom: m('#d86a4a', '#5a2416', '#ffe2b0'),
      },
    },
    roads: { everyX: 5, everyY: 5, width: 80, wreckChance: 0 },
    props: [['tree', 5], ['log', 2], ['rock', 2], ['ruin', 1], ['mushroom', 1], ['pillar', 2]],
    bias: { husk: 1.3, skitter: 1.2 },
    stageNames: ['Vine Gate', 'Canopy Path', 'Lost Temple', 'Root Maze', 'Sunken Court', 'Monkey Steps', 'Thorn Altar'],
  },
  {
    id: 'scrap',
    name: 'Rust Yard',
    color: '#d0763e',
    color2: '#3d2c22',
    icon: 'recycle',
    bossName: 'Scrapmaw',
    look: {
      key: 'scrap',
      ground: '#4a4238',
      speckLight: 'rgba(230, 200, 160, 0.06)',
      speckDark: 'rgba(20, 12, 6, 0.12)',
      road: '#35312e',
      curb: '#6b5e4f',
      lane: 'rgba(230, 140, 60, 0.5)',
      propTint: { hue: -18, sat: 0.6, bright: 0.85 },
      enemy: { tint: { hue: 200, sat: 0.45, bright: 0.95 }, accessory: { kind: 'bolts', color: '#c4c2b8' } },
      materials: { barrel: m('#b4552f', '#4a1f10', '#e8a060') },
    },
    roads: { everyX: 3, everyY: 3, width: 110, wreckChance: 0.75 },
    props: [['barrel', 3], ['carH', 2], ['carV', 2], ['crate', 2], ['rubble', 2], ['barrierH', 1], ['barrierV', 1], ['pillar', 1]],
    bias: { crusher: 1.4, husk: 1.2 },
    stageNames: ['Gate 9', 'Crusher Lane', 'Oil Fields', 'Wreck Row', 'Smelter', 'Magnet Yard', 'Iron Pit'],
  },
  {
    id: 'caverns',
    name: 'Crystal Hollows',
    color: '#8f7cf0',
    color2: '#221d3a',
    icon: 'rune',
    bossName: 'Gemmaw',
    look: {
      key: 'caverns',
      ground: '#29263d',
      speckLight: 'rgba(170, 160, 255, 0.07)',
      speckDark: 'rgba(5, 3, 15, 0.14)',
      road: '#1f1c30',
      curb: '#3a3554',
      lane: 'rgba(120, 230, 255, 0.45)',
      propTint: { hue: 220, sat: 1, bright: 0.8 },
      enemy: { tint: { hue: 245, sat: 1.1, bright: 1 }, accessory: { kind: 'crystals', color: '#8ff0ff' } },
      materials: {
        crystal: m('#7c6cf0', '#2c2266', '#c8f6ff'),
        spire: m('#4a4466', '#1d1a2c', '#7f78a8'),
        rock: m('#3f3a58', '#1a1726', '#6c6590'),
        pool: m('#38c8e0', '#103a48', '#c8f6ff'),
        mushroom: m('#3ab8c8', '#0f3a42', '#c8f6ff'),
      },
    },
    roads: { everyX: 7, everyY: 7, width: 60, wreckChance: 0 },
    props: [['crystal', 4], ['spire', 3], ['rock', 2], ['pool', 1], ['mushroom', 2]],
    bias: { mite: 1.3, skitter: 1.3 },
    stageNames: ['Echo Mouth', 'Glow Tunnels', 'Prism Lake', 'Geode Hall', 'Dark Spires', 'Shard Falls', 'Heart Gem'],
  },
  {
    id: 'volcano',
    name: 'Ember Rift',
    color: '#f0603a',
    color2: '#2a1512',
    icon: 'flame',
    bossName: 'Magmaw',
    look: {
      key: 'volcano',
      ground: '#2f2523',
      speckLight: 'rgba(255, 150, 90, 0.06)',
      speckDark: 'rgba(5, 2, 2, 0.16)',
      road: '#1c1514',
      curb: '#3e2c26',
      lane: 'rgba(255, 110, 40, 0.65)',
      propTint: { hue: -8, sat: 0.55, bright: 0.65 },
      enemy: { tint: { hue: -15, sat: 1.25, bright: 0.85 }, accessory: { kind: 'embers', color: '#ff8a3a' } },
      materials: {
        rock: m('#3a302e', '#161110', '#5c4a44'),
        pool: m('#ff6a20', '#5a1a08', '#ffd060'),
        spire: m('#241c1c', '#0a0606', '#5a3a36'),
        bones: m('#d8c8b0', '#5c4c3c', '#fff0d8'),
        crystal: m('#e8452a', '#5a1208', '#ffc080'),
      },
    },
    roads: { everyX: 5, everyY: 4, width: 70, wreckChance: 0 },
    props: [['rock', 3], ['pool', 2], ['spire', 2], ['bones', 1], ['rubble', 2], ['crystal', 1]],
    bias: { crusher: 1.3, mite: 1.3 },
    stageNames: ['Ash Road', 'Cinder Steps', 'Lava Fork', 'Obsidian Field', 'Smoke Vents', 'Molten Bridge', 'Caldera'],
  },
  {
    id: 'harbor',
    name: 'Drowned Docks',
    color: '#3fa3b8',
    color2: '#1a2f36',
    icon: 'chest',
    bossName: 'Tidemaw',
    look: {
      key: 'harbor',
      ground: '#394b50',
      speckLight: 'rgba(180, 230, 240, 0.06)',
      speckDark: 'rgba(4, 14, 18, 0.12)',
      road: '#6e573f',
      curb: '#45362a',
      lane: 'rgba(40, 28, 18, 0.6)',
      propTint: { hue: 8, sat: 0.85, bright: 0.95 },
      enemy: { tint: { hue: 165, sat: 0.9, bright: 1 }, accessory: { kind: 'spores', color: '#e6dfc8' } },
      materials: {
        barrel: m('#3f6f80', '#16303a', '#c8d8d0'),
        log: m('#7a5c3e', '#382818', '#9a7a56'),
        rock: m('#4e6066', '#1f2a2e', '#8aa0a0'),
      },
    },
    roads: { everyX: 3, everyY: 4, width: 90, wreckChance: 0 },
    props: [['crate', 3], ['barrel', 3], ['log', 2], ['rock', 2], ['pillar', 2], ['ruin', 1]],
    bias: { skitter: 1.3, husk: 1.2 },
    stageNames: ['Pier 1', 'Fish Market', 'Container Bay', 'Lighthouse', 'Wreck Cove', 'Dry Dock', 'Abyss Pier'],
  },
  {
    id: 'hive',
    name: 'The Hive',
    color: '#e0559a',
    color2: '#2e1626',
    icon: 'skull',
    bossName: 'Broodmaw',
    look: {
      key: 'hive',
      ground: '#3b2935',
      speckLight: 'rgba(255, 170, 210, 0.06)',
      speckDark: 'rgba(15, 4, 10, 0.14)',
      road: '#55283f',
      curb: '#3f1d30',
      lane: 'rgba(240, 110, 170, 0.45)',
      propTint: { hue: 290, sat: 1.1, bright: 0.8 },
      enemy: { tint: { hue: 285, sat: 1.2, bright: 0.9 }, accessory: { kind: 'horns', color: '#2a1420' } },
      materials: {
        pod: m('#d88aa8', '#5a2238', '#fff0c8'),
        spire: m('#5a2a40', '#200a16', '#a8587c'),
        pool: m('#b8e04a', '#3a4a10', '#f0ffa0'),
        bones: m('#e8d0c8', '#6a4a48', '#fff4ee'),
        mushroom: m('#c84a6a', '#4a1424', '#ffc8d8'),
        rock: m('#4a2a3a', '#1a0a12', '#7a4a60'),
      },
    },
    roads: { everyX: 6, everyY: 5, width: 60, wreckChance: 0 },
    props: [['pod', 4], ['spire', 2], ['pool', 2], ['bones', 2], ['mushroom', 2], ['rock', 1]],
    bias: { mite: 1.5, crusher: 1.3, skitter: 1.2 },
    stageNames: ['Membrane', 'Egg Fields', 'Acid Veins', 'Brood Halls', 'Chitin Maze', 'Queen Path', 'Hive Core'],
  },
];

export const STAGES_PER_MAP = 7;

/** How each stage of a map differs: ground shade, dominant props, density, roads. */
const STAGE_SCENES: readonly {
  shade: number;
  focus: readonly number[];
  obstacles: readonly [number, number];
  roads: 'grid' | 'sparse' | 'none';
}[] = [
  { shade: 1, focus: [], obstacles: [3, 6], roads: 'grid' },
  { shade: 0.92, focus: [1, 2], obstacles: [4, 6], roads: 'sparse' },
  { shade: 1.07, focus: [2, 3], obstacles: [3, 6], roads: 'grid' },
  { shade: 0.88, focus: [3, 0], obstacles: [5, 7], roads: 'none' },
  { shade: 1.03, focus: [4, 1], obstacles: [4, 7], roads: 'sparse' },
  { shade: 0.95, focus: [0, 5], obstacles: [5, 8], roads: 'grid' },
  { shade: 0.82, focus: [1, 3], obstacles: [3, 6], roads: 'none' },
];

/** Multiplies a #rrggbb colour's channels (darker < 1 < lighter). */
export function shadeHex(hex: string, k: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = (v: number): string =>
    Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)))
      .toString(16)
      .padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

const cache = new Map<string, BiomeDef>();

/** The world for stage `stage` (0-based) of a theme. */
export function stageBiome(theme: ThemeDef, stage: number): BiomeDef {
  const key = `${theme.id}-${stage}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const scene = STAGE_SCENES[stage % STAGE_SCENES.length]!;
  if (theme.id === 'city' && stage === 0) {
    cache.set(key, ABANDONED_CITY);
    return ABANDONED_CITY;
  }
  const props: PropDef[] = theme.props.map(([id, weight], i) => ({
    id,
    weight: weight * (scene.focus.includes(i) ? 3 : 1),
    ...COLLIDERS[id],
  }));
  const base = theme.roads;
  const roads =
    scene.roads === 'grid'
      ? base
      : scene.roads === 'sparse'
        ? { ...base, everyX: base.everyX + 3, everyY: base.everyY + 3 }
        : { ...base, width: 0, wreckChance: 0 };
  const biome: BiomeDef = {
    ...ABANDONED_CITY,
    id: key,
    name: `${theme.name} — ${theme.stageNames[stage] ?? ''}`,
    obstaclesPerChunk: scene.obstacles,
    roads,
    props,
    look: { ...theme.look, key, ground: shadeHex(theme.look.ground, scene.shade) },
  };
  cache.set(key, biome);
  return biome;
}

export function findTheme(id: string): ThemeDef | undefined {
  return THEMES.find((t) => t.id === id);
}
