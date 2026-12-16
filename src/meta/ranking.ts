import { Random } from '../core/Random';

/**
 * Weekly ranking. Until there is an online backend this is an offline
 * board: the player's best weekly score against rival squads generated
 * from the week (same week, same rivals). Score rewards kills, elites
 * and bosses.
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
  return r.kills + r.elitesKilled * 40 + (r.bossDefeated ? 400 : 0) + (r.outcome === 'victory' ? 200 : 0);
}

export function weeklyBoard(week: string, playerScore: number, playerLevel: number): RankEntry[] {
  let seed = 0;
  for (let i = 0; i < week.length; i++) seed = (seed * 31 + week.charCodeAt(i)) >>> 0;
  const rng = new Random(seed);
  const list: RankEntry[] = [];
  for (let i = 0; i < RANKING_SIZE - 1; i++) {
    const top = 1 - i / RANKING_SIZE;
    list.push({
      name: `${rng.pick(PREFIX)}${rng.pick(SUFFIX)}${rng.int(1, 99)}`,
      score: Math.round(300 + 4200 * top ** 1.8 * rng.range(0.85, 1.15)),
      level: Math.max(1, Math.round(4 + 26 * top * rng.range(0.7, 1.2))),
      isPlayer: false,
    });
  }
  list.push({ name: 'You', score: playerScore, level: playerLevel, isPlayer: true });
  list.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : 1));
  return list;
}

/** Gems for the final weekly position (paid when the week rolls over). */
export function rankReward(position: number): number {
  if (position === 1) return 300;
  if (position <= 3) return 200;
  if (position <= 10) return 100;
  return 30;
}
