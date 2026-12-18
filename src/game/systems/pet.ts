import { damageEnemy } from '../../combat/damage';
import { explode } from '../../combat/explode';
import { nearestEnemy } from '../../combat/targeting';
import { spawnProjectile } from '../../combat/weapons/behaviors/spawnProjectile';
import { PICKUP_RULES } from '../../data/pickups';
import { PETS, petStats, type PetDef, type PetId, type PetStats } from '../../data/pets';
import { ZERO_STATS } from '../../data/weapons';
import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';
import { spawnEffect } from './effects';

/** The companion in a run: follows the hero and uses its ability on a timer. */
export class PetState {
  readonly def: PetDef;
  readonly stats: PetStats;
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  /** Seconds until the next ability (first one comes quickly). */
  cooldown = 1.2;
  /** Seconds left on the "casting" pose (render only). */
  cast = 0;
  /** -1 faces left, 1 faces right (render only). */
  face = 1;
  /** Brutus' charge: target point while dashing. */
  dashing = false;
  dashX = 0;
  dashY = 0;
  readonly dashHit: number[] = [];

  constructor(
    readonly id: PetId,
    readonly level: number,
  ) {
    this.def = PETS[id];
    this.stats = petStats(id, level);
  }
}

const FOLLOW_BACK = 40;
const FOLLOW_SIDE = 22;
const DASH_SPEED = 900;
const candidates = new Int32Array(128);

export function updatePet(state: RunState, dt: number): void {
  const pet = state.pet;
  const p = state.player;
  if (!pet || !p.alive) return;
  pet.prevX = pet.x;
  pet.prevY = pet.y;
  pet.cast = Math.max(0, pet.cast - dt);

  if (pet.dashing) {
    dash(state, dt);
  } else {
    // Trails behind the hero, slightly to the side.
    const tx = p.x - Math.cos(p.facing) * FOLLOW_BACK - Math.sin(p.facing) * FOLLOW_SIDE;
    const ty = p.y - Math.sin(p.facing) * FOLLOW_BACK + Math.cos(p.facing) * FOLLOW_SIDE;
    if ((tx - pet.x) ** 2 + (ty - pet.y) ** 2 > 500 * 500) {
      pet.x = pet.prevX = tx;
      pet.y = pet.prevY = ty;
    }
    const k = Math.min(1, dt * 6);
    pet.x += (tx - pet.x) * k;
    pet.y += (ty - pet.y) * k;
  }
  const vx = pet.x - pet.prevX;
  if (Math.abs(vx) > 0.15) pet.face = vx < 0 ? -1 : 1;

  pet.cooldown -= dt;
  if (pet.cooldown > 0 || pet.dashing) return;
  if (useAbility(state)) {
    pet.cooldown = pet.stats.cooldown;
    pet.cast = 0.35;
    state.events.emit('petAbility', { ability: pet.def.ability });
  } else pet.cooldown = 0.25;
}

/** Places the pet next to the hero (run start). */
export function placePet(state: RunState): void {
  const pet = state.pet;
  if (!pet) return;
  pet.x = pet.prevX = state.player.x - FOLLOW_SIDE;
  pet.y = pet.prevY = state.player.y + FOLLOW_BACK;
}

function useAbility(state: RunState): boolean {
  const pet = state.pet!;
  const s = pet.stats;
  const p = state.player;
  const damage = s.damage * state.playerStats.get('damage');
  switch (pet.def.ability) {
    case 'zap': {
      const t = nearestEnemy(state, pet.x, pet.y, s.area);
      if (!t) return false;
      const d = Math.hypot(t.x - pet.x, t.y - pet.y) || 1;
      damageEnemy(state, t, damage, (t.x - pet.x) / d, (t.y - pet.y) / d, 60);
      spawnEffect(state, 'bolt', pet.x, pet.y - 8, 1, 0.22, t.x, t.y);
      return true;
    }
    case 'heal': {
      if (p.hp >= p.maxHp) return false;
      p.hp = Math.min(p.maxHp, p.hp + Math.max(1, Math.round(p.maxHp * s.heal)));
      spawnEffect(state, 'heal', p.x, p.y, 40, 0.8);
      return true;
    }
    case 'fetch': {
      const r2 = s.area * s.area;
      let n = 0;
      for (const c of state.pickups.active) {
        if (!c.alive || c.magnetized || c.kind !== 'xp') continue;
        if ((c.x - p.x) ** 2 + (c.y - p.y) ** 2 > r2) continue;
        c.magnetized = true;
        c.speed = PICKUP_RULES.magnetStartSpeed;
        n++;
      }
      if (n === 0) return false;
      spawnEffect(state, 'fetch', p.x, p.y, s.area, 0.6);
      return true;
    }
    case 'fireball': {
      const t = nearestEnemy(state, pet.x, pet.y, 380);
      if (!t) return false;
      const stats = { ...ZERO_STATS, projectileSpeed: 360, projectileRadius: 8, lifetime: 1.8, pierce: 1, turnRate: 6, knockback: 150 };
      const shot = spawnProjectile(state, Math.atan2(t.y - pet.y, t.x - pet.x), stats, damage, 'fireball', pet.x, pet.y);
      if (!shot) return false;
      shot.mode = 'missile';
      shot.explodeRadius = s.area;
      shot.target = t;
      shot.targetUid = t.uid;
      return true;
    }
    case 'chill': {
      if (!nearestEnemy(state, pet.x, pet.y, s.area)) return false;
      explode(state, pet.x, pet.y, s.area, damage, 120, 'frost', s.chill);
      return true;
    }
    case 'charge': {
      const t = nearestEnemy(state, pet.x, pet.y, 320);
      if (!t) return false;
      const dx = t.x - pet.x;
      const dy = t.y - pet.y;
      const d = Math.hypot(dx, dy) || 1;
      pet.dashing = true;
      pet.dashX = t.x + (dx / d) * 40;
      pet.dashY = t.y + (dy / d) * 40;
      pet.dashHit.length = 0;
      return true;
    }
  }
}

/** Brutus runs to the dash point, hitting each enemy on the way once, and lands with a slam. */
function dash(state: RunState, dt: number): void {
  const pet = state.pet!;
  const dx = pet.dashX - pet.x;
  const dy = pet.dashY - pet.y;
  const d = Math.hypot(dx, dy);
  const step = DASH_SPEED * dt;
  const damage = pet.stats.damage * state.playerStats.get('damage');
  if (d <= step) {
    pet.x = pet.dashX;
    pet.y = pet.dashY;
    pet.dashing = false;
    explode(state, pet.x, pet.y, pet.stats.area, damage * 0.6, 260, 'blast');
    return;
  }
  const ux = dx / d;
  const uy = dy / d;
  pet.x += ux * step;
  pet.y += uy * step;
  const list = state.enemies.active;
  const n = state.enemyGrid.query(pet.x, pet.y, 18 + state.maxEnemyRadius, candidates);
  for (let k = 0; k < n; k++) {
    const e = list[candidates[k]!] as Enemy;
    if (!e.alive || pet.dashHit.includes(e.uid)) continue;
    if ((e.x - pet.x) ** 2 + (e.y - pet.y) ** 2 > (18 + e.radius) ** 2) continue;
    pet.dashHit.push(e.uid);
    damageEnemy(state, e, damage, ux, uy, 320);
  }
}
