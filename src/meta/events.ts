import { isoWeek, msToNextWeek } from './time';

/** Week-long events, one active at a time, rotating every ISO week. */
export type EventId = 'goldRush' | 'xpSurge' | 'eliteHunt';

export interface EventDef {
  id: EventId;
  name: string;
  icon: string;
  color: string;
  /** Short effect line. */
  effect: string;
  goldMul: number;
  xpMul: number;
  /** Extra gems per elite killed. */
  gemsPerElite: number;
}

export const EVENTS: readonly EventDef[] = [
  { id: 'goldRush', name: 'Gold Rush', icon: 'coin', color: '#d99c43', effect: '+50% gold', goldMul: 1.5, xpMul: 1, gemsPerElite: 0 },
  { id: 'xpSurge', name: 'XP Surge', icon: 'star', color: '#72c4a0', effect: '+50% account XP', goldMul: 1, xpMul: 1.5, gemsPerElite: 0 },
  { id: 'eliteHunt', name: 'Elite Hunt', icon: 'crown', color: '#d95f54', effect: '+2 gems per elite', goldMul: 1, xpMul: 1, gemsPerElite: 2 },
];

export function activeEvent(now: Date = new Date()): EventDef {
  const w = isoWeek(now);
  return EVENTS[(w.year * 53 + w.week) % EVENTS.length]!;
}

export function nextEvent(now: Date = new Date()): EventDef {
  const i = EVENTS.indexOf(activeEvent(now));
  return EVENTS[(i + 1) % EVENTS.length]!;
}

export function eventTimeLeft(now: Date = new Date()): number {
  return msToNextWeek(now);
}
