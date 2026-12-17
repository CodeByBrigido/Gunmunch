import { spawnPuff } from './effects';
import { damagePlayer } from './contactDamage';
import type { BossAttack, BossBrain } from '../entities/BossBrain';
import type { RunState } from '../RunState';
import { circleOverlaps, type Obstacle } from '../world/obstacles';

const nearby: Obstacle[] = [];
const ATTACKS: readonly BossAttack[] = ['charge', 'slam', 'volley'];

/**
 * Boss state machine: chase → telegraph → attack → recover. Every attack
 * shows its danger area first (drawn by the renderer from the brain state),
 * and the recover pause is the window to punish. Phase 2 (below half HP)
 * attacks more often, with more slams/shots and shorter telegraphs.
 */
export function updateBoss(state: RunState, dt: number): void {
  const brain = state.boss;
  if (!brain) return;
  if (!brain.alive) {
    state.boss = null;
    return;
  }
  const e = brain.enemy;
  const def = brain.def;
  const p = state.player;
  e.prevX = e.x;
  e.prevY = e.y;
  e.kx = e.ky = 0;
  if (e.flash > 0) e.flash -= dt;

  if (brain.phase === 1 && e.hp < e.maxHp * def.phase2At) {
    brain.phase = 2;
    state.events.emit('bossPhase', { phase: 2 });
  }
  const ph = brain.phase - 1;
  const tele = brain.phase === 2 ? def.phase2TelegraphMul : 1;

  const dx = p.x - e.x;
  const dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  brain.timer -= dt;

  switch (brain.action) {
    case 'chase': {
      const speed = e.speed * (dist > def.catchUpDistance ? def.catchUpSpeedMul : 1);
      e.vx = ux * speed;
      e.vy = uy * speed;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (brain.timer <= 0) startAttack(state, brain, pickAttack(state, brain, dist), tele);
      break;
    }
    case 'chargeWindup':
      face(e, brain.dirX, brain.dirY);
      if (brain.timer <= 0) {
        brain.action = 'charging';
        brain.chargeLeft = def.charge.distance;
        brain.chargeHit = false;
      }
      break;
    case 'charging': {
      const step = Math.min(brain.chargeLeft, def.charge.speed * dt);
      const bx = e.x;
      const by = e.y;
      e.vx = brain.dirX * def.charge.speed;
      e.vy = brain.dirY * def.charge.speed;
      e.x += brain.dirX * step;
      e.y += brain.dirY * step;
      brain.chargeLeft -= step;
      const blocked = resolveObstacles(state, brain);
      const moved = Math.hypot(e.x - bx, e.y - by);
      if (!brain.chargeHit && Math.hypot(p.x - e.x, p.y - e.y) < e.radius + p.radius) {
        brain.chargeHit = damagePlayer(state, def.charge.damage);
      }
      // A wall stops the charge.
      if (brain.chargeLeft <= 0 || (blocked && moved < step * 0.3)) recover(brain);
      break;
    }
    case 'slamWindup':
      face(e, ux, uy);
      if (brain.timer <= 0) {
        const r = def.slam.radius;
        let hit = false;
        for (let i = 0; i < brain.slams.length; i += 2) {
          const sx = brain.slams[i]!;
          const sy = brain.slams[i + 1]!;
          spawnPuff(state, sx, sy, r * 0.8);
          if (!hit && Math.hypot(p.x - sx, p.y - sy) < r + p.radius * 0.5) hit = damagePlayer(state, def.slam.damage);
        }
        brain.slams.length = 0;
        recover(brain);
      }
      break;
    case 'volleyWindup':
      face(e, ux, uy);
      if (brain.timer <= 0) {
        const v = def.volley;
        const n = v.count[ph]!;
        const base = Math.atan2(uy, ux);
        for (let i = 0; i < n; i++) {
          const a = base + (i / n) * Math.PI * 2;
          const shot = state.hostileShots.acquire();
          if (!shot) break;
          const cx = Math.cos(a);
          const cy = Math.sin(a);
          shot.reset(e.x + cx * e.radius, e.y + cy * e.radius, cx * v.speed, cy * v.speed, v.radius, v.damage, v.life);
        }
        recover(brain);
      }
      break;
    case 'recover':
      face(e, ux, uy);
      if (brain.timer <= 0) {
        brain.action = 'chase';
        brain.timer = def.chaseTime[ph]!;
      }
      break;
  }

  // Never stand inside the player's body (the charge passes through on purpose).
  if (brain.action !== 'charging') {
    const ox = e.x - p.x;
    const oy = e.y - p.y;
    const minD = e.radius + p.radius;
    const d2 = ox * ox + oy * oy;
    if (d2 < minD * minD && d2 > 1e-9) {
      const k = (minD - Math.sqrt(d2)) / Math.sqrt(d2);
      e.x += ox * k;
      e.y += oy * k;
    }
    resolveObstacles(state, brain);
  }
}

function pickAttack(state: RunState, brain: BossBrain, dist: number): BossAttack {
  // Far away: charge closes the gap. Otherwise random, never the same twice in a row.
  if (dist > 380 && brain.lastAttack !== 'charge') return 'charge';
  const options = ATTACKS.filter((a) => a !== brain.lastAttack);
  return options[Math.floor(state.rng.combat.next() * options.length)] ?? 'slam';
}

/** Starts an attack's telegraph now (used by the state machine; exported for tests and debugging). */
export function startBossAttack(state: RunState, attack: BossAttack): void {
  const brain = state.boss;
  if (brain?.alive) startAttack(state, brain, attack, brain.phase === 2 ? brain.def.phase2TelegraphMul : 1);
}

function startAttack(state: RunState, brain: BossBrain, attack: BossAttack, tele: number): void {
  const def = brain.def;
  const e = brain.enemy;
  const p = state.player;
  brain.lastAttack = attack;
  e.vx *= 0.001;
  e.vy *= 0.001;
  if (attack === 'charge') {
    const d = Math.hypot(p.x - e.x, p.y - e.y) || 1;
    brain.dirX = (p.x - e.x) / d;
    brain.dirY = (p.y - e.y) / d;
    begin(brain, 'chargeWindup', def.charge.telegraph * tele);
  } else if (attack === 'slam') {
    brain.slams.length = 0;
    const n = def.slam.count[brain.phase - 1]!;
    // First circle on the player, the rest scattered around them.
    brain.slams.push(p.x, p.y);
    for (let i = 1; i < n; i++) {
      const a = state.rng.combat.next() * Math.PI * 2;
      const r = def.slam.radius + state.rng.combat.next() * def.slam.spread;
      brain.slams.push(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
    }
    begin(brain, 'slamWindup', def.slam.telegraph * tele);
  } else {
    begin(brain, 'volleyWindup', def.volley.telegraph * tele);
  }
}

function begin(brain: BossBrain, action: BossBrain['action'], seconds: number): void {
  brain.action = action;
  brain.timer = seconds;
  brain.telegraphTotal = seconds;
}

function recover(brain: BossBrain): void {
  brain.action = 'recover';
  brain.timer = brain.def.recover;
  brain.enemy.vx *= 0.001;
  brain.enemy.vy *= 0.001;
}

/** Keeps the sprite facing a direction without moving. */
function face(e: BossBrain['enemy'], x: number, y: number): void {
  e.vx = x * 0.01;
  e.vy = y * 0.01;
}

/** Bosses smash through anything they touch, so they can't be kited around props. */
function resolveObstacles(state: RunState, brain: BossBrain): boolean {
  const e = brain.enemy;
  state.world.queryObstacles(e.x, e.y, e.radius + 2, nearby);
  for (let i = 0; i < nearby.length; i++) {
    const o = nearby[i] as Obstacle;
    if (!circleOverlaps(e.x, e.y, e.radius, o)) continue;
    state.world.destroyObstacle(o);
    spawnPuff(state, o.x, o.y, Math.max(o.r, o.hw, o.hh) * 1.6);
    state.events.emit('obstacleSmashed', { x: o.x, y: o.y });
  }
  return false;
}

/** Boss volley shots: fly straight, hurt the player on contact, expire. */
export function updateHostileShots(state: RunState, dt: number): void {
  const p = state.player;
  for (const shot of state.hostileShots.active) {
    if (!shot.alive) continue;
    shot.prevX = shot.x;
    shot.prevY = shot.y;
    shot.life -= dt;
    if (shot.life <= 0) {
      shot.alive = false;
      continue;
    }
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    if (state.world.blocksCircle(shot.x, shot.y, shot.radius * 0.6)) {
      shot.alive = false;
      continue;
    }
    const reach = shot.radius + p.radius * 0.8;
    if ((shot.x - p.x) ** 2 + (shot.y - p.y) ** 2 < reach * reach) {
      damagePlayer(state, shot.damage);
      shot.alive = false;
    }
  }
}
