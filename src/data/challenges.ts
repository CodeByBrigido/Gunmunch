import type { StatModifier } from '../combat/stats/StatBlock';

/**
 * Challenge modifiers: a cleared mission can be replayed in Challenge mode
 * with its modifiers on, for better rewards.
 */
export type ChallengeId = 'swiftFoes' | 'toughFoes' | 'eliteSurge' | 'fragile';

export interface ChallengeDef {
  id: ChallengeId;
  name: string;
  description: string;
  enemySpeedMul?: number;
  enemyHpMul?: number;
  /** Added to every segment's elite chance. */
  eliteChanceAdd?: number;
  /** Player stat changes (go through the normal StatBlock). */
  player?: readonly Omit<StatModifier, 'source'>[];
}

export const CHALLENGES: Record<ChallengeId, ChallengeDef> = {
  swiftFoes: { id: 'swiftFoes', name: 'Swift Foes', description: 'Enemies move 20% faster', enemySpeedMul: 1.2 },
  toughFoes: { id: 'toughFoes', name: 'Tough Foes', description: 'Enemies have 40% more HP', enemyHpMul: 1.4 },
  eliteSurge: { id: 'eliteSurge', name: 'Elite Surge', description: 'Elites appear far more often', eliteChanceAdd: 0.02 },
  fragile: {
    id: 'fragile',
    name: 'Fragile',
    description: '30% less max HP',
    player: [{ stat: 'maxHp', op: 'pct', value: -0.3 }],
  },
};

/** Reward multiplier for clearing or failing a mission in Challenge mode. */
export const CHALLENGE_REWARD_MUL = 1.5;
