import type { EnemyId } from './enemies';

/** Spawn pacing over run time. Missions (src/data/missions.ts) are built from these. */
export interface SpawnSegment {
  /** Start and end of the segment in run seconds (`to` = Infinity for the last). */
  from: number;
  to: number;
  /** Enemies spawned per second. */
  rate: number;
  /** Max enemies alive at once during this segment. */
  maxAlive: number;
  /** Weighted enemy table. */
  weights: Partial<Record<EnemyId, number>>;
  /** Multiplier on enemy max HP (difficulty scaling). Default 1. */
  hpScale?: number;
  /** Chance that a regular spawn is an Elite. Default 0. */
  eliteChance?: number;
}

/** Debug stress test: as many enemies as the cap allows, as fast as possible. */
export const STRESS_TIMELINE: readonly SpawnSegment[] = [
  { from: 0, to: Infinity, rate: 60, maxAlive: 400, weights: { husk: 1 } },
];

export const SPAWN_RULES = {
  /** Absolute cap on live enemies, whatever the timeline says. */
  hardCap: 450,
  /**
   * Global density multiplier on every segment's spawn rate and alive cap
   * (owner request: +20% enemies at every stage).
   */
  densityMul: 1.2,
  /** Spawn band starts this far outside the visible rectangle... */
  margin: 40,
  /** ...and extends this much further out. */
  band: 80,
  /** Chance a spawn is placed ahead of a moving player. */
  aheadBias: 0.6,
  /** Placement attempts before giving up on one spawn. */
  attempts: 8,
  /** Enemies further than (view half-diagonal × leash) get recycled ahead of the player. */
  leash: 1.5,
} as const;
