import { MISSION_WARNING, type MissionEvent } from '../data/missions';
import { formatTime } from './format';

export type MissionCue = { kind: 'none' } | { kind: 'warning'; text: string } | { kind: 'countdown'; text: string };

/**
 * What the HUD shows for the next mission beat at simulation time `time`:
 * nothing until 30 s before it, then a red warning for 3 s, then a countdown.
 */
export function missionCue(upcoming: MissionEvent | null, time: number): MissionCue {
  if (!upcoming) return { kind: 'none' };
  const lead = upcoming.at - time;
  const { leadTime, warningDuration } = MISSION_WARNING;
  if (lead > leadTime) return { kind: 'none' };
  if (lead > leadTime - warningDuration) return { kind: 'warning', text: upcoming.warning };
  const left = Math.max(0, Math.ceil(lead));
  return { kind: 'countdown', text: left > 0 ? `${upcoming.label} in ${formatTime(left)}` : `${upcoming.label} incoming!` };
}
