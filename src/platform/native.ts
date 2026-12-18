/**
 * The thin layer between the game and the Android app (Capacitor). In a
 * browser every call here is a no-op or a web fallback, so the web build
 * and the single-file build behave exactly as before.
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { SplashScreen } from '@capacitor/splash-screen';

export const isNative = (): boolean => Capacitor.isNativePlatform();

export interface NativeHooks {
  /** Hardware back button. */
  back(): void;
  /** App sent to the background (true) or brought back (false). */
  hidden(hidden: boolean): void;
}

/** Wires the Android app events; call once the game is ready. */
export function initNative(hooks: NativeHooks): void {
  if (!isNative()) return;
  void App.addListener('backButton', () => hooks.back());
  void App.addListener('appStateChange', ({ isActive }) => hooks.hidden(!isActive));
  void SplashScreen.hide({ fadeOutDuration: 250 });
}

export function exitApp(): void {
  if (isNative()) void App.exitApp();
}

export type Buzz = 'tap' | 'light' | 'medium' | 'heavy' | 'success' | 'error';

/** Web fallback lengths (ms) for navigator.vibrate. */
const WEB: Record<Buzz, number | number[]> = {
  tap: 8,
  light: 15,
  medium: 30,
  heavy: 55,
  success: [20, 60, 40],
  error: [60, 40, 90],
};

let enabled = true;
let last = 0;

export function setHaptics(on: boolean): void {
  enabled = on;
}

/** A short vibration. Throttled so a big fight never turns into a constant buzz. */
export function buzz(kind: Buzz): void {
  if (!enabled) return;
  const now = performance.now();
  if (now - last < (kind === 'light' || kind === 'tap' ? 120 : 60)) return;
  last = now;
  if (isNative()) {
    if (kind === 'success' || kind === 'error') void Haptics.notification({ type: kind === 'success' ? NotificationType.Success : NotificationType.Error });
    else if (kind === 'tap') void Haptics.selectionChanged();
    else void Haptics.impact({ style: kind === 'light' ? ImpactStyle.Light : kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Heavy });
    return;
  }
  navigator.vibrate?.(WEB[kind]);
}
