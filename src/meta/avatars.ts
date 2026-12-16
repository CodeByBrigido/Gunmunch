import type { SaveData } from '../persistence/SaveRepository';

/** What an avatar's unlock counts. */
export type AvatarGoal = 'none' | 'kills' | 'elites' | 'bosses' | 'wins' | 'gear' | 'talents' | 'opened' | 'bought';

/** Profile picture: a glyph on a coloured medallion, unlocked by a lifetime goal. */
export interface AvatarDef {
  id: string;
  name: string;
  icon: string;
  /** Medallion gradient (top, bottom). */
  colors: readonly [string, string];
  goal: AvatarGoal;
  target: number;
}

/** Icon shown next to the progress of each goal. */
export const GOAL_ICON: Record<AvatarGoal, string> = {
  none: 'user',
  kills: 'skull',
  elites: 'crown',
  bosses: 'boss',
  wins: 'trophy',
  gear: 'armor',
  talents: 'tree',
  opened: 'chest',
  bought: 'shop',
};

export const AVATARS: readonly AvatarDef[] = [
  { id: 'rookie', name: 'Rookie', icon: 'user', colors: ['#3b5866', '#1d2f38'], goal: 'none', target: 0 },
  { id: 'hunter', name: 'Hunter', icon: 'skull', colors: ['#6a7d86', '#2b3a42'], goal: 'kills', target: 500 },
  { id: 'reaper', name: 'Reaper', icon: 'skull', colors: ['#7d3b4a', '#2c1219'], goal: 'kills', target: 5000 },
  { id: 'inferno', name: 'Inferno', icon: 'flame', colors: ['#e0702e', '#5a1d0c'], goal: 'kills', target: 25000 },
  { id: 'sergeant', name: 'Sergeant', icon: 'crown', colors: ['#5d8a6a', '#1c3325'], goal: 'elites', target: 10 },
  { id: 'warlord', name: 'Warlord', icon: 'crown', colors: ['#f0b440', '#6b420f'], goal: 'elites', target: 100 },
  { id: 'bossbane', name: 'Bossbane', icon: 'boss', colors: ['#8a5cc4', '#2a1846'], goal: 'bosses', target: 3 },
  { id: 'titan', name: 'Titan', icon: 'boss', colors: ['#ff5d6c', '#4a0f1a'], goal: 'bosses', target: 30 },
  { id: 'victor', name: 'Victor', icon: 'trophy', colors: ['#d99c43', '#4c3016'], goal: 'wins', target: 5 },
  { id: 'champion', name: 'Champion', icon: 'star', colors: ['#ffe08a', '#a8661a'], goal: 'wins', target: 50 },
  { id: 'collector', name: 'Collector', icon: 'armor', colors: ['#5aa8e6', '#173550'], goal: 'gear', target: 20 },
  { id: 'hoarder', name: 'Hoarder', icon: 'shield', colors: ['#b071e8', '#33184f'], goal: 'gear', target: 100 },
  { id: 'scholar', name: 'Scholar', icon: 'tree', colors: ['#72c4a0', '#174536'], goal: 'talents', target: 10 },
  { id: 'sage', name: 'Sage', icon: 'bolt', colors: ['#7fe3ff', '#13465a'], goal: 'talents', target: 40 },
  { id: 'looter', name: 'Looter', icon: 'chest', colors: ['#c08a52', '#3e2612'], goal: 'opened', target: 25 },
  { id: 'raider', name: 'Raider', icon: 'gift', colors: ['#e86fa8', '#4a1430'], goal: 'opened', target: 150 },
  { id: 'patron', name: 'Patron', icon: 'gem', colors: ['#4fd1a5', '#0f3e33'], goal: 'bought', target: 10 },
  { id: 'tycoon', name: 'Tycoon', icon: 'coin', colors: ['#ffd45e', '#7a5210'], goal: 'bought', target: 50 },
];

export const DEFAULT_AVATAR = 'rookie';

export function goalValue(s: Readonly<SaveData>, goal: AvatarGoal): number {
  const st = s.stats;
  switch (goal) {
    case 'none':
      return 0;
    case 'kills':
      return st.kills;
    case 'elites':
      return st.elites;
    case 'bosses':
      return st.bosses;
    case 'wins':
      return st.victories;
    case 'gear':
      // Older saves did not count found items; what is in the bag is a floor.
      return Math.max(st.gearFound, s.gear.items.length);
    case 'talents':
      return Object.values(s.talents).reduce((a, b) => a + b, 0);
    case 'opened':
      return st.chestsOpened;
    case 'bought':
      return st.chestsBought;
  }
}

export function avatarUnlocked(s: Readonly<SaveData>, a: AvatarDef): boolean {
  return goalValue(s, a.goal) >= a.target;
}

export function findAvatar(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0]!;
}

/** The avatar in use (falls back to the default if the pick is not unlocked). */
export function currentAvatar(s: Readonly<SaveData>): AvatarDef {
  const a = findAvatar(s.profile.avatar);
  return avatarUnlocked(s, a) ? a : AVATARS[0]!;
}

/** Selects an unlocked avatar; returns false when locked or unknown. */
export function selectAvatar(s: SaveData, id: string): boolean {
  const a = AVATARS.find((x) => x.id === id);
  if (!a || !avatarUnlocked(s, a)) return false;
  s.profile.avatar = id;
  return true;
}

/** Unlocked avatars the player has not looked at yet (for the red dot). */
export function newAvatars(s: Readonly<SaveData>): number {
  return AVATARS.filter((a) => a.goal !== 'none' && avatarUnlocked(s, a) && !s.profile.seenAvatars.includes(a.id)).length;
}
