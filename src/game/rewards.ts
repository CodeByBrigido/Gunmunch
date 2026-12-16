import { CHALLENGE_REWARD_MUL } from '../data/challenges';
import type { RunState } from './RunState';

/** What a finished run hands to the meta layer (saved once the hub exists). */
export interface RunReport {
  missionId: string;
  outcome: 'victory' | 'defeat';
  time: number;
  kills: number;
  elitesKilled: number;
  bossDefeated: boolean;
  level: number;
  /** Played in Challenge mode (rewards ×1.5). */
  challenge: boolean;
  /** Supply caches opened. */
  caches: number;
}

export interface Rewards {
  gold: number;
  battleXp: number;
}

export const REWARD_RULES = {
  goldPerKill: 1,
  goldPerElite: 15,
  goldBoss: 150,
  /** Gold per full 30 s survived. */
  goldPer30s: 5,
  /** Share of gold kept on defeat. */
  defeatGoldShare: 0.6,
  battleXpPerSecond: 1 / 6,
  battleXpPerLevel: 4,
  battleXpVictory: 60,
} as const;

export function buildRunReport(state: RunState): RunReport {
  return {
    missionId: state.config.mission?.id ?? 'sandbox',
    outcome: state.outcome === 'victory' ? 'victory' : 'defeat',
    time: state.time,
    kills: state.stats.kills,
    elitesKilled: state.stats.elitesKilled,
    bossDefeated: state.stats.bossesKilled > 0,
    level: state.progress.level,
    challenge: (state.config.challenges?.length ?? 0) > 0,
    caches: state.openedCaches.size,
  };
}

/** Pure reward formula: same report, same rewards. */
export function calculateRewards(r: RunReport): Rewards {
  const R = REWARD_RULES;
  let gold =
    r.kills * R.goldPerKill +
    r.elitesKilled * R.goldPerElite +
    (r.bossDefeated ? R.goldBoss : 0) +
    Math.floor(r.time / 30) * R.goldPer30s;
  if (r.outcome === 'defeat') gold = Math.floor(gold * R.defeatGoldShare);
  let battleXp =
    Math.floor(r.time * R.battleXpPerSecond) + r.level * R.battleXpPerLevel + (r.outcome === 'victory' ? R.battleXpVictory : 0);
  if (r.challenge) {
    gold = Math.floor(gold * CHALLENGE_REWARD_MUL);
    battleXp = Math.floor(battleXp * CHALLENGE_REWARD_MUL);
  }
  return { gold, battleXp };
}
