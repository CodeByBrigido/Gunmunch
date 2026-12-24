/**
 * Google Play store art: 8 portrait posters (1080×1920) and the feature
 * graphic (1024×500), in the game's 20 languages. Everything is drawn with
 * the game's own canvas art (sprites, pets, icons, gear) plus real
 * screenshots from store/raw. Served by Vite: scripts/store-art/render.cjs.
 */
import { SpriteCache, type SpriteDef } from '../../src/rendering/SpriteCache';
import { createGroundTile, playerSprite, XP_CRYSTAL_SPRITE } from '../../src/rendering/sprites';
import { themeSprites } from '../../src/rendering/themeSprites';
import { drawPet } from '../../src/rendering/petArt';
import { createIcon } from '../../src/rendering/icons';
import { gearIco } from '../../src/ui/gearArt';
import { THEMES, type ThemeDef } from '../../src/data/themes';
import type { PetId } from '../../src/data/pets';
import type { HeroLook } from '../../src/meta/heroLook';
import type { EnemyId } from '../../src/data/enemies';
import type { WeaponId, PassiveId } from '../../src/data/weapons';
import { AUTO_AIM, COPY, LANG_FONT, SPACING, TAGLINE, type Lang } from './copy';

const W = 1080;
const H = 1920;
const TAU = Math.PI * 2;
const INK = '#14202a';
const FONT = 'Fredoka, system-ui, sans-serif';
/** Headline font and letter spacing of the language being drawn. */
let headFont = FONT;
let headSpacing = 0.05;

// ------------------------------------------------------------------ utils

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext('2d')!];
}

/** Seeded random so every render is identical. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const caches = new Map<number, SpriteCache>();
/** Draws a game sprite centred at (x, y), `k` device px per world unit. */
function sprite(c: CanvasRenderingContext2D, def: SpriteDef, variant: number, x: number, y: number, k: number, rot = 0): void {
  let cache = caches.get(k);
  if (!cache) {
    cache = new SpriteCache();
    cache.setScale(k);
    caches.set(k, cache);
  }
  const img = cache.get(def, variant);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.drawImage(img, -img.width / 2, -img.height / 2);
  c.restore();
}

/** Enemy facing a point (the sprites have 8 baked directions). */
function enemy(c: CanvasRenderingContext2D, def: SpriteDef, x: number, y: number, k: number, tx: number, ty: number): void {
  const a = Math.atan2(ty - y, tx - x);
  const dir = ((Math.round(a / (TAU / 8)) % 8) + 8) % 8;
  sprite(c, def, dir * 2, x, y, k);
}

function img(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => fail(new Error(src));
    i.src = src;
  });
}

function svgImg(svg: string): Promise<HTMLImageElement> {
  const s = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" ');
  return img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a = 1): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = a;
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

function rays(c: CanvasRenderingContext2D, x: number, y: number, color: string, a = 0.08, n = 16): void {
  c.save();
  c.translate(x, y);
  c.globalAlpha = a;
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    c.rotate(TAU / n);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(2400, -260);
    c.lineTo(2400, 260);
    c.fill();
  }
  c.restore();
}

/** Themed ground texture, zoomed, darkened towards the edges. */
function ground(c: CanvasRenderingContext2D, theme: ThemeDef, w: number, h: number, zoom = 3, fx = 0.5, fy = 0.4): void {
  const tile = createGroundTile(theme.look);
  c.save();
  c.scale(zoom, zoom);
  c.fillStyle = c.createPattern(tile, 'repeat')!;
  c.fillRect(0, 0, w / zoom, h / zoom);
  c.restore();
  const g = c.createRadialGradient(w * fx, h * fy, 50, w * fx, h * fy, Math.max(w, h) * 0.85);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(5,10,16,0.82)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

function gradientBg(c: CanvasRenderingContext2D, w: number, h: number, top: string, bottom: string): void {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

function sparkles(c: CanvasRenderingContext2D, seed: number, n: number, x0: number, y0: number, x1: number, y1: number, color = '#fff3c4'): void {
  const r = rng(seed);
  c.save();
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const s = 4 + r() * 12;
    c.globalAlpha = 0.35 + r() * 0.6;
    c.beginPath();
    c.moveTo(x, y - s);
    c.quadraticCurveTo(x, y, x + s, y);
    c.quadraticCurveTo(x, y, x, y + s);
    c.quadraticCurveTo(x, y, x - s, y);
    c.quadraticCurveTo(x, y, x, y - s);
    c.fill();
  }
  c.restore();
}

/** A glowing bullet streak from (x0, y0) towards (x1, y1). */
function streak(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, color = '#ffd45e'): void {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, 'rgba(255,212,94,0)');
  g.addColorStop(1, color);
  c.strokeStyle = g;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.fillStyle = '#fffbe8';
  c.beginPath();
  c.arc(x1, y1, w * 0.6, 0, TAU);
  c.fill();
  c.restore();
}

function burst(c: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#ff9d3c'): void {
  glow(c, x, y, r * 1.8, color, 0.9);
  c.save();
  c.translate(x, y);
  c.fillStyle = '#fff3c4';
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
  c.restore();
}

// ------------------------------------------------------------------ type

function outlined(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, maxW: number, fill: string | CanvasGradient, outline = '#3a1806', font = FONT, spacing = 0.05): void {
  c.save();
  c.font = `700 ${size}px ${font}`;
  // the thick outline would swallow thin letters (the I in VIVA) without some air
  c.letterSpacing = `${Math.round(size * spacing)}px`;
  if (spacing > 0) c.fontKerning = 'none';
  const w = c.measureText(text).width;
  const k = Math.min(1, maxW / w);
  c.translate(x, y);
  c.scale(k, k);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  // drop shadow
  c.fillStyle = 'rgba(40,14,0,0.55)';
  c.strokeStyle = 'rgba(40,14,0,0.55)';
  c.lineWidth = size * 0.2;
  c.strokeText(text, size * 0.03, size * 0.09);
  c.strokeStyle = outline;
  c.lineWidth = size * 0.17;
  c.strokeText(text, 0, 0);
  c.fillStyle = fill;
  c.fillText(text, 0, 0);
  c.restore();
}

function logo(c: CanvasRenderingContext2D, x: number, y: number, size: number, rot = -0.05): void {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const g = c.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, '#fff6cf');
  g.addColorStop(0.5, '#ffd45e');
  g.addColorStop(1, '#ff8a2a');
  outlined(c, 'GUNMUNCH', 0, 0, size, size * 6.2, g, INK);
  c.restore();
}

const BAND_A = Math.atan2(-120, W);

/** The diagonal amber band with the two-line headline (the posters' signature). */
function band(c: CanvasRenderingContext2D, lines: readonly [string, string], w = W, h = H): void {
  const top0 = h - 600;
  const top1 = top0 - 120;
  c.save();
  // dark under-shadow
  c.fillStyle = 'rgba(0,0,0,0.45)';
  c.beginPath();
  c.moveTo(0, top0 - 30);
  c.lineTo(w, top1 - 30);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  // orange edge
  c.fillStyle = '#e2561a';
  c.beginPath();
  c.moveTo(0, top0 - 16);
  c.lineTo(w, top1 - 16);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  const g = c.createLinearGradient(0, top1, 0, h);
  g.addColorStop(0, '#ffd23f');
  g.addColorStop(0.55, '#ffab2e');
  g.addColorStop(1, '#ff7a1f');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, top0);
  c.lineTo(w, top1);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  // highlight line + chevrons texture
  c.strokeStyle = 'rgba(255,255,230,0.75)';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, top0 + 14);
  c.lineTo(w, top1 + 14);
  c.stroke();
  c.save();
  c.beginPath();
  c.moveTo(0, top0);
  c.lineTo(w, top1);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.clip();
  c.globalAlpha = 0.07;
  c.fillStyle = '#fff';
  for (let i = -6; i < 16; i++) {
    c.beginPath();
    c.moveTo(i * 110, h);
    c.lineTo(i * 110 + 50, h);
    c.lineTo(i * 110 + 450, top1 - 100);
    c.lineTo(i * 110 + 400, top1 - 100);
    c.fill();
  }
  c.restore();
  // headline
  c.translate(w / 2, h - 300);
  c.rotate(BAND_A);
  outlined(c, lines[0], 0, -100, 150, w - 110, '#ffffff', '#3a1806', headFont, headSpacing);
  const g2 = c.createLinearGradient(0, 20, 0, 180);
  g2.addColorStop(0, '#ffffff');
  g2.addColorStop(1, '#fff0b8');
  outlined(c, lines[1], 0, 80, 150, w - 90, g2, '#3a1806', headFont, headSpacing);
  c.restore();
}

// ------------------------------------------------------------------ mascot

/** The front-facing hero (same mascot as the launcher icon), in a 100-unit box. */
function mascot(c: CanvasRenderingContext2D, cx: number, cy: number, size: number, opts: { gun?: number; tilt?: number } = {}): void {
  const k = size / 100;
  c.save();
  c.translate(cx, cy);
  c.rotate(opts.tilt ?? 0);
  c.scale(k, k);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.save();
  c.rotate(opts.gun ?? -0.65);
  c.fillStyle = '#5a6a70';
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(-8, -52, 16, 46, 5);
  c.fill();
  c.stroke();
  c.fillStyle = '#ffd45e';
  c.beginPath();
  c.roundRect(-10, -56, 20, 10, 4);
  c.fill();
  c.stroke();
  c.restore();
  c.fillStyle = '#3f6a78';
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(0, 36, 34, 16, 0, Math.PI, 0);
  c.lineTo(34, 40);
  c.lineTo(-34, 40);
  c.closePath();
  c.fill();
  c.stroke();
  const hg = c.createLinearGradient(0, -36, 0, 30);
  hg.addColorStop(0, '#79c9a1');
  hg.addColorStop(1, '#3f8a6a');
  c.fillStyle = hg;
  c.beginPath();
  c.arc(0, 0, 33, 0, TAU);
  c.fill();
  c.stroke();
  c.globalAlpha = 0.35;
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(-10, -18, 12, 6, -0.5, 0, TAU);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = '#1c2e38';
  c.beginPath();
  c.roundRect(-24, -6, 48, 20, 10);
  c.fill();
  c.stroke();
  for (const x of [-10, 10]) {
    c.fillStyle = 'rgba(255,212,94,0.35)';
    c.beginPath();
    c.arc(x, 4, 8, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd45e';
    c.beginPath();
    c.arc(x, 4, 4.5, 0, TAU);
    c.fill();
    c.fillStyle = '#fff8dc';
    c.beginPath();
    c.arc(x + 1.5, 2.5, 1.6, 0, TAU);
    c.fill();
  }
  c.strokeStyle = INK;
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(0, 18, 9, 0.2, Math.PI - 0.2);
  c.stroke();
  c.fillStyle = '#fff';
  c.fillRect(-3, 22, 6, 5);
  c.strokeRect(-3, 22, 6, 5);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(14, -30);
  c.lineTo(20, -42);
  c.stroke();
  c.fillStyle = '#ff8a3d';
  c.beginPath();
  c.arc(20, -44, 5, 0, TAU);
  c.fill();
  c.stroke();
  c.restore();
}

function pet(c: CanvasRenderingContext2D, id: PetId, x: number, y: number, k: number, cast = 0, face = 1): void {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  drawPet(c, id, 0.05, cast, face);
  c.restore();
}

function icon(c: CanvasRenderingContext2D, id: WeaponId | PassiveId, x: number, y: number, size: number, halo = ''): void {
  if (halo) glow(c, x, y, size * 0.95, halo, 0.85);
  const cv = createIcon(id, size / 2);
  c.drawImage(cv, x - size / 2, y - size / 2, size, size);
}

/** A phone with a real screenshot inside. */
function phone(c: CanvasRenderingContext2D, shot: HTMLImageElement, cx: number, cy: number, w: number, rot: number): void {
  const h = (w * shot.height) / shot.width;
  const pad = w * 0.045;
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 60;
  c.shadowOffsetY = 30;
  c.fillStyle = '#0d1418';
  c.beginPath();
  c.roundRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2, w * 0.13);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = '#3d5560';
  c.lineWidth = 6;
  c.stroke();
  c.save();
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, w * 0.09);
  c.clip();
  c.drawImage(shot, -w / 2, -h / 2, w, h);
  c.restore();
  c.restore();
}

const HERO_LOOK: HeroLook = {
  weapon: { kind: 3, rim: '#f0b440' },
  armor: { kind: 3, rim: '#f0b440' },
  helmet: { kind: 4, rim: '#ff5d6c' },
  gloves: { kind: 0, rim: '#b071e8' },
  boots: { kind: 4, rim: '#5aa8e6' },
  charm: { kind: 4, rim: '#ff5d6c' },
};

const theme = (id: string): ThemeDef => THEMES.find((t) => t.id === id)!;
const enemies = (id: string): Record<EnemyId, SpriteDef> => themeSprites(theme(id).look).enemies;

/** A ring of enemies charging at (tx, ty). */
function horde(c: CanvasRenderingContext2D, seed: number, themeId: string, n: number, tx: number, ty: number, rMin: number, rMax: number, k: number, yMax = H): void {
  const r = rng(seed);
  const set = enemies(themeId);
  const kinds: EnemyId[] = ['husk', 'husk', 'skitter', 'mite', 'husk', 'crusher', 'skitter'];
  const pts: [number, number, EnemyId][] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU;
    const d = rMin + r() * (rMax - rMin);
    const x = tx + Math.cos(a) * d;
    const y = ty + Math.sin(a) * d * 1.15;
    if (y > yMax || y < -60) continue;
    pts.push([x, y, kinds[Math.floor(r() * kinds.length)]!]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, id] of pts) enemy(c, set[id], x, y, k * (0.85 + (y / H) * 0.3), tx, ty);
}

// ------------------------------------------------------------------ posters

async function poster1(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  ground(c, theme('city'), W, H, 3, 0.5, 0.45);
  rays(c, 540, 860, '#ffd45e', 0.06, 18);
  glow(c, 540, 860, 520, 'rgba(255,170,60,0.55)');
  horde(c, 11, 'city', 70, 540, 880, 430, 900, 5);
  const r = rng(5);
  for (let i = 0; i < 12; i++) {
    const a = r() * TAU;
    const d = 420 + r() * 260;
    const x = 540 + Math.cos(a) * d;
    const y = 880 + Math.sin(a) * d;
    streak(c, 540 + Math.cos(a) * 200, 860 + Math.sin(a) * 200, x, y, 12);
    if (i % 3 === 0) burst(c, x, y, 46);
  }
  for (let i = 0; i < 14; i++) sprite(c, XP_CRYSTAL_SPRITE, 0, 180 + r() * 720, 560 + r() * 760, 4);
  mascot(c, 540, 860, 600, { gun: -0.45 });
  burst(c, 540 + Math.sin(0.45) * 300, 860 - Math.cos(0.45) * 330, 60, '#ffd45e');
  pet(c, 'ember', 250, 1160, 9, 0.3, 1);
  pet(c, 'sparky', 840, 1150, 9, 0, -1);
  logo(c, 540, 220, 150);
  band(c, COPY[lang][0]!);
}

async function poster2(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  ground(c, theme('volcano'), W, H, 3, 0.5, 0.35);
  rays(c, 540, 640, '#ff5d3c', 0.07, 14);
  glow(c, 540, 640, 640, 'rgba(255,80,40,0.6)');
  enemy(c, enemies('tundra').gorgemaw, 150, 380, 4.2, 540, 1300);
  enemy(c, enemies('hive').gorgemaw, 940, 420, 4.2, 540, 1300);
  enemy(c, enemies('volcano').gorgemaw, 540, 700, 8.2, 540, 1600);
  horde(c, 3, 'volcano', 26, 540, 760, 500, 760, 4, 1260);
  // boss HP bar
  c.save();
  c.fillStyle = 'rgba(10,6,6,0.8)';
  c.beginPath();
  c.roundRect(170, 150, 740, 56, 28);
  c.fill();
  const hp = c.createLinearGradient(0, 160, 0, 200);
  hp.addColorStop(0, '#ff7a6a');
  hp.addColorStop(1, '#c8262e');
  c.fillStyle = hp;
  c.beginPath();
  c.roundRect(180, 160, 470, 36, 18);
  c.fill();
  c.restore();
  outlined(c, 'MAGMAW', 540, 120, 64, 600, '#ffd0c0', '#2a0806');
  for (const [x, y] of [[420, 900], [610, 980], [500, 1060], [690, 860]] as const) {
    streak(c, 280, 1080, x, y, 16);
    burst(c, x, y, 50);
  }
  mascot(c, 240, 1070, 340, { gun: 0.25, tilt: 0.12 });
  pet(c, 'brutus', 850, 1060, 8, 0.4, -1);
  band(c, COPY[lang][1]!);
}

async function poster3(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  gradientBg(c, W, H, '#2a1748', '#120a1c');
  rays(c, 540, 820, '#ffd45e', 0.07, 20);
  glow(c, 540, 820, 700, 'rgba(180,110,255,0.35)');
  sparkles(c, 9, 70, 40, 120, 1040, 1320);
  const recipes: [WeaponId, PassiveId, WeaponId][] = [
    ['laserBeam', 'powerCore', 'prismLance'],
    ['thunderCall', 'sprintBoots', 'skyfall'],
    ['frostNova', 'nanoRepair', 'absoluteZero'],
  ];
  recipes.forEach(([base, passive, evo], i) => {
    const y = 250 + i * 280;
    icon(c, base, 160, y, 170);
    outlined(c, '+', 285, y, 110, 200, '#ffffff', INK);
    icon(c, passive, 410, y, 170);
    // arrow
    c.save();
    c.fillStyle = '#ffd45e';
    c.strokeStyle = INK;
    c.lineWidth = 8;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(520, y - 26);
    c.lineTo(600, y - 26);
    c.lineTo(600, y - 60);
    c.lineTo(670, y);
    c.lineTo(600, y + 60);
    c.lineTo(600, y + 26);
    c.lineTo(520, y + 26);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
    rays(c, 840, y, '#ffd45e', 0.1, 12);
    icon(c, evo, 840, y, 270, 'rgba(255,200,80,0.9)');
  });
  // the other evolved skills, as a row of medals
  const rest: WeaponId[] = ['hunterSwarm', 'novaBlaster', 'gravityRing', 'cataclysmCore', 'stormShroud', 'droneLegion', 'stormWeb', 'razorHalo', 'carpetMines', 'missileStorm'];
  rest.forEach((id, i) => {
    const row = Math.floor(i / 5);
    const x = 140 + (i % 5) * 200;
    const y = 1080 - (i % 5) * 22;
    if (row === 0) icon(c, id, x, y, 150);
  });
  band(c, COPY[lang][2]!);
}

async function poster4(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  gradientBg(c, W, H, '#16324a', '#0b141e');
  rays(c, 540, 760, '#7fd3ff', 0.07, 18);
  glow(c, 540, 760, 560, 'rgba(120,200,255,0.4)');
  sparkles(c, 21, 60, 40, 100, 1040, 1300, '#d8f2ff');
  const slots: [Parameters<typeof gearIco>[0], number, string][] = [
    ['weapon', 4, '#ff5d6c'],
    ['helmet', 4, '#f0b440'],
    ['armor', 5, '#f0b440'],
    ['gloves', 3, '#b071e8'],
    ['boots', 4, '#5aa8e6'],
    ['charm', 5, '#ff5d6c'],
  ];
  const pos: [number, number][] = [[170, 300], [910, 300], [130, 680], [950, 680], [200, 1040], [880, 1010]];
  for (let i = 0; i < slots.length; i++) {
    const [slot, kind, rim] = slots[i]!;
    const [x, y] = pos[i]!;
    glow(c, x, y, 190, rim, 0.55);
    c.save();
    c.translate(x, y);
    c.rotate((i % 2 ? 1 : -1) * 0.08);
    const g = c.createLinearGradient(0, -100, 0, 100);
    g.addColorStop(0, '#2c4050');
    g.addColorStop(1, '#101a22');
    c.fillStyle = g;
    c.strokeStyle = rim;
    c.lineWidth = 12;
    c.beginPath();
    c.roundRect(-105, -105, 210, 210, 36);
    c.fill();
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(-113, -113, 226, 226, 42);
    c.stroke();
    c.drawImage(await svgImg(gearIco(slot, kind)), -80, -80, 160, 160);
    c.restore();
  }
  mascot(c, 540, 640, 520, { gun: -0.4 });
  // top-down hero wearing the same gear, on a pedestal
  glow(c, 540, 1040, 150, 'rgba(255,212,94,0.6)');
  sprite(c, playerSprite(HERO_LOOK), 0, 540, 1040, 4, -Math.PI / 2);
  band(c, COPY[lang][3]!);
}

async function poster5(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  ground(c, theme('jungle'), W, H, 3, 0.5, 0.45);
  rays(c, 540, 760, '#b8ff8a', 0.07, 16);
  glow(c, 540, 760, 560, 'rgba(120,255,150,0.35)');
  sparkles(c, 33, 50, 40, 100, 1040, 1300, '#eaffd8');
  horde(c, 8, 'jungle', 18, 540, 760, 620, 820, 4, 1300);
  // fireball from Ember
  streak(c, 560, 690, 860, 420, 26, '#ff8a3d');
  burst(c, 880, 400, 80, '#ff6a2a');
  pet(c, 'ember', 540, 660, 18, 0.3, 1);
  const ring: [PetId, number, number, number][] = [
    ['sparky', 190, 420, 1],
    ['frosty', 160, 860, 1],
    ['mossy', 910, 880, -1],
    ['magpie', 320, 1080, 1],
    ['brutus', 770, 1070, -1],
  ];
  for (const [id, x, y, f] of ring) {
    glow(c, x, y, 150, 'rgba(255,240,200,0.35)');
    pet(c, id, x, y, 10, 0, f);
  }
  logo(c, 540, 170, 120);
  band(c, COPY[lang][4]!);
}

async function poster6(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  gradientBg(c, W, H, '#1a2c38', '#0c1218');
  rays(c, 540, 700, '#ffd45e', 0.05, 18);
  const tw = 450;
  const th = 188;
  for (let i = 0; i < THEMES.length; i++) {
    const t = THEMES[i]!;
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 70 + col * (tw + 40) + (row % 2) * 0;
    const y = 60 + row * (th + 24) + col * 56;
    const set = themeSprites(t.look);
    c.save();
    c.translate(x + tw / 2, y + th / 2);
    c.rotate(-0.05);
    c.translate(-tw / 2, -th / 2);
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 30;
    c.shadowOffsetY = 14;
    c.fillStyle = t.look.ground;
    c.beginPath();
    c.roundRect(0, 0, tw, th, 30);
    c.fill();
    c.shadowColor = 'transparent';
    c.save();
    c.clip();
    c.save();
    c.scale(2, 2);
    c.fillStyle = c.createPattern(createGroundTile(t.look), 'repeat')!;
    c.fillRect(0, 0, tw / 2, th / 2);
    c.restore();
    const props = t.props.map(([id]) => id).filter((id) => set.props[id]);
    const pr = rng(i * 7 + 3);
    for (let j = 0; j < 4; j++) {
      const id = props[j % props.length];
      if (!id) break;
      const px = 30 + pr() * (tw - 220);
      const py = 30 + pr() * (th - 40);
      sprite(c, set.props[id]!, j % 2, px, py, 1.6);
      const ov = set.overlays[id];
      if (ov) sprite(c, ov, j % 2, px, py, 1.6);
    }
    enemy(c, set.enemies.husk, tw - 190, th - 70, 2.6, 0, th / 2);
    enemy(c, set.enemies.gorgemaw, tw - 90, th / 2, 1.75, 0, th / 2);
    const fade = c.createLinearGradient(0, th - 90, 0, th);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,0.75)');
    c.fillStyle = fade;
    c.fillRect(0, 0, tw, th);
    c.restore();
    c.strokeStyle = t.color;
    c.lineWidth = 8;
    c.beginPath();
    c.roundRect(0, 0, tw, th, 30);
    c.stroke();
    c.save();
    c.textAlign = 'left';
    c.font = `700 40px ${FONT}`;
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.strokeText(t.name, 24, th - 32);
    c.fillStyle = '#fff';
    c.fillText(t.name, 24, th - 32);
    c.fillStyle = t.color;
    c.font = `700 30px ${FONT}`;
    c.strokeText(String(i + 1), 24, 44);
    c.fillText(String(i + 1), 24, 44);
    c.restore();
    c.restore();
  }
  band(c, COPY[lang][5]!);
}

async function poster7(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  ground(c, theme('desert'), W, H, 3, 0.5, 0.4);
  rays(c, 540, 700, '#ffd45e', 0.07, 16);
  glow(c, 540, 700, 600, 'rgba(255,190,80,0.4)');
  const shot = await img(`../../store/raw/${lang}/run0.jpg`);
  phone(c, shot, 520, 690, 540, -0.08);
  // big joystick + thumb hint
  const jx = 830;
  const jy = 1000;
  c.save();
  c.globalAlpha = 0.95;
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.strokeStyle = '#fff';
  c.lineWidth = 12;
  c.beginPath();
  c.arc(jx, jy, 150, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(jx + 70, jy - 60, 62, 0, TAU);
  c.fill();
  c.stroke();
  c.restore();
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    c.save();
    c.translate(jx + Math.cos(a) * 205, jy + Math.sin(a) * 205);
    c.rotate(a);
    c.fillStyle = '#ffd45e';
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(22, 0);
    c.lineTo(-14, -26);
    c.lineTo(-14, 26);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  // auto-aim badge
  c.save();
  c.translate(190, 330);
  c.rotate(-0.12);
  glow(c, 0, 0, 170, 'rgba(255,100,80,0.6)');
  c.fillStyle = '#ff5d6c';
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(0, 0, 105, 0, TAU);
  c.fill();
  c.stroke();
  c.strokeStyle = '#fff';
  c.lineWidth = 12;
  c.beginPath();
  c.arc(0, 0, 58, 0, TAU);
  c.moveTo(-88, 0);
  c.lineTo(-30, 0);
  c.moveTo(30, 0);
  c.lineTo(88, 0);
  c.moveTo(0, -88);
  c.lineTo(0, -30);
  c.moveTo(0, 30);
  c.lineTo(0, 88);
  c.stroke();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(0, 0, 14, 0, TAU);
  c.fill();
  c.restore();
  outlined(c, AUTO_AIM[lang], 190, 480, 50, 330, '#fff', INK, headFont, headSpacing);
  band(c, COPY[lang][6]!);
}

async function poster8(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  gradientBg(c, W, H, '#3a2a12', '#120c06');
  rays(c, 540, 700, '#ffd45e', 0.09, 20);
  glow(c, 540, 700, 640, 'rgba(255,190,60,0.45)');
  const hub = await img(`../../store/raw/${lang}/hub.jpg`);
  const shop = await img(`../../store/raw/${lang}/shop.jpg`);
  phone(c, hub, 330, 700, 470, -0.1);
  phone(c, shop, 750, 760, 470, 0.09);
  // coins + gems raining
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const y = 80 + r() * 1250;
    const s = 26 + r() * 30;
    c.save();
    c.translate(x, y);
    c.rotate(r() * TAU);
    if (i % 3 === 0) {
      c.fillStyle = '#5fe0c0';
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, -s);
      c.lineTo(s * 0.8, -s * 0.2);
      c.lineTo(0, s);
      c.lineTo(-s * 0.8, -s * 0.2);
      c.closePath();
      c.fill();
      c.stroke();
    } else {
      c.scale(1, 0.85);
      c.fillStyle = '#ffd45e';
      c.strokeStyle = '#8a4a08';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, 0, s, 0, TAU);
      c.fill();
      c.stroke();
      c.strokeStyle = '#fff3b0';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, s * 0.62, 0, TAU);
      c.stroke();
    }
    c.restore();
  }
  sparkles(c, 4, 50, 40, 80, 1040, 1300);
  band(c, COPY[lang][7]!);
}

async function feature(c: CanvasRenderingContext2D, lang: Lang): Promise<void> {
  const w = 1024;
  const h = 500;
  ground(c, theme('city'), w, h, 2, 0.3, 0.5);
  rays(c, 250, 260, '#ffd45e', 0.07, 16);
  glow(c, 250, 260, 330, 'rgba(255,170,60,0.55)');
  const r = rng(12);
  const set = enemies('city');
  const kinds: EnemyId[] = ['husk', 'skitter', 'husk', 'mite', 'crusher'];
  for (let i = 0; i < 26; i++) {
    const x = 500 + r() * 560;
    const y = r() * h;
    enemy(c, set[kinds[i % kinds.length]!], x, y, 3, 250, 260);
  }
  enemy(c, set.gorgemaw, 960, 120, 3.4, 250, 260);
  for (let i = 0; i < 6; i++) {
    const x = 560 + r() * 380;
    const y = 60 + r() * 380;
    streak(c, 330, 230, x, y, 8);
    if (i % 2 === 0) burst(c, x, y, 30);
  }
  const shade = c.createLinearGradient(420, 0, 1024, 0);
  shade.addColorStop(0, 'rgba(8,12,18,0)');
  shade.addColorStop(0.35, 'rgba(8,12,18,0.55)');
  shade.addColorStop(1, 'rgba(8,12,18,0.2)');
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
  mascot(c, 250, 260, 330, { gun: -0.45 });
  pet(c, 'ember', 105, 400, 5, 0.3, 1);
  pet(c, 'sparky', 405, 405, 5, 0, -1);
  logo(c, 715, 230, 92, -0.06);
  c.save();
  c.translate(715, 350);
  c.rotate(-0.06);
  outlined(c, TAGLINE[lang], 0, 0, 52, 470, '#fff6d6', INK, headFont, headSpacing);
  c.restore();
}

const POSTERS = [poster1, poster2, poster3, poster4, poster5, poster6, poster7, poster8];

declare global {
  interface Window {
    renderArt(kind: string, lang: Lang): Promise<string>;
  }
}

window.renderArt = async (kind, lang) => {
  headFont = `${LANG_FONT[lang]}, ${FONT}`;
  headSpacing = SPACING[lang];
  await Promise.all(
    ['Fredoka', 'RoundedJP', 'NotoSC', 'Baloo', 'FredokaX', 'NotoTC', 'BalooVI', 'BalooAR', 'Jua', 'Mitr'].map((f) =>
      document.fonts.load(`700 100px ${f}`),
    ),
  );
  const isFeature = kind === 'feature';
  const [cv, c] = canvas(isFeature ? 1024 : W, isFeature ? 500 : H);
  // Arabic headlines read right to left (centred, so only punctuation moves).
  c.direction = lang === 'ar' ? 'rtl' : 'ltr';
  if (isFeature) await feature(c, lang);
  else await POSTERS[Number(kind)]!(c, lang);
  document.getElementById('out')!.append(cv);
  // JPEG: Google Play wants screenshots and the feature graphic without alpha.
  return cv.toDataURL('image/jpeg', 0.93).split(',')[1]!;
};
