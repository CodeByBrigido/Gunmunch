/**
 * Phase 8 weapons. Each function is one behaviour from the registry in
 * WeaponSystem: cooldown ones return whether they found something to hit.
 */
import type { Enemy } from '../../../game/entities/Enemy';
import type { RunState } from '../../../game/RunState';
import { spawnEffect } from '../../../game/systems/effects';
import { damageEnemy } from '../../damage';
import { explode } from '../../explode';
import { isTargetable, nearestEnemies, nearestEnemy } from '../../targeting';
import type { WeaponInstance } from '../WeaponInstance';
import { orbPosition } from './orbit';
import { spawnProjectile } from './spawnProjectile';

const candidates = new Int32Array(512);
const targets: Enemy[] = [];
const struck: Enemy[] = [];
const starts: Enemy[] = [];
const pos = { x: 0, y: 0 };

const dmgOf = (state: RunState, w: WeaponInstance): number => w.stats.damage * state.playerStats.get('damage');
const evo = (w: WeaponInstance): boolean => w.def.evolved === true;

/** Distance a line from (x, y) along (ux, uy) travels before an obstacle, up to `max`. */
function clearDistance(state: RunState, x: number, y: number, ux: number, uy: number, max: number): number {
  for (let d = 16; d < max; d += 16) if (state.world.blocksCircle(x + ux * d, y + uy * d, 3)) return d;
  return max;
}

// ---------------------------------------------------------------- laser beam

/** Each beam aims at one of the nearest enemies and burns everything on the line. */
export function fireBeam(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  nearestEnemies(state, p.x, p.y, s.range, s.count, targets);
  if (targets.length === 0) return false;
  const damage = dmgOf(state, w);
  const list = state.enemies.active;
  for (let i = 0; i < s.count; i++) {
    const t = targets[i % targets.length]!;
    let a = Math.atan2(t.y - p.y, t.x - p.x);
    if (i >= targets.length) a += (i - targets.length + 1) * 0.5;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const len = clearDistance(state, p.x, p.y, ux, uy, s.range);
    const mx = p.x + (ux * len) / 2;
    const my = p.y + (uy * len) / 2;
    const n = state.enemyGrid.query(mx, my, len / 2 + state.maxEnemyRadius, candidates);
    struck.length = 0;
    for (let k = 0; k < n; k++) {
      const e = list[candidates[k]!] as Enemy;
      if (!e.alive) continue;
      const rx = e.x - p.x;
      const ry = e.y - p.y;
      const along = rx * ux + ry * uy;
      if (along < 0 || along > len) continue;
      const side = Math.abs(rx * uy - ry * ux);
      if (side <= s.projectileRadius + e.radius) struck.push(e);
    }
    for (const e of struck) damageEnemy(state, e, damage, ux, uy, s.knockback);
    spawnEffect(state, 'beam', p.x, p.y, s.projectileRadius, evo(w) ? 0.3 : 0.22, p.x + ux * len, p.y + uy * len, evo(w));
  }
  return true;
}

// ---------------------------------------------------------------- volatile core

/** Every kill since the last tick explodes (chain kills blow up next tick). */
export function updateDeathBlast(state: RunState, w: WeaponInstance): void {
  const q = state.lastKills;
  if (q.length === 0) return;
  const damage = dmgOf(state, w);
  for (let i = 0; i + 1 < q.length; i += 2) explode(state, q[i]!, q[i + 1]!, w.stats.area, damage, w.stats.knockback, 'blast', 0, evo(w));
}

// ---------------------------------------------------------------- static field

/** Pulses damage to everything inside the field. `cooldown` doubles as the pulse timer. */
export function updateAura(state: RunState, w: WeaponInstance, dt: number): void {
  w.orbitAngle += dt;
  w.cooldown -= dt * state.playerStats.get('attackSpeed');
  if (w.cooldown > 0) return;
  w.cooldown = Math.max(0.2, w.stats.hitInterval);
  explode(state, state.player.x, state.player.y, w.stats.area, dmgOf(state, w), w.stats.knockback, null);
}

// ---------------------------------------------------------------- attack drones

/** Drones orbit slowly; when the volley timer is up each shoots the enemy nearest to it. */
export function updateDrones(state: RunState, w: WeaponInstance, dt: number): void {
  const s = w.stats;
  const p = state.player;
  w.prevOrbitAngle = w.orbitAngle;
  w.orbitAngle += s.orbitSpeed * dt;
  w.cooldown -= dt;
  if (w.cooldown > 0) return;
  const damage = dmgOf(state, w);
  const n = Math.max(1, Math.round(s.count));
  let fired = false;
  for (let i = 0; i < n; i++) {
    orbPosition(w, w.orbitAngle, i, p.x, p.y, pos);
    const t = nearestEnemy(state, pos.x, pos.y, s.range);
    if (!t) continue;
    const shot = spawnProjectile(state, Math.atan2(t.y - pos.y, t.x - pos.x), s, damage, 'droneShot', pos.x, pos.y);
    if (!shot) break;
    shot.evo = evo(w);
    fired = true;
  }
  w.cooldown = fired ? s.cooldown / state.playerStats.get('attackSpeed') : 0.1;
}

// ---------------------------------------------------------------- chain spark

/** Hits the nearest enemy, then jumps to the nearest enemy not hit yet. */
export function fireChain(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  // Evolved: several webs, each starting from a different nearby enemy.
  nearestEnemies(state, p.x, p.y, s.range, Math.max(1, Math.round(s.count)), starts);
  if (starts.length === 0) return false;
  struck.length = 0;
  for (const start of starts) if (!struck.includes(start)) chainFrom(state, w, start);
  return true;
}

function chainFrom(state: RunState, w: WeaponInstance, first: Enemy): void {
  const s = w.stats;
  const p = state.player;
  let cur: Enemy | null = first;
  const damage = dmgOf(state, w);
  const list = state.enemies.active;
  let fromX = p.x;
  let fromY = p.y;
  for (let jump = 0; jump <= s.chains && cur; jump++) {
    struck.push(cur);
    const tx = cur.x;
    const ty = cur.y;
    spawnEffect(state, 'bolt', fromX, fromY, 1, 0.25, tx, ty, evo(w));
    const d = Math.hypot(tx - fromX, ty - fromY) || 1;
    damageEnemy(state, cur, damage, (tx - fromX) / d, (ty - fromY) / d, s.knockback);
    fromX = tx;
    fromY = ty;
    // Next link: nearest living, visible, not-yet-hit enemy within jump range.
    const n = state.enemyGrid.query(tx, ty, s.area, candidates);
    let best: Enemy | null = null;
    let bestD = s.area * s.area;
    for (let k = 0; k < n; k++) {
      const e = list[candidates[k]!] as Enemy;
      if (!isTargetable(state, e) || struck.includes(e)) continue;
      const dd = (e.x - tx) ** 2 + (e.y - ty) ** 2;
      if (dd < bestD) {
        bestD = dd;
        best = e;
      }
    }
    cur = best;
  }
}

// ---------------------------------------------------------------- boomerang disc

export function fireBoomerang(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  const t = nearestEnemy(state, p.x, p.y, s.range);
  if (!t) return false;
  const aim = Math.atan2(t.y - p.y, t.x - p.x);
  const damage = dmgOf(state, w);
  const n = Math.max(1, Math.round(s.count));
  for (let i = 0; i < n; i++) {
    // Evolved discs (spread = full turn) fly out in a ring.
    const a = s.spread >= Math.PI * 2 ? aim + (i / n) * Math.PI * 2 : aim + (i - (n - 1) / 2) * 0.45;
    const shot = spawnProjectile(state, a, s, damage, 'disc');
    if (!shot) break;
    shot.evo = evo(w);
    shot.mode = 'boomerang';
    shot.turnAt = s.lifetime * 0.42;
  }
  return true;
}

// ---------------------------------------------------------------- proximity mines

/** Drops mines around the player while enemies are on screen. */
export function fireMines(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  if (!nearestEnemy(state, p.x, p.y, s.range)) return false;
  const damage = dmgOf(state, w);
  const n = Math.max(1, Math.round(s.count));
  for (let i = 0; i < n; i++) {
    const a = state.rng.combat.next() * Math.PI * 2;
    const r = n === 1 ? 0 : evo(w) ? 40 + state.rng.combat.next() * 80 : 26 + state.rng.combat.next() * 20;
    const shot = spawnProjectile(state, a, { ...s, projectileSpeed: 0 }, damage, 'mine', p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
    if (!shot) break;
    shot.mode = 'mine';
    shot.evo = evo(w);
    shot.explodeRadius = s.area;
  }
  return true;
}

// ---------------------------------------------------------------- frost nova

export function fireNova(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  if (!nearestEnemy(state, p.x, p.y, s.area)) return false;
  explode(state, p.x, p.y, s.area, dmgOf(state, w), s.knockback, 'frost', s.chill, evo(w));
  return true;
}

// ---------------------------------------------------------------- missile pod

export function fireMissiles(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  nearestEnemies(state, p.x, p.y, s.range, s.count, targets);
  if (targets.length === 0) return false;
  const damage = dmgOf(state, w);
  for (let i = 0; i < s.count; i++) {
    const t = targets[i % targets.length]!;
    // Missiles launch sideways and curve in.
    const side = i % 2 === 0 ? 1 : -1;
    const a = Math.atan2(t.y - p.y, t.x - p.x) + side * (0.9 + 0.15 * Math.floor(i / 2));
    const shot = spawnProjectile(state, a, s, damage, 'missile');
    if (!shot) break;
    shot.mode = 'missile';
    shot.evo = evo(w);
    shot.explodeRadius = s.area;
    shot.target = t;
    shot.targetUid = t.uid;
  }
  return true;
}

// ---------------------------------------------------------------- thunder call

/** Strikes `count` random visible enemies. */
export function fireStrike(state: RunState, w: WeaponInstance): boolean {
  const s = w.stats;
  const p = state.player;
  const list = state.enemies.active;
  const n = state.enemyGrid.query(p.x, p.y, s.range, candidates);
  targets.length = 0;
  for (let k = 0; k < n; k++) {
    const e = list[candidates[k]!] as Enemy;
    if (isTargetable(state, e)) targets.push(e);
  }
  if (targets.length === 0) return false;
  const damage = dmgOf(state, w);
  for (let i = 0; i < s.count && targets.length > 0; i++) {
    const idx = Math.floor(state.rng.combat.next() * targets.length);
    const t = targets[idx]!;
    targets[idx] = targets[targets.length - 1]!;
    targets.length--;
    explode(state, t.x, t.y, s.area, damage, s.knockback, 'strike', 0, evo(w));
  }
  return true;
}
