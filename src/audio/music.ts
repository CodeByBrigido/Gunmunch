import { Random } from '../core/Random';
import { type AudioEngine, hz } from './engine';

/**
 * Generative background music. A song is a small recipe (tempo, key, scale,
 * chord loop, drum and bass patterns, instruments); a seeded generator turns
 * it into a melody, and the sequencer plays it on 16th-note steps. Songs are
 * deterministic, so each map always sounds like itself.
 */
export interface Song {
  bpm: number;
  /** MIDI note of the key's root (bass octave). */
  root: number;
  scale: readonly number[];
  /** Scale degrees (0-based) of the chord loop, one per bar. */
  chords: readonly number[];
  kick: string;
  snare: string;
  hat: string;
  bass: string;
  lead: OscillatorType;
  pad: OscillatorType;
  /** Steps per arpeggio note: 0 = no arpeggio. */
  arp: number;
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PENTA = [0, 3, 5, 7, 10];
const HARMONIC = [0, 2, 3, 5, 7, 8, 11];

// Patterns: 16 steps per bar, 'x' = hit.
const FOUR = 'x...x...x...x...';
const BROKEN = 'x.....x...x.....';
const DRIVE = 'x..x..x.x..x..x.';
const BACK = '....x.......x...';
const OFF = '..x...x...x...x.';
const EIGHTS = 'x.x.x.x.x.x.x.x.';
const SIXTEENS = 'xxxxxxxxxxxxxxxx';

export const SONGS: Record<string, Song> = {
  lobby: { bpm: 96, root: 45, scale: DORIAN, chords: [0, 5, 3, 4], kick: BROKEN, snare: BACK, hat: OFF, bass: 'x.....x.x.......', lead: 'triangle', pad: 'sine', arp: 4 },
  city: { bpm: 122, root: 40, scale: MINOR, chords: [0, 5, 2, 6], kick: FOUR, snare: BACK, hat: OFF, bass: 'x.x.x.x.x.x.x.x.', lead: 'square', pad: 'sawtooth', arp: 2 },
  swamp: { bpm: 108, root: 38, scale: PHRYGIAN, chords: [0, 1, 0, 6], kick: BROKEN, snare: BACK, hat: '..x..x..x..x..x.', bass: 'x..x....x..x....', lead: 'triangle', pad: 'sawtooth', arp: 3 },
  desert: { bpm: 116, root: 43, scale: HARMONIC, chords: [0, 0, 5, 4], kick: DRIVE, snare: BACK, hat: EIGHTS, bass: 'x..x..x.x..x..x.', lead: 'square', pad: 'triangle', arp: 2 },
  tundra: { bpm: 100, root: 41, scale: MINOR, chords: [0, 5, 3, 6], kick: BROKEN, snare: BACK, hat: OFF, bass: 'x.......x.......', lead: 'sine', pad: 'triangle', arp: 4 },
  jungle: { bpm: 128, root: 42, scale: PENTA, chords: [0, 2, 3, 1], kick: DRIVE, snare: '....x..x....x...', hat: SIXTEENS, bass: 'x..x..x...x..x..', lead: 'triangle', pad: 'sine', arp: 2 },
  scrap: { bpm: 132, root: 40, scale: PHRYGIAN, chords: [0, 0, 1, 0], kick: FOUR, snare: BACK, hat: SIXTEENS, bass: 'x.xxx.x.x.xxx.x.', lead: 'sawtooth', pad: 'square', arp: 0 },
  caverns: { bpm: 92, root: 37, scale: HARMONIC, chords: [0, 5, 0, 4], kick: 'x.......x..x....', snare: BACK, hat: OFF, bass: 'x.......x.......', lead: 'sine', pad: 'sawtooth', arp: 4 },
  volcano: { bpm: 138, root: 39, scale: PHRYGIAN, chords: [0, 1, 5, 4], kick: DRIVE, snare: BACK, hat: SIXTEENS, bass: 'xxx.xxx.xxx.x.x.', lead: 'sawtooth', pad: 'sawtooth', arp: 2 },
  harbor: { bpm: 112, root: 44, scale: MAJOR, chords: [0, 4, 5, 3], kick: BROKEN, snare: BACK, hat: EIGHTS, bass: 'x...x.x.x...x.x.', lead: 'triangle', pad: 'triangle', arp: 2 },
  hive: { bpm: 126, root: 41, scale: DORIAN, chords: [0, 6, 5, 6], kick: FOUR, snare: '....x...x...x...', hat: SIXTEENS, bass: 'x.x..x.x.x..x.x.', lead: 'square', pad: 'sawtooth', arp: 1 },
};

export function songFor(id: string): Song {
  return SONGS[id] ?? SONGS.city!;
}

/** Scale degree to MIDI note (degrees past the scale wrap up an octave). */
export function degree(song: Song, d: number, octave = 0): number {
  const n = song.scale.length;
  const k = ((d % n) + n) % n;
  return song.root + song.scale[k]! + 12 * (octave + Math.floor(d / n));
}

/** A seeded 2-bar melody (32 steps): scale degrees or null for rests. */
export function melody(id: string, song: Song): (number | null)[] {
  let seed = 7;
  for (let i = 0; i < id.length; i++) seed = (seed * 33 + id.charCodeAt(i)) >>> 0;
  const rng = new Random(seed);
  const out: (number | null)[] = [];
  let d = rng.int(2, 4);
  for (let i = 0; i < 32; i++) {
    if (i % 2 === 1 && rng.chance(0.7)) {
      out.push(null);
      continue;
    }
    if (rng.chance(0.25)) {
      out.push(null);
      continue;
    }
    d = Math.max(0, Math.min(song.scale.length + 4, d + rng.int(-2, 2)));
    out.push(d);
  }
  return out;
}

/** Plays a song with a look-ahead scheduler; swap songs with `play()`. */
export class MusicPlayer {
  private song: Song | null = null;
  private songId = '';
  private lead: (number | null)[] = [];
  private bus: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private next = 0;
  /** 0 = normal, 1 = boss fight (busier drums, lead every bar). */
  intensity = 0;

  constructor(private readonly e: AudioEngine) {}

  get playing(): string {
    return this.songId;
  }

  play(id: string): void {
    if (id === this.songId && this.timer) return;
    this.stop();
    const ctx = this.e.ctx;
    if (!ctx || !this.e.musicBus) {
      this.songId = '';
      return;
    }
    this.songId = id;
    this.song = songFor(id);
    this.lead = melody(id, this.song);
    this.intensity = 0;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.2);
    bus.connect(this.e.musicBus);
    this.bus = bus;
    this.step = 0;
    this.next = ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 25);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const ctx = this.e.ctx;
    const bus = this.bus;
    if (ctx && bus) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), ctx.currentTime);
      bus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      setTimeout(() => bus.disconnect(), 700);
    }
    this.bus = null;
    this.songId = '';
  }

  private schedule(): void {
    const ctx = this.e.ctx;
    const song = this.song;
    if (!ctx || !song || !this.bus) return;
    if (ctx.state !== 'running') {
      this.next = ctx.currentTime + 0.1;
      return;
    }
    const stepDur = 60 / (song.bpm * (this.intensity ? 1.08 : 1)) / 4;
    while (this.next < ctx.currentTime + 0.15) {
      this.playStep(song, this.step, this.next - ctx.currentTime, stepDur);
      this.step++;
      this.next += stepDur;
    }
  }

  private playStep(song: Song, step: number, at: number, sd: number): void {
    const e = this.e;
    const bus = this.bus!;
    const s = step % 16;
    const bar = Math.floor(step / 16);
    const chord = song.chords[bar % song.chords.length]!;
    const boss = this.intensity > 0;
    // Drums
    if (song.kick[s] === 'x' || (boss && s % 4 === 0)) {
      e.tone({ at, freq: 150, to: 45, dur: 0.18, vol: 0.55, bus });
    }
    if (song.snare[s] === 'x') {
      e.noise({ at, dur: 0.14, vol: 0.22, filter: 'highpass', freq: 1500, bus });
      e.tone({ at, freq: 220, to: 160, dur: 0.07, vol: 0.12, type: 'triangle', bus });
    }
    if (song.hat[s] === 'x' || (boss && s % 2 === 0)) {
      e.noise({ at, dur: 0.035, vol: s % 4 === 2 ? 0.08 : 0.05, filter: 'highpass', freq: 7500, bus });
    }
    // Bass
    if (song.bass[s] === 'x') {
      const oct = s % 8 === 6 ? 1 : 0;
      e.tone({ at, freq: hz(degree(song, chord, oct)), dur: sd * 1.8, vol: 0.22, type: 'sawtooth', cutoff: 420, bus });
    }
    // Pad: the chord, once per bar, every other bar louder
    if (s === 0) {
      for (const k of [0, 2, 4]) {
        e.tone({ at, freq: hz(degree(song, chord + k, 2)), dur: sd * 16, vol: 0.035, type: song.pad, cutoff: 1300, attack: 0.25, detune: k * 4, bus });
      }
    }
    // Arpeggio over the chord tones
    if (song.arp > 0 && s % song.arp === 0 && bar % 4 !== 3) {
      const k = [0, 2, 4, 7][(s / song.arp) % 4]!;
      e.tone({ at, freq: hz(degree(song, chord + k, 3)), dur: sd * song.arp * 0.9, vol: 0.035, type: 'triangle', cutoff: 3500, bus });
    }
    // Lead: plays on the second half of each 8-bar phrase (every bar in a boss fight)
    if (boss || bar % 8 >= 4) {
      const d = this.lead[step % 32];
      if (d !== null && d !== undefined) {
        e.tone({ at, freq: hz(degree(song, d, 3)), dur: sd * 1.9, vol: 0.05, type: song.lead, cutoff: 2600, bus });
      }
    }
  }
}
