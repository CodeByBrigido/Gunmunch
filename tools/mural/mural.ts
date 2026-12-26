// The pictures of the Google Play page of Gunmunch: one night that crosses the ten worlds. The street is seen from
// above, as in the game, and runs without a break from the first picture to the last under a neon skyline; tracers,
// beams and monsters cross every seam.
import { drawPet } from '../../src/rendering/petArt';
import { createIcon } from '../../src/rendering/icons';
import { SpriteCache, type SpriteDef } from '../../src/rendering/SpriteCache';
import { CACHE_SPRITE, createGroundTile, playerSprite, XP_CRYSTAL_SPRITE } from '../../src/rendering/sprites';
import { themeSprites } from '../../src/rendering/themeSprites';
import type { PropId } from '../../src/data/biomes';
import type { EnemyId } from '../../src/data/enemies';
import { PETS, type PetId } from '../../src/data/pets';
import { THEMES, type ThemeDef } from '../../src/data/themes';
import type { PassiveId } from '../../src/data/passives';
import type { WeaponId } from '../../src/data/weapons';
import type { HeroLook } from '../../src/meta/heroLook';
import { gearIco } from '../../src/ui/gearArt';
import { CAPTIONS, LANGS, NAMES } from './captions';
import * as K from './kit.js';

const INK = '#14202a';
const TAU = Math.PI * 2;
/** Sky at the top and at the horizon, skyline, ground, street, caption; and the world whose ground it is. */
const TONES = [
  ['#1b1f5e', '#ff5a7a', '#141640', '#4a5f7a', '#2c3548', '#ffd45e', 'city'],
  ['#0b5a5c', '#ffd75e', '#083a40', '#a88048', '#6a5238', '#ffe27a', 'desert'],
  ['#3a0a18', '#ff6a1e', '#20060e', '#6e3038', '#3a1c22', '#ff9a4a', 'volcano'],
  ['#0f7a4a', '#d8f06a', '#0a4a34', '#4a8a4a', '#5c5034', '#f2ff8a', 'jungle'],
  ['#5a1a9a', '#ff7ad8', '#34106a', '#6a4a9a', '#3c2c62', '#ffd45e', 'caverns'],
  ['#1a8ac8', '#d8f8ff', '#125a8a', '#b4d0e0', '#7c94a8', '#fff0a0', 'tundra'],
  ['#c8781a', '#ffe88a', '#7a3e10', '#b88a4a', '#7a5a38', '#ffffff', 'desert'],
  ['#241a5a', '#7ae0ff', '#161040', '#3a7a78', '#28485a', '#7dffc8', 'swamp'],
] as const;
const T = TONES as unknown as string[][];
const SKY = 900;
const horizon = (x: number): number => SKY + Math.sin(x / 640 + 1) * 34;
const kerb = (x: number): number => 1420 + Math.sin(x / 700 + 0.4) * 46;
const WIDTH = 330;

// ------------------------------------------------------------------------------------------------ the game's own art

type Pic = { url: string; w: number; h: number };
const made = new Map<string, Pic>();
/** Draws once and trims what is empty around it. */
function pic(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Pic {
  const known = made.get(key);
  if (known) return known;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w);
  cv.height = Math.ceil(h);
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  draw(c);
  const { data } = c.getImageData(0, 0, cv.width, cv.height);
  let [x0, y0, x1, y1] = [cv.width, cv.height, 0, 0];
  for (let i = 3; i < data.length; i += 4)
    if (data[i]! > 10) {
      const x = ((i - 3) / 4) % cv.width;
      const y = Math.floor(i / 4 / cv.width);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d')!.drawImage(cv, -x0, -y0);
  const p = { url: out.toDataURL('image/webp', 0.95), w: out.width, h: out.height };
  made.set(key, p);
  return p;
}
const world = (id: string): ThemeDef => THEMES.find((t) => t.id === id)!;
function sprite(key: string, def: SpriteDef, variant: number, k: number): Pic {
  const cache = new SpriteCache();
  cache.setScale(k);
  return pic(`${key}|${variant}|${k}`, def.w * k, def.h * k, (c) => c.drawImage(cache.get(def, variant), 0, 0));
}
/** A monster of a world looking at one of the eight directions (0 = right, 2 = down, 4 = left, 6 = up). */
const foe = (theme: string, id: EnemyId, dir: number, k: number): Pic => sprite(`${theme}-${id}`, themeSprites(world(theme).look).enemies[id], ((dir % 8) + 8) % 8 * 2, k);
const pet = (id: PetId, cast = 0, k = 16): Pic => pic(`pet-${id}-${cast}-${k}`, 90 * k, 90 * k, (c) => { c.translate(45 * k, 50 * k); c.scale(k, k); drawPet(c, id, 0.18, cast, 1); });
const skill = (id: WeaponId | PassiveId, size = 420): Pic => { const cv = createIcon(id, size / 2); return pic(`skill-${id}-${size}`, size, size, (c) => c.drawImage(cv, 0, 0, size, size)); };
const crystal = (): Pic => sprite('crystal', XP_CRYSTAL_SPRITE, 0, 14);
const chest = (): Pic => sprite('chest', CACHE_SPRITE, 0, 12);

/** The front of the hero, as on the launcher icon (`scripts/store-art/art.ts`). */
const hero = (gun: number): string => `<svg viewBox="-60 -66 120 110" class="fill" style="overflow:visible"><defs><linearGradient id="hh" x2="0" y2="1"><stop stop-color="#79c9a1"/><stop offset="1" stop-color="#3f8a6a"/></linearGradient></defs><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <g transform="rotate(${gun})"><rect x="-8" y="-52" width="16" height="46" rx="5" fill="#5a6a70"/><rect x="-10" y="-56" width="20" height="10" rx="4" fill="#ffd45e"/></g>
  <path d="M-34 40V36A34 16 0 0 1 34 36V40z" fill="#3f6a78"/><circle r="33" fill="url(#hh)"/></g><ellipse cx="-10" cy="-18" rx="12" ry="6" transform="rotate(-29 -10 -18)" fill="#fff" opacity=".35"/>
  <g stroke="${INK}" stroke-linecap="round"><rect x="-24" y="-6" width="48" height="20" rx="10" fill="#1c2e38" stroke-width="4"/>${[-10, 10].map((x) => `<g stroke="none"><circle cx="${x}" cy="4" r="8" fill="#ffd45e" opacity=".35"/><circle cx="${x}" cy="4" r="4.500" fill="#ffd45e"/><circle cx="${x + 1.5}" cy="2.500" r="1.600" fill="#fff8dc"/></g>`).join('')}
  <path d="M-8.800 19.800A9 9 0 0 0 8.800 19.800" fill="none" stroke-width="3.500"/><rect x="-3" y="22" width="6" height="5" fill="#fff" stroke-width="3"/><path d="M14 -30L20 -42" stroke-width="3"/><circle cx="20" cy="-44" r="5" fill="#ff8a3d" stroke-width="3"/></g></svg>`;
const bust = (x: number, y: number, w: number, gun: number, tilt = 0): string => `<div style="${K.box(x - w / 2, y - w * 0.46, w, w * 0.917)};transform:rotate(${tilt}deg);filter:drop-shadow(0 0 22px #ffe9a8c0) drop-shadow(0 18px 14px #0008)">${hero(gun)}</div>`;

// ------------------------------------------------------------------------------------------------ the night

function skyline(): string {
  const roll = K.dice(77);
  const row = (n: number, up: number, step: number, tall: number, lit: number) => {
    let walls = ''; let windows = '';
    for (let x = -40; x < K.WIDE + 40;) {
      const w = step * (0.6 + roll() * 0.8);
      const h = tall * (0.35 + roll() * 0.75);
      const y = horizon(x + w / 2) - up;
      const broken = roll();
      walls += `<path d="M${x.toFixed(0)} ${(y + 260).toFixed(0)}V${(y - h).toFixed(0)}${broken < 0.4 ? `l${(w * 0.3).toFixed(0)} ${(-roll() * 60).toFixed(0)}l${(w * 0.2).toFixed(0)} 54l${(w * 0.22).toFixed(0)} -30L${(x + w).toFixed(0)} ${(y - h + 40).toFixed(0)}` : `H${(x + w).toFixed(0)}`}V${(y + 260).toFixed(0)}z"/>`;
      if (broken > 0.75) walls += `<path d="M${(x + w / 2 - 5).toFixed(0)} ${(y - h).toFixed(0)}v-90h10v90z"/>`;
      for (let a = x + 20; a < x + w - 34; a += 40) for (let b = y - h + 66; b < y - 20; b += 54) if (roll() < lit) windows += `<rect x="${a.toFixed(0)}" y="${b.toFixed(0)}" width="18" height="26"/>`;
      x += w + roll() * 26;
    }
    return `<g fill="url(#sk${n})">${walls}</g><g fill="#ffe08a" opacity=".85">${windows}</g>`;
  };
  return K.svg(`<defs>${K.meltDef('sk1', T, 1)}${K.meltDef('sk2', T, 2)}</defs><g opacity=".55">${row(2, 40, 170, 430, 0)}</g>${row(2, 0, 210, 290, 0.32)}`);
}
/** The grounds of the ten worlds, painted with the game's own tiles, one melting into the next. */
function grounds(): string {
  let s = '';
  TONES.forEach((t, k) => {
    const tile = createGroundTile(world(t[6]).look);
    s += `<div style="${K.box(k * K.P - 270, 0, K.P + 540, K.H)};background:url(${tile.toDataURL()}) ${k * 90}px 0/${tile.width * 3}px;mix-blend-mode:overlay;opacity:.8;-webkit-mask:linear-gradient(90deg, transparent, #000 540px, #000 ${K.P}px, transparent)"></div>`;
  });
  return `<div class="fill" style="clip-path:polygon(${K.land(horizon).split(' ').map((q) => q.split(',').map((v) => `${v}px`).join(' ')).join(',')})"><div class="fill" style="background:linear-gradient(#0003, transparent 60%, #0004), linear-gradient(90deg, ${K.melt(T, 3)})"></div><div class="fill">${s}</div></div>`;
}
/** The street of the game, seen from above: kerbs, worn asphalt, lane dashes. */
function street(): string {
  const roll = K.dice(9);
  const line = (dy: number) => Array.from({ length: 290 }, (_, i) => `${i ? 'L' : 'M'}${i * 30 - 30} ${(kerb(i * 30 - 30) + dy).toFixed(1)}`).join('');
  const band = `${line(0)}${Array.from({ length: 290 }, (_, i) => { const x = (289 - i) * 30 - 30; return `L${x} ${(kerb(x) + WIDTH).toFixed(1)}`; }).join('')}z`;
  let cracks = '';
  for (let i = 0; i < 90; i++) { const x = roll() * K.WIDE; const y = kerb(x) + 20 + roll() * (WIDTH - 40); cracks += `M${x.toFixed(0)} ${y.toFixed(0)}l${(20 + roll() * 34).toFixed(0)} ${(roll() * 30 - 15).toFixed(0)}l${(12 + roll() * 30).toFixed(0)} ${(roll() * 34 - 17).toFixed(0)}`; }
  return K.svg(`<defs>${K.meltDef('st', T, 4)}</defs><path d="${band}" fill="url(#st)" stroke="${INK}" stroke-width="44" stroke-linejoin="round"/><path d="${band}" fill="none" stroke="#dfe8ec" stroke-opacity=".8" stroke-width="22"/><path d="${line(WIDTH / 2)}" fill="none" stroke="#ffd45e" stroke-width="16" stroke-dasharray="96 70"/><path d="${cracks}" fill="none" stroke="#0005" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
}

/** Tracers of the hero's gun: from the muzzle to where they hit. */
const tracers = (list: number[][]): string => K.svg(`<g stroke-linecap="round" style="filter:drop-shadow(0 0 14px #ff9d3c)">${list.map(([x0, y0, x1, y1, w], i) => { const id = K.id('tr'); return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop stop-color="#ffd45e" stop-opacity="0"/><stop offset="1" stop-color="${i % 3 ? '#ffd45e' : '#ff9d3c'}"/></linearGradient></defs><path d="M${x0} ${y0}L${x1} ${y1! + 0.1}" stroke="url(#${id})" stroke-width="${w}"/><circle cx="${x1}" cy="${y1}" r="${w! * 0.62}" fill="#fffbe8"/>`; }).join('')}</g>`);
/** The beam of the Prism Lance: a rainbow with a white heart. */
const beam = (x0: number, y0: number, x1: number, y1: number, w: number): string => {
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const l = Math.hypot(x1 - x0, y1 - y0);
  return `<div style="${K.box(x0, y0 - w / 2, l, w)};transform-origin:0 50%;transform:rotate(${a}deg);border-radius:${w}px;background:linear-gradient(transparent 26%, #fff 34% 66%, transparent 74%), linear-gradient(90deg, #ff4a6a, #ffb52e 22%, #ffee6a 40%, #6affa0 58%, #5ac8ff 78%, #b07aff);box-shadow:0 0 46px #ffd45ea0;border:7px solid ${INK}"></div>`;
};
/** A ring of the horde around a point, all of them looking at it. */
function horde(theme: string, at: [number, number], n: number, seed: number, near: number, far: number, size: number, keep: (x: number, y: number) => boolean): string {
  const roll = K.dice(seed);
  const kinds: EnemyId[] = ['husk', 'skitter', 'husk', 'mite', 'husk', 'crusher', 'skitter'];
  const all: [number, number, EnemyId][] = [];
  for (let i = 0; i < n * 6 && all.length < n; i++) {
    const a = roll() * TAU;
    const d = near + roll() * (far - near);
    const [x, y] = [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d * 0.8];
    if (keep(x, y) && all.every(([p, q]) => Math.hypot(p - x, q - y) > size * 0.72)) all.push([x, y, kinds[Math.floor(roll() * kinds.length)]!]);
  }
  const big: Record<EnemyId, number> = { husk: 1, skitter: 0.86, mite: 0.62, crusher: 1.5, gorgemaw: 2.4 };
  return all.sort((p, q) => p[1] - q[1]).map(([x, y, id]) => {
    const h = size * big[id] * (0.62 + (y / K.H) * 0.62);
    return K.put(foe(theme, id, Math.round(Math.atan2(at[1] - y, at[0] - x) / (TAU / 8)), 8), x, y + h / 2, h, { halo: '#ff6a5a90', shade: false });
  }).join('');
}

interface Frames { run: string; vault: string; finger: [number, number] }
const LOOKS: HeroLook[] = [
  { weapon: { kind: 0, rim: '#9fb0b8' }, armor: { kind: 0, rim: '#9fb0b8' }, helmet: { kind: 0, rim: '#9fb0b8' }, gloves: null, boots: null, charm: null },
  { weapon: { kind: 2, rim: '#5aa8e6' }, armor: { kind: 2, rim: '#5aa8e6' }, helmet: { kind: 2, rim: '#5aa8e6' }, gloves: { kind: 1, rim: '#5aa8e6' }, boots: { kind: 2, rim: '#5aa8e6' }, charm: { kind: 1, rim: '#5aa8e6' } },
  { weapon: { kind: 5, rim: '#ff5d6c' }, armor: { kind: 5, rim: '#f0b440' }, helmet: { kind: 4, rim: '#ff5d6c' }, gloves: { kind: 5, rim: '#b071e8' }, boots: { kind: 5, rim: '#5aa8e6' }, charm: { kind: 5, rim: '#ff5d6c' } },
];

function wall(f: Frames) {
  const night = { shade: false };
  const p = (id: PetId, x: number, foot: number, h: number, flip = false, cast = 0) => K.put(pet(id, cast), x, foot, h, { halo: PETS[id].color, flip });
  const land = (i: number, x: number, y: number) => {
    const t = THEMES[i]!;
    const set = themeSprites(t.look);
    const props = t.props.map(([id]) => id).filter((id) => set.props[id]).slice(0, 3) as PropId[];
    const prop = (id: PropId, cx: number, cy: number, h: number) => { const a = K.put(sprite(`${t.id}-${id}`, set.props[id]!, 0, 5), cx, cy, h, night); const over = set.overlays[id]; return a + (over ? K.put(sprite(`${t.id}-${id}-o`, over, 0, 5), cx, cy, h, night) : ''); };
    return K.card({
      x, y, w: 484, h: 268, t: i % 2 ? 5 : -6, name: t.name,
      css: `background:url(${createGroundTile(t.look).toDataURL()}) 0 0/300px, ${t.look.ground};--tag:${t.color}`,
      inner: `<div class="fill hold" style="filter:brightness(1.12)">${prop(props[0]!, 74, 112, 100)}${props[1] ? prop(props[1], 180, 172, 84) : ''}${props[2] ? prop(props[2], 66, 186, 70) : ''}${K.put(foe(t.id, 'gorgemaw', 3, 5), 352, 190, 190, { halo: '#fff5', shade: false })}${K.put(foe(t.id, 'husk', 1, 6), 232, 92, 66, { halo: '#fff5', shade: false })}</div>`,
    });
  };
  const arrow = (x: number, y: number, k: number) => K.svg(`<path transform="translate(${x} ${y}) scale(${k})" d="M-70-22H0V-58L66 0L0 58V22H-70z" fill="#ffd45e" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/>`);
  const plus = (x: number, y: number, k: number) => K.svg(`<path transform="translate(${x} ${y}) scale(${k})" d="M-15-48H15V-15H48V15H15V48H-15V15H-48V-15H-15z" fill="#fff" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>`);
  const mix = (a: WeaponId, b: PassiveId, c: WeaponId, x: number, y: number, k: number) => [
    K.put(skill(a), x, y + 85 * k, 170 * k, { ...night, halo: '#fff8' }), plus(x + 122 * k, y, 0.72 * k), K.put(skill(b), x + 244 * k, y + 85 * k, 170 * k, { ...night, halo: '#fff8' }), arrow(x + 396 * k, y, 0.82 * k),
    K.rays(x + 590 * k, y, 420 * k, '#ffd45e55', 13), K.put(skill(c), x + 590 * k, y + 125 * k, 250 * k, { ...night, halo: '#ffd45e' }),
  ];
  const gem = (x: number, foot: number, h: number, rot = 0) => K.put(crystal(), x, foot, h, { halo: '#7dffd0', rot, shade: false });
  const roll = K.dice(31);
  const heap = Array.from({ length: 120 }, () => { const u = roll() * 2 - 1; const v = roll(); return [8130 + u * 420 * (1 - v * 0.72), 1770 - v * 420, 130 + roll() * 50, (roll() - 0.5) * 70] as const; }).sort((a, b) => a[1] - b[1] || 0).map(([x, y, h, r]) => gem(x, y, h, r));
  const gear = (['weapon', 'helmet', 'armor', 'boots'] as const).map((s, i) => `<div style="${K.box([5500, 5715, 6015, 6230][i]!, [1370, 1400, 1400, 1370][i]!, 150, 150)};border-radius:34px;border:11px solid ${INK};background:${['#ffd45e', '#ff8aa0', '#8ad8ff', '#a8f0a0'][i]};padding:14px;transform:rotate(${i % 2 ? 8 : -8}deg);box-shadow:0 10px 0 ${INK}">${gearIco(s, [5, 4, 5, 2][i]!)}</div>`);
  const [mx, my] = [560, 1130];
  return [
    `<div class="fill" style="background:linear-gradient(transparent, transparent), linear-gradient(90deg, ${K.melt(T, 0)})"></div>`,
    `<div class="fill" style="height:${SKY + 60}px;background:linear-gradient(90deg, ${K.melt(T, 1)});-webkit-mask:linear-gradient(transparent 22%, #000)"></div>`,
    ...TONES.map((_, k) => K.rays((k + 0.5) * K.P, 1000, 900, '#ffffff1c', 12)),
    skyline(), grounds(), street(),
    // 1: one against the horde.
    K.glow(mx, my, 640, '#ffc060b0'),
    horde('city', [mx, my], 34, 11, 430, 900, 210, (x, y) => x > -40 && x < 1010 && y > 900 && y < 1880),
    tracers([[620, 980, 1130, 700, 30], [560, 1010, 160, 960, 20], [650, 1150, 960, 1360, 20], [480, 1230, 230, 1520, 22], [600, 1260, 690, 1700, 22], [660, 1060, 1230, 960, 24]]),
    K.blast(150, 960, 90), K.blast(960, 1370, 90), K.blast(225, 1530, 96), K.blast(695, 1710, 90),
    bust(mx, my, 780, 40, -3), p('ember', 190, 1370, 270, false, 0.3), p('sparky', 880, 1840, 280, true),
    // 1 | 2: where the bullets go.
    K.blast(1130, 700, 190, ['#ff5a2a', '#ffb52e', '#fff3cf'], 12), K.chunks(1130, 700, 190, 330, 12, ['#7fae9a', '#ff8a3d', '#ffd45e'], 20, 9),
    K.put(foe('desert', 'crusher', 4, 14), 1150, 1300, 400, { halo: '#ffb06a', shade: false }),
    horde('desert', [1620, 1100], 9, 23, 560, 860, 230, (x, y) => (x < 1290 && y > 1330 && y < 1880) || (x > 2010 && x < 2230 && y > 1300 && y < 1880)),
    // 2: only a thumb.
    K.glow(1620, 1100, 700, '#ffe9a0a0'),
    K.screen({ x: 1290, y: 494, w: 680, t: 6, src: f.run, finger: f.finger, cuff: '#3f6a78' }),
    // 2 | 3 | 4: the maw.
    K.glow(2700, 1130, 860, '#ff7a2ac0'),
    K.put(foe('volcano', 'gorgemaw', 2, 16), 2700, 1720, 1230, { halo: '#ff8a3a', shade: false }),
    K.svg(`<g transform="translate(2700 560)"><rect x="-370" y="-34" width="740" height="68" rx="34" fill="#1a0a0c" stroke="${INK}" stroke-width="14"/><rect x="-358" y="-22" width="470" height="44" rx="22" fill="#ff4a3c"/><rect x="-350" y="-16" width="450" height="13" rx="6" fill="#fff" opacity=".45"/></g>`),
    tracers([[2320, 1740, 2470, 1390, 26], [3040, 1740, 2890, 1400, 26], [2680, 1770, 2700, 1480, 26]]), K.blast(2470, 1380, 100), K.blast(2895, 1390, 100), K.blast(2700, 1460, 80),
    horde('volcano', [2700, 1780], 8, 5, 420, 640, 220, (x, y) => y > 1560 && y < 1880 && x > 2150 && x < 3230),
    bust(2700, 1800, 330, 0),
    // 4: the ten worlds.
    ...THEMES.map((_, i) => land(i, i % 2 ? 3790 : 3266, 486 + Math.floor(i / 2) * 282 + (i % 2) * 34)),
    // 4 | 5: a beam of the Prism Lance.
    beam(4200, 1900, 4700, 1330, 92),
    // 5: from two small skills to the end of the world.
    K.glow(4860, 1050, 640, '#ffa8f0a0'),
    mix('seekerDart', 'powerCore', 'hunterSwarm', 4440, 630, 1.02), mix('laserBeam', 'powerCore', 'prismLance', 4450, 925, 1.08),
    K.rays(4930, 1470, 900, '#ffd45e60', 15), K.glow(4930, 1470, 480, '#ffd45ed0'),
    horde('caverns', [4930, 1470], 14, 41, 420, 640, 200, (x, y) => y > 1230 && y < 1880 && x > 4400 && x < 5330),
    K.put(skill('cataclysmCore', 900), 4930, 1800, 660, { halo: '#ffd45e', shade: false, rot: -6 }),
    K.chunks(4930, 1470, 380, 560, 16, ['#c79aff', '#ffd45e', '#ff7ad8'], 24, 12),
    // 5 | 6 | 7: the pets.
    K.glow(5940, 1080, 720, '#ffffffc0'),
    p('frosty', 5650, 890, 400), p('mossy', 5940, 810, 390), p('sparky', 6230, 890, 400, true),
    p('magpie', 5600, 1240, 380), p('ember', 6290, 1240, 390, true), p('brutus', 5940, 1300, 430),
    ...gear,
    K.put(foe('caverns', 'crusher', 0, 14), 5400, 1890, 400, { halo: '#c79aff', shade: false }),
    beam(5620, 1650, 5260, 1500, 80), K.blast(5250, 1500, 120, ['#b07aff', '#ffd45e', '#fff'], 12),
    ...LOOKS.map((l, i) => K.put(sprite(`look-${i}`, playerSprite(l), 0, 14), [6235, 5945, 5655][i]!, [1850, 1850, 1810][i]!, 330, { halo: '#fff', shade: false, rot: [-60, -90, -160][i]! })),
    // 7: two minutes in the vault.
    K.glow(7040, 1050, 660, '#fff4c0b0'),
    horde('desert', [7020, 1100], 12, 61, 520, 860, 230, (x, y) => y > 1000 && y < 1880 && (x < 6720 || x > 7340) && x > 6480 && x < 7620),
    K.put(foe('desert', 'crusher', 0, 14), 6480, 1600, 400, { halo: '#ffe08a', shade: false }),
    K.screen({ x: 6790, y: 494, w: 610, t: -5, src: f.vault }),
    K.put(chest(), 6640, 900, 210, { halo: '#ffd45e', shade: false, rot: -10 }),
    // 7 | 8: the thief and what it took.
    K.svg(Array.from({ length: 9 }, (_, i) => `<circle cx="${7330 + i * 62}" cy="${760 + Math.sin(i / 2.2) * 90}" r="${10 + i}" fill="#c9fff0" opacity=".7"/>`).join('')),
    ...[[7400, 880, 100, 20], [7510, 800, 120, -16], [7630, 1020, 110, 30], [7500, 1130, 130, -24], [7560, 1420, 150, 12]].map(([x, y, h, r]) => gem(x!, y!, h!, r)),
    K.glow(8130, 1180, 760, '#c9a0ffb0'),
    ...heap, K.put(chest(), 8470, 1720, 300, { halo: '#ffd45e', shade: false, rot: 8 }),
    p('magpie', 8120, 1400, 700, false, 0.3),
    bust(7760, 1700, 440, -38, -6), p('ember', 7560, 1880, 300), p('mossy', 8010, 1890, 280, true), p('brutus', 8330, 1895, 310, true),
  ];
}

const logo = (x: number, y: number, w: number): string => `<div class="logo" style="${K.box(x, y, w, w * 0.24)}"><b class="ink" style="font-size:${w * 0.172}px">GUNMUNCH</b><b class="face" style="font-size:${w * 0.172}px">GUNMUNCH</b></div>`;

K.studio({
  names: NAMES, langs: LANGS, ink: INK, font: "'Fredoka'", weight: 700, gap: 14, covers: [],
  wall: (_: string, f: Frames) => wall(f),
  words: (l: string) => [
    logo(K.at(l, 30, 1020), 40, 1020),
    ...CAPTIONS[l]!.map((c, k) => K.say(l, k, c, T[k]![5], k ? {} : { y: 300, h: 330, k: 0.9 })),
    K.count(l, 6, '#', '2:00', { y: 1590, h: 290, c: '#ffd45e' }),
    `<div class="boss" style="${K.box(K.at(l, 2160, K.P), 424, K.P, 90)}"><b class="ink">MAGMAW</b></div>`,
  ],
  feature: () => [
    `<div class="fill" style="background:linear-gradient(#1b1f5e, #ff5a7a 62%, #4a5f7a 62%, #3a4c64)"></div>`,
    `<svg class="fill" viewBox="0 0 1024 500"><g fill="#141640">${Array.from({ length: 17 }, (_, i) => `<rect x="${i * 62 - 6}" y="${[120, 180, 90, 210, 150, 110, 190][i % 7]}" width="${50 + ((i * 7) % 3) * 8}" height="300"/>`).join('')}</g><g fill="#ffe08a">${Array.from({ length: 60 }, (_, i) => `<rect x="${((i * 137) % 1020)}" y="${220 + ((i * 53) % 90)}" width="8" height="12"/>`).join('')}</g><path d="M0 310H1024V500H0z" fill="#4a5f7a"/><path d="M-10 376H1034V480H-10z" fill="#2c3548" stroke="${INK}" stroke-width="16"/><path d="M-10 376H1034V480H-10z" fill="none" stroke="#dfe8ec" stroke-width="7"/><path d="M0 428H1024" stroke="#ffd45e" stroke-width="7" stroke-dasharray="44 32"/></svg>`,
    ...([['husk', 560, 350, 84], ['skitter', 640, 440, 84], ['husk', 720, 370, 92], ['mite', 600, 480, 60], ['husk', 790, 478, 96], ['crusher', 960, 490, 150], ['skitter', 500, 470, 80]] as const).map(([id, x, y, h]) => K.put(foe('city', id, 4, 8), x, y, h, { halo: '#ff6a5a90', shade: false })),
    K.put(foe('city', 'gorgemaw', 3, 8), 890, 372, 260, { halo: '#ff8a3a', shade: false }),
    `<svg class="fill" viewBox="0 0 1024 500" style="filter:drop-shadow(0 0 8px #ff9d3c)"><g stroke="#ffd45e" stroke-linecap="round" stroke-width="10">${[[330, 262, 470, 440], [340, 230, 540, 330], [345, 215, 800, 290]].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}" stroke-opacity=".9"/><circle cx="${c}" cy="${d}" r="7" fill="#fffbe8" stroke="none"/>`).join('')}</g></svg>`,
    bust(190, 270, 400, 48), p2('ember', 60, 480, 120), p2('sparky', 350, 488, 116), logo(400, 34, 610),
  ],
  css: `
@font-face { font-family: 'Fredoka'; src: url('/store/fonts/fredoka.woff2'); font-weight: 300 700; }
.card { border-radius: 34px; box-shadow: 0 0 0 7px #ffd45e, 0 14px 0 7px ${INK}, 0 36px 34px #000a; }
.card .tag { height: 66px; border-top-width: 8px; }
.card .tag span { font-size: 40px; font-family: 'Fredoka'; font-weight: 700; }
.hold > * { position: absolute; }
.gear-ico { width: 100%; height: 100%; display: block; }
.logo { transform: rotate(-3deg); font-family: 'Fredoka'; font-weight: 700; letter-spacing: 0.045em; }
.logo b { position: absolute; inset: 0; display: grid; place-items: center; white-space: nowrap; line-height: 1; font-kerning: none; }
.logo .ink { color: ${INK}; --s: 0.24em; filter: drop-shadow(0 0.07em 0 #0a1016); }
.logo .face { background: linear-gradient(#fff6cf 26%, #ffd45e 52%, #ff8a2a 74%); -webkit-background-clip: text; color: transparent; }
.boss { display: grid; place-items: center; font: 700 76px/1 'Fredoka'; color: #ffd0c0; letter-spacing: 0.08em; }
.boss b { --s: 24px; }
`,
});
function p2(id: PetId, x: number, foot: number, h: number): string { return K.put(pet(id), x, foot, h, { halo: PETS[id].color }); }
