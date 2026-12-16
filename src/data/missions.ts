import type { BiomeDef } from './biomes';
import { ABANDONED_CITY } from './biomes';
import { GORGEMAW, type BossDef } from './bosses';
import type { ChallengeId } from './challenges';
import type { EnemyId } from './enemies';
import type { SpawnSegment } from './spawnTimeline';

/**
 * Timed mission beats. `rush` only announces (its spawn rates live in the
 * segments), `elite` spawns elites (the minibosses), `boss` spawns the boss.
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
  /** Elites spawned by an `elite` beat. Default 1. */
  count?: number;
  hpScale?: number;
}

/**
 * Heads-up timing: nothing is shown until 30 s before a beat; then a red
 * warning for 3 s, then a countdown chip until it starts.
 */
export const MISSION_WARNING = { leadTime: 30, warningDuration: 3 } as const;

export interface MissionDef {
  id: string;
  /** Full name for in-run screens. */
  name: string;
  /** Short title for the campaign list. */
  title: string;
  description: string;
  biome: BiomeDef;
  boss: BossDef;
  segments: readonly SpawnSegment[];
  events: readonly MissionEvent[];
  /** Modifiers used in Challenge mode (unlocked after the first clear). */
  challenges: readonly ChallengeId[];
  /** Survival missions (dungeons): win by lasting this many seconds. */
  surviveTime?: number;
  /** Campaign position, 0-based (map and stage), for labels like "3-5". */
  /** Enemy contact damage multiplier (campaign maps scale this). */
  enemyDamageMul?: number;
  map?: number;
  stage?: number;
}

export interface ChapterDef {
  id: string;
  name: string;
  missions: readonly MissionDef[];
}

/** "2-5": map and stage, 1-based. */
export function missionCode(m: Pick<MissionDef, 'map' | 'stage'>): string {
  return `${(m.map ?? 0) + 1}-${(m.stage ?? 0) + 1}`;
}

/**
 * Mission 1 — short and punchy (owner request): rush at 1:00, miniboss at
 * 2:00, mini rush at 3:00, boss at 4:00. Defeating the boss wins.
 */
export const MISSION_1: MissionDef = {
  id: 'city-01',
  map: 0,
  stage: 0,
  name: 'Abandoned City — Mission 1',
  title: 'Outskirts',
  description: 'The first streets past the barricade. Learn the swarm.',
  biome: ABANDONED_CITY,
  boss: GORGEMAW,
  challenges: ['swiftFoes', 'fragile'],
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

/** Mission 2 — runners everywhere, an elite pack, a tougher boss. */
export const MISSION_2: MissionDef = {
  id: 'city-02',
  map: 0,
  stage: 1,
  name: 'Abandoned City — Mission 2',
  title: 'Gridlock',
  description: 'Jammed highways full of fast movers. Keep running.',
  biome: ABANDONED_CITY,
  boss: GORGEMAW,
  challenges: ['toughFoes', 'swiftFoes'],
  segments: [
    { from: 0, to: 25, rate: 1.4, maxAlive: 30, weights: { husk: 2, skitter: 1 }, hpScale: 1.2 },
    { from: 25, to: 60, rate: 2.2, maxAlive: 55, weights: { husk: 2, skitter: 2 }, hpScale: 1.3 },
    // 1:00 runner rush
    { from: 60, to: 80, rate: 8, maxAlive: 120, weights: { skitter: 3, mite: 2 }, hpScale: 1.3 },
    { from: 80, to: 120, rate: 2.6, maxAlive: 80, weights: { husk: 2, skitter: 3, crusher: 0.8 }, hpScale: 1.5 },
    { from: 120, to: 180, rate: 3, maxAlive: 100, weights: { husk: 2, skitter: 3, crusher: 1, mite: 1 }, hpScale: 1.7 },
    // 3:00 elite pack + swarm
    { from: 180, to: 196, rate: 8, maxAlive: 130, weights: { mite: 4, skitter: 2 }, hpScale: 1.7 },
    { from: 196, to: 240, rate: 3.6, maxAlive: 130, weights: { husk: 2, skitter: 3, crusher: 1.5, mite: 1 }, hpScale: 2, eliteChance: 0.015 },
    { from: 240, to: Infinity, rate: 1.4, maxAlive: 40, weights: { husk: 1, skitter: 2, mite: 1 }, hpScale: 2.1 },
  ],
  events: [
    { at: 60, kind: 'rush', label: 'Runner rush', banner: 'Runners incoming!', warning: 'Runners are coming in 30 seconds!' },
    { at: 120, kind: 'elite', label: 'Elite', banner: 'Elite Crusher approaching', warning: 'An Elite Crusher appears in 30 seconds!', enemy: 'crusher', hpScale: 1.9 },
    { at: 180, kind: 'elite', label: 'Elite pack', banner: 'Elite Skitters!', warning: 'An elite pack appears in 30 seconds!', enemy: 'skitter', count: 3, hpScale: 2 },
    { at: 240, kind: 'boss', label: 'Boss', banner: 'BOSS — Gorgemaw', warning: 'The boss arrives in 30 seconds!', enemy: 'gorgemaw', hpScale: 1.35 },
  ],
};

/** Mission 3 — the heaviest pressure: double elites, frequent elites, strongest boss. */
export const MISSION_3: MissionDef = {
  id: 'city-03',
  map: 0,
  stage: 2,
  name: 'Abandoned City — Mission 3',
  title: 'Last Light',
  description: 'The nest at the heart of the city. Everything comes at once.',
  biome: ABANDONED_CITY,
  boss: GORGEMAW,
  challenges: ['eliteSurge', 'toughFoes'],
  segments: [
    { from: 0, to: 25, rate: 1.6, maxAlive: 35, weights: { husk: 3, skitter: 1 }, hpScale: 1.4 },
    { from: 25, to: 60, rate: 2.6, maxAlive: 60, weights: { husk: 2, skitter: 2, crusher: 0.5 }, hpScale: 1.5 },
    // 1:00 big swarm rush
    { from: 60, to: 82, rate: 10, maxAlive: 150, weights: { mite: 5, husk: 1 }, hpScale: 1.5 },
    { from: 82, to: 120, rate: 3, maxAlive: 90, weights: { husk: 2, skitter: 2, crusher: 1 }, hpScale: 1.8 },
    { from: 120, to: 180, rate: 3.4, maxAlive: 110, weights: { husk: 2, skitter: 2, crusher: 1.5, mite: 1 }, hpScale: 2, eliteChance: 0.012 },
    // 3:00 mixed rush
    { from: 180, to: 198, rate: 9, maxAlive: 150, weights: { skitter: 3, mite: 3, crusher: 0.5 }, hpScale: 2 },
    { from: 198, to: 240, rate: 4, maxAlive: 140, weights: { husk: 2, skitter: 2, crusher: 2, mite: 1 }, hpScale: 2.4, eliteChance: 0.02 },
    { from: 240, to: Infinity, rate: 1.6, maxAlive: 45, weights: { husk: 2, skitter: 1, mite: 1 }, hpScale: 2.5 },
  ],
  events: [
    { at: 60, kind: 'rush', label: 'Swarm rush', banner: 'Swarm rush!', warning: 'A huge swarm is coming in 30 seconds!' },
    { at: 120, kind: 'elite', label: 'Elites', banner: 'Two Elite Crushers!', warning: 'Two Elite Crushers appear in 30 seconds!', enemy: 'crusher', count: 2, hpScale: 2 },
    { at: 180, kind: 'rush', label: 'Rush', banner: 'Everything is coming!', warning: 'A mixed horde is coming in 30 seconds!' },
    { at: 240, kind: 'boss', label: 'Boss', banner: 'BOSS — Gorgemaw', warning: 'The boss arrives in 30 seconds!', enemy: 'gorgemaw', hpScale: 1.7 },
  ],
};

