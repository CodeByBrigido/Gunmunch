import type { AccessoryKind, BiomeLook, DecalId, Material, PropId, Tint } from '../data/biomes';
import type { EnemyId } from '../data/enemies';
import { Random } from '../core/Random';
import { PALETTE } from './palette';
import type { SpriteDef } from './SpriteCache';
import {
  circle,
  CRUSHER_SPRITE,
  DECAL_SPRITES,
  ellipse,
  ENEMY_DIRECTIONS,
  fillStroke,
  GORGEMAW_SPRITE,
  HUSK_SPRITE,
  MITE_SPRITE,
  PROP_OVERLAYS,
  PROP_SPRITES,
  rr,
  SKITTER_SPRITE,
} from './sprites';

/**
 * Themed art: the 10 maps share the city sprites recoloured with a colour
 * matrix, plus their own props (rock, crystal, pine, ...) drawn from three
 * material colours, and enemies get a skin (recolour + an accessory).
 */

// ---------------------------------------------------------------- colour matrix

/** Hue rotation, saturation and brightness as one 3×3 matrix (same maths as SVG feColorMatrix). */
export function colorMatrix(t: Tint): number[] {
  const a = (t.hue * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const h = [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ];
  const k = t.sat;
  const sm = [
    0.213 + 0.787 * k, 0.715 - 0.715 * k, 0.072 - 0.072 * k,
    0.213 - 0.213 * k, 0.715 + 0.285 * k, 0.072 - 0.072 * k,
    0.213 - 0.213 * k, 0.715 - 0.715 * k, 0.072 + 0.928 * k,
  ];
  const out: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let col = 0; col < 3; col++) {
      let v = 0;
      for (let i = 0; i < 3; i++) v += sm[r * 3 + i]! * h[i * 3 + col]!;
      out.push(v * t.bright);
    }
  return out;
}

// ---------------------------------------------------------------- themed props

const FALLBACK: Material = { main: '#7d8782', dark: '#3e4744', light: '#aab3ad' };

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.fillStyle = PALETTE.shadow;
  ellipse(ctx, x, y, rx, ry);
  ctx.fill();
}

function blob(ctx: CanvasRenderingContext2D, rng: Random, cx: number, cy: number, r: number, sides: number): void {
  const rot = rng.range(0, Math.PI);
  ctx.beginPath();
  for (let s = 0; s < sides; s++) {
    const a = rot + (s / sides) * Math.PI * 2;
    const rad = r * rng.range(0.78, 1.08);
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (s === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const DRAW: Record<string, (ctx: CanvasRenderingContext2D, v: number, m: Material) => void> = {
  rock(ctx, v, m) {
    const rng = new Random(6100 + v);
    shadow(ctx, 4, 6, 25, 20);
    blob(ctx, rng, 0, 0, 23, 7);
    fillStroke(ctx, m.main, m.dark, 2.5);
    blob(ctx, rng, -6, -6, 10, 6);
    ctx.fillStyle = m.light;
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    blob(ctx, rng, 9, 7, 7, 5);
    ctx.fillStyle = m.dark;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  crystal(ctx, v, m) {
    const rng = new Random(6200 + v);
    shadow(ctx, 4, 7, 20, 14);
    const shards = 4 + v;
    for (let i = 0; i < shards; i++) {
      const a = -Math.PI / 2 + rng.range(-1.2, 1.2);
      const len = rng.range(16, 28);
      const bx = rng.range(-8, 8);
      const by = rng.range(-2, 8);
      const tx = bx + Math.cos(a) * len;
      const ty = by + Math.sin(a) * len;
      const w = rng.range(4, 7);
      const nx = Math.cos(a + Math.PI / 2) * w;
      const ny = Math.sin(a + Math.PI / 2) * w;
      ctx.beginPath();
      ctx.moveTo(bx + nx, by + ny);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - nx, by - ny);
      ctx.closePath();
      fillStroke(ctx, i % 2 ? m.main : m.light, m.dark, 1.8);
    }
  },
  pine(ctx, _v, m) {
    shadow(ctx, 3, 4, 13, 11);
    circle(ctx, 0, 0, 9);
    fillStroke(ctx, '#5b4636', '#33261c', 2);
    void m;
  },
  cactus(ctx, v, m) {
    shadow(ctx, 3, 5, 14, 11);
    circle(ctx, 0, 0, 11);
    fillStroke(ctx, m.main, m.dark, 2);
    for (const [ax, ay] of v === 1 ? [[-13, -3]] : v === 2 ? [[12, 2], [-12, -5]] : [[12, -4]]) {
      circle(ctx, ax!, ay!, 6);
      fillStroke(ctx, m.main, m.dark, 1.8);
    }
    ctx.strokeStyle = m.light;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.stroke();
    }
    if (v === 0) {
      circle(ctx, 2, -3, 3);
      ctx.fillStyle = '#e8708a';
      ctx.fill();
    }
  },
  mushroom(ctx, v, m) {
    shadow(ctx, 4, 6, 20, 16);
    const r = 17 + v * 2;
    circle(ctx, 0, 0, r);
    fillStroke(ctx, m.main, m.dark, 2.5);
    const rng = new Random(6300 + v);
    for (let i = 0; i < 5; i++) {
      const a = rng.range(0, Math.PI * 2);
      const d = rng.range(3, r - 6);
      circle(ctx, Math.cos(a) * d, Math.sin(a) * d, rng.range(2, 4.5));
      ctx.fillStyle = m.light;
      ctx.fill();
    }
  },
  log(ctx, v, m) {
    ctx.fillStyle = PALETTE.shadow;
    rr(ctx, -40, -8, 86, 24, 11);
    ctx.fill();
    rr(ctx, -43, -12, 86, 24, 11);
    fillStroke(ctx, m.main, m.dark, 2.2);
    ctx.strokeStyle = m.dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-30, -4);
    ctx.lineTo(20, -4);
    ctx.moveTo(-20, 5);
    ctx.lineTo(30, 5);
    ctx.stroke();
    ellipse(ctx, 37, 0, 6, 11);
    fillStroke(ctx, m.light, m.dark, 1.8);
    if (v === 1) {
      circle(ctx, -14, -8, 5);
      ctx.fillStyle = m.light;
      ctx.fill();
    }
  },
  barrel(ctx, v, m) {
    shadow(ctx, 3, 5, 15, 13);
    circle(ctx, 0, 0, 13);
    fillStroke(ctx, m.main, m.dark, 2.2);
    circle(ctx, 0, 0, 9);
    ctx.strokeStyle = m.dark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (v === 2) {
      circle(ctx, 0, 0, 5);
      ctx.fillStyle = m.light;
      ctx.fill();
    } else {
      circle(ctx, 3, -3, 2.5);
      ctx.fillStyle = m.dark;
      ctx.fill();
    }
  },
  bones(ctx, v, m) {
    const rng = new Random(6400 + v);
    shadow(ctx, 2, 4, 18, 12);
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = rng.range(0, Math.PI);
      const x = rng.range(-6, 6);
      const y = rng.range(-6, 6);
      const l = rng.range(9, 14);
      ctx.strokeStyle = m.dark;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
      ctx.strokeStyle = m.main;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    // Skull
    circle(ctx, 4, -2, 8);
    fillStroke(ctx, m.light, m.dark, 1.8);
    ctx.fillStyle = m.dark;
    circle(ctx, 1.5, -3, 2);
    ctx.fill();
    circle(ctx, 6.5, -3, 2);
    ctx.fill();
  },
  pool(ctx, v, m) {
    const rng = new Random(6500 + v);
    blob(ctx, rng, 0, 0, 32, 9);
    fillStroke(ctx, m.dark, m.dark, 4);
    blob(ctx, rng, 0, 0, 26, 9);
    ctx.fillStyle = m.main;
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      circle(ctx, rng.range(-14, 14), rng.range(-14, 14), rng.range(2, 4));
      ctx.fillStyle = m.light;
      ctx.globalAlpha = 0.7;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  },
  pod(ctx, v, m) {
    shadow(ctx, 3, 6, 16, 13);
    ellipse(ctx, 0, 0, 13 + v, 16 + v);
    fillStroke(ctx, m.main, m.dark, 2.4);
    ellipse(ctx, -4, -5, 4, 6);
    ctx.fillStyle = m.light;
    ctx.globalAlpha = 0.6;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = m.dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(0, 9, 8, 4);
    ctx.stroke();
  },
  spire(ctx, v, m) {
    const rng = new Random(6600 + v);
    shadow(ctx, 5, 7, 18, 14);
    blob(ctx, rng, 0, 0, 16, 6);
    fillStroke(ctx, m.main, m.dark, 2.4);
    blob(ctx, rng, -1, -1, 10, 5);
    ctx.fillStyle = m.light;
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    circle(ctx, -2, -2, 4);
    ctx.fillStyle = m.light;
    ctx.fill();
  },
};

const SIZES: Partial<Record<PropId, [number, number]>> = {
  rock: [64, 64],
  crystal: [64, 64],
  pine: [32, 32],
  cactus: [52, 44],
  mushroom: [56, 56],
  log: [100, 40],
  barrel: [36, 36],
  bones: [48, 44],
  pool: [76, 76],
  pod: [44, 50],
  spire: [48, 48],
};

/** Pine canopy: three stacked star layers, drawn above entities. */
function pineCanopy(m: Material): SpriteDef {
  return {
    w: 84,
    h: 84,
    draw(ctx, v) {
      const layers = [34, 24, 13];
      layers.forEach((r, li) => {
        const points = 9 - li;
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
          const a = (i / (points * 2)) * Math.PI * 2 + v * 0.3 + li * 0.2;
          const rad = i % 2 ? r * 0.62 : r;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        fillStroke(ctx, li === 2 ? m.light : m.main, m.dark, 2);
      });
    },
  };
}

// ---------------------------------------------------------------- enemy accessories

const BODY_R: Record<EnemyId, number> = { husk: 13, skitter: 8, crusher: 20, mite: 8, gorgemaw: 44 };

function accessory(ctx: CanvasRenderingContext2D, kind: AccessoryKind, color: string, r: number): void {
  const dark = 'rgba(20, 12, 12, 0.75)';
  const lw = Math.max(1, r * 0.09);
  switch (kind) {
    case 'spores':
      for (const [x, y, s] of [[-0.45, -0.35, 0.24], [-0.15, 0.45, 0.2], [-0.6, 0.25, 0.17], [0.05, -0.5, 0.15]] as const) {
        circle(ctx, x * r, y * r, s * r);
        fillStroke(ctx, color, dark, lw);
      }
      break;
    case 'horns':
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0.1 * r, side * 0.45 * r);
        ctx.quadraticCurveTo(0.55 * r, side * 1.05 * r, 1.05 * r, side * 0.8 * r);
        ctx.lineTo(0.45 * r, side * 0.25 * r);
        ctx.closePath();
        fillStroke(ctx, color, dark, lw);
      }
      break;
    case 'frost':
      for (const a of [-0.7, -0.25, 0.25, 0.7]) {
        const ang = Math.PI + a;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang + 0.25) * r * 0.55, Math.sin(ang + 0.25) * r * 0.55);
        ctx.lineTo(Math.cos(ang) * r * 1.25, Math.sin(ang) * r * 1.25);
        ctx.lineTo(Math.cos(ang - 0.25) * r * 0.55, Math.sin(ang - 0.25) * r * 0.55);
        ctx.closePath();
        fillStroke(ctx, color, 'rgba(90, 140, 170, 0.9)', lw);
      }
      break;
    case 'bolts':
      rr(ctx, -0.8 * r, -0.55 * r, 0.6 * r, 1.1 * r, 0.12 * r);
      fillStroke(ctx, color, dark, lw);
      for (const y of [-0.32, 0, 0.32]) {
        circle(ctx, -0.5 * r, y * r, 0.08 * r + 0.6);
        ctx.fillStyle = '#5a5850';
        ctx.fill();
      }
      break;
    case 'crystals':
      for (const [x, y, a] of [[-0.55, -0.3, -2.4], [-0.7, 0.2, 3.0], [-0.25, 0.45, 2.2]] as const) {
        const len = r * 0.75;
        ctx.beginPath();
        ctx.moveTo(x * r + Math.cos(a + 1.57) * r * 0.16, y * r + Math.sin(a + 1.57) * r * 0.16);
        ctx.lineTo(x * r + Math.cos(a) * len, y * r + Math.sin(a) * len);
        ctx.lineTo(x * r - Math.cos(a + 1.57) * r * 0.16, y * r - Math.sin(a + 1.57) * r * 0.16);
        ctx.closePath();
        fillStroke(ctx, color, 'rgba(30, 60, 90, 0.9)', lw);
      }
      break;
    case 'embers':
      for (const [x, y, s] of [[-0.5, -0.3, 0.2], [-0.2, 0.4, 0.16], [-0.7, 0.15, 0.13], [0.0, -0.45, 0.12]] as const) {
        const g = ctx.createRadialGradient(x * r, y * r, 0, x * r, y * r, s * r * 2.2);
        g.addColorStop(0, '#fff2b0');
        g.addColorStop(0.35, color);
        g.addColorStop(1, 'rgba(255, 80, 20, 0)');
        ctx.fillStyle = g;
        circle(ctx, x * r, y * r, s * r * 2.2);
        ctx.fill();
      }
      break;
  }
}

// ---------------------------------------------------------------- theme set

export interface ThemeSprites {
  props: Partial<Record<PropId, SpriteDef>>;
  overlays: Partial<Record<PropId, SpriteDef>>;
  decals: Record<DecalId, SpriteDef>;
  enemies: Record<EnemyId, SpriteDef>;
}

const BASE_ENEMIES: Record<EnemyId, SpriteDef> = {
  husk: HUSK_SPRITE,
  skitter: SKITTER_SPRITE,
  crusher: CRUSHER_SPRITE,
  mite: MITE_SPRITE,
  gorgemaw: GORGEMAW_SPRITE,
};

const memo = new Map<string, ThemeSprites>();

/** Sprites for a biome look (built once per look). */
export function themeSprites(look: BiomeLook): ThemeSprites {
  const hit = memo.get(look.key);
  if (hit) return hit;
  const pm = look.propTint ? colorMatrix(look.propTint) : undefined;
  const tinted = (d: SpriteDef): SpriteDef => (pm ? { w: d.w, h: d.h, draw: d.draw, tint: pm } : d);

  const props: Partial<Record<PropId, SpriteDef>> = {};
  const overlays: Partial<Record<PropId, SpriteDef>> = {};
  for (const [id, def] of Object.entries(PROP_SPRITES) as [PropId, SpriteDef][]) props[id] = tinted(def);
  for (const [id, def] of Object.entries(PROP_OVERLAYS) as [PropId, SpriteDef][]) overlays[id] = tinted(def);
  for (const [id, [w, h]] of Object.entries(SIZES) as [PropId, [number, number]][]) {
    const mat = look.materials[id] ?? FALLBACK;
    const draw = DRAW[id]!;
    props[id] = { w, h, draw: (ctx, v) => draw(ctx, v, mat) };
  }
  overlays.pine = pineCanopy(look.materials.pine ?? FALLBACK);

  const decals = {} as Record<DecalId, SpriteDef>;
  for (const [id, def] of Object.entries(DECAL_SPRITES) as [DecalId, SpriteDef][]) decals[id] = tinted(def);

  const em = look.enemy.tint ? colorMatrix(look.enemy.tint) : undefined;
  const acc = look.enemy.accessory;
  const enemies = {} as Record<EnemyId, SpriteDef>;
  for (const [id, def] of Object.entries(BASE_ENEMIES) as [EnemyId, SpriteDef][]) {
    if (!em && !acc) {
      enemies[id] = def;
      continue;
    }
    const r = BODY_R[id];
    enemies[id] = {
      w: def.w,
      h: def.h,
      draw: def.draw,
      ...(em ? { tint: em } : {}),
      ...(acc
        ? {
            post: (ctx: CanvasRenderingContext2D, variant: number) => {
              if (variant & 1) return;
              ctx.rotate(((variant >> 1) / ENEMY_DIRECTIONS) * Math.PI * 2);
              accessory(ctx, acc.kind, acc.color, r);
            },
          }
        : {}),
    };
  }
  const set = { props, overlays, decals, enemies };
  memo.set(look.key, set);
  return set;
}
