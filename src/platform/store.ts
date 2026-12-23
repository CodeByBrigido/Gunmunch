/**
 * Real-money gem packs through Google Play Billing (the native PlayBillingPlugin).
 * In a browser there is no store: `storePrice` is null and the packs stay "Soon".
 */
import { registerPlugin } from '@capacitor/core';
import { isNative } from './native';

export interface StorePurchase {
  token: string;
  products: string[];
  quantity: number;
}

interface PlayBillingPlugin {
  products(o: { ids: string[] }): Promise<{ products: { id: string; price: string }[] }>;
  buy(o: { id: string }): Promise<{ status: 'purchased' | 'pending' | 'cancelled' | 'owned'; purchases: StorePurchase[] }>;
  pending(): Promise<{ purchases: StorePurchase[] }>;
  consume(o: { token: string }): Promise<void>;
  addListener(event: 'purchases', fn: (e: { purchases: StorePurchase[] }) => void): Promise<unknown>;
}

export type StoreResult = 'purchased' | 'pending' | 'cancelled' | 'failed';

/** Grants a purchase; called once per purchase token. */
export type Deliver = (purchase: StorePurchase) => void;

const Billing = registerPlugin<PlayBillingPlugin>('PlayBilling');
const DELIVERED_KEY = 'gunmunch.purchases';

export class PlayStore {
  private prices: Record<string, string> = {};
  private busy = false;
  private listening = false;

  constructor(
    private readonly ids: readonly string[],
    private readonly deliver: Deliver,
    private readonly billing: PlayBillingPlugin = Billing,
    private readonly storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage,
    private readonly native = isNative(),
  ) {}

  /** Loads Play's local prices and delivers purchases left from earlier sessions. */
  async init(): Promise<void> {
    if (!this.native) return;
    if (!this.listening) {
      this.listening = true;
      // Pending payments that complete while the game is open.
      void this.billing.addListener('purchases', (e) => void this.receive(e.purchases));
    }
    try {
      const { products } = await this.billing.products({ ids: [...this.ids] });
      this.prices = Object.fromEntries(products.map((p) => [p.id, p.price]));
    } catch {
      // Offline or no Play account: tried again on the next purchase.
    }
    await this.recover();
  }

  /** The product's price in the player's currency, once known. */
  price(id: string): string | null {
    return this.prices[id] ?? null;
  }

  async buy(id: string): Promise<StoreResult> {
    if (!this.native || this.busy) return 'failed';
    this.busy = true;
    try {
      if (!this.prices[id]) await this.init();
      if (!this.prices[id]) return 'failed';
      const r = await this.billing.buy({ id });
      if (r.status === 'purchased') await this.receive(r.purchases);
      if (r.status === 'owned') await this.recover();
      return r.status === 'owned' ? 'purchased' : r.status;
    } catch {
      return 'failed';
    } finally {
      this.busy = false;
    }
  }

  private async recover(): Promise<void> {
    try {
      await this.receive((await this.billing.pending()).purchases);
    } catch {
      // Asked again at the next launch.
    }
  }

  private delivered(): string[] {
    try {
      const list: unknown = JSON.parse(this.storage.getItem(DELIVERED_KEY) ?? '[]');
      return Array.isArray(list) ? list.filter((t): t is string => typeof t === 'string') : [];
    } catch {
      return [];
    }
  }

  /** Grants each new purchase once, then consumes it so it can be bought again. */
  private async receive(purchases: readonly StorePurchase[]): Promise<void> {
    for (const p of purchases) {
      const done = this.delivered();
      if (!done.includes(p.token)) {
        this.deliver(p);
        this.storage.setItem(DELIVERED_KEY, JSON.stringify([...done, p.token].slice(-50)));
      }
      await this.billing.consume({ token: p.token }).catch(() => undefined);
    }
  }
}
