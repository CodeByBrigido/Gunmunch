import { PASSIVES, type PassiveId } from '../../data/passives';
import { WEAPONS, type WeaponId } from '../../data/weapons';
import type { RunState } from '../../game/RunState';
import { WeaponInstance } from '../weapons/WeaponInstance';
import { HEAL_FRACTION, type BuildSnapshot, type UpgradeOption } from './upgradePool';

export function buildSnapshot(state: RunState): BuildSnapshot {
  const weapons = new Map<WeaponId, number>();
  for (const w of state.weapons) weapons.set(w.def.id, w.level);
  return { weapons, passives: state.passives };
}

export function applyUpgrade(state: RunState, option: UpgradeOption): void {
  switch (option.kind) {
    case 'weaponNew':
      state.weapons.push(new WeaponInstance(WEAPONS[option.id as WeaponId]));
      break;
    case 'weaponLevel':
      state.weapons.find((w) => w.def.id === option.id)?.levelUp();
      break;
    case 'passiveNew':
    case 'passiveLevel': {
      const id = option.id as PassiveId;
      const def = PASSIVES[id];
      const level = state.passives.get(id) ?? 0;
      if (level >= def.maxLevel) break;
      state.passives.set(id, level + 1);
      state.playerStats.add({ stat: def.stat, op: def.op, value: def.valuePerLevel, source: `passive:${id}` });
      break;
    }
    case 'heal': {
      const p = state.player;
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * HEAL_FRACTION));
      break;
    }
  }
  syncPlayerStats(state);
}

/** Copies derived stats onto the player. Raising max HP also heals by the increase. */
export function syncPlayerStats(state: RunState): void {
  const p = state.player;
  const st = state.playerStats;
  p.moveSpeed = st.get('moveSpeed');
  p.pickupRadius = st.get('pickupRadius');
  p.regen = st.get('regen');
  const newMax = Math.round(st.get('maxHp'));
  if (newMax > p.maxHp) p.hp += newMax - p.maxHp;
  p.maxHp = newMax;
  p.hp = Math.min(p.hp, p.maxHp);
}
