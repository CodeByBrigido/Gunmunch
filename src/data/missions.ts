import type { BiomeDef } from './biomes';
import { ABANDONED_CITY } from './biomes';
import { GORGEMAW, type BossDef } from './bosses';
import type { EnemyId } from './enemies';
import type { SpawnSegment } from './spawnTimeline';

/**
 * Timed mission beats. `rush` only announces (its spawn rates live in the
 * segments), `elite` spawns one elite (the miniboss), `boss` spawns the boss.
 */
export interface MissionEvent {
  at: number;
  kind: 'rush' | 'elite' | 'boss';
  /** Short name for the HUD countdown, e.g. "Swarm rush". */
  label: string;
  /** Big announcement shown when it starts. */
  banner: string;
  /** Red heads-up shown `MISSION_WARNING.leadTime` seconds before it starts. */
  warning: string;
  enemy?: EnemyId;
  hpScale?: number;
}

/**
 * Heads-up timing: nothing is shown until 30 s before a beat; then a red
 * warning for 3 s, then a countdown chip until it starts.
 */
export const MISSION_WARNING = { leadTime: 30, warningDuration: 3 } as const;

export interface MissionDef {
  id: string;
  name: string;
  biome: BiomeDef;
  boss: BossDef;
  segments: readonly SpawnSegment[];
  events: readonly MissionEvent[];
}

/**
 * Mission 1 — short and punchy (owner request): rush at 1:00, miniboss at
 * 2:00, mini rush at 3:00, boss at 4:00. Defeating the boss wins.
 */
export const MISSION_1: MissionDef = {
  id: 'city-01',
  name: 'Abandoned City — Mission 1',
  biome: ABANDONED_CITY,
  boss: GORGEMAW,
  segments: [
    { from: 0, to: 25, rate: 1.1, maxAlive: 25, weights: { husk: 1 } },
    { from: 25, to: 60, rate: 1.8, maxAlive: 45, weights: { husk: 3, skitter: 1 } },
    // 1:00 swarm rush
    { from: 60, to: 80, rate: 8, maxAlive: 120, weights: { mite: 4, husk: 1 } },
    { from: 80, to: 120, rate: 2.2, maxAlive: 70, weights: { husk: 3, skitter: 2, crusher: 0.5 }, hpScale: 1.2 },
    // 2:00 miniboss arrives (event); pressure stays moderate
    { from: 120, to: 180, rate: 2.6, maxAlive: 90, weights: { husk: 3, skitter: 2, crusher: 1, mite: 1 }, hpScale: 1.4 },
    // 3:00 mini rush of runners and mites
    { from: 180, to: 196, rate: 7, maxAlive: 120, weights: { skitter: 4, mite: 2 }, hpScale: 1.4 },
    { from: 196, to: 240, rate: 3.2, maxAlive: 120, weights: { husk: 3, skitter: 2, crusher: 1.5, mite: 1 }, hpScale: 1.7, eliteChance: 0.012 },
    // 4:00 boss: a light trickle keeps XP flowing
    { from: 240, to: Infinity, rate: 1.2, maxAlive: 35, weights: { husk: 2, skitter: 1, mite: 1 }, hpScale: 1.8 },
  ],
  events: [
    { at: 60, kind: 'rush', label: 'Swarm rush', banner: 'Swarm rush!', warning: 'A swarm is coming in 30 seconds!' },
    { at: 120, kind: 'elite', label: 'Elite', banner: 'Elite Crusher approaching', warning: 'An Elite Crusher appears in 30 seconds!', enemy: 'crusher', hpScale: 1.6 },
    { at: 180, kind: 'rush', label: 'Rush', banner: 'Runners incoming!', warning: 'Runners are coming in 30 seconds!' },
    { at: 240, kind: 'boss', label: 'Boss', banner: 'BOSS — Gorgemaw', warning: 'The boss arrives in 30 seconds!', enemy: 'gorgemaw' },
  ],
};
