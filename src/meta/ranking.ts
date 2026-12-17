import { Random } from '../core/Random';

/**
 * Weekly ranking. Until there is an online backend this is an offline
 * board: rival squads generated from the week (same week, same rivals).
 * Every run adds points (kills, elites, boss, victory) to the player's weekly
 * total. Rivals play too: each one has sessions spread over the week that add
 * a run's worth of points at a time, so the board moves one player at a
 * time. The leader ends each week between 5k and 11k points, so the top
 * stays reachable with steady play.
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
/** The last rival still ends the week with a few runs' worth. */
const FLOOR = 900;

/**
 * A rival's week as a list of play sessions: each adds one run's worth of
 * points (400–2200) at its own moment, so the board moves one player at a
 * time, the way real players do. `at` is the fraction of the week (0..1).
 */
export function rivalSessions(final: number, rng: Random): { at: number; points: number }[] {
  const out: { at: number; points: number }[] = [];
  let left = Math.round(final);
  const pace = rng.range(0.6, 1.5);
  // Most players show up early in the week; a few start late.
  const start = rng.chance(0.8) ? rng.range(0, 0.06) : rng.range(0.1, 0.35);
  while (left > 0) {
    const pts = left < 2600 ? left : Math.round(rng.range(400, 2200));
    out.push({ at: start + (1 - start) * rng.next() ** pace * 0.98, points: pts });
    left -= pts;
  }
  out.sort((a, b) => a.at - b.at);
  // The very first session lands at the start time, so nobody sits at 0 for days.
  if (out[0]) out[0].at = Math.min(out[0].at, start);
  return out;
}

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
    const final = i === 0 ? leader : (FLOOR + (leader - FLOOR) * top ** 2.2) * rng.range(0.85, 1);
    let name = rivalName(rng);
    while (used.has(name)) name = rivalName(rng);
    used.add(name);
    const sessions = rivalSessions(final, rng);
    let score = 0;
    for (const ss of sessions) if (ss.at <= t) score += ss.points;
    list.push({ name, score, level: Math.max(1, Math.round(4 + 26 * top * rng.range(0.7, 1.2))), isPlayer: false });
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
