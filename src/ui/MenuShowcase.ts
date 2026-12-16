import { PALETTE } from '../rendering/palette';
import type { SpriteDef } from '../rendering/SpriteCache';
import {
  CRUSHER_SPRITE,
  DART_SPRITE,
  ENEMY_DIRECTIONS,
  HUSK_SPRITE,
  MITE_SPRITE,
  PLAYER_SPRITE,
  PROJECTILE_DIRECTIONS,
  SKITTER_SPRITE,
  XP_CRYSTAL_SPRITE,
  createGroundTile,
} from '../rendering/sprites';

interface Foe {
  sprite: SpriteDef;
  /** Orbit radius and angle around the hero. */
  r: number;
  a: number;
  speed: number;
  scale: number;
}

interface Dart {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
}

/** Visible world units across the showcase. */
const VIEW_W = 300;

/**
 * The animated scene behind the title on the start screen: the hero in the
 * middle, a slow ring of foes, darts flying out. Pure decoration: it reuses
 * the game's vector sprites and only runs while the start screen is open.
 */
export class MenuShowcase {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly ground: HTMLCanvasElement;
  private pattern: CanvasPattern | null = null;
  private raf = 0;
  private last = 0;
  private time = 0;
  private fireIn = 0.3;
  private nextTarget = 0;
  private readonly darts: Dart[] = [];
  private readonly foes: Foe[] = [
    { sprite: HUSK_SPRITE, r: 112, a: 0.3, speed: 0.12, scale: 1 },
    { sprite: SKITTER_SPRITE, r: 128, a: 1.4, speed: 0.12, scale: 1 },
    { sprite: CRUSHER_SPRITE, r: 150, a: 2.4, speed: 0.12, scale: 1 },
    { sprite: HUSK_SPRITE, r: 118, a: 3.4, speed: 0.12, scale: 1 },
    { sprite: MITE_SPRITE, r: 100, a: 4.1, speed: 0.12, scale: 1 },
    { sprite: MITE_SPRITE, r: 108, a: 4.35, speed: 0.12, scale: 1 },
    { sprite: SKITTER_SPRITE, r: 134, a: 5.2, speed: 0.12, scale: 1 },
  ];

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'showcase';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d');
    this.ground = createGroundTile();
  }

  start(): void {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (now: number): void => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private step(dt: number): void {
    this.time += dt;
    for (const f of this.foes) f.a += f.speed * dt;
    this.fireIn -= dt;
    if (this.fireIn <= 0) {
      this.fireIn = 0.55;
      const f = this.foes[this.nextTarget++ % this.foes.length];
      if (f) this.darts.push({ x: 0, y: 0, tx: Math.cos(f.a) * f.r, ty: Math.sin(f.a) * f.r * 0.62, t: 0 });
    }
    for (let i = this.darts.length - 1; i >= 0; i--) {
      const d = this.darts[i];
      if (!d) continue;
      d.t += dt * 2.6;
      if (d.t >= 1) this.darts.splice(i, 1);
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(this.canvas.clientWidth * dpr);
    const ch = Math.round(this.canvas.clientHeight * dpr);
    if (cw === 0 || ch === 0) return;
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    const scale = cw / VIEW_W;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.pattern ??= ctx.createPattern(this.ground, 'repeat');
    ctx.fillStyle = this.pattern ?? PALETTE.ground;
    ctx.fillRect(0, 0, cw, ch);

    ctx.setTransform(scale, 0, 0, scale, cw / 2, ch / 2 + 6 * scale);

    // A soft lit circle under the hero.
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 150);
    glow.addColorStop(0, 'rgba(217,156,67,0.22)');
    glow.addColorStop(1, 'rgba(217,156,67,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-VIEW_W, -VIEW_W, VIEW_W * 2, VIEW_W * 2);

    // A few XP crystals on the ground, gently bobbing.
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 0.6;
      const bob = Math.sin(this.time * 2 + i) * 2;
      this.blit(ctx, XP_CRYSTAL_SPRITE, i % 3, Math.cos(a) * 62, Math.sin(a) * 40 + bob, 1, 0);
    }

    // Foes sorted by y so the lower ones overlap the upper ones.
    const order = [...this.foes].sort((p, q) => Math.sin(p.a) * p.r - Math.sin(q.a) * q.r);
    for (const f of order) {
      const x = Math.cos(f.a) * f.r;
      const y = Math.sin(f.a) * f.r * 0.62;
      const face = Math.atan2(-y, -x);
      const dir = ((Math.round(face / ((Math.PI * 2) / ENEMY_DIRECTIONS)) % ENEMY_DIRECTIONS) + ENEMY_DIRECTIONS) % ENEMY_DIRECTIONS;
      const wobble = Math.sin(this.time * 6 + f.a * 3) * 1.2;
      this.blit(ctx, f.sprite, dir * 2, x, y + wobble, f.scale, 0);
    }

    for (const d of this.darts) {
      const x = d.tx * d.t;
      const y = d.ty * d.t;
      const ang = Math.atan2(d.ty, d.tx);
      const v = ((Math.round(ang / ((Math.PI * 2) / PROJECTILE_DIRECTIONS)) % PROJECTILE_DIRECTIONS) + PROJECTILE_DIRECTIONS) % PROJECTILE_DIRECTIONS;
      this.blit(ctx, DART_SPRITE, v, x, y, 1, 0);
    }

    // The hero aims at the foe it is shooting.
    const target = this.foes[(this.nextTarget + this.foes.length - 1) % this.foes.length];
    const aim = target ? Math.atan2(Math.sin(target.a) * target.r * 0.62, Math.cos(target.a) * target.r) : 0;
    this.blit(ctx, PLAYER_SPRITE, 0, 0, 0, 1.25, aim);

    // The edges fade into the page through a CSS mask (.showcase).
  }

  private blit(ctx: CanvasRenderingContext2D, def: SpriteDef, variant: number, x: number, y: number, s: number, rot: number): void {
    ctx.save();
    ctx.translate(x, y);
    if (s !== 1) ctx.scale(s, s);
    if (rot !== 0) ctx.rotate(rot);
    def.draw(ctx, variant);
    ctx.restore();
  }
}
