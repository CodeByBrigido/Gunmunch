import type { ChapterDef, MissionDef } from '../data/missions';
import { emptyRecord, type MissionRecord, type SaveData } from '../persistence/SaveRepository';
import type { Rewards, RunReport } from './rewards';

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

/** Folds a finished run into the save: records, bests and the wallet. */
export function recordRun(save: SaveData, report: RunReport, rewards: Rewards): void {
  save.wallet.gold += rewards.gold;
  save.wallet.battleXp += rewards.battleXp;
  if (report.missionId === 'sandbox') return;
  const rec: MissionRecord = (save.missions[report.missionId] ??= emptyRecord());
  rec.bestKills = Math.max(rec.bestKills, report.kills);
  if (report.outcome !== 'victory') return;
  rec.clears++;
  if (report.challenge) rec.challengeClears++;
  if (rec.bestTime === 0 || report.time < rec.bestTime) rec.bestTime = report.time;
}
