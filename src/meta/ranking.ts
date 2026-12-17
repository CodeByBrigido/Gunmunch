import { Random } from '../core/Random';

/**
 * Weekly ranking. Until there is an online backend this is an offline
 * board: rival squads generated from the week (same week, same rivals).
 * Every run adds points (kills, elites, boss, victory) to the player's weekly
 * total. Rivals climb during the week too, each at their own pace, so the
 * board moves every time it is opened. The leader ends each week somewhere
 * between 5k and 11k points, so the top stays reachable with steady play.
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
const FIRST = ['Lucas', 'Mia', 'Kenji', 'Sofia', 'Rafa', 'Ana', 'Leo', 'Yuki', 'Omar', 'Lena', 'Mateo', 'Nina', 'Igor', 'Chloe', 'Arjun', 'Bia', 'Tom', 'Zoe', 'Diego', 'Hana', 'Pedro', 'Elif', 'Max', 'Luna', 'Joao', 'Minh', 'Sven', 'Ivy', 'Kai', 'Noah'];
const TAGS = ['ShadowFox', 'NoScope', 'pixelqueen', 'BigMunch', 'LagMaster', 'sneakypeek', 'TurboTaco', 'CaptainNo', 'GhostBit', 'lilsniper', 'MrPotato', 'QuickDraw', 'BlueLlama', 'DankTank', 'sir_clicks', 'ToxicDuck', 'NightOwl', 'CrispyBacon', 'FlashBang', 'oddsocks'];

/** Varied rival names: tags, first names, made-up callsigns and default-style "Player1234". */
function rivalName(rng: Random): string {
  const digits = (): string => String(rng.int(1, rng.chance(0.5) ? 99 : 9999));
  switch (rng.int(0, 5)) {
    case 0:
      return `Player${rng.int(10000, 99999)}`;
    case 1:
      return rng.pick(FIRST);
    case 2:
      return `${rng.pick(FIRST)}${rng.pick(['', '_', '.'])}${digits()}`;
    case 3:
      return rng.pick(TAGS);
    case 4:
      return `${rng.pick(TAGS)}${digits()}`;
    default:
      return `${rng.pick(PREFIX)}${rng.pick(SUFFIX)}${rng.chance(0.5) ? digits() : ''}`;
  }
}

export function runScore(r: { kills: number; elitesKilled: number; bossDefeated: boolean; outcome: 'victory' | 'defeat' }): number {
  return r.kills * POINTS.kill + r.elitesKilled * POINTS.elite + (r.bossDefeated ? POINTS.boss : 0) + (r.outcome === 'victory' ? POINTS.victory : 0);
}

/** How many points each thing in a run is worth (shown on the board). */
export const POINTS = { kill: 1, elite: 40, boss: 400, victory: 200 } as const;

/** The leader's week-end total is drawn per week in this range; everyone else sits below. */
export const TOP_RANGE = [5000, 11000] as const;

export function weeklyBoard(week: string, playerScore: number, playerLevel: number, progress = 1): RankEntry[] {
  let seed = 0;
  for (let i = 0; i < week.length; i++) seed = (seed * 31 + week.charCodeAt(i)) >>> 0;
  const rng = new Random(seed);
  const leader = rng.range(TOP_RANGE[0], TOP_RANGE[1]);
  const t = Math.min(1, Math.max(0, progress));
  const used = new Set<string>();
  const list: RankEntry[] = [];
  for (let i = 0; i < RANKING_SIZE - 1; i++) {
    const top = 1 - i / (RANKING_SIZE - 1);
    const final = i === 0 ? leader : leader * (0.04 + 0.96 * top ** 2.2) * rng.range(0.85, 1);
    // Pace: some rivals rush early in the week, others finish late.
    const pace = rng.range(0.6, 1.6);
    let name = rivalName(rng);
    while (used.has(name)) name = rivalName(rng);
    used.add(name);
    list.push({
      name,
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
