import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import { AVATARS, avatarUnlocked, currentAvatar, newAvatars, selectAvatar } from '../src/meta/avatars';
import { buyOffer } from '../src/meta/profile';
import { emptySave } from '../src/persistence/SaveRepository';

describe('avatars', () => {
  it('only the default is open on a new save', () => {
    const s = emptySave();
    expect(AVATARS.filter((a) => avatarUnlocked(s, a)).map((a) => a.id)).toEqual(['rookie']);
    expect(currentAvatar(s).id).toBe('rookie');
  });

  it('unlocks by lifetime goals and can be selected', () => {
    const s = emptySave();
    expect(selectAvatar(s, 'reaper')).toBe(false);
    s.stats.kills = 5000;
    expect(newAvatars(s)).toBe(2); // hunter + reaper
    expect(selectAvatar(s, 'reaper')).toBe(true);
    expect(currentAvatar(s).id).toBe('reaper');
  });

  it('buying crates counts bought, opened and found', () => {
    const s = emptySave();
    s.wallet.gems = 10_000;
    expect(buyOffer(s, 'c-5', new Random(1)).ok).toBe(true);
    expect(s.stats.chestsBought).toBe(5);
    expect(s.stats.chestsOpened).toBe(5);
    expect(s.stats.gearFound).toBe(5);
  });

  it('talent levels count toward talent avatars', () => {
    const s = emptySave();
    s.talents = { sharpRounds: 5, toughness: 5 };
    expect(avatarUnlocked(s, AVATARS.find((a) => a.id === 'scholar')!)).toBe(true);
  });
});
