// The mural kit: what the store pictures of every game share. A mural is one landscape of 8640 x 1920; the eight phone
// pictures are windows of 1080 px on it, so what leaves one picture enters the next. What the mural shows, its colours
// and its style belong to the game (`mural.*` next to this file). `cut.mjs` opens the page and takes the pictures.

export const P = 1080;
export const H = 1920;
export const N = 8;
export const WIDE = P * N;

/** Letters a display face lacks: family, weight, line gap in px, size. Loaded by `cut.mjs` into `.cache/fonts`. */
const SCRIPT = {
  ru: ['Rubik', 900, 18, 0.94], pl: ['Rubik', 900, 24, 0.94], tr: ['Rubik', 900, 24, 0.94], vi: ['Baloo 2', 800, 20, 1],
  zh: ['Noto SC', 900, 18, 1], 'zh-TW': ['Noto TC', 900, 18, 1], ja: ['Rounded JP', 900, 18, 1], ko: ['Black Han', 400, 18, 1.08],
  hi: ['Baloo 2', 800, 14, 1], bn: ['Baloo Da 2', 800, 14, 1], th: ['Kanit', 800, 26, 0.95], ar: ['Baloo Bhaijaan 2', 800, 8, 1.05], ur: ['Baloo Bhaijaan 2', 800, 8, 1.05],
};
/** Other names the games give to traditional Chinese. */
for (const l of ['zht', 'zh-Hant', 'zh-tw', 'zhTW']) SCRIPT[l] = SCRIPT['zh-TW'];
const RTL = ['ar', 'ur'];
export const isRtl = (lang) => RTL.includes(lang);

let ink = '#1b1a2e';
let uid = 0;
export const id = (p = 'k') => `${p}${uid++}`;
export const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
/** Steady dice for scattered details. */
export const dice = (seed) => () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;

export const css = (own = '') => `
#mural { position: relative; width: ${WIDE}px; height: ${H}px; overflow: hidden; }
#fg { position: relative; width: 1024px; height: 500px; overflow: hidden; }
#mural, #fg { font-family: var(--f); font-weight: var(--fw); --ink: ${ink}; }
#mural *, #fg * { box-sizing: border-box; }
#mural > *, .wall > *, #fg > * { position: absolute; }
.wall, .fill { inset: 0; }
.fill { position: absolute; width: 100%; height: 100%; }
/* Right to left the store shows the first picture on the right: the mural is mirrored, its words are not. */
.rtl .wall, .rtl .keep { transform: scaleX(-1); }
.pic { display: block; }
.shade { border-radius: 50%; background: #0a081c70; filter: blur(9px); }
.glow { background: radial-gradient(closest-side, var(--c), transparent); }
.card { position: absolute; border-radius: 44px; border: 13px solid ${ink}; overflow: hidden; background: #fff; box-shadow: 0 14px 0 ${ink}, 0 34px 34px #0a081c66; transform: rotate(var(--t)); }
.card > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tag { position: absolute; left: 0; right: 0; bottom: 0; height: 92px; padding: 0 14px; display: grid; place-items: center; border-top: 10px solid ${ink}; background: var(--tag, #fff3d8); color: ${ink}; }
.tag span { white-space: nowrap; font-size: 50px; line-height: 1.1; }
.finger { position: absolute; width: 300px; filter: drop-shadow(0 16px 10px #0006); }
.press { position: absolute; width: 230px; height: 230px; margin: -115px; border-radius: 50%; border: 14px solid #fff; background: #ffffff40; box-shadow: 0 0 40px 12px #ffe27a; }
.ink { white-space: nowrap; }
.say { width: ${P}px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: var(--gap); transform: rotate(-3deg); text-transform: uppercase; line-height: 1; }
.say span { filter: drop-shadow(0 11px 0 ${ink}); --s: 32px; }
.say .one { font-size: calc(118px * var(--k) * var(--fs)); color: #fff; }
.say .two { font-size: calc(186px * var(--k) * var(--fs)); color: var(--c); }
.count { display: grid; place-items: center; transform: rotate(-5deg); color: #fff; text-transform: uppercase; }
.count div { display: flex; align-items: center; gap: 30px; font-size: 280px; filter: drop-shadow(0 14px 0 ${ink}); }
.count b { text-transform: none; unicode-bidi: plaintext; font: var(--nw) 1em/0.9 var(--num); color: var(--c, #ffd23e); --s: 50px; }
.count i { font-style: normal; font-size: 0.44em; line-height: 1; --s: 36px; }
${own}`;

// ------------------------------------------------------------------------------------------------ pieces of the wall

/** Colour `n` of every picture along the mural: flat inside a picture, melting into the next one around the seam. */
export const melt = (tones, n, edge = 0.24) => tones.map((t, k) => `${t[n]} ${(k + edge) * P}px, ${t[n]} ${(k + 1 - edge) * P}px`).join(',');
export const meltDef = (name, tones, n, edge = 0.24) =>
  `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" x2="${WIDE}">${tones.map((t, k) => [edge, 1 - edge].map((o) => `<stop offset="${(k + o) / N}" stop-color="${t[n]}"/>`).join('')).join('')}</linearGradient>`;
/** A line over the whole mural, as the points of a polygon closed at the foot. */
export const land = (f, step = 30, foot = H + 60) => `${Array.from({ length: WIDE / step + 3 }, (_, i) => `${(i - 1) * step},${f((i - 1) * step).toFixed(1)}`).join(' ')} ${WIDE + 60},${foot} -60,${foot}`;
export const svg = (inner, style = '') => `<svg class="fill" viewBox="0 0 ${WIDE} ${H}" style="${style}">${inner}</svg>`;

/** A picture standing on `foot`, `h` tall, around `x`. */
export function put(p, x, foot, h, o = {}) {
  const w = (h * p.w) / p.h;
  const halo = o.halo === false ? '' : `drop-shadow(0 0 ${Math.max(6, h * 0.018).toFixed(0)}px ${o.halo ?? '#ffffff90'})`;
  const f = [halo, o.blur && `blur(${o.blur}px)`, o.dark && `brightness(${o.dark})`].filter(Boolean).join(' ');
  return `${o.shade === false || o.rot ? '' : `<div class="shade" style="${box(x - w * 0.38, foot - h * 0.055, w * 0.76, h * 0.09)}"></div>`}<img class="pic" src="${p.url}" style="${box(x - w / 2, foot - h, w, h)};transform:rotate(${o.rot ?? 0}deg) scaleX(${o.flip ? -1 : 1});${f ? `filter:${f};` : ''}${o.alpha ? `opacity:${o.alpha};` : ''}">`;
}
export const glow = (x, y, r, c) => `<div class="glow" style="${box(x - r, y - r, r * 2, r * 2)};--c:${c}"></div>`;
export const rays = (x, y, r, c = '#ffffff2e', n = 20) =>
  `<div style="${box(x - r, y - r, r * 2, r * 2)};background:repeating-conic-gradient(from 4deg, ${c} 0 ${180 / n}deg, transparent ${180 / n}deg ${360 / n}deg);-webkit-mask:radial-gradient(circle, #000 0 10%, transparent 50%)"></div>`;

/** A comic blast: spiky layers around a white heart. */
export function blast(x, y, r, colors = ['#ff7a2a', '#ffc53a', '#fff6cf'], spikes = 13) {
  const roll = dice(spikes * 977 + Math.round(r));
  const layer = (k, c, line) => {
    let d = '';
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 + k;
      const q = r * k * (i % 2 ? 0.6 : 0.86 + roll() * 0.28);
      d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    return `<path d="${d}z" fill="${c}" ${line ? `stroke="${ink}" stroke-width="13"` : ''} stroke-linejoin="round"/>`;
  };
  return svg(layer(1, colors[0], true) + layer(0.74, colors[1]) + layer(0.46, colors[2]));
}
/** Chunks flying from a point, bigger the closer they come. */
export function chunks(x, y, from, to, n, colors, size = 26, seed = 5) {
  const roll = dice(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = roll() * Math.PI * 2;
    const d = from + (to - from) * roll();
    const q = size * (0.5 + (d / to) * 1.1);
    const cx = x + Math.cos(a) * d;
    const cy = y + Math.sin(a) * d * 0.86;
    const pts = Array.from({ length: 5 }, (_, j) => { const b = (j / 5) * Math.PI * 2 + roll(); const z = q * (0.7 + roll() * 0.5); return `${(cx + Math.cos(b) * z).toFixed(1)},${(cy + Math.sin(b) * z).toFixed(1)}`; }).join(' ');
    s += `<polygon points="${pts}" fill="${colors[i % colors.length]}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>`;
  }
  return svg(s);
}

/** A tilted card. `name` stays readable in a mirrored mural.
 * @param {{x: number, y: number, w: number, h: number, t?: number, src?: string, name?: string, cls?: string, css?: string, inner?: string}} o */
export const card = ({ x, y, w, h, t = -8, src, name, cls = '', css: own = '', inner = '' }) =>
  `<div class="card ${cls}" style="${box(x, y, w, h)};--t:${t}deg;${own}">${src ? `<img src="${src}">` : ''}${inner}${name ? `<div class="tag keep"><span>${name}</span></div>` : ''}</div>`;

const HAND = (cuff) => `<svg viewBox="0 0 60 72"><g stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><path d="M17 58h27v9a3 3 0 01-3 3H20a3 3 0 01-3-3z" fill="${cuff}"/><path d="M16 9a6 6 0 0112 0v18a5.4 5.4 0 019-1 5.4 5.4 0 019 2.4A5 5 0 0154 33v12c0 9-6 15-15 15h-9c-6 0-10-3-13-8L6 40a5.6 5.6 0 019-6.6l1 1.2z" fill="#fff8ec"/><path d="M28 27v9M37 28v8M46 31v6" fill="none"/></g></svg>`;
/** A screen of the real game, tilted, with the finger at a share of the screen. Never mirrored. */
/** @param {{x: number, y: number, w: number, t?: number, src: string, ratio?: number, finger?: number[], cuff?: string, cls?: string}} o */
export function screen({ x, y, w, t = 7, src, ratio = 16 / 9, finger, cuff = '#3f9fe8', cls = '' }) {
  const hand = finger ? `<div class="press" style="left:${finger[0] * 100}%;top:${finger[1] * 100}%"></div><div class="finger" style="left:calc(${finger[0] * 100}% - 100px);top:calc(${finger[1] * 100}% + 12px)">${HAND(cuff)}</div>` : '';
  return `<div style="${box(x, y, w, Math.round(w * ratio))}"><div class="keep fill"><div class="fill" style="transform:rotate(${t}deg)"><div class="card ${cls}" style="inset:0;--t:0deg"><img src="${src}"></div>${hand}</div></div></div>`;
}

// ------------------------------------------------------------------------------------------------ words

/** The words of picture `k`. In a mirrored mural it sits at the other end. */
export function say(lang, k, lines, color, o = {}) {
  const x = (isRtl(lang) ? N - 1 - k : k) * P;
  return `<div class="say" dir="${isRtl(lang) ? 'rtl' : 'ltr'}" style="${box(x, o.y ?? 44, P, o.h ?? 400)};--c:${color};--k:${o.k ?? 1}"><span class="one ink">${lines[0]}</span><span class="two ink">${lines[1]}</span></div>`;
}
/** Where something `w` wide at `x` goes when it is not part of the mirrored wall. */
export const at = (lang, x, w) => (isRtl(lang) ? WIDE - x - w : x);
/** A number with its word around it (`Wave #`), at the head of a picture. */
export function count(lang, k, text, number, o = {}) {
  const [a, b] = text.split('#').map((s) => (s.trim() ? `<i class="ink">${s.trim()}</i>` : ''));
  return `<div class="count" dir="${isRtl(lang) ? 'rtl' : 'ltr'}" style="${box(at(lang, k * P + 40, P - 80), o.y ?? 428, P - 80, o.h ?? 330)};--c:${o.c ?? '#ffd23e'}"><div>${a}<b class="ink">${number}</b>${b ?? ''}</div></div>`;
}

function fit(view, selector, max) {
  view.querySelectorAll(selector).forEach((el) => {
    let size = parseFloat(getComputedStyle(el).fontSize);
    const room = typeof max === 'function' ? max(el) : max;
    while (el.offsetWidth > room && size > 14) el.style.fontSize = `${(size -= 2)}px`;
  });
}
/** A round outline: a real stroke grows spikes on the sharp corners of Arabic and Thai letters. */
function outline(view) {
  view.querySelectorAll('.ink').forEach((el) => {
    const s = getComputedStyle(el).getPropertyValue('--s').trim() || '0.2em';
    const r = (parseFloat(s) / 2) * (s.endsWith('em') ? parseFloat(getComputedStyle(el).fontSize) : 1);
    el.style.textShadow = [1, 0.6].flatMap((k) => Array.from({ length: 40 }, (_, i) => `${(Math.cos((i * Math.PI) / 20) * r * k).toFixed(1)}px ${(Math.sin((i * Math.PI) / 20) * r * k).toFixed(1)}px 0 ${ink}`)).join(',');
  });
}
/** No word may be cut by a seam. */
function check(view, lang) {
  for (const el of view.querySelectorAll('#mural .ink, #mural .tag, #mural .whole')) {
    const r = el.getBoundingClientRect();
    const left = r.left - view.getBoundingClientRect().left;
    if (Math.floor((left + 4) / P) !== Math.floor((left + r.width - 4) / P)) console.warn(`mural: "${el.textContent.trim()}" crosses a seam (${lang}, ${Math.round(left)} to ${Math.round(left + r.width)})`);
  }
}

/** Puts a finished picture on the page. */
async function show(html, lang, o) {
  // The game may have turned the page around for Arabic; the mural is always laid out from the left.
  document.documentElement.dir = 'ltr';
  const view = document.getElementById('view');
  const s = o.covers?.includes(lang) ? null : SCRIPT[lang];
  view.innerHTML = `<style>${css(o.css)}</style>${html}`;
  view.style.setProperty('--f', `${s ? `'${s[0]}', ` : ''}${o.font}, 'Rubik', sans-serif`);
  view.style.setProperty('--num', o.font);
  view.style.setProperty('--nw', o.weight ?? 400);
  view.style.setProperty('--fw', s ? s[1] : (o.weight ?? 400));
  view.style.setProperty('--gap', `${s ? s[2] : (o.gap ?? 18)}px`);
  view.style.setProperty('--fs', s ? s[3] : 1);
  await document.fonts.ready;
  await Promise.all([...view.querySelectorAll('img')].map((i) => i.decode().catch(() => console.warn(`mural: a picture did not load (${i.src.slice(0, 60)})`))));
  fit(view, '.say span', 965);
  fit(view, '.count div', 860);
  fit(view, '.tag span', (el) => el.parentElement.clientWidth - 26);
  fit(view, '[data-fit]', (el) => Number(el.dataset.fit));
  outline(view);
  check(view, lang);
}

/**
 * Hands the pictures of a game to `cut.mjs`.
 * `wall(lang, frames)` gives the pieces of the mural from back to front, `words(lang)` what is written over it, and
 * `feature(lang)` the inside of the 1024 x 500 graphic. `langs` is language: Play Console code.
 */
export function studio({ names, langs, wall, words, feature, setLang, ...o }) {
  ink = o.ink ?? ink;
  window.studio = {
    names,
    langs,
    async mural(lang, frames) {
      await setLang?.(lang);
      const pieces = (await Promise.all((await wall(lang, frames)).flat(3))).join('');
      await show(`<div id="mural" lang="${lang}" class="${isRtl(lang) ? 'rtl' : ''}"><div class="wall">${pieces}</div>${(await words(lang)).flat(3).join('')}</div>`, lang, o);
      return isRtl(lang);
    },
    async feature(lang) {
      await setLang?.(lang);
      await show(`<div id="fg" lang="${lang}">${(await Promise.all((await feature(lang)).flat(3))).join('')}</div>`, lang, o);
    },
  };
}
