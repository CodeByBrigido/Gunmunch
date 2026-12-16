/**
 * Player stats as base values plus modifiers. Everything that changes a stat
 * (passives now; survivors, equipment, Tech Parts, pets, research later)
 * adds a StatModifier with a `source`, so nothing needs a special case.
 *
 * Formula: (base + Σ flat) × (1 + Σ pct)
 */
export type StatId =
  | 'maxHp'
  | 'moveSpeed'
  /** Damage multiplier, base 1. */
  | 'damage'
  /** Fire-rate multiplier, base 1: cooldowns are divided by it. */
  | 'attackSpeed'
  | 'pickupRadius'
  /** HP regenerated per second. */
  | 'regen';

export interface StatModifier {
  stat: StatId;
  op: 'flat' | 'pct';
  value: number;
  /** Who added it, e.g. "passive:powerCore", "loadout". Used for removal and debugging. */
  source: string;
}

export type StatValues = Record<StatId, number>;

export class StatBlock {
  private readonly modifiers: StatModifier[] = [];
  private readonly cache: StatValues;
  private dirty = true;
  /** Increments whenever a value may have changed. */
  revision = 0;

  constructor(private readonly base: Readonly<StatValues>) {
    this.cache = { ...base };
  }

  add(mod: StatModifier): void {
    this.modifiers.push(mod);
    this.dirty = true;
    this.revision++;
  }

  removeSource(source: string): void {
    for (let i = this.modifiers.length - 1; i >= 0; i--) {
      if (this.modifiers[i]!.source === source) this.modifiers.splice(i, 1);
    }
    this.dirty = true;
    this.revision++;
  }

  get(stat: StatId): number {
    if (this.dirty) this.recompute();
    return this.cache[stat];
  }

  private recompute(): void {
    const flat: Partial<StatValues> = {};
    const pct: Partial<StatValues> = {};
    for (const m of this.modifiers) {
      const bucket = m.op === 'flat' ? flat : pct;
      bucket[m.stat] = (bucket[m.stat] ?? 0) + m.value;
    }
    for (const key of Object.keys(this.base) as StatId[]) {
      this.cache[key] = (this.base[key] + (flat[key] ?? 0)) * (1 + (pct[key] ?? 0));
    }
    this.dirty = false;
  }
}
