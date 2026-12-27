// Anonymous usage statistics (Firebase Analytics) in the Android app: how many players come back,
// how far they get and which videos they watch. Nothing in the browser, and nothing until
// android/app/google-services.json exists. See docs/MEASUREMENT.md.
import { registerPlugin } from '@capacitor/core';
import { isNative } from './native';

interface AnalyticsPlugin {
  setEnabled(options: { enabled: boolean }): Promise<void>;
  logEvent(options: { name: string; params?: Record<string, string | number> | undefined }): Promise<void>;
}

// Registered by hand: the package's own entry would bring the Firebase web SDK into the game.
const analytics = registerPlugin<AnalyticsPlugin>('FirebaseAnalytics');

/**
 * Called with the status of Google's consent service. Collection is off in the manifest; it goes on
 * only where the law asks for no consent first, and stays off everywhere else (Europe, the UK...).
 * Android remembers the answer, so an unknown status (offline) changes nothing.
 */
export function measureWhere(consent: string): void {
  if (!isNative() || consent === 'UNKNOWN') return;
  void analytics.setEnabled({ enabled: consent === 'NOT_REQUIRED' }).catch(() => undefined);
}

/** Logs an event. Android drops it while collection is off. Never put personal data in `params`. */
export function measure(name: string, params?: Record<string, string | number>): void {
  if (!isNative()) return;
  void analytics.logEvent({ name, params }).catch(() => undefined);
}

/** The end of a level, stage or run. `level` is the stage, wave or chapter reached, from 1. */
export const measureEnd = (mode: string, level: number, won: boolean): void =>
  measure('level_end', { mode, level, success: won ? 1 : 0 });

/** A rewarded video, watched to the end or not. Hands `watched` back, to sit in a promise chain. */
export function measureVideo(placement: string, watched: boolean): boolean {
  measure('rewarded_video', { placement, watched: watched ? 1 : 0 });
  return watched;
}
