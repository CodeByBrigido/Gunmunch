import { lerp } from '../core/math';
import type { RunState } from '../game/RunState';
import type { Rect } from '../game/types';
import type { Chunk } from '../game/world/chunkGenerator';
import { CHUNK_SIZE } from '../game/world/constants';
import type { JoystickView } from '../input/TouchJoystick';
import { GroundLayer } from './GroundLayer';
import { PALETTE } from './palette';
import { SpriteCache } from './SpriteCache';
import { orbPosition } from '../combat/weapons/behaviors/orbit';
import { ELITE_ATTACK } from '../data/enemies';
import { CITY_LOOK } from '../data/biomes';
import { eliteWindup } from '../game/systems/eliteAI';
import type { BossBrain } from '../game/entities/BossBrain';
import { colorMatrix, themeSprites, type ThemeSprites } from './themeSprites';
import type { SpriteDef } from './SpriteCache';
import type { HeroLook } from '../meta/heroLook';
import { drawAura, drawDrone, drawEffect, drawShot } from './weaponFx';
import { drawPet } from './petArt';
import {
  ELITE_AURA_SPRITE,
  HOSTILE_SHOT_SPRITE,
  MEDKIT_SPRITE,
  CACHE_SPRITE,
  CACHE_GLOW_SPRITE,
  MAGNET_SPRITE,
  BOMB_SPRITE,
  DART_SPRITE,
  ORB_SPRITE,
  PELLET_SPRITE,
  ENEMY_DIRECTIONS,
  PLAYER_SPRITE,
  playerSprite,
  PROJECTILE_DIRECTIONS,
  XP_CRYSTAL_SPRITE,
} from './sprites';

const TAU = Math.PI * 2;

const ELITE_SCALE = 1.3;

/** Evolved weapons: the same art recoloured (and drawn bigger). */
const evo = (d: SpriteDef, hue: number, sat: number, bright: number): SpriteDef => ({ w: d.w, h: d.h, draw: d.draw, tint: colorMatrix({ hue, sat, bright }) });
const HUNTER_DART = evo(DART_SPRITE, -12, 1.3, 1.3);
const NOVA_PELLET = evo(PELLET_SPRITE, 165, 1.4, 1.15);
const GRAVITY_ORB = evo(ORB_SPRITE, 120, 1.3, 1.05);
const SHOT_SPRITES = { dart: DART_SPRITE, pellet: PELLET_SPRITE, hunterDart: HUNTER_DART, novaPellet: NOVA_PELLET } as const;
const SHOT_SCALE = { dart: 1, pellet: 1, hunterDart: 1.35, novaPellet: 1.25 } as const;
const SHAKE_TIME = 0.22;


/** Index of the prerendered direction closest to an angle. */
function directionIndex(vx: number, vy: number, directions: number): number {
  const a = Math.atan2(vy, vx);
  return ((Math.round((a / TAU) * directions) % directions) + directions) % directions;
}
import type { Viewport } from './Viewport';

/** Largest half-size of any prop or overlay sprite; culling margin so nothing pops at edges. */
const CULL_MARGIN = 80;

export interface RenderStats {
  enemiesDrawn: number;
  chunksDrawn: number;
  propsDrawn: number;
  decalsDrawn: number;
  spritesCached: number;
}

/**
 * Draws a RunState. Read-only with respect to the simulation.
 * Layer order: ground → roads → decals → props → player → overlays → debug → screen UI.
 */
export class CanvasRenderer {
  private readonly sprites = new SpriteCache();
  private readonly ground: GroundLayer;
  private readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly cull: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly chunks: Chunk[] = [];
  private readonly orb = { x: 0, y: 0 };
  private shakeLeft = 0;
  private shakeAmp = 0;
  private lastFrame = 0;
  private theme: ThemeSprites = themeSprites(CITY_LOOK);
  private lookKey = CITY_LOOK.key;
  /** Player sprite with the equipped gear drawn on. */
  private hero: SpriteDef = PLAYER_SPRITE;
  readonly stats: RenderStats = { enemiesDrawn: 0, chunksDrawn: 0, propsDrawn: 0, decalsDrawn: 0, spritesCached: 0 };

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly viewport: Viewport,
  ) {
    this.ground = new GroundLayer(ctx);
  }

  /** Short camera shake (world units), e.g. when the player is hit. */
  shake(amplitude: number): void {
    this.shakeAmp = Math.max(this.shakeAmp * (this.shakeLeft / SHAKE_TIME), amplitude);
    this.shakeLeft = SHAKE_TIME;
  }

  render(state: RunState, alpha: number, joystick: JoystickView, debugWorld: boolean): void {
    const { ctx, viewport, view, cull } = this;
    const cam = state.camera;
    const player = state.player;
    let camX = lerp(cam.prevX, cam.x, alpha);
    let camY = lerp(cam.prevY, cam.y, alpha);
    const now = performance.now();
    const frame = this.lastFrame ? Math.min(0.1, (now - this.lastFrame) / 1000) : 0;
    this.lastFrame = now;
    if (this.shakeLeft > 0) {
      this.shakeLeft -= frame;
      const k = Math.max(0, this.shakeLeft / SHAKE_TIME) * this.shakeAmp;
      camX += (Math.random() * 2 - 1) * k;
      camY += (Math.random() * 2 - 1) * k;
    }
    const look = state.config.biome.look;
    if (look.key !== this.lookKey) {
      this.lookKey = look.key;
      this.theme = themeSprites(look);
      this.ground.setLook(look);
      this.sprites.clear();
    }
    const theme = this.theme;
    const s = viewport.renderScale;
    this.sprites.setScale(s);

    const hw = viewport.worldWidth / 2;
    const hh = viewport.worldHeight / 2;
    view.minX = camX - hw;
    view.maxX = camX + hw;
    view.minY = camY - hh;
    view.maxY = camY + hh;
    cull.minX = view.minX - CULL_MARGIN;
    cull.maxX = view.maxX + CULL_MARGIN;
    cull.minY = view.minY - CULL_MARGIN;
    cull.maxY = view.maxY + CULL_MARGIN;

    ctx.setTransform(s, 0, 0, s, ctx.canvas.width / 2 - camX * s, ctx.canvas.height / 2 - camY * s);
    ctx.imageSmoothingEnabled = true;

    const chunks = state.world.visibleChunks(cull, this.chunks);
    this.ground.draw(ctx, view, chunks, 1 / s);

    let decals = 0;
    for (const c of chunks) {
      for (const d of c.decals) {
        if (d.x < cull.minX || d.x > cull.maxX || d.y < cull.minY || d.y > cull.maxY) continue;
        this.sprites.draw(ctx, theme.decals[d.id], d.variant, d.x, d.y);
        decals++;
      }
    }

    let props = 0;
    for (const c of chunks) {
      for (const o of c.obstacles) {
        if (o.x < cull.minX || o.x > cull.maxX || o.y < cull.minY || o.y > cull.maxY) continue;
        const def = theme.props[o.prop];
        if (def) this.sprites.draw(ctx, def, o.variant, o.x, o.y);
        props++;
      }
    }

    // Supply caches (unopened), with a pulsing glow
    const pulse = 0.55 + Math.sin(now * 0.005) * 0.25;
    for (const c of chunks) {
      for (const cache of c.caches) {
        if (state.openedCaches.has(cache.id)) continue;
        if (cache.x < cull.minX || cache.x > cull.maxX || cache.y < cull.minY || cache.y > cull.maxY) continue;
        ctx.globalAlpha = pulse;
        this.sprites.draw(ctx, CACHE_GLOW_SPRITE, 0, cache.x, cache.y);
        ctx.globalAlpha = 1;
        this.sprites.draw(ctx, CACHE_SPRITE, 0, cache.x, cache.y);
      }
    }

    // Pickups
    for (const c of state.pickups.active) {
      const x = lerp(c.prevX, c.x, alpha);
      const y = lerp(c.prevY, c.y, alpha);
      if (x < cull.minX || x > cull.maxX || y < cull.minY || y > cull.maxY) continue;
      if (c.kind === 'xp') this.sprites.draw(ctx, XP_CRYSTAL_SPRITE, c.tier, x, y);
      else this.sprites.draw(ctx, c.kind === 'medkit' ? MEDKIT_SPRITE : c.kind === 'magnet' ? MAGNET_SPRITE : BOMB_SPRITE, 0, x, y);
    }

    // Death puffs (under the living)
    for (const fx of state.effects.active) {
      const t = fx.age / fx.duration;
      if (fx.kind !== 'puff' && fx.kind !== 'shockwave') {
        drawEffect(ctx, fx, t);
        continue;
      }
      if (fx.kind === 'shockwave') {
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.size * (0.15 + t * 0.85), 0, TAU);
        ctx.lineWidth = 14 * (1 - t) + 2;
        ctx.strokeStyle = '#ffe2a8';
        ctx.stroke();
        continue;
      }
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.size * (0.6 + t * 1.1), 0, TAU);
      ctx.fillStyle = 'rgba(201, 101, 90, 0.35)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = PALETTE.cream;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Boss telegraphs lie on the ground, under everything that moves
    if (state.boss) this.drawBossTelegraphs(state.boss, alpha);

    // Enemies (direction variants are prerendered, no per-frame rotation)
    let enemies = 0;
    for (const e of state.enemies.active) {
      if (e.def.archetype === 'boss') continue;
      const x = lerp(e.prevX, e.x, alpha);
      const y = lerp(e.prevY, e.y, alpha);
      if (x < cull.minX || x > cull.maxX || y < cull.minY || y > cull.maxY) continue;
      const dir = directionIndex(e.vx, e.vy, ENEMY_DIRECTIONS);
      const variant = dir * 2 + (e.flash > 0 ? 1 : 0);
      if (e.elite) {
        const wind = eliteWindup(e);
        if (wind > 0) {
          // Red "about to shoot" glow that tightens as the shot comes.
          const k = 1 - wind / ELITE_ATTACK.windup;
          ctx.beginPath();
          ctx.arc(x, y, e.radius + 22 - k * 12, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 70, 50, ${0.35 + k * 0.55})`;
          ctx.lineWidth = 3 + k * 2;
          ctx.stroke();
        }
        this.sprites.draw(ctx, ELITE_AURA_SPRITE, 0, x, y, (e.radius + 7) / 24);
        this.sprites.draw(ctx, theme.enemies[e.def.id], variant, x, y, ELITE_SCALE);
      } else {
        this.sprites.draw(ctx, theme.enemies[e.def.id], variant, x, y);
      }
      enemies++;
    }
    // Boss on top of the crowd
    const boss = state.boss;
    if (boss?.alive) {
      const e = boss.enemy;
      let x = lerp(e.prevX, e.x, alpha);
      let y = lerp(e.prevY, e.y, alpha);
      if (boss.action.endsWith('Windup')) {
        // Tremble while winding up: the "get ready" cue.
        x += Math.sin(now * 0.09) * 1.6;
        y += Math.cos(now * 0.11) * 1.6;
      }
      const dir = directionIndex(e.vx, e.vy, ENEMY_DIRECTIONS);
      this.sprites.draw(ctx, theme.enemies.gorgemaw, dir * 2 + (e.flash > 0 ? 1 : 0), x, y);
      enemies++;
    }

    // Pet (behind the hero)
    const pet = state.pet;
    if (pet) {
      ctx.save();
      ctx.translate(lerp(pet.prevX, pet.x, alpha), lerp(pet.prevY, pet.y, alpha));
      ctx.scale(1.25, 1.25);
      drawPet(ctx, pet.id, now / 1000, pet.cast, pet.face);
      ctx.restore();
    }

    // Player (rotated to face its movement direction; blinks while invulnerable)
    const px = lerp(player.prevX, player.x, alpha);
    const py = lerp(player.prevY, player.y, alpha);
    const hero = this.hero;
    const sprite = this.sprites.get(hero, 0);
    const blink = player.invulnerable > 0 && Math.floor(player.invulnerable * 16) % 2 === 0;
    ctx.globalAlpha = blink ? 0.4 : 1;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(player.facing);
    ctx.drawImage(sprite, -hero.w / 2, -hero.h / 2, hero.w, hero.h);
    ctx.restore();
    ctx.globalAlpha = 1;

    // Projectiles
    for (const shot of state.projectiles.active) {
      const x = lerp(shot.prevX, shot.x, alpha);
      const y = lerp(shot.prevY, shot.y, alpha);
      if (x < cull.minX || x > cull.maxX || y < cull.minY || y > cull.maxY) continue;
      const v = shot.visual;
      if (v === 'dart' || v === 'pellet' || v === 'hunterDart' || v === 'novaPellet') {
        this.sprites.draw(ctx, SHOT_SPRITES[v], directionIndex(shot.vx, shot.vy, PROJECTILE_DIRECTIONS), x, y, SHOT_SCALE[v]);
      } else drawShot(ctx, v, x, y, shot.vx, shot.vy, shot.radius, shot.age, now, shot.evo);
    }

    // Boss shots
    for (const h of state.hostileShots.active) {
      const x = lerp(h.prevX, h.x, alpha);
      const y = lerp(h.prevY, h.y, alpha);
      if (x < cull.minX || x > cull.maxX || y < cull.minY || y > cull.maxY) continue;
      this.sprites.draw(ctx, HOSTILE_SHOT_SPRITE, 0, x, y, h.radius / 8);
    }

    // Orbit weapons (positions derived from the interpolated angle and player position)
    for (const w of state.weapons) {
      if (w.def.behavior === 'aura') {
        drawAura(ctx, px, py, w.stats.area, now, w.def.evolved === true);
        continue;
      }
      if (w.def.behavior === 'drones') {
        const angle = lerp(w.prevOrbitAngle, w.orbitAngle, alpha);
        const n = Math.max(1, Math.round(w.stats.count));
        for (let i = 0; i < n; i++) {
          orbPosition(w, angle, i, px, py, this.orb);
          drawDrone(ctx, this.orb.x, this.orb.y + Math.sin(now * 0.006 + i) * 3, now, w.def.evolved === true);
        }
        continue;
      }
      if (w.def.behavior !== 'orbit') continue;
      const angle = lerp(w.prevOrbitAngle, w.orbitAngle, alpha);
      const n = Math.max(1, Math.round(w.stats.count));
      const orb = w.def.evolved ? GRAVITY_ORB : ORB_SPRITE;
      const scale = w.stats.projectileRadius / 11;
      for (let i = 0; i < n; i++) {
        orbPosition(w, angle, i, px, py, this.orb);
        this.sprites.draw(ctx, orb, 0, this.orb.x, this.orb.y, scale);
      }
    }

    // Overlays above entities (tree canopies)
    ctx.globalAlpha = 0.92;
    for (const c of chunks) {
      for (const o of c.obstacles) {
        const overlay = this.theme.overlays[o.prop];
        if (!overlay) continue;
        if (o.x < cull.minX || o.x > cull.maxX || o.y < cull.minY || o.y > cull.maxY) continue;
        this.sprites.draw(ctx, overlay, o.variant, o.x, o.y);
      }
    }
    ctx.globalAlpha = 1;

    this.drawPlayerHealth(px, py, player.hp / player.maxHp, player.radius);

    if (debugWorld) this.drawDebugWorld(chunks, px, py, player.radius, 1 / s);

    this.drawJoystick(joystick);

    this.stats.enemiesDrawn = enemies;
    this.stats.chunksDrawn = chunks.length;
    this.stats.propsDrawn = props;
    this.stats.decalsDrawn = decals;
    this.stats.spritesCached = this.sprites.size;
  }

  /**
   * Danger areas: the charge lane and slam circles fill up as the telegraph
   * runs out (full = it lands now). The volley windup shows a pulsing ring.
   */
  /** Redraws the player with the equipped gear (once per run). */
  setHeroLook(look: HeroLook): void {
    this.hero = playerSprite(look);
  }

  private drawBossTelegraphs(boss: BossBrain, alpha: number): void {
    const { ctx } = this;
    const e = boss.enemy;
    const t = Math.min(1, Math.max(0, boss.telegraphProgress));
    const bx = lerp(e.prevX, e.x, alpha);
    const by = lerp(e.prevY, e.y, alpha);
    if (boss.action === 'chargeWindup') {
      const len = boss.def.charge.distance + e.radius;
      const w = boss.def.charge.width;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.atan2(boss.dirY, boss.dirX));
      ctx.fillStyle = 'rgba(217, 95, 84, 0.16)';
      ctx.fillRect(0, -w / 2, len, w);
      ctx.fillStyle = 'rgba(217, 95, 84, 0.42)';
      ctx.fillRect(0, -w / 2, len * t, w);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255, 140, 120, 0.85)';
      ctx.strokeRect(0, -w / 2, len, w);
      // Chevrons pointing the way
      ctx.fillStyle = 'rgba(255, 220, 200, 0.55)';
      for (let d = e.radius + 30; d < len - 10; d += 70) {
        ctx.beginPath();
        ctx.moveTo(d + 12, 0);
        ctx.lineTo(d - 6, -12);
        ctx.lineTo(d - 6, 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (boss.action === 'slamWindup') {
      const r = boss.def.slam.radius;
      for (let i = 0; i < boss.slams.length; i += 2) {
        const sx = boss.slams[i]!;
        const sy = boss.slams[i + 1]!;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, TAU);
        ctx.fillStyle = 'rgba(217, 95, 84, 0.16)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 140, 120, 0.9)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, r * t, 0, TAU);
        ctx.fillStyle = 'rgba(217, 95, 84, 0.45)';
        ctx.fill();
      }
    } else if (boss.action === 'volleyWindup') {
      ctx.beginPath();
      ctx.arc(bx, by, e.radius + 8 + t * 26, 0, TAU);
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(255, 140, 120, ${0.3 + t * 0.6})`;
      ctx.stroke();
    }
  }

  /** Small health bar under the player, always visible. */
  private drawPlayerHealth(x: number, y: number, fraction: number, radius: number): void {
    const { ctx } = this;
    const w = 40;
    const h = 5;
    const top = y + radius + 8;
    const f = Math.max(0, Math.min(1, fraction));
    ctx.fillStyle = 'rgba(10, 18, 24, 0.75)';
    ctx.fillRect(x - w / 2 - 1.5, top - 1.5, w + 3, h + 3);
    ctx.fillStyle = f > 0.5 ? PALETTE.xp : f > 0.25 ? PALETTE.amber : PALETTE.danger;
    ctx.fillRect(x - w / 2, top, w * f, h);
  }

  private drawDebugWorld(chunks: readonly Chunk[], px: number, py: number, pr: number, unit: number): void {
    const { ctx } = this;
    ctx.lineWidth = 2 * unit;
    ctx.strokeStyle = 'rgba(244, 234, 210, 0.35)';
    for (const c of chunks) ctx.strokeRect(c.bounds.minX, c.bounds.minY, CHUNK_SIZE, CHUNK_SIZE);

    ctx.strokeStyle = 'rgba(217, 95, 84, 0.9)';
    ctx.beginPath();
    for (const c of chunks) {
      for (const o of c.obstacles) {
        if (o.shape === 'circle') {
          ctx.moveTo(o.x + o.r, o.y);
          ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        } else {
          ctx.rect(o.x - o.hw, o.y - o.hh, o.hw * 2, o.hh * 2);
        }
      }
    }
    ctx.stroke();

    ctx.strokeStyle = PALETTE.xp;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawJoystick(j: JoystickView): void {
    if (!j.active) return;
    const { ctx } = this;
    const dpr = this.viewport.pixelRatio;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clamp the knob to the ring for display.
    let kx = j.knobX - j.baseX;
    let ky = j.knobY - j.baseY;
    const d = Math.hypot(kx, ky);
    if (d > j.radius) {
      kx = (kx / d) * j.radius;
      ky = (ky / d) * j.radius;
    }

    ctx.beginPath();
    ctx.arc(j.baseX, j.baseY, j.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 37, 46, 0.35)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(244, 234, 210, 0.45)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(j.baseX + kx, j.baseY + ky, j.radius * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 234, 210, 0.7)';
    ctx.fill();
  }
}
