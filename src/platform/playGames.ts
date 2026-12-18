/**
 * Google Play Games Services (Android app only): sign-in, the player's name
 * and cloud save in one Saved Game slot. The native side is
 * android/app/.../PlayGamesPlugin.java. In a browser nothing here is
 * available and the game keeps its simulated "cloud" (see SaveRepository).
 */
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface PgsPlayer {
  authenticated: boolean;
  playerId?: string;
  displayName?: string;
}

interface PlayGamesPlugin {
  status(): Promise<PgsPlayer>;
  signIn(): Promise<PgsPlayer>;
  load(): Promise<{ data: string | null }>;
  save(opts: { data: string; description?: string }): Promise<void>;
  unlockAchievement(opts: { id: string }): Promise<void>;
  submitScore(opts: { id: string; score: number }): Promise<void>;
  showAchievements(): Promise<void>;
  showLeaderboard(opts: { id: string }): Promise<void>;
}

const PlayGames = registerPlugin<PlayGamesPlugin>('PlayGames');

export const pgsAvailable = (): boolean => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('PlayGames');

const OFF: PgsPlayer = { authenticated: false };

/** Whether the player is signed in (the SDK tries automatically at launch). */
export async function pgsStatus(): Promise<PgsPlayer> {
  if (!pgsAvailable()) return OFF;
  try {
    return await PlayGames.status();
  } catch {
    return OFF;
  }
}

/** Manual sign-in (shows the Play Games dialog). */
export async function pgsSignIn(): Promise<PgsPlayer> {
  if (!pgsAvailable()) return OFF;
  try {
    return await PlayGames.signIn();
  } catch {
    return OFF;
  }
}

/** The cloud save as JSON text, null when empty; throws when it can't be read. */
export async function pgsLoad(): Promise<string | null> {
  return (await PlayGames.load()).data;
}

const SAVE_DELAY = 4000;
let pending: string | null = null;
let pendingDesc = 'Gunmunch';
let timer = 0;
let writing: Promise<void> = Promise.resolve();

/** Queues a cloud write; many saves in a row become one write a few seconds later. */
export function pgsQueueSave(json: string, description: string): void {
  if (!pgsAvailable()) return;
  pending = json;
  pendingDesc = description;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void pgsFlush(), SAVE_DELAY);
}

/** Writes the queued save now (app going to the background). */
export function pgsFlush(): Promise<void> {
  window.clearTimeout(timer);
  const data = pending;
  const description = pendingDesc;
  pending = null;
  if (data === null || !pgsAvailable()) return writing;
  writing = writing.then(() => PlayGames.save({ data, description })).catch(() => {
    // Offline or signed out: keep it for the next write.
    pending ??= data;
  });
  return writing;
}

export function pgsUnlock(id: string): void {
  if (pgsAvailable() && id) void PlayGames.unlockAchievement({ id }).catch(() => undefined);
}

export function pgsScore(id: string, score: number): void {
  if (pgsAvailable() && id) void PlayGames.submitScore({ id, score: Math.floor(score) }).catch(() => undefined);
}
