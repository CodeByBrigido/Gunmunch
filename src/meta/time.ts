/** Local calendar keys for daily/weekly resets. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** ISO week number of a date (weeks start on Monday). */
export function isoWeek(d: Date = new Date()): { year: number; week: number } {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  return { year: t.getUTCFullYear(), week: Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7) };
}

export function weekKey(d: Date = new Date()): string {
  const w = isoWeek(d);
  return `${w.year}-W${String(w.week).padStart(2, '0')}`;
}

/** Milliseconds until the next local midnight. */
export function msToNextDay(d: Date = new Date()): number {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return next.getTime() - d.getTime();
}

/** Milliseconds until next Monday 00:00 local. */
export function msToNextWeek(d: Date = new Date()): number {
  const day = d.getDay() || 7;
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (8 - day));
  return next.getTime() - d.getTime();
}

/** Compact countdown: "5d 3h", "3h 12m", "12m 05s". */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m ${String(s % 60).padStart(2, '0')}s`;
}

/** How far through the current week (Monday 00:00 local) we are, 0..1. */
export function weekProgress(d: Date = new Date()): number {
  return 1 - msToNextWeek(d) / (7 * 86400000);
}
