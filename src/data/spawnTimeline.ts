import type { EnemyId } from './enemies';

/**
 * Spawn pacing over run time. Phase 4 moves this into mission definitions;
 * the shape stays the same.
 */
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
}

export const PHASE2_TIMELINE: readonly SpawnSegment[] = [
  { from: 0, to: 45, rate: 0.8, maxAlive: 25, weights: { husk: 1 } },
  { from: 45, to: 120, rate: 1.5, maxAlive: 50, weights: { husk: 1 } },
  { from: 120, to: 240, rate: 2.5, maxAlive: 90, weights: { husk: 1 }, hpScale: 1.5 },
  { from: 240, to: Infinity, rate: 4, maxAlive: 150, weights: { husk: 1 }, hpScale: 2.2 },
];

/** Debug stress test: as many enemies as the cap allows, as fast as possible. */
export const STRESS_TIMELINE: readonly SpawnSegment[] = [
  { from: 0, to: Infinity, rate: 60, maxAlive: 400, weights: { husk: 1 } },
];

export const SPAWN_RULES = {
  /** Absolute cap on live enemies, whatever the timeline says. */
  hardCap: 450,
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
