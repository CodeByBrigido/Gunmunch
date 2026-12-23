import type { Bundle } from './bundle';

/**
 * Shop: every section has 6 offers, the first one free for a video
 * (limited per day). Real-money offers are Google Play products
 * (`product` is the ID in the Play Console); `eur` shows until Play's price is known.
 */
export type ShopSectionId = 'gold' | 'gems' | 'runes' | 'crates';

export interface ShopOffer {
  id: string;
  give: Bundle;
  /** Exactly one way to pay. */
  price: { video: true } | { gems: number } | { gold: number } | { eur: string; product: string };
  /** Visual size 1–3 (how big the pile looks). */
  size: 1 | 2 | 3;
  tag?: string;
}

export interface ShopSection {
  id: ShopSectionId;
  name: string;
  icon: string;
  videosPerDay: number;
  offers: readonly ShopOffer[];
}

export const SHOP: readonly ShopSection[] = [
  {
    id: 'crates',
    name: 'Crates',
    icon: 'chest',
    videosPerDay: 1,
    offers: [
      { id: 'c-v', give: { chest: { kind: 'basic', count: 1 } }, price: { video: true }, size: 1 },
      { id: 'c-1', give: { chest: { kind: 'basic', count: 1 } }, price: { gems: 60 }, size: 1 },
      { id: 'c-5', give: { chest: { kind: 'basic', count: 5 } }, price: { gems: 270 }, size: 2, tag: '-10%' },
      { id: 'c-e1', give: { chest: { kind: 'elite', count: 1 } }, price: { gems: 220 }, size: 2 },
      { id: 'c-e5', give: { chest: { kind: 'elite', count: 5 } }, price: { gems: 990 }, size: 3, tag: '-10%' },
      { id: 'c-p1', give: { chest: { kind: 'epic', count: 1 } }, price: { gems: 800 }, size: 3, tag: 'EPIC' },
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    icon: 'coin',
    videosPerDay: 3,
    offers: [
      { id: 'g-v', give: { gold: 300 }, price: { video: true }, size: 1 },
      { id: 'g-1', give: { gold: 1000 }, price: { gems: 50 }, size: 1 },
      { id: 'g-2', give: { gold: 2600 }, price: { gems: 120 }, size: 2 },
      { id: 'g-3', give: { gold: 6000 }, price: { gems: 250 }, size: 2 },
      { id: 'g-4', give: { gold: 15000 }, price: { gems: 560 }, size: 3 },
      { id: 'g-5', give: { gold: 40000 }, price: { gems: 1300 }, size: 3, tag: 'BEST' },
    ],
  },
  {
    id: 'runes',
    name: 'Runes',
    icon: 'rune',
    videosPerDay: 3,
    offers: [
      { id: 'r-v', give: { runes: 4 }, price: { video: true }, size: 1 },
      { id: 'r-1', give: { runes: 10 }, price: { gold: 400 }, size: 1 },
      { id: 'r-2', give: { runes: 30 }, price: { gold: 1100 }, size: 2 },
      { id: 'r-3', give: { runes: 25 }, price: { gems: 60 }, size: 2 },
      { id: 'r-4', give: { runes: 80 }, price: { gems: 180 }, size: 3 },
      { id: 'r-5', give: { runes: 200 }, price: { gems: 400 }, size: 3, tag: 'BEST' },
    ],
  },
  {
    id: 'gems',
    name: 'Gems',
    icon: 'gem',
    videosPerDay: 2,
    offers: [
      { id: 'e-v', give: { gems: 15 }, price: { video: true }, size: 1 },
      { id: 'e-1', give: { gems: 80 }, price: { eur: '0,99', product: 'gems_80' }, size: 1 },
      { id: 'e-2', give: { gems: 500 }, price: { eur: '4,99', product: 'gems_500' }, size: 2 },
      { id: 'e-3', give: { gems: 1200 }, price: { eur: '9,99', product: 'gems_1200' }, size: 2 },
      { id: 'e-4', give: { gems: 2600 }, price: { eur: '19,99', product: 'gems_2600' }, size: 3 },
      { id: 'e-5', give: { gems: 6500 }, price: { eur: '49,99', product: 'gems_6500' }, size: 3, tag: 'BEST' },
    ],
  },
];

/** Google Play product IDs of the real-money offers. */
export const PRODUCT_IDS: readonly string[] = SHOP.flatMap((s) => s.offers.flatMap((o) => ('eur' in o.price ? [o.price.product] : [])));

export function findProduct(product: string): ShopOffer | undefined {
  return SHOP.flatMap((s) => s.offers).find((o) => 'eur' in o.price && o.price.product === product);
}

export function findOffer(id: string): { section: ShopSection; offer: ShopOffer } | undefined {
  for (const section of SHOP) for (const offer of section.offers) if (offer.id === id) return { section, offer };
  return undefined;
}
