import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import { grantProduct } from '../src/meta/profile';
import { PRODUCT_IDS, SHOP } from '../src/meta/shop';
import { emptySave } from '../src/persistence/SaveRepository';
import { PlayStore, type StorePurchase } from '../src/platform/store';

type Status = 'purchased' | 'pending' | 'cancelled' | 'owned';

function setup(status: Status = 'purchased', left: StorePurchase[] = [], offline = false) {
  const mem = new Map<string, string>();
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  const consumed: string[] = [];
  const got: StorePurchase[] = [];
  let emit: (e: { purchases: StorePurchase[] }) => void = () => undefined;
  const billing = {
    products: async ({ ids }: { ids: string[] }) => {
      if (offline) throw new Error('offline');
      return { products: ids.map((id) => ({ id, price: 'R$ 5,99' })) };
    },
    buy: async ({ id }: { id: string }) => ({ status, purchases: status === 'purchased' ? [{ token: `tk-${id}`, products: [id], quantity: 1 }] : [] }),
    pending: async () => ({ purchases: left }),
    consume: async ({ token }: { token: string }) => void consumed.push(token),
    addListener: async (_: 'purchases', fn: typeof emit) => void (emit = fn),
  };
  const store = new PlayStore(PRODUCT_IDS, (p) => got.push(p), billing, storage, true);
  return { store, got, consumed, emit: (p: StorePurchase[]) => emit({ purchases: p }) };
}

describe('Google Play store', () => {
  it('shows the local price, delivers a purchase once and consumes it', async () => {
    const s = setup();
    await s.store.init();
    expect(s.store.price('gems_80')).toBe('R$ 5,99');
    expect(await s.store.buy('gems_80')).toBe('purchased');
    expect(s.consumed).toEqual(['tk-gems_80']);
    s.emit(s.got);
    await new Promise((r) => setTimeout(r));
    expect(s.got).toHaveLength(1);
  });

  it('delivers purchases left from an earlier session', async () => {
    const s = setup('cancelled', [{ token: 'old', products: ['gems_500'], quantity: 1 }]);
    await s.store.init();
    expect(s.got.map((p) => p.token)).toEqual(['old']);
    expect(await s.store.buy('gems_80')).toBe('cancelled');
    expect(s.got).toHaveLength(1);
  });

  it('gives nothing while pending or offline', async () => {
    const p = setup('pending');
    expect(await p.store.buy('gems_80')).toBe('pending');
    expect(p.got).toHaveLength(0);
    const o = setup('purchased', [], true);
    expect(await o.store.buy('gems_80')).toBe('failed');
    expect(o.got).toHaveLength(0);
  });

  it('grants the gems each pack shows, and nothing for unknown products', () => {
    const packs = SHOP.flatMap((s) => s.offers).filter((o) => 'eur' in o.price);
    expect(PRODUCT_IDS).toHaveLength(packs.length);
    packs.forEach((o, i) => {
      const save = emptySave();
      const before = save.wallet.gems;
      expect(PRODUCT_IDS[i]).toMatch(/^[a-z0-9][a-z0-9_.]*$/);
      grantProduct(save, PRODUCT_IDS[i]!, 1, new Random(1));
      expect(save.wallet.gems - before).toBe(o.give.gems);
    });
    expect(grantProduct(emptySave(), 'nope', 1, new Random(1))).toBeNull();
  });
});
