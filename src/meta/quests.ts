import type { Bundle } from './bundle';

/** What runs (and the hub) count toward quests. */
export type QuestMetric = 'runs' | 'kills' | 'elites' | 'bosses' | 'victories' | 'ads' | 'dungeons' | 'caches' | 'upgrades';

export interface QuestDef {
  id: string;
  metric: QuestMetric;
  target: number;
  reward: Bundle;
  icon: string;
  /** Short label, e.g. "Defeat 300 foes". */
  label: string;
}

export const DAILY_QUESTS: readonly QuestDef[] = [
  { id: 'd-runs', metric: 'runs', target: 2, reward: { gold: 150 }, icon: 'play', label: 'Play 2 runs' },
  { id: 'd-kills', metric: 'kills', target: 400, reward: { gems: 10 }, icon: 'skull', label: 'Defeat 400 foes' },
  { id: 'd-elites', metric: 'elites', target: 3, reward: { runes: 5 }, icon: 'crown', label: 'Defeat 3 elites' },
  { id: 'd-caches', metric: 'caches', target: 3, reward: { gold: 120 }, icon: 'chest', label: 'Open 3 caches' },
  { id: 'd-dungeon', metric: 'dungeons', target: 1, reward: { gems: 10 }, icon: 'door', label: 'Clear a dungeon' },
  { id: 'd-ads', metric: 'ads', target: 2, reward: { gems: 15 }, icon: 'video', label: 'Watch 2 videos' },
];

export const WEEKLY_QUESTS: readonly QuestDef[] = [
  { id: 'w-runs', metric: 'runs', target: 15, reward: { gems: 60 }, icon: 'play', label: 'Play 15 runs' },
  { id: 'w-kills', metric: 'kills', target: 5000, reward: { gems: 80 }, icon: 'skull', label: 'Defeat 5,000 foes' },
  { id: 'w-bosses', metric: 'bosses', target: 3, reward: { chest: { kind: 'elite', count: 1 } }, icon: 'boss', label: 'Defeat 3 bosses' },
  { id: 'w-victories', metric: 'victories', target: 5, reward: { runes: 40 }, icon: 'trophy', label: 'Win 5 missions' },
  { id: 'w-dungeons', metric: 'dungeons', target: 7, reward: { gold: 2000 }, icon: 'door', label: 'Clear 7 dungeons' },
  { id: 'w-upgrades', metric: 'upgrades', target: 10, reward: { gems: 50 }, icon: 'up', label: 'Upgrade 10 times' },
];

export interface QuestProgress {
  progress: number;
  claimed: boolean;
}

export interface QuestBook {
  day: string;
  week: string;
  daily: Record<string, QuestProgress>;
  weekly: Record<string, QuestProgress>;
}

export function emptyQuestBook(day: string, week: string): QuestBook {
  return { day, week, daily: {}, weekly: {} };
}

/** Clears finished periods. Returns true if anything reset. */
export function refreshQuests(book: QuestBook, day: string, week: string): boolean {
  let changed = false;
  if (book.day !== day) {
    book.day = day;
    book.daily = {};
    changed = true;
  }
  if (book.week !== week) {
    book.week = week;
    book.weekly = {};
    changed = true;
  }
  return changed;
}

export function countQuest(book: QuestBook, metric: QuestMetric, amount: number): void {
  if (amount <= 0) return;
  for (const [list, store] of [
    [DAILY_QUESTS, book.daily],
    [WEEKLY_QUESTS, book.weekly],
  ] as const) {
    for (const q of list) {
      if (q.metric !== metric) continue;
      const p = (store[q.id] ??= { progress: 0, claimed: false });
      p.progress = Math.min(q.target, p.progress + amount);
    }
  }
}

export function questProgress(book: QuestBook, q: QuestDef, weekly: boolean): QuestProgress {
  return (weekly ? book.weekly : book.daily)[q.id] ?? { progress: 0, claimed: false };
}

/** Quests done but not yet claimed (for the red dot). */
export function claimableCount(book: QuestBook): number {
  let n = 0;
  for (const q of DAILY_QUESTS) {
    const p = questProgress(book, q, false);
    if (p.progress >= q.target && !p.claimed) n++;
  }
  for (const q of WEEKLY_QUESTS) {
    const p = questProgress(book, q, true);
    if (p.progress >= q.target && !p.claimed) n++;
  }
  return n;
}
