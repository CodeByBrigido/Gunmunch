import type { BiomeDef } from '../data/biomes';
import { MAX_ENEMY_RADIUS } from '../data/enemies';
import { PICKUP_RULES } from '../data/pickups';
import { SPAWN_RULES, type SpawnSegment } from '../data/spawnTimeline';
import { WEAPONS, type WeaponId } from '../data/weapons';
import { EntityPool } from '../core/EntityPool';
import { EventBus } from '../core/EventBus';
import { Random } from '../core/Random';
import { SpatialGrid } from '../core/SpatialGrid';
import { WeaponInstance } from '../combat/weapons/WeaponInstance';
import { Camera } from './Camera';
import { Effect } from './entities/Effect';
import { Enemy } from './entities/Enemy';
import { Pickup } from './entities/Pickup';
import { Player } from './entities/Player';
import { Projectile } from './entities/Projectile';
import { ChunkManager } from './world/ChunkManager';

/** Everything needed to start a run. Loadouts, missions and modifiers extend this later. */
export interface RunConfig {
  seed: number;
  biome: BiomeDef;
  timeline: readonly SpawnSegment[];
  /** Weapons the player starts with (the loadout seam for survivors/equipment). */
  startingWeapons: readonly WeaponId[];
}

export interface RunEvents {
  enemyKilled: Enemy;
  playerDamaged: { amount: number };
  xpCollected: { value: number };
  playerDefeated: { time: number };
}

export interface RunStats {
  kills: number;
  xp: number;
  damageTaken: number;
  spawned: number;
  /** Spawns skipped because no valid point was found (debug). */
  spawnRejected: number;
  /** Enemies moved from far behind back to the spawn band (debug). */
  recycled: number;
}

export type RunOutcome = 'running' | 'defeat';

export const POOL_SIZES = {
  enemies: SPAWN_RULES.hardCap,
  projectiles: 400,
  pickups: PICKUP_RULES.maxXpCrystals + 20,
  effects: 96,
} as const;

/** All live state of one run. Dropping this object ends the run cleanly. */
export class RunState {
  readonly player = new Player();
  readonly camera = new Camera();
  readonly world: ChunkManager;
  readonly enemies = new EntityPool(POOL_SIZES.enemies, () => new Enemy());
  readonly projectiles = new EntityPool(POOL_SIZES.projectiles, () => new Projectile());
  readonly pickups = new EntityPool(POOL_SIZES.pickups, () => new Pickup());
  readonly effects = new EntityPool(POOL_SIZES.effects, () => new Effect());
  /** Broad phase over `enemies.active`, rebuilt every tick. */
  readonly enemyGrid = new SpatialGrid(64, POOL_SIZES.enemies);
  readonly weapons: WeaponInstance[];
  readonly events = new EventBus<RunEvents>();
  readonly stats: RunStats = { kills: 0, xp: 0, damageTaken: 0, spawned: 0, spawnRejected: 0, recycled: 0 };
  /** Independent random streams, so one system's rolls never shift another's. */
  readonly rng: { spawn: Random; combat: Random };
  readonly maxEnemyRadius = MAX_ENEMY_RADIUS;
  outcome: RunOutcome = 'running';
  /** Simulated seconds since the run started (stops while paused). */
  time = 0;
  ticks = 0;
  private uidCounter = 0;

  constructor(readonly config: RunConfig) {
    this.world = new ChunkManager(config.seed, config.biome);
    const root = new Random(config.seed);
    this.rng = { spawn: root.fork(), combat: root.fork() };
    this.weapons = config.startingWeapons.map((id) => new WeaponInstance(WEAPONS[id]));
  }

  nextUid(): number {
    return ++this.uidCounter;
  }
}
