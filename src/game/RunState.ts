import type { PetAbility, PetId } from '../data/pets';
import { PetState } from './systems/pet';
import type { WeaponBehavior } from '../data/weapons';
import type { BiomeDef } from '../data/biomes';
import { CHALLENGES, type ChallengeId } from '../data/challenges';
import { MAX_ENEMY_RADIUS } from '../data/enemies';
import type { MissionDef, MissionEvent } from '../data/missions';
import type { PassiveId } from '../data/passives';
import { PLAYER_BASE } from '../data/player';
import { xpToNextLevel } from '../data/xpCurve';
import { PICKUP_RULES } from '../data/pickups';
import { SPAWN_RULES, type SpawnSegment } from '../data/spawnTimeline';
import { WEAPONS, type WeaponId } from '../data/weapons';
import { EntityPool } from '../core/EntityPool';
import { EventBus } from '../core/EventBus';
import { Random } from '../core/Random';
import { SpatialGrid } from '../core/SpatialGrid';
import { StatBlock, type StatModifier } from '../combat/stats/StatBlock';
import type { UpgradeOption } from '../combat/upgrades/upgradePool';
import { WeaponInstance } from '../combat/weapons/WeaponInstance';
import { Camera } from './Camera';
import { Effect } from './entities/Effect';
import type { BossBrain } from './entities/BossBrain';
import { Enemy } from './entities/Enemy';
import { HostileShot } from './entities/HostileShot';
import { Pickup } from './entities/Pickup';
import { Player } from './entities/Player';
import { Projectile } from './entities/Projectile';
import type { Rect } from './types';
import { ChunkManager } from './world/ChunkManager';

/** Everything needed to start a run. Loadouts, missions and modifiers extend this later. */
export interface RunConfig {
  seed: number;
  biome: BiomeDef;
  timeline: readonly SpawnSegment[];
  /** Weapons the player starts with (the loadout seam for survivors/equipment). */
  startingWeapons: readonly WeaponId[];
  /** Permanent bonuses brought into the run (survivor, equipment, research later). */
  modifiers?: readonly StatModifier[];
  /** Mission beats (rushes, miniboss, boss). Without it the run is an endless sandbox. */
  mission?: MissionDef;
  /** Challenge mode modifiers (empty or absent = normal mode). */
  challenges?: readonly ChallengeId[];
  /** Companion pet that follows the hero. */
  pet?: { id: PetId; level: number } | null;
}

/** Enemy-side multipliers from challenge modifiers. */
export interface EnemyModifiers {
  hpMul: number;
  speedMul: number;
  eliteChanceAdd: number;
  /** Contact damage multiplier (later maps hit harder). */
  damageMul: number;
}

/** Run level progression (separate from any future account level). */
export interface RunProgress {
  level: number;
  /** XP gathered toward the next level. */
  xp: number;
  xpToNext: number;
  /** Level-ups earned but not yet chosen. */
  pendingLevelUps: number;
}

export interface RunEvents {
  enemyKilled: Enemy;
  /** A cooldown weapon fired (sound hook). */
  weaponFired: { behavior: WeaponBehavior; evolved: boolean };
  /** Any damage dealt to an enemy (sound hook; listeners must be cheap). */
  enemyHit: { crit: boolean };
  playerDamaged: { amount: number };
  xpCollected: { value: number };
  playerDefeated: { time: number };
  levelUp: { level: number };
  missionEvent: MissionEvent;
  bossPhase: { phase: 2 };
  bossDefeated: { time: number };
  cacheOpened: { drop: 'medkit' | 'magnet' | 'bomb' };
  bombUsed: { x: number; y: number };
  /** A boss walked through an obstacle and broke it. */
  obstacleSmashed: { x: number; y: number };
  /** The pet used its ability (sound hook). */
  petAbility: { ability: PetAbility };
  weaponEvolved: { id: string; name: string };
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
  elitesKilled: number;
  bossesKilled: number;
}

export type RunOutcome = 'running' | 'defeat' | 'victory';

export const POOL_SIZES = {
  enemies: SPAWN_RULES.hardCap,
  projectiles: 400,
  pickups: PICKUP_RULES.maxXpCrystals + 20,
  effects: 256,
  hostileShots: 120,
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
  readonly hostileShots = new EntityPool(POOL_SIZES.hostileShots, () => new HostileShot());
  /** The active boss, if one is on the field. */
  boss: BossBrain | null = null;
  /** Visible world rectangle this tick. Auto-aim only picks targets inside it. */
  readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  /** Broad phase over `enemies.active`, rebuilt every tick. */
  readonly enemyGrid = new SpatialGrid(64, POOL_SIZES.enemies);
  readonly weapons: WeaponInstance[];
  readonly passives = new Map<PassiveId, number>();
  readonly playerStats = new StatBlock({
    maxHp: PLAYER_BASE.maxHp,
    moveSpeed: PLAYER_BASE.moveSpeed,
    damage: 1,
    attackSpeed: 1,
    pickupRadius: PLAYER_BASE.pickupRadius,
    regen: PLAYER_BASE.regen,
    critChance: 0.05,
    critDamage: 1.5,
    defense: 0,
    attack: 0,
    xpGain: 1,
  });
  readonly progress: RunProgress = { level: 1, xp: 0, xpToNext: xpToNextLevel(1), pendingLevelUps: 0 };
  /** Cards currently offered. While non-null the simulation is paused. */
  offer: UpgradeOption[] | null = null;
  readonly events = new EventBus<RunEvents>();
  readonly stats: RunStats = { kills: 0, xp: 0, damageTaken: 0, spawned: 0, spawnRejected: 0, recycled: 0, elitesKilled: 0, bossesKilled: 0 };
  /** Independent random streams, so one system's rolls never shift another's. */
  readonly rng: { spawn: Random; combat: Random; upgrades: Random };
  readonly maxEnemyRadius = MAX_ENEMY_RADIUS;
  readonly enemyMods: EnemyModifiers = { hpMul: 1, speedMul: 1, eliteChanceAdd: 0, damageMul: 1 };
  /** Supply caches already opened this run (by cache id). */
  readonly openedCaches = new Set<number>();
  /** x, y pairs of enemies killed since the weapons last ran (death blasts). */
  readonly killQueue: number[] = [];
  /** Snapshot of killQueue taken at the start of the weapon update. */
  readonly lastKills: number[] = [];
  /** The companion, if one came along. */
  readonly pet: PetState | null;
  outcome: RunOutcome = 'running';
  /** Simulated seconds since the run started (stops while paused). */
  time = 0;
  ticks = 0;
  private uidCounter = 0;

  constructor(readonly config: RunConfig) {
    this.world = new ChunkManager(config.seed, config.biome);
    const root = new Random(config.seed);
    this.rng = { spawn: root.fork(), combat: root.fork(), upgrades: root.fork() };
    this.weapons = config.startingWeapons.map((id) => new WeaponInstance(WEAPONS[id]));
    for (const mod of config.modifiers ?? []) this.playerStats.add(mod);
    this.pet = config.pet ? new PetState(config.pet.id, config.pet.level) : null;
    this.enemyMods.damageMul = config.mission?.enemyDamageMul ?? 1;
    for (const id of config.challenges ?? []) {
      const c = CHALLENGES[id];
      this.enemyMods.hpMul *= c.enemyHpMul ?? 1;
      this.enemyMods.speedMul *= c.enemySpeedMul ?? 1;
      this.enemyMods.eliteChanceAdd += c.eliteChanceAdd ?? 0;
      for (const m of c.player ?? []) this.playerStats.add({ ...m, source: `challenge:${id}` });
    }
  }

  nextUid(): number {
    return ++this.uidCounter;
  }
}
