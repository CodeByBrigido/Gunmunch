import { PASSIVE_IDS, PASSIVES, type PassiveId } from '../../data/passives';
import { BASE_WEAPON_IDS, SLOT_LIMITS, WEAPONS, weaponMaxLevel, type WeaponId } from '../../data/weapons';
import type { Random } from '../../core/Random';

export type UpgradeKind = 'weaponNew' | 'weaponLevel' | 'passiveNew' | 'passiveLevel' | 'heal' | 'evolve';
export type Rarity = 'common' | 'rare' | 'evo';

export interface UpgradeOption {
  kind: UpgradeKind;
  id: WeaponId | PassiveId | 'heal';
  title: string;
  text: string;
  /** Level before and after picking (0 → 1 for new items). */
  fromLevel: number;
  toLevel: number;
  maxLevel: number;
  rarity: Rarity;
  weight: number;
  /** Evolution hint: the other half of this item's recipe (shown as a small icon). */
  pair?: WeaponId | PassiveId;
  /** Evolve cards: the weapon being replaced. */
  from?: WeaponId;
}

/** What the player currently owns: id → level. */
export interface BuildSnapshot {
  weapons: ReadonlyMap<WeaponId, number>;
  passives: ReadonlyMap<PassiveId, number>;
}

export const HEAL_FRACTION = 0.3;

const HEAL_OPTION: UpgradeOption = {
  kind: 'heal',
  id: 'heal',
  title: 'Field Medkit',
  text: `Restore ${HEAL_FRACTION * 100}% of max HP`,
  fromLevel: 0,
  toLevel: 0,
  maxLevel: 0,
  rarity: 'common',
  weight: 1,
};

/**
 * Every valid choice for the current build. Excludes maxed items and new
 * items once their slots are full.
 */
export function buildCandidates(build: BuildSnapshot): UpgradeOption[] {
  const out: UpgradeOption[] = [];
  const weaponSlotsFree = build.weapons.size < SLOT_LIMITS.weapons;
  const passiveSlotsFree = build.passives.size < SLOT_LIMITS.passives;

  for (const id of BASE_WEAPON_IDS) {
    const def = WEAPONS[id];
    const max = weaponMaxLevel(def);
    const level = build.weapons.get(id);
    const evo = def.evolution;
    const pair = evo ? { pair: evo.passive } : {};
    if (evo && build.weapons.has(evo.into)) continue; // already evolved
    if (level === undefined) {
      if (weaponSlotsFree) {
        out.push({ kind: 'weaponNew', id, title: def.name, text: def.description, fromLevel: 0, toLevel: 1, maxLevel: max, rarity: 'rare', weight: def.weight * 0.8, ...pair });
      }
    } else if (level < max) {
      const text = def.levels[level - 1]?.text ?? '';
      out.push({ kind: 'weaponLevel', id, title: def.name, text, fromLevel: level, toLevel: level + 1, maxLevel: max, rarity: 'common', weight: def.weight * 1.2, ...pair });
    } else if (evo && build.passives.has(evo.passive)) {
      const into = WEAPONS[evo.into];
      out.push({ kind: 'evolve', id: evo.into, from: id, title: into.name, text: into.description, fromLevel: 0, toLevel: 0, maxLevel: 0, rarity: 'evo', weight: 1000, pair: evo.passive });
    }
  }

  for (const id of PASSIVE_IDS) {
    const def = PASSIVES[id];
    const level = build.passives.get(id);
    // Hint: an owned (not yet evolved) weapon that this passive completes.
    const w = BASE_WEAPON_IDS.find((b) => WEAPONS[b].evolution?.passive === id && build.weapons.has(b));
    const pair = w ? { pair: w } : {};
    if (level === undefined) {
      if (passiveSlotsFree) {
        out.push({ kind: 'passiveNew', id, title: def.name, text: def.effect, fromLevel: 0, toLevel: 1, maxLevel: def.maxLevel, rarity: 'common', weight: def.weight * 0.8, ...pair });
      }
    } else if (level < def.maxLevel) {
      out.push({ kind: 'passiveLevel', id, title: def.name, text: def.effect, fromLevel: level, toLevel: level + 1, maxLevel: def.maxLevel, rarity: 'common', weight: def.weight, ...pair });
    }
  }
  return out;
}

function takeWeighted(pool: UpgradeOption[], rng: Random): UpgradeOption {
  let total = 0;
  for (const o of pool) total += o.weight;
  let roll = rng.next() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= pool[i]!.weight;
    if (roll < 0) return pool.splice(i, 1)[0]!;
  }
  return pool.pop()!;
}

const isOwnedUpgrade = (o: UpgradeOption): boolean => o.kind === 'weaponLevel' || o.kind === 'passiveLevel';

/**
 * Rolls up to `count` distinct options, weighted. If any owned item can still
 * be upgraded, at least one card upgrades something the player owns (the
 * build keeps moving forward). With nothing valid left, offers a heal.
 */
export function rollOffer(build: BuildSnapshot, rng: Random, count = 3): UpgradeOption[] {
  const all = buildCandidates(build);
  if (all.length === 0) return [HEAL_OPTION];
  // A ready evolution always takes the first card.
  const evolve = all.filter((o) => o.kind === 'evolve');
  const pool = all.filter((o) => o.kind !== 'evolve');
  if (evolve.length) {
    const rest = pool.length ? rollPlain(pool, rng, count - 1) : [];
    return [evolve[0]!, ...rest];
  }
  return rollPlain(pool, rng, count);
}

function rollPlain(pool: UpgradeOption[], rng: Random, count: number): UpgradeOption[] {
  const ownedAvailable = pool.some(isOwnedUpgrade);
  const picks: UpgradeOption[] = [];
  while (picks.length < count && pool.length > 0) picks.push(takeWeighted(pool, rng));
  if (ownedAvailable && !picks.some(isOwnedUpgrade)) {
    const owned = pool.filter(isOwnedUpgrade);
    picks[picks.length - 1] = takeWeighted(owned, rng);
  }
  return picks;
}
