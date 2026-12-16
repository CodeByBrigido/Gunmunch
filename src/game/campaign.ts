import type { ChapterDef, MissionDef } from '../data/missions';
import type { SaveData } from '../persistence/SaveRepository';

export type MissionStatus = 'locked' | 'available' | 'cleared';

/** Mission N+1 unlocks when mission N is cleared. The first is always open. */
export function missionStatus(chapter: ChapterDef, index: number, save: Readonly<SaveData>): MissionStatus {
  const m = chapter.missions[index];
  if (!m) return 'locked';
  if ((save.missions[m.id]?.clears ?? 0) > 0) return 'cleared';
  if (index === 0 || save.unlockAll) return 'available';
  const prev = chapter.missions[index - 1]!;
  return (save.missions[prev.id]?.clears ?? 0) > 0 ? 'available' : 'locked';
}

/** Challenge mode opens after the mission's first clear. */
export function challengeUnlocked(mission: MissionDef, save: Readonly<SaveData>): boolean {
  return save.unlockAll || (save.missions[mission.id]?.clears ?? 0) > 0;
}
