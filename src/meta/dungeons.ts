import { stageBiome, THEMES } from '../data/themes';
import { GORGEMAW } from '../data/bosses';
import type { MissionDef } from '../data/missions';
import type { Bundle } from './bundle';

export type DungeonId = 'goldVault' | 'runeMine' | 'armory';

export interface DungeonDef {
  id: DungeonId;
  name: string;
  icon: string;
  color: string;
  /** Map theme the dungeon is drawn with. */
  theme: string;
  /** Campaign mission whose clear opens this dungeon. */
  unlockMission: string;
  /** Reward for clearing stage `stage` (1-based). */
  reward: (stage: number) => Bundle;
}

export const DUNGEON_RULES = {
  keysPerDay: 2,
  videoKeysPerDay: 1,
  surviveTime: 120,
  maxStage: 30,
} as const;

export const DUNGEONS: readonly DungeonDef[] = [
  { id: 'goldVault', name: 'Gold Vault', icon: 'coin', color: '#d99c43', theme: 'desert', unlockMission: 'city-04', reward: (s) => ({ gold: 400 + 160 * (s - 1) }) },
  { id: 'runeMine', name: 'Rune Mine', icon: 'rune', color: '#5aa8e6', theme: 'caverns', unlockMission: 'swamp-05', reward: (s) => ({ runes: 8 + 3 * (s - 1) }) },
  {
    id: 'armory',
    name: 'Armory',
    icon: 'chest',
    color: '#b071e8',
    theme: 'scrap',
    unlockMission: 'desert-06',
    reward: (s) => ({ chest: { kind: s >= 8 ? 'elite' : 'basic', count: 1 + Math.floor(s / 4) } }),
  },
];

export function findDungeon(id: string): DungeonDef | undefined {
  return DUNGEONS.find((d) => d.id === id);
}

/**
 * A 2-minute survival run. Higher stages raise enemy HP and density; an
 * elite pack comes at 0:45 and 1:30.
 */
export function dungeonMission(d: DungeonDef, stage: number): MissionDef {
  const hp = 1.2 + 0.3 * (stage - 1);
  const dense = 1 + 0.05 * (stage - 1);
  const t = DUNGEON_RULES.surviveTime;
  return {
    id: `dungeon-${d.id}-${stage}`,
    name: `${d.name} ${stage}`,
    title: `${d.name} ${stage}`,
    description: '',
    biome: stageBiome(THEMES.find((t) => t.id === d.theme) ?? THEMES[0]!, (stage - 1) % 7),
    boss: GORGEMAW,
    challenges: [],
    surviveTime: t,
    segments: [
      { from: 0, to: 20, rate: 2.4 * dense, maxAlive: Math.round(50 * dense), weights: { husk: 2, skitter: 1 }, hpScale: hp },
      { from: 20, to: 45, rate: 4 * dense, maxAlive: Math.round(90 * dense), weights: { husk: 2, skitter: 2, mite: 2 }, hpScale: hp },
      { from: 45, to: 80, rate: 5 * dense, maxAlive: Math.round(110 * dense), weights: { husk: 2, skitter: 2, crusher: 1, mite: 2 }, hpScale: hp * 1.15 },
      { from: 80, to: Infinity, rate: 6.5 * dense, maxAlive: Math.round(140 * dense), weights: { husk: 2, skitter: 3, crusher: 1.5, mite: 3 }, hpScale: hp * 1.3, eliteChance: 0.01 },
    ],
    events: [
      { at: 45, kind: 'elite', label: 'Elites', banner: 'Elites!', warning: 'Elites in 30 seconds!', enemy: 'skitter', count: 2, hpScale: hp },
      { at: 90, kind: 'elite', label: 'Elite', banner: 'Elite Crusher!', warning: 'An Elite Crusher in 30 seconds!', enemy: 'crusher', hpScale: hp * 1.2 },
    ],
  };
}
