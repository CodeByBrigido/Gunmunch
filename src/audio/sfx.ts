import type { PetAbility } from '../data/pets';
import type { WeaponBehavior } from '../data/weapons';
import { type AudioEngine, hz } from './engine';

/**
 * Sound effect recipes. Each one is a few synthesised voices; `v` is a small
 * random variation (0..1) so repeated sounds never feel copy-pasted.
 */
export type SfxId =
  | `shot:${WeaponBehavior}`
  /** The same shot fired by an evolved weapon: base sound + shimmer and sub. */
  | `evo:${WeaponBehavior}`
  /** A pet used its ability: a cute chirp plus the ability's own sound. */
  | `pet:${PetAbility}`
  | 'hit'
  | 'crit'
  | 'kill'
  | 'eliteKill'
  | 'hurt'
  | 'pickup'
  | 'levelUp'
  | 'ui'
  | 'spinTick'
  | 'spinLand'
  | 'reward'
  | 'chest'
  | 'boom'
  | 'smash'
  | 'warning'
  | 'bossHorn'
  | 'bossDown'
  | 'evolve'
  | 'victory'
  | 'defeat';

type Recipe = (e: AudioEngine, v: number, n: number) => void;

const SHOTS: Record<WeaponBehavior, Recipe> = {
  homingProjectile: (e, v) => e.tone({ freq: 1250 + v * 200, to: 420, dur: 0.09, vol: 0.16, type: 'square', cutoff: 3200 }),
  spreadShot: (e, v) => {
    e.noise({ dur: 0.16, vol: 0.32, filter: 'lowpass', freq: 2600 + v * 600, freqTo: 400 });
    e.tone({ freq: 140, to: 55, dur: 0.12, vol: 0.28, type: 'sine' });
  },
  orbit: (e, v) => e.tone({ freq: 660 + v * 80, to: 990, dur: 0.12, vol: 0.08, type: 'triangle' }),
  beam: (e, v) => {
    e.tone({ freq: 220 + v * 30, to: 880, dur: 0.22, vol: 0.12, type: 'sawtooth', cutoff: 2400 });
    e.tone({ freq: 1760, to: 1100, dur: 0.18, vol: 0.05, type: 'sine' });
  },
  deathBlast: (e, v) => e.noise({ dur: 0.22, vol: 0.22, freq: 900 + v * 300, freqTo: 120 }),
  aura: (e, v) => e.tone({ freq: 110 + v * 10, dur: 0.2, vol: 0.06, type: 'sawtooth', cutoff: 500 }),
  drones: (e, v) => e.tone({ freq: 1600 + v * 300, to: 900, dur: 0.05, vol: 0.07, type: 'square', cutoff: 4000 }),
  chain: (e, v) => {
    for (let i = 0; i < 3; i++) e.noise({ at: i * 0.025, dur: 0.05, vol: 0.18, filter: 'bandpass', freq: 3000 + v * 1500 - i * 500, q: 6 });
    e.tone({ freq: 2400, to: 600, dur: 0.1, vol: 0.06, type: 'square', cutoff: 5000 });
  },
  boomerang: (e, v) => e.noise({ dur: 0.3, vol: 0.14, filter: 'bandpass', freq: 500 + v * 100, freqTo: 2200, q: 3 }),
  mines: (e, v) => {
    e.tone({ freq: 900 + v * 100, dur: 0.04, vol: 0.12, type: 'square', cutoff: 3000 });
    e.tone({ at: 0.06, freq: 600, dur: 0.05, vol: 0.08, type: 'square', cutoff: 3000 });
  },
  nova: (e, v) => {
    e.noise({ dur: 0.45, vol: 0.2, filter: 'highpass', freq: 3500, freqTo: 7000 });
    for (let i = 0; i < 4; i++) e.tone({ at: i * 0.04, freq: hz(84 + [0, 3, 7, 10][i]! + Math.round(v * 2)), dur: 0.3, vol: 0.05, type: 'sine' });
  },
  missiles: (e, v) => {
    e.noise({ dur: 0.35, vol: 0.18, filter: 'bandpass', freq: 600 + v * 200, freqTo: 1800, q: 1.5 });
    e.tone({ freq: 200, to: 420, dur: 0.25, vol: 0.06, type: 'sawtooth', cutoff: 1200 });
  },
  strike: (e, v) => {
    e.noise({ dur: 0.08, vol: 0.4, filter: 'highpass', freq: 2500 });
    e.noise({ at: 0.03, dur: 0.6, vol: 0.32, freq: 700 + v * 200, freqTo: 80 });
    e.tone({ at: 0.03, freq: 70, to: 35, dur: 0.5, vol: 0.3 });
  },
};

/** Layer on top of every evolved shot: a bright fifth that sparkles and a deep thump. */
const EVO_LAYER: Recipe = (e, v) => {
  const root = 88 + Math.round(v * 3);
  e.tone({ freq: hz(root), to: hz(root + 12), dur: 0.14, vol: 0.05, type: 'sine' });
  e.tone({ at: 0.03, freq: hz(root + 7), to: hz(root + 19), dur: 0.14, vol: 0.04, type: 'sine' });
  e.tone({ freq: 90, to: 40, dur: 0.16, vol: 0.18, type: 'sine' });
};

const PET: Record<PetAbility, Recipe> = {
  zap: (e, v) => {
    e.tone({ freq: hz(84 + Math.round(v * 2)), to: hz(91), dur: 0.06, vol: 0.06, type: 'square', cutoff: 4000 });
    e.noise({ at: 0.03, dur: 0.08, vol: 0.12, filter: 'bandpass', freq: 3600, q: 5 });
  },
  heal: (e) => [79, 83, 86, 91].forEach((m, i) => e.tone({ at: i * 0.06, freq: hz(m), dur: 0.3, vol: 0.06, type: 'sine' })),
  fetch: (e, v) => {
    e.tone({ freq: hz(88), to: hz(95), dur: 0.08, vol: 0.06, type: 'triangle' });
    e.tone({ at: 0.09, freq: hz(91 + Math.round(v * 2)), to: hz(98), dur: 0.1, vol: 0.05, type: 'triangle' });
    e.noise({ dur: 0.35, vol: 0.06, filter: 'bandpass', freq: 3000, freqTo: 900, q: 2 });
  },
  fireball: (e, v) => {
    e.tone({ freq: hz(81), to: hz(86), dur: 0.06, vol: 0.05, type: 'triangle' });
    e.noise({ dur: 0.25, vol: 0.14, filter: 'lowpass', freq: 1400 + v * 300, freqTo: 500 });
  },
  chill: (e) => {
    e.noise({ dur: 0.3, vol: 0.12, filter: 'highpass', freq: 4000, freqTo: 7000 });
    [88, 95].forEach((m, i) => e.tone({ at: i * 0.05, freq: hz(m), dur: 0.2, vol: 0.04, type: 'sine' }));
  },
  charge: (e, v) => {
    e.tone({ freq: 220 + v * 30, to: 120, dur: 0.18, vol: 0.12, type: 'sawtooth', cutoff: 900 });
    e.noise({ dur: 0.25, vol: 0.12, filter: 'bandpass', freq: 600, freqTo: 1500, q: 1.5 });
  },
};

const RECIPES: Record<Exclude<SfxId, `shot:${string}` | `evo:${string}` | `pet:${string}`>, Recipe> = {
  hit: (e, v) => e.noise({ dur: 0.04, vol: 0.12, filter: 'bandpass', freq: 1400 + v * 900, q: 2 }),
  crit: (e, v) => {
    e.noise({ dur: 0.05, vol: 0.18, filter: 'bandpass', freq: 2600 + v * 600, q: 3 });
    e.tone({ freq: 1900 + v * 200, to: 2600, dur: 0.07, vol: 0.06, type: 'square', cutoff: 5000 });
  },
  kill: (e, v) => {
    e.tone({ freq: 380 + v * 160, to: 110, dur: 0.09, vol: 0.13, type: 'triangle' });
    e.noise({ dur: 0.07, vol: 0.1, freq: 1800, freqTo: 300 });
  },
  eliteKill: (e) => {
    e.tone({ freq: 160, to: 40, dur: 0.4, vol: 0.4 });
    e.noise({ dur: 0.35, vol: 0.3, freq: 1500, freqTo: 120 });
    e.tone({ at: 0.05, freq: hz(76), dur: 0.2, vol: 0.08, type: 'square', cutoff: 3000 });
    e.tone({ at: 0.12, freq: hz(83), dur: 0.25, vol: 0.08, type: 'square', cutoff: 3000 });
  },
  hurt: (e, v) => {
    e.tone({ freq: 210 - v * 30, to: 70, dur: 0.22, vol: 0.32, type: 'sawtooth', cutoff: 900 });
    e.noise({ dur: 0.12, vol: 0.2, freq: 900, freqTo: 200 });
  },
  // Rises in pitch while crystals keep coming in (n = streak).
  pickup: (e, _v, n) => e.tone({ freq: hz(79 + Math.min(n, 14)), to: hz(84 + Math.min(n, 14)), dur: 0.07, vol: 0.07, type: 'sine' }),
  levelUp: (e) => [72, 76, 79, 84, 88].forEach((m, i) => e.tone({ at: i * 0.06, freq: hz(m), dur: 0.28, vol: 0.12, type: 'triangle' })),
  ui: (e, v) => e.tone({ freq: 720 + v * 60, to: 1050, dur: 0.06, vol: 0.09, type: 'triangle' }),
  spinTick: (e, v) => e.tone({ freq: 1500 + v * 100, dur: 0.025, vol: 0.08, type: 'square', cutoff: 4500 }),
  spinLand: (e) => [79, 84, 88, 91].forEach((m, i) => e.tone({ at: i * 0.05, freq: hz(m), dur: 0.3, vol: 0.1, type: 'triangle' })),
  reward: (e) => {
    [84, 88, 91, 96].forEach((m, i) => e.tone({ at: i * 0.07, freq: hz(m), dur: 0.35, vol: 0.09, type: 'sine' }));
    e.noise({ dur: 0.5, vol: 0.05, filter: 'highpass', freq: 6000 });
  },
  chest: (e) => {
    e.tone({ freq: 90, to: 60, dur: 0.18, vol: 0.25, type: 'square', cutoff: 600 });
    [76, 83, 88].forEach((m, i) => e.tone({ at: 0.12 + i * 0.06, freq: hz(m), dur: 0.3, vol: 0.1, type: 'triangle' }));
  },
  boom: (e) => {
    e.tone({ freq: 120, to: 30, dur: 0.7, vol: 0.5 });
    e.noise({ dur: 0.8, vol: 0.45, freq: 1600, freqTo: 60 });
  },
  smash: (e, v) => {
    e.noise({ dur: 0.45, vol: 0.4, filter: 'lowpass', freq: 2200 + v * 600, freqTo: 150 });
    e.tone({ freq: 95, to: 38, dur: 0.35, vol: 0.4 });
    for (let i = 0; i < 3; i++) e.noise({ at: 0.06 + i * 0.05, dur: 0.06, vol: 0.12, filter: 'bandpass', freq: 1200 + i * 700, q: 4 });
  },
  warning: (e) => [0, 0.22].forEach((at) => e.tone({ at, freq: 880, to: 660, dur: 0.18, vol: 0.12, type: 'square', cutoff: 2500 })),
  bossHorn: (e) => {
    e.tone({ freq: hz(38), dur: 1.2, vol: 0.3, type: 'sawtooth', cutoff: 500, attack: 0.08 });
    e.tone({ freq: hz(45), dur: 1.2, vol: 0.2, type: 'sawtooth', cutoff: 600, attack: 0.08 });
    e.noise({ dur: 1, vol: 0.12, freq: 300, attack: 0.1 });
  },
  bossDown: (e) => {
    e.tone({ freq: 100, to: 25, dur: 1.2, vol: 0.5 });
    e.noise({ dur: 1.2, vol: 0.4, freq: 2000, freqTo: 50 });
    [72, 76, 79, 84].forEach((m, i) => e.tone({ at: 0.4 + i * 0.1, freq: hz(m), dur: 0.5, vol: 0.1, type: 'triangle' }));
  },
  evolve: (e) => {
    e.noise({ dur: 0.8, vol: 0.12, filter: 'bandpass', freq: 400, freqTo: 6000, q: 2 });
    [72, 79, 84, 91, 96].forEach((m, i) => e.tone({ at: 0.15 + i * 0.07, freq: hz(m), dur: 0.5, vol: 0.09, type: 'square', cutoff: 4000 }));
  },
  victory: (e) =>
    [
      [72, 0],
      [76, 0.14],
      [79, 0.28],
      [84, 0.42],
      [79, 0.62],
      [84, 0.76],
    ].forEach(([m, at]) => e.tone({ at: at!, freq: hz(m!), dur: 0.4, vol: 0.12, type: 'square', cutoff: 3500 })),
  defeat: (e) => [67, 63, 60, 55].forEach((m, i) => e.tone({ at: i * 0.22, freq: hz(m), dur: 0.45, vol: 0.12, type: 'triangle' })),
};

export function playSfx(e: AudioEngine, id: SfxId, v: number, n: number): void {
  if (id.startsWith('shot:')) SHOTS[id.slice(5) as WeaponBehavior]?.(e, v, n);
  else if (id.startsWith('pet:')) PET[id.slice(4) as PetAbility]?.(e, v, n);
  else if (id.startsWith('evo:')) {
    SHOTS[id.slice(4) as WeaponBehavior]?.(e, v, n);
    EVO_LAYER(e, v, n);
  }
  else RECIPES[id as keyof typeof RECIPES](e, v, n);
}

/** Minimum gap between two plays of the same effect (seconds). */
export function minGap(id: SfxId): number {
  if (id.startsWith('shot:') || id.startsWith('evo:')) return 0.07;
  switch (id) {
    case 'hit':
      return 0.05;
    case 'crit':
      return 0.08;
    case 'kill':
      return 0.04;
    case 'pickup':
      return 0.035;
    case 'spinTick':
      return 0.02;
    case 'hurt':
      return 0.15;
    case 'smash':
      return 0.12;
    default:
      return 0.03;
  }
}
