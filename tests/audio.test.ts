import { describe, expect, it } from 'vitest';
import { AudioService } from '../src/audio/AudioService';
import { degree, melody, songFor, SONGS } from '../src/audio/music';
import { minGap } from '../src/audio/sfx';
import { THEMES } from '../src/data/themes';
import { WEAPONS } from '../src/data/weapons';

describe('music', () => {
  it('every map theme has its own song, plus the lobby', () => {
    for (const th of THEMES) expect(SONGS[th.id], th.id).toBeDefined();
    expect(SONGS.lobby).toBeDefined();
    expect(new Set(Object.values(SONGS).map((s) => `${s.bpm}-${s.root}`)).size).toBe(Object.keys(SONGS).length);
  });

  it('patterns are 16 steps and notes stay in the key', () => {
    for (const [id, s] of Object.entries(SONGS)) {
      for (const p of [s.kick, s.snare, s.hat, s.bass]) expect(p, id).toHaveLength(16);
      for (let d = -3; d < 20; d++) {
        const pc = (((degree(s, d) - s.root) % 12) + 12) % 12;
        expect(s.scale.map((x) => x % 12)).toContain(pc);
      }
    }
  });

  it('melodies are deterministic per song and differ between songs', () => {
    const a = melody('city', songFor('city'));
    expect(a).toHaveLength(32);
    expect(melody('city', songFor('city'))).toEqual(a);
    expect(melody('swamp', songFor('swamp'))).not.toEqual(a);
    expect(a.filter((n) => n !== null).length).toBeGreaterThan(6);
  });
});

describe('sound effects', () => {
  it('every weapon behaviour has a throttled shot sound', () => {
    for (const w of Object.values(WEAPONS)) expect(minGap(`shot:${w.behavior}`)).toBeGreaterThan(0);
  });

  it('is silent and safe without Web Audio, and remembers the track', () => {
    const a = new AudioService({ music: true, sfx: true });
    a.sfx('hit');
    a.music('music:city');
    expect(a.track).toBe('music:city');
    a.apply({ music: false, sfx: false });
    expect(a.musicOn).toBe(false);
  });
});
