import type { EnemyId } from './enemies';

/**
 * Boss tuning. Values with two entries are [phase 1, phase 2]; phase 2
 * starts below `phase2At` of max HP. Every attack is telegraphed first.
 */
export interface BossDef {
  enemy: EnemyId;
  /** Seconds of plain pursuit between attacks. */
  chaseTime: readonly [number, number];
  /** Beyond this distance the boss speeds up so it can't be outrun forever. */
  catchUpDistance: number;
  catchUpSpeedMul: number;
  phase2At: number;
  /** Telegraph durations are multiplied by this in phase 2. */
  phase2TelegraphMul: number;
  /** Pause after each attack (punish window). */
  recover: number;
  charge: { telegraph: number; speed: number; distance: number; width: number; damage: number };
  slam: { telegraph: number; radius: number; count: readonly [number, number]; spread: number; damage: number };
  volley: { telegraph: number; count: readonly [number, number]; speed: number; radius: number; damage: number; life: number };
}

export const GORGEMAW: BossDef = {
  enemy: 'gorgemaw',
  chaseTime: [2.4, 1.6],
  catchUpDistance: 520,
  catchUpSpeedMul: 2.6,
  phase2At: 0.5,
  phase2TelegraphMul: 0.8,
  recover: 0.8,
  charge: { telegraph: 0.95, speed: 560, distance: 460, width: 64, damage: 22 },
  slam: { telegraph: 1.1, radius: 68, count: [3, 5], spread: 120, damage: 20 },
  volley: { telegraph: 0.7, count: [12, 18], speed: 165, radius: 9, damage: 12, life: 4 },
};
