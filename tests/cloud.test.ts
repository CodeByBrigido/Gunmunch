import { describe, expect, it } from 'vitest';
import { SaveRepository, type StorageLike } from '../src/persistence/SaveRepository';

const memory = (): StorageLike => {
  const map = new Map<string, string>();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
};

describe('cloud backend (Play Games)', () => {
  it('mirrors writes to the backend only while linked, and loads from it', async () => {
    const writes: string[] = [];
    const repo = new SaveRepository(memory());
    repo.setCloud({ write: (json) => writes.push(json), read: async () => writes.at(-1) ?? null });
    repo.update((d) => (d.wallet.gold = 5));
    expect(writes).toHaveLength(0);
    repo.update((d) => {
      d.profile.linked = true;
      d.wallet.gold = 99;
    });
    expect(writes).toHaveLength(1);
    const cloud = await repo.loadCloud();
    expect(cloud?.wallet.gold).toBe(99);
  });

  it('treats an unreadable cloud save as empty', async () => {
    const repo = new SaveRepository(memory());
    repo.setCloud({ write: () => undefined, read: async () => '{broken' });
    expect(await repo.loadCloud()).toBeNull();
    repo.setCloud({ write: () => undefined, read: () => Promise.reject(new Error('offline')) });
    expect(await repo.loadCloud()).toBeNull();
  });
});
