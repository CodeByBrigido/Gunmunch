import { Random } from '../core/Random';

/**
 * Weekly ranking. Until there is an online backend this is an offline
 * board: rival squads generated from the week (same week, same rivals).
 * Every run adds points (kills, elites, boss, victory) to the player's weekly
 * total. Rivals climb during the week too, each at their own pace, so the
 * board moves every time it is opened. Their totals scale gently with the
 * player's account level so the top stays reachable with steady play.
 */
export const RANKING_SIZE = 30;

export interface RankEntry {
  name: string;
  score: number;
  level: number;
  isPlayer: boolean;
}

const PREFIX = ['Rust', 'Neon', 'Grim', 'Volt', 'Ash', 'Iron', 'Echo', 'Night', 'Ember', 'Frost', 'Hex', 'Nova', 'Scrap', 'Sable', 'Drift'];
const SUFFIX = ['Fang', 'Byte', 'Raven', 'Spark', 'Wolf', 'Shade', 'Gunner', 'Rook', 'Viper', 'Moth', 'Brick', 'Comet', 'Jinx', 'Hawk'];

export function runScore(r: { kills: number; elitesKilled: number; bossDefeated: boolean; outcome: 'victory' | 'defeat' }): number {
  return r.kills * POINTS.kill + r.elitesKilled * POINTS.elite + (r.bossDefeated ? POINTS.boss : 0) + (r.outcome === 'victory' ? POINTS.victory : 0);
}

/** How many points each thing in a run is worth (shown on the board). */
export const POINTS = { kill: 1, elite: 40, boss: 400, victory: 200 } as const;

/** Rival week-end totals: #1 needs roughly 15 good runs, #10 about 5. */
const TOP_SCORE = 24000;
const LAST_SCORE = 900;

export function weeklyBoard(week: string, playerScore: number, playerLevel: number, progress = 1): RankEntry[] {
  let seed = 0;
  for (let i = 0; i < week.length; i++) seed = (seed * 31 + week.charCodeAt(i)) >>> 0;
  const rng = new Random(seed);
  const scale = Math.min(1.6, 0.6 + 0.045 * playerLevel);
  const t = Math.min(1, Math.max(0, progress));
  const list: RankEntry[] = [];
  for (let i = 0; i < RANKING_SIZE - 1; i++) {
    const top = 1 - i / (RANKING_SIZE - 1);
    const final = (LAST_SCORE + (TOP_SCORE - LAST_SCORE) * top ** 3.2) * rng.range(0.88, 1.12) * scale;
    // Pace: some rivals rush early in the week, others finish late.
    const pace = rng.range(0.6, 1.6);
    list.push({
      name: `${rng.pick(PREFIX)}${rng.pick(SUFFIX)}${rng.int(1, 99)}`,
      score: Math.round(final * t ** pace),
      level: Math.max(1, Math.round(4 + 26 * top * rng.range(0.7, 1.2))),
      isPlayer: false,
    });
  }
  list.push({ name: 'You', score: playerScore, level: playerLevel, isPlayer: true });
  list.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : 1));
  return list;
}

/** Gems for the final weekly position (paid when the week rolls over). Only the top 10 win. */
export function rankReward(position: number): number {
  if (position === 1) return 300;
  if (position <= 3) return 200;
  if (position <= 10) return 100;
  return 0;
}
