import { ALL_STAGES, MAPS, type MapDef } from '../data/maps';
import type { ChapterDef, MissionDef } from '../data/missions';
import type { SaveData } from '../persistence/SaveRepository';

export type MissionStatus = 'locked' | 'available' | 'cleared';

const cleared = (save: Readonly<SaveData>, id: string): boolean => (save.missions[id]?.clears ?? 0) > 0;

/**
 * Stages unlock in play order across all maps: clearing a stage opens the
 * next one, and clearing a map's last stage opens the next map.
 */
export function stageStatus(m: MissionDef, save: Readonly<SaveData>): MissionStatus {
  if (cleared(save, m.id)) return 'cleared';
  const g = ALL_STAGES.findIndex((s) => s.id === m.id);
  if (g <= 0 || save.unlockAll) return 'available';
  return cleared(save, ALL_STAGES[g - 1]!.id) ? 'available' : 'locked';
}

export function missionStatus(chapter: ChapterDef, index: number, save: Readonly<SaveData>): MissionStatus {
  const m = chapter.missions[index];
  return m ? stageStatus(m, save) : 'locked';
}

export function mapUnlocked(map: MapDef, save: Readonly<SaveData>): boolean {
  return stageStatus(map.missions[0]!, save) !== 'locked';
}

export function mapClears(map: MapDef, save: Readonly<SaveData>): number {
  return map.missions.filter((m) => cleared(save, m.id)).length;
}

/** The furthest stage the player can play (first available, else the last one). */
export function frontierStage(save: Readonly<SaveData>): MissionDef {
  return ALL_STAGES.find((m) => stageStatus(m, save) === 'available') ?? ALL_STAGES[ALL_STAGES.length - 1]!;
}

export function mapOf(m: MissionDef): MapDef {
  return MAPS[m.map ?? 0]!;
}

/** Challenge mode opens after the mission's first clear. */
export function challengeUnlocked(mission: MissionDef, save: Readonly<SaveData>): boolean {
  return save.unlockAll || cleared(save, mission.id);
}

/** The stage the Battle tab shows: the one picked on the map, else the frontier. */
export function selectedStage(save: Readonly<SaveData>): MissionDef {
  const picked = ALL_STAGES.find((m) => m.id === save.selected);
  return picked && stageStatus(picked, save) !== 'locked' ? picked : frontierStage(save);
}
