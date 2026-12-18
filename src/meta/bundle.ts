import type { ChestKind } from './gear';

/** Any reward or price: currencies plus optional crates. */
export interface Bundle {
  gold?: number;
  gems?: number;
  runes?: number;
  accountXp?: number;
  chest?: { kind: ChestKind; count: number };
  /** Dungeon keys for every dungeon. */
  keys?: number;
}

export type Currency = 'gold' | 'gems' | 'runes';
