import type { DecalId, PropId } from '../data/biomes';
import { Random } from '../core/Random';
import { PALETTE } from './palette';
import type { SpriteDef } from './SpriteCache';
import { kindColor, type HeroLook } from '../meta/heroLook';

/**
 * Original placeholder art for Gunmunch, drawn with Canvas vector commands.
 * Every sprite is drawn facing +x / unrotated and centred on the origin.
 */

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

export function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

export function fillStroke(ctx: CanvasRenderingContext2D, fill: string, stroke: string, lw: number): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// ---------------------------------------------------------------- player

/** The Vanguard field operative: amber jacket, teal visor, backpack, sidearm. */
export const PLAYER_SPRITE: SpriteDef = {
  w: 64,
  h: 64,
  draw(ctx) {
    ctx.fillStyle = PALETTE.shadow;
    ellipse(ctx, 2, 5, 18, 15);
    ctx.fill();

    // Backpack
    rr(ctx, -22, -11, 13, 22, 4);
    fillStroke(ctx, '#4d6b5b', PALETTE.outline, 2);
    // Sidearm, held forward on the right
    rr(ctx, 6, 7, 21, 6, 2);
    fillStroke(ctx, '#2b3438', PALETTE.outline, 1.5);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(23, 8.5, 3, 3);
    // Body / jacket
    circle(ctx, 0, 0, 14);
    fillStroke(ctx, PALETTE.amber, '#6e4719', 2.5);
    // Shoulder straps
    ctx.strokeStyle = '#7d5523';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-2, 12);
    ctx.stroke();
    // Hands
    circle(ctx, 8, 10, 3.6);
    fillStroke(ctx, PALETTE.cream, '#6e4719', 1.2);
    circle(ctx, 9, -9, 3.6);
    fillStroke(ctx, PALETTE.cream, '#6e4719', 1.2);
    // Helmet
    circle(ctx, 1, 0, 9);
    fillStroke(ctx, '#2c4652', PALETTE.outline, 2);
    // Visor (faces forward)
    ctx.beginPath();
    ctx.arc(1, 0, 7.5, -0.9, 0.9);
    ctx.strokeStyle = PALETTE.xp;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  },
};

/**
 * The operative wearing the equipped gear (top-down): armour colours the
 * jacket, the helmet its dome, the weapon the gun's shape, gloves the hands,
 * boots the feet and the charm a glowing gem on the backpack.
 */
export function playerSprite(look: HeroLook): SpriteDef {
  const col = (slot: keyof HeroLook, fallback: string): string => {
    const g = look[slot];
    return g ? kindColor(slot, g.kind) : fallback;
  };
  const jacket = col('armor', PALETTE.amber);
  const helmet = col('helmet', '#2c4652');
  const gun = col('weapon', '#2b3438');
  const glove = col('gloves', PALETTE.cream);
  const boot = col('boots', '#4a3a2a');
  const wk = look.weapon?.kind ?? 0;
  const hk = look.helmet?.kind ?? -1;
  return {
    w: 72,
    h: 64,
    draw(ctx) {
      ctx.fillStyle = PALETTE.shadow;
      ellipse(ctx, 2, 5, 18, 15);
      ctx.fill();
      // Feet poke out behind the body
      for (const fy of [-7, 7]) {
        rr(ctx, -15, fy - 3.5, 9, 7, 3);
        fillStroke(ctx, boot, PALETTE.outline, 1.5);
      }
      // Backpack (+ charm gem)
      rr(ctx, -22, -11, 13, 22, 4);
      fillStroke(ctx, '#4d6b5b', PALETTE.outline, 2);
      if (look.charm) {
        circle(ctx, -16, 0, 3.6);
        fillStroke(ctx, kindColor('charm', look.charm.kind), PALETTE.outline, 1.2);
      }
      // Gun: length and bulk depend on the weapon kind
      if (wk === 4) {
        ctx.save();
        ctx.translate(9, 10);
        rr(ctx, 0, -2, 26, 4, 2);
        fillStroke(ctx, gun, PALETTE.outline, 1.5);
        ctx.restore();
      } else {
        const len = wk === 1 || wk === 3 ? 27 : wk === 5 ? 24 : 21;
        const h = wk === 5 ? 9 : wk === 2 ? 8 : 6;
        rr(ctx, 6, 10 - h / 2, len, h, 2);
        fillStroke(ctx, gun, PALETTE.outline, 1.5);
        ctx.fillStyle = look.weapon ? look.weapon.rim : PALETTE.amber;
        ctx.fillRect(4 + len, 8.5, 3, 3);
      }
      // Body / jacket
      circle(ctx, 0, 0, 14);
      fillStroke(ctx, jacket, PALETTE.outline, 2.5);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(-2, 12);
      ctx.stroke();
      // Hands
      circle(ctx, 8, 10, 3.6);
      fillStroke(ctx, glove, PALETTE.outline, 1.2);
      circle(ctx, 9, -9, 3.6);
      fillStroke(ctx, glove, PALETTE.outline, 1.2);
      // Helmet
      circle(ctx, 1, 0, 9);
      fillStroke(ctx, helmet, PALETTE.outline, 2);
      if (hk === 4) {
        // Crown points
        ctx.fillStyle = helmet;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          circle(ctx, 1 + Math.cos(a) * 9, Math.sin(a) * 9, 2.2);
          ctx.fill();
        }
      } else if (hk === 2) {
        ctx.strokeStyle = '#d95f54';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(1, 0, 7.5, -0.9, 0.9);
      ctx.strokeStyle = hk === 5 ? PALETTE.outline : PALETTE.xp;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    },
  };
}

// ---------------------------------------------------------------- props

const CAR_COLORS = ['#5e8f88', '#a65a4b', '#b8994f', '#6f7c84'] as const;

function drawCar(ctx: CanvasRenderingContext2D, variant: number, vertical: boolean): void {
  if (vertical) ctx.rotate(Math.PI / 2);
  const color = CAR_COLORS[variant % CAR_COLORS.length] ?? CAR_COLORS[0];
  // Shadow (drawn in rotated space, shifted so it stays down-right after rotation)
  ctx.fillStyle = PALETTE.shadow;
  rr(ctx, vertical ? -38 : -39, vertical ? -24 : -18, 84, 42, 10);
  ctx.fill();
  // Wheels
  ctx.fillStyle = '#1b2326';
  for (const [wx, wy] of [[-31, -24], [17, -24], [-31, 20], [17, 20]] as const) ctx.fillRect(wx, wy, 14, 4);
  // Body
  rr(ctx, -42, -21, 84, 42, 10);
  fillStroke(ctx, color, PALETTE.outline, 2.5);
  // Roof
  rr(ctx, -20, -15, 28, 30, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  // Windshield and rear window
  rr(ctx, 9, -16, 12, 32, 3);
  ctx.fillStyle = '#22323a';
  ctx.fill();
  rr(ctx, -31, -15, 9, 30, 3);
  ctx.fill();
  // Headlights
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(38, -16, 3, 6);
  ctx.fillRect(38, 10, 3, 6);
  // Damage: cracked windshield and rust patches vary by variant
  ctx.strokeStyle = 'rgba(244,234,210,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, -6 + variant * 2);
  ctx.lineTo(19, -12);
  ctx.moveTo(14, -6 + variant * 2);
  ctx.lineTo(18, 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,40,25,0.45)';
  ellipse(ctx, -8 - variant * 6, 12, 7, 4);
  ctx.fill();
}

function drawBarrier(ctx: CanvasRenderingContext2D, variant: number, vertical: boolean): void {
  if (vertical) ctx.rotate(Math.PI / 2);
  ctx.fillStyle = PALETTE.shadow;
  rr(ctx, vertical ? -36 : -35, vertical ? -13 : -6, 76, 20, 5);
  ctx.fill();
  rr(ctx, -38, -10, 76, 20, 5);
  fillStroke(ctx, '#a7afa8', '#56605b', 2);
  ctx.save();
  rr(ctx, -38, -10, 76, 20, 5);
  ctx.clip();
  ctx.fillStyle = variant === 0 ? PALETTE.danger : PALETTE.amber;
  for (let i = -40; i < 40; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 10);
    ctx.lineTo(i + 8, 10);
    ctx.lineTo(i + 16, -10);
    ctx.lineTo(i + 8, -10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCrate(ctx: CanvasRenderingContext2D, variant: number): void {
  ctx.fillStyle = PALETTE.shadow;
  ctx.fillRect(-14, -12, 34, 34);
  rr(ctx, -17, -17, 34, 34, 3);
  fillStroke(ctx, variant === 0 ? '#8d6b45' : '#7a6a4c', '#4c3824', 2);
  ctx.strokeStyle = '#5b4229';
  ctx.lineWidth = 2;
  ctx.strokeRect(-12, -12, 24, 24);
  ctx.beginPath();
  ctx.moveTo(-12, -12);
  ctx.lineTo(12, 12);
  if (variant === 1) {
    ctx.moveTo(12, -12);
    ctx.lineTo(-12, 12);
  }
  ctx.stroke();
}

function drawRubble(ctx: CanvasRenderingContext2D, variant: number): void {
  const rng = new Random(1000 + variant);
  ctx.fillStyle = PALETTE.shadow;
  ellipse(ctx, 3, 5, 26, 22);
  ctx.fill();
  const tones = ['#7d8782', '#69736f', '#8e978f', '#5f6965'];
  for (let i = 0; i < 6; i++) {
    const cx = rng.range(-12, 12);
    const cy = rng.range(-12, 12);
    const size = rng.range(7, 13);
    const sides = rng.int(4, 6);
    const rot = rng.range(0, Math.PI);
    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = rot + (s / sides) * Math.PI * 2;
      const rad = size * rng.range(0.7, 1.1);
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    fillStroke(ctx, tones[i % tones.length] ?? '#7d8782', '#3e4744', 1.5);
  }
}

function drawPillar(ctx: CanvasRenderingContext2D, variant: number): void {
  ctx.fillStyle = PALETTE.shadow;
  ellipse(ctx, 4, 6, 17, 16);
  ctx.fill();
  circle(ctx, 0, 0, 16);
  fillStroke(ctx, '#b4bcb2', '#5d6762', 2.5);
  circle(ctx, 0, 0, 10);
  ctx.strokeStyle = 'rgba(70,80,76,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Broken top
  ctx.fillStyle = '#8c958c';
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(6, -9 + variant * 3);
  ctx.lineTo(8, 2);
  ctx.lineTo(-2, 5);
  ctx.closePath();
  ctx.fill();
}

function drawTrunk(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.shadow;
  ellipse(ctx, 3, 4, 14, 12);
  ctx.fill();
  circle(ctx, 0, 0, 11);
  fillStroke(ctx, '#5b4636', '#33261c', 2);
  circle(ctx, 0, 0, 5);
  ctx.strokeStyle = '#47362a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Dead-tree canopy, drawn ABOVE the player so the world has depth. */
function drawCanopy(ctx: CanvasRenderingContext2D, variant: number): void {
  const rng = new Random(2000 + variant);
  ctx.lineCap = 'round';
  const branches = 7;
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI * 2 + rng.range(-0.3, 0.3);
    const len = rng.range(30, 46);
    const ex = Math.cos(a) * len;
    const ey = Math.sin(a) * len;
    ctx.strokeStyle = '#4a3a2c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(ex * 0.5 + rng.range(-8, 8), ey * 0.5 + rng.range(-8, 8), ex, ey);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ex * 0.6, ey * 0.6);
    ctx.lineTo(ex * 0.6 + Math.cos(a + 0.8) * 14, ey * 0.6 + Math.sin(a + 0.8) * 14);
    ctx.stroke();
  }
  // Sparse surviving leaves
  for (let i = 0; i < 9; i++) {
    const a = rng.range(0, Math.PI * 2);
    const d = rng.range(14, 40);
    circle(ctx, Math.cos(a) * d, Math.sin(a) * d, rng.range(6, 11));
    ctx.fillStyle = i % 3 === 0 ? 'rgba(127,156,110,0.75)' : 'rgba(96,122,88,0.7)';
    ctx.fill();
  }
}

/** Roof of a collapsed building: a solid block you walk around. */
function drawRuin(ctx: CanvasRenderingContext2D, variant: number): void {
  ctx.fillStyle = PALETTE.shadow;
  ctx.fillRect(-60, -42, 132, 96);
  rr(ctx, -66, -48, 132, 96, 4);
  fillStroke(ctx, variant === 0 ? '#5d6a66' : '#6a5f57', '#2f3836', 3);
  // Parapet
  ctx.strokeStyle = 'rgba(200,210,200,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(-60, -42, 120, 84);
  // Vents / AC units
  ctx.fillStyle = '#8c968f';
  ctx.fillRect(-48, -30, 18, 14);
  ctx.fillRect(-48, -10, 18, 14);
  ctx.strokeStyle = '#4a5450';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-48, -30, 18, 14);
  ctx.strokeRect(-48, -10, 18, 14);
  // Collapsed hole
  ctx.fillStyle = '#1d2628';
  ctx.beginPath();
  ctx.moveTo(10, -20);
  ctx.lineTo(38, -26);
  ctx.lineTo(46, 4);
  ctx.lineTo(24, 18);
  ctx.lineTo(6, 4);
  ctx.closePath();
  ctx.fill();
  // Debris on the roof
  ctx.fillStyle = '#7d8782';
  for (const [dx, dy, s] of [[2, 22, 7], [-12, 28, 5], [50, 26, 6], [-30, 24, 4]] as const) {
    ctx.fillRect(dx, dy, s, s);
  }
}

function prop(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, variant: number) => void): SpriteDef {
  return { w, h, draw };
}

export const PROP_SPRITES: Partial<Record<PropId, SpriteDef>> = {
  carH: prop(104, 64, (c, v) => drawCar(c, v, false)),
  carV: prop(64, 104, (c, v) => drawCar(c, v, true)),
  barrierH: prop(88, 32, (c, v) => drawBarrier(c, v, false)),
  barrierV: prop(32, 88, (c, v) => drawBarrier(c, v, true)),
  crate: prop(46, 46, drawCrate),
  rubble: prop(64, 64, drawRubble),
  pillar: prop(44, 44, drawPillar),
  tree: prop(36, 36, drawTrunk),
  ruin: prop(148, 112, drawRuin),
};

/** Props with a part drawn above entities. */
export const PROP_OVERLAYS: Partial<Record<PropId, SpriteDef>> = {
  tree: prop(110, 110, drawCanopy),
};

// ---------------------------------------------------------------- decals

function drawCrack(ctx: CanvasRenderingContext2D, variant: number): void {
  const rng = new Random(3000 + variant);
  ctx.strokeStyle = 'rgba(18, 26, 28, 0.5)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  let x = -26;
  let y = rng.range(-6, 6);
  ctx.moveTo(x, y);
  for (let i = 0; i < 6; i++) {
    x += rng.range(6, 10);
    y += rng.range(-7, 7);
    ctx.lineTo(x, y);
    if (rng.chance(0.4)) {
      ctx.lineTo(x + rng.range(-6, 6), y + rng.range(-12, 12));
      ctx.moveTo(x, y);
    }
  }
  ctx.stroke();
}

function drawGrass(ctx: CanvasRenderingContext2D, variant: number): void {
  const rng = new Random(4000 + variant);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = rng.range(-10, 10);
    ctx.strokeStyle = i % 2 ? 'rgba(127,156,110,0.8)' : 'rgba(169,195,156,0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx, 8);
    ctx.lineTo(bx + rng.range(-5, 5), rng.range(-9, 0));
    ctx.stroke();
  }
}

function drawPebbles(ctx: CanvasRenderingContext2D, variant: number): void {
  const rng = new Random(5000 + variant);
  for (let i = 0; i < 5; i++) {
    circle(ctx, rng.range(-8, 8), rng.range(-8, 8), rng.range(1.5, 3.2));
    ctx.fillStyle = i % 2 ? '#56635e' : '#6d7a74';
    ctx.fill();
  }
}

function drawStain(ctx: CanvasRenderingContext2D, variant: number): void {
  ctx.fillStyle = 'rgba(14, 20, 22, 0.2)';
  ellipse(ctx, 0, 0, 22 + variant * 4, 14);
  ctx.fill();
  ellipse(ctx, 10, 6, 10, 6);
  ctx.fill();
}

export const DECAL_SPRITES: Record<DecalId, SpriteDef> = {
  crack: { w: 64, h: 40, draw: drawCrack },
  grass: { w: 28, h: 24, draw: drawGrass },
  pebbles: { w: 24, h: 24, draw: drawPebbles },
  stain: { w: 64, h: 40, draw: drawStain },
};

/** A small, subtle ground texture tile (world units = pixels), tiled as a pattern. */
export function createGroundTile(look: { ground: string; speckLight: string; speckDark: string } = { ground: PALETTE.ground, speckLight: 'rgba(200, 215, 195, 0.05)', speckDark: 'rgba(10, 18, 20, 0.08)' }): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = look.ground;
  ctx.fillRect(0, 0, size, size);
  const rng = new Random(77);
  for (let i = 0; i < 900; i++) {
    const light = rng.chance(0.5);
    ctx.fillStyle = light ? look.speckLight : look.speckDark;
    const s = rng.range(1, 3);
    ctx.fillRect(rng.int(0, size - 1), rng.int(0, size - 1), s, s);
  }
  return canvas;
}

// ---------------------------------------------------------------- enemies

/** Directions prerendered per rotating sprite (no per-frame rotation cost). */
export const ENEMY_DIRECTIONS = 8;
export const PROJECTILE_DIRECTIONS = 16;

function drawHuskBody(ctx: CanvasRenderingContext2D, flash: boolean): void {
  const body = flash ? '#fff4e0' : '#c9655a';
  const dark = flash ? '#e8d9c0' : '#5a2420';
  // Lumpy mutated back
  for (const [bx, by, br] of [[-9, -7, 6], [-11, 5, 5.5], [-3, -11, 4.5]] as const) {
    circle(ctx, bx, by, br);
    fillStroke(ctx, flash ? '#fff4e0' : '#a8493f', dark, 1.5);
  }
  // Claws reaching forward
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -9);
  ctx.lineTo(15, -11);
  ctx.moveTo(6, 9);
  ctx.lineTo(15, 11);
  ctx.stroke();
  // Body
  ellipse(ctx, 0, 0, 13, 12);
  fillStroke(ctx, body, dark, 2.2);
  // Eyes (pale, facing forward)
  if (!flash) {
    for (const ey of [-4.5, 4.5]) {
      circle(ctx, 6, ey, 3.4);
      ctx.fillStyle = PALETTE.cream;
      ctx.fill();
      circle(ctx, 7.4, ey, 1.6);
      ctx.fillStyle = '#2a1210';
      ctx.fill();
    }
  }
}

/** Husk: variants = direction × 2 (normal, hit flash). */
export const HUSK_SPRITE: SpriteDef = {
  w: 44,
  h: 44,
  draw(ctx, variant) {
    const dir = variant >> 1;
    const flash = (variant & 1) === 1;
    ctx.fillStyle = PALETTE.shadow;
    ellipse(ctx, 1, 5, 14, 11);
    ctx.fill();
    ctx.rotate((dir / ENEMY_DIRECTIONS) * Math.PI * 2);
    drawHuskBody(ctx, flash);
  },
};

/** Builds a rotating enemy sprite: variants = direction × 2 (normal, hit flash). */
function enemySprite(
  size: number,
  shadow: readonly [number, number, number, number],
  body: (ctx: CanvasRenderingContext2D, flash: boolean) => void,
): SpriteDef {
  return {
    w: size,
    h: size,
    draw(ctx, variant) {
      const dir = variant >> 1;
      ctx.fillStyle = PALETTE.shadow;
      ellipse(ctx, shadow[0], shadow[1], shadow[2], shadow[3]);
      ctx.fill();
      ctx.rotate((dir / ENEMY_DIRECTIONS) * Math.PI * 2);
      body(ctx, (variant & 1) === 1);
    },
  };
}

function eyes(ctx: CanvasRenderingContext2D, x: number, ys: readonly number[], r: number, pupil = '#2a1210'): void {
  for (const ey of ys) {
    circle(ctx, x, ey, r);
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
    circle(ctx, x + r * 0.4, ey, r * 0.47);
    ctx.fillStyle = pupil;
    ctx.fill();
  }
}

const FLASH = '#fff4e0';
const FLASH_DARK = '#e8d9c0';

/** Skitter (Runner): lean, long-legged, sickly yellow-green. */
export const SKITTER_SPRITE = enemySprite(40, [1, 4, 11, 8], (ctx, flash) => {
  const dark = flash ? FLASH_DARK : '#3d3d14';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(2, side * 4);
    ctx.lineTo(9, side * 13);
    ctx.moveTo(-3, side * 4);
    ctx.lineTo(-3, side * 14);
    ctx.moveTo(-6, side * 3);
    ctx.lineTo(-14, side * 11);
  }
  ctx.stroke();
  ellipse(ctx, -5, 0, 7, 5.5);
  fillStroke(ctx, flash ? FLASH : '#8f8a34', dark, 1.6);
  ellipse(ctx, 4, 0, 7.5, 6);
  fillStroke(ctx, flash ? FLASH : '#c2bb4f', dark, 1.8);
  if (!flash) eyes(ctx, 7, [-2.6, 2.6], 2.3);
});

/** Crusher (Brute): hulking armoured back plates, heavy fists. */
export const CRUSHER_SPRITE = enemySprite(66, [2, 8, 25, 19], (ctx, flash) => {
  const dark = flash ? FLASH_DARK : '#2c1f30';
  // Fists
  for (const side of [-1, 1]) {
    circle(ctx, 16, side * 17, 7.5);
    fillStroke(ctx, flash ? FLASH : '#6b5070', dark, 2);
  }
  // Body
  rr(ctx, -21, -20, 40, 40, 14);
  fillStroke(ctx, flash ? FLASH : '#83647f', dark, 2.6);
  // Armour plates along the back
  for (const [px, py, pw, ph] of [[-19, -13, 12, 26], [-6, -16, 9, 32]] as const) {
    rr(ctx, px, py, pw, ph, 4);
    fillStroke(ctx, flash ? FLASH_DARK : '#5a4058', dark, 1.8);
  }
  if (!flash) {
    // Brow ridge + small angry eyes
    rr(ctx, 7, -9, 9, 18, 3);
    ctx.fillStyle = '#5a4058';
    ctx.fill();
    eyes(ctx, 12, [-4.5, 4.5], 2.4, '#4a0f0a');
  }
});

/** Mite (Swarm): tiny round tick with feelers. */
export const MITE_SPRITE = enemySprite(26, [1, 3, 8, 6], (ctx, flash) => {
  const dark = flash ? FLASH_DARK : '#3a1428';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5, -3);
  ctx.lineTo(10, -7);
  ctx.moveTo(5, 3);
  ctx.lineTo(10, 7);
  ctx.stroke();
  circle(ctx, 0, 0, 8);
  fillStroke(ctx, flash ? FLASH : '#a8506f', dark, 1.6);
  circle(ctx, -2.5, -2.5, 3);
  ctx.fillStyle = flash ? FLASH_DARK : 'rgba(255,255,255,0.22)';
  ctx.fill();
  if (!flash) eyes(ctx, 4, [-2.4, 2.4], 1.8);
});

/** Gorgemaw (boss): a huge maw with teeth, spiked back. Variants = direction × 2. */
export const GORGEMAW_SPRITE = enemySprite(124, [3, 12, 46, 36], (ctx, flash) => {
  const dark = flash ? FLASH_DARK : '#2a0f14';
  const skin = flash ? FLASH : '#7c3442';
  // Back spikes
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * 0.62 + (i / 6) * Math.PI * 0.76;
    const bx = Math.cos(a) * 38;
    const by = Math.sin(a) * 38;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(a + 0.35) * 6, by + Math.sin(a + 0.35) * 6);
    ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
    ctx.lineTo(bx + Math.cos(a - 0.35) * 6, by + Math.sin(a - 0.35) * 6);
    ctx.closePath();
    fillStroke(ctx, flash ? FLASH_DARK : '#d8c6a0', dark, 2);
  }
  // Body
  ellipse(ctx, -2, 0, 46, 42);
  fillStroke(ctx, skin, dark, 3.5);
  // Warts / lumps
  if (!flash) {
    for (const [wx, wy, wr] of [[-24, -18, 7], [-28, 14, 6], [-12, 26, 5], [-10, -30, 5]] as const) {
      circle(ctx, wx, wy, wr);
      ctx.fillStyle = '#5e2531';
      ctx.fill();
    }
  }
  // Maw
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.quadraticCurveTo(30, -34, 46, -14);
  ctx.lineTo(46, 14);
  ctx.quadraticCurveTo(30, 34, 8, 0);
  ctx.closePath();
  fillStroke(ctx, flash ? FLASH_DARK : '#2a0a10', dark, 2.5);
  // Teeth
  ctx.fillStyle = flash ? FLASH : PALETTE.cream;
  for (let i = 0; i < 5; i++) {
    const t = 0.15 + i * 0.17;
    for (const side of [-1, 1]) {
      const tx = 10 + t * 36;
      const ty = side * (6 + Math.sin(t * Math.PI) * 20);
      ctx.beginPath();
      ctx.moveTo(tx - 3, ty);
      ctx.lineTo(tx + 3, ty);
      ctx.lineTo(tx, ty - side * 8);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Eyes above the maw
  if (!flash) eyes(ctx, 0, [-22, 22], 6, '#d95f54');
});

/** Elite aura: gold ring with a soft glow, drawn under the enemy (scaled to its radius). */
export const ELITE_AURA_SPRITE: SpriteDef = {
  w: 64,
  h: 64,
  draw(ctx) {
    const glow = ctx.createRadialGradient(0, 0, 14, 0, 0, 31);
    glow.addColorStop(0, 'rgba(217,156,67,0.0)');
    glow.addColorStop(0.7, 'rgba(217,156,67,0.35)');
    glow.addColorStop(1, 'rgba(217,156,67,0)');
    ctx.fillStyle = glow;
    circle(ctx, 0, 0, 31);
    ctx.fill();
    circle(ctx, 0, 0, 24);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f0b85a';
    ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  },
};

/** Boss volley shot: glowing acid glob. */
export const HOSTILE_SHOT_SPRITE: SpriteDef = {
  w: 30,
  h: 30,
  draw(ctx) {
    const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 14);
    halo.addColorStop(0, 'rgba(217,95,84,0.6)');
    halo.addColorStop(1, 'rgba(217,95,84,0)');
    ctx.fillStyle = halo;
    circle(ctx, 0, 0, 14);
    ctx.fill();
    circle(ctx, 0, 0, 8);
    fillStroke(ctx, '#e8775f', '#5a1a14', 2);
    circle(ctx, -2.5, -2.5, 2.5);
    ctx.fillStyle = 'rgba(255,240,220,0.8)';
    ctx.fill();
  },
};

// ---------------------------------------------------------------- projectiles

/** Seeker Dart: amber energy dart with a short trail. Variants = direction. */
export const DART_SPRITE: SpriteDef = {
  w: 36,
  h: 36,
  draw(ctx, variant) {
    ctx.rotate((variant / PROJECTILE_DIRECTIONS) * Math.PI * 2);
    const trail = ctx.createLinearGradient(-16, 0, 4, 0);
    trail.addColorStop(0, 'rgba(217,156,67,0)');
    trail.addColorStop(1, 'rgba(217,156,67,0.55)');
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(2, -3.5);
    ctx.lineTo(2, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    fillStroke(ctx, '#ffd27a', '#8a5412', 1.5);
    circle(ctx, 3, 0, 1.8);
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
  },
};

// ---------------------------------------------------------------- pickups

const CRYSTAL_SIZES = [6, 8, 10] as const;

/** XP crystal: green faceted gem. Variants = size tier. */
export const XP_CRYSTAL_SPRITE: SpriteDef = {
  w: 28,
  h: 28,
  draw(ctx, variant) {
    const s = CRYSTAL_SIZES[variant] ?? CRYSTAL_SIZES[0];
    ctx.fillStyle = 'rgba(8,14,16,0.3)';
    ellipse(ctx, 1, s * 0.9, s * 0.8, s * 0.35);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.75, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.75, 0);
    ctx.closePath();
    fillStroke(ctx, variant === 2 ? '#9be0bf' : PALETTE.xp, '#24523f', 1.5);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.75, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  },
};

/** Scattergun pellet: small hot slug with a streak. Variants = direction. */
export const PELLET_SPRITE: SpriteDef = {
  w: 26,
  h: 26,
  draw(ctx, variant) {
    ctx.rotate((variant / PROJECTILE_DIRECTIONS) * Math.PI * 2);
    const trail = ctx.createLinearGradient(-11, 0, 3, 0);
    trail.addColorStop(0, 'rgba(244,234,210,0)');
    trail.addColorStop(1, 'rgba(244,234,210,0.6)');
    ctx.fillStyle = trail;
    ctx.fillRect(-11, -2, 14, 4);
    circle(ctx, 3, 0, 4);
    fillStroke(ctx, '#f4ead2', '#9a6a2a', 1.4);
  },
};

/** Orbit orb: teal energy sphere with a soft halo. */
export const ORB_SPRITE: SpriteDef = {
  w: 40,
  h: 40,
  draw(ctx) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 19);
    halo.addColorStop(0, 'rgba(114,196,160,0.55)');
    halo.addColorStop(1, 'rgba(114,196,160,0)');
    ctx.fillStyle = halo;
    circle(ctx, 0, 0, 19);
    ctx.fill();
    circle(ctx, 0, 0, 10);
    fillStroke(ctx, '#8fe0bd', '#1f5a46', 2);
    circle(ctx, -3, -3, 3.5);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
  },
};

/** Medkit: cream box with a red cross. */
export const MEDKIT_SPRITE: SpriteDef = {
  w: 30,
  h: 30,
  draw(ctx) {
    ctx.fillStyle = 'rgba(8,14,16,0.3)';
    ellipse(ctx, 1, 9, 10, 4);
    ctx.fill();
    rr(ctx, -10, -9, 20, 17, 4);
    fillStroke(ctx, PALETTE.cream, '#5a3a2a', 1.8);
    ctx.fillStyle = PALETTE.danger;
    ctx.fillRect(-2.5, -6, 5, 11);
    ctx.fillRect(-6.5, -2, 13, 4);
  },
};

/** Supply cache: reinforced amber crate with a teal light. Variant 1 = light off (unused). */
export const CACHE_SPRITE: SpriteDef = {
  w: 48,
  h: 48,
  draw(ctx) {
    ctx.fillStyle = PALETTE.shadow;
    ellipse(ctx, 2, 12, 18, 7);
    ctx.fill();
    rr(ctx, -16, -13, 32, 26, 5);
    fillStroke(ctx, '#3f5560', '#152229', 2.2);
    rr(ctx, -16, -13, 32, 9, 4);
    fillStroke(ctx, PALETTE.amber, '#5a3a10', 1.8);
    // Straps and latch
    ctx.fillStyle = '#26363e';
    ctx.fillRect(-9, -4, 4, 17);
    ctx.fillRect(5, -4, 4, 17);
    rr(ctx, -4, -6, 8, 7, 2);
    fillStroke(ctx, PALETTE.cream, '#5a3a10', 1.2);
    // Teal beacon light
    circle(ctx, 0, 4, 3.2);
    ctx.fillStyle = '#8fe0bd';
    ctx.fill();
  },
};

/** Soft pulsing glow under a supply cache, so it reads as "go here". */
export const CACHE_GLOW_SPRITE: SpriteDef = {
  w: 90,
  h: 90,
  draw(ctx) {
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 44);
    g.addColorStop(0, 'rgba(143,224,189,0.55)');
    g.addColorStop(1, 'rgba(143,224,189,0)');
    ctx.fillStyle = g;
    circle(ctx, 0, 0, 44);
    ctx.fill();
  },
};

/** Magnet pickup: red horseshoe with cream tips. */
export const MAGNET_SPRITE: SpriteDef = {
  w: 32,
  h: 32,
  draw(ctx) {
    ctx.fillStyle = 'rgba(8,14,16,0.3)';
    ellipse(ctx, 1, 11, 10, 4);
    ctx.fill();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#3a1210';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, -1, 8, Math.PI, 0, true);
    ctx.lineTo(8, -9);
    ctx.moveTo(-8, -1);
    ctx.lineTo(-8, -9);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -1, 8, Math.PI, 0, true);
    ctx.lineTo(8, -7);
    ctx.moveTo(-8, -1);
    ctx.lineTo(-8, -7);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(-11, -12, 6, 5);
    ctx.fillRect(5, -12, 6, 5);
  },
};

/** Bomb pickup: round charge with a lit fuse. */
export const BOMB_SPRITE: SpriteDef = {
  w: 32,
  h: 32,
  draw(ctx) {
    ctx.fillStyle = 'rgba(8,14,16,0.3)';
    ellipse(ctx, 1, 11, 10, 4);
    ctx.fill();
    circle(ctx, 0, 2, 9);
    fillStroke(ctx, '#2c3a40', '#0e1619', 2);
    circle(ctx, -3, -1, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.quadraticCurveTo(8, -12, 11, -11);
    ctx.stroke();
    circle(ctx, 11, -11, 3);
    ctx.fillStyle = '#ffd27a';
    ctx.fill();
  },
};
