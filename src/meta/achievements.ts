import { MAPS } from '../data/maps';
import type { SaveData } from '../persistence/SaveRepository';

/** Lifetime goals shown on the profile; each pays gems once. */
export interface AchievementDef {
  id: string;
  icon: string;
  label: string;
  target: number;
  gems: number;
  value: (s: Readonly<SaveData>) => number;
}

const mapCleared = (s: Readonly<SaveData>, n: number): number => {
  const map = MAPS[n - 1];
  return map && map.missions.every((m) => (s.missions[m.id]?.clears ?? 0) > 0) ? 1 : 0;
};

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'win1', icon: 'trophy', label: 'First victory', target: 1, gems: 20, value: (s) => s.stats.victories },
  { id: 'kills1k', icon: 'skull', label: 'Defeat 1,000 foes', target: 1000, gems: 30, value: (s) => s.stats.kills },
  { id: 'kills10k', icon: 'skull', label: 'Defeat 10,000 foes', target: 10000, gems: 80, value: (s) => s.stats.kills },
  { id: 'kills50k', icon: 'skull', label: 'Defeat 50,000 foes', target: 50000, gems: 200, value: (s) => s.stats.kills },
  { id: 'elites25', icon: 'crown', label: 'Defeat 25 elites', target: 25, gems: 40, value: (s) => s.stats.elites },
  { id: 'bosses5', icon: 'boss', label: 'Defeat 5 bosses', target: 5, gems: 50, value: (s) => s.stats.bosses },
  { id: 'bosses25', icon: 'boss', label: 'Defeat 25 bosses', target: 25, gems: 150, value: (s) => s.stats.bosses },
  { id: 'map1', icon: 'map', label: 'Clear map 1', target: 1, gems: 100, value: (s) => mapCleared(s, 1) },
  { id: 'map3', icon: 'map', label: 'Clear map 3', target: 1, gems: 200, value: (s) => mapCleared(s, 3) },
  { id: 'map5', icon: 'map', label: 'Clear map 5', target: 1, gems: 300, value: (s) => mapCleared(s, 5) },
  { id: 'map10', icon: 'map', label: 'Clear map 10', target: 1, gems: 1000, value: (s) => mapCleared(s, 10) },
  { id: 'lv10', icon: 'star', label: 'Reach level 10', target: 10, gems: 100, value: (s) => s.account.level },
  { id: 'lv25', icon: 'star', label: 'Reach level 25', target: 25, gems: 250, value: (s) => s.account.level },
  { id: 'fuse1', icon: 'up', label: 'Fuse an item', target: 1, gems: 30, value: (s) => s.stats.fusions },
  { id: 'mythic', icon: 'medal', label: 'Own a mythic item', target: 1, gems: 300, value: (s) => (s.gear.items.some((i) => i.rarity === 'mythic') ? 1 : 0) },
  { id: 'runs50', icon: 'play', label: 'Play 50 runs', target: 50, gems: 80, value: (s) => s.stats.runs },
  { id: 'ads10', icon: 'video', label: 'Watch 10 videos', target: 10, gems: 40, value: (s) => s.stats.ads },
];

export type AchievementState = 'progress' | 'ready' | 'claimed';

export function achievementState(a: AchievementDef, s: Readonly<SaveData>): AchievementState {
  if (s.profile.claimed[a.id]) return 'claimed';
  return a.value(s) >= a.target ? 'ready' : 'progress';
}

export function readyAchievements(s: Readonly<SaveData>): number {
  return ACHIEVEMENTS.filter((a) => achievementState(a, s) === 'ready').length;
}

/** Pays an achievement's gems once. */
export function claimAchievement(s: SaveData, id: string): number {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a || achievementState(a, s) !== 'ready') return 0;
  s.profile.claimed[id] = true;
  s.wallet.gems += a.gems;
  return a.gems;
}

/** Name rules: trimmed, 2–14 visible characters, letters/digits/space/_-. */
export function cleanName(raw: string): string | null {
  const name = raw.replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  return name.length >= 2 ? name : null;
}
