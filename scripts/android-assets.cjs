/**
 * Draws the Android launcher icons, splash screens and Play Store art with
 * canvas (original art) and writes them into android/ and store/.
 * Run: node scripts/android-assets.cjs   (needs Playwright's Chromium)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RES = path.join(ROOT, 'android/app/src/main/res');
const BG = '#17252e';

// Everything below runs inside the page.
const ART = `
const TAU = Math.PI * 2;
const INK = '#14202a';
function bg(c, s, round) {
  const g = c.createRadialGradient(s * 0.5, s * 0.42, s * 0.05, s * 0.5, s * 0.5, s * 0.75);
  g.addColorStop(0, '#2f5a5e'); g.addColorStop(0.6, '#1d3540'); g.addColorStop(1, '#101a22');
  c.fillStyle = g;
  c.save();
  c.beginPath();
  if (round === 'circle') c.arc(s / 2, s / 2, s / 2, 0, TAU);
  else if (round === 'square') c.roundRect(0, 0, s, s, s * 0.2);
  else c.rect(0, 0, s, s);
  c.fill();
  c.clip();
  // soft sun-burst rays
  c.save(); c.translate(s / 2, s * 0.48); c.globalAlpha = 0.07; c.fillStyle = '#ffd45e';
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, -s * 0.12); c.lineTo(s, s * 0.12); c.fill(); }
  c.restore();
  c.restore();
}
/** The mascot: helmeted hero face with a blaster, centred in a 100-unit box. */
function hero(c, cx, cy, size) {
  const k = size / 100;
  c.save(); c.translate(cx, cy); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  // blaster behind, diagonal
  c.save(); c.rotate(-0.65);
  c.fillStyle = '#5a6a70'; c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.roundRect(-8, -52, 16, 46, 5); c.fill(); c.stroke();
  c.fillStyle = '#ffd45e'; c.beginPath(); c.roundRect(-10, -56, 20, 10, 4); c.fill(); c.stroke();
  c.restore();
  // body / shoulders
  c.fillStyle = '#3f6a78'; c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.ellipse(0, 36, 34, 16, 0, Math.PI, 0); c.lineTo(34, 40); c.lineTo(-34, 40); c.closePath(); c.fill(); c.stroke();
  // helmet
  const hg = c.createLinearGradient(0, -36, 0, 30);
  hg.addColorStop(0, '#79c9a1'); hg.addColorStop(1, '#3f8a6a');
  c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.fill(); c.stroke();
  c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-10, -18, 12, 6, -0.5, 0, TAU); c.fill(); c.globalAlpha = 1;
  // visor
  c.fillStyle = '#1c2e38'; c.beginPath(); c.roundRect(-24, -6, 48, 20, 10); c.fill(); c.stroke();
  // eyes glow
  for (const x of [-10, 10]) {
    c.fillStyle = 'rgba(255,212,94,0.35)'; c.beginPath(); c.arc(x, 4, 8, 0, TAU); c.fill();
    c.fillStyle = '#ffd45e'; c.beginPath(); c.arc(x, 4, 4.5, 0, TAU); c.fill();
    c.fillStyle = '#fff8dc'; c.beginPath(); c.arc(x + 1.5, 2.5, 1.6, 0, TAU); c.fill();
  }
  // grin with a tooth (the "munch")
  c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 18, 9, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-3, 22, 6, 5); c.strokeRect(-3, 22, 6, 5);
  // antenna light
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(14, -30); c.lineTo(20, -42); c.stroke();
  c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(20, -44, 5, 0, TAU); c.fill(); c.stroke();
  // crystals
  for (const [x, y, r] of [[-40, -26, 7], [42, 14, 6], [-38, 24, 5]]) {
    c.fillStyle = '#5fd0a8'; c.beginPath(); c.moveTo(x, y - r * 1.4); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.4); c.lineTo(x - r, y); c.closePath(); c.fill(); c.lineWidth = 2.5; c.stroke();
  }
  c.restore();
}
function title(c, x, y, size) {
  c.save(); c.font = '900 ' + size + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.16; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('GUNMUNCH', x, y);
  const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ff9d3c');
  c.fillStyle = g; c.fillText('GUNMUNCH', x, y); c.restore();
}
window.make = (kind, w, h) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  const s = Math.min(w, h);
  if (kind === 'foreground') hero(c, w / 2, h / 2, w * 0.56);              // adaptive: safe zone is the middle 66%
  if (kind === 'legacy') { bg(c, w, 'square'); hero(c, w / 2, h / 2, w * 0.78); }
  if (kind === 'round') { bg(c, w, 'circle'); hero(c, w / 2, h / 2, w * 0.74); }
  if (kind === 'store') { bg(c, w, 'full'); hero(c, w / 2, h / 2, w * 0.8); }
  if (kind === 'splash') { c.fillStyle = '${BG}'; c.fillRect(0, 0, w, h); hero(c, w / 2, h * 0.45, s * 0.42); title(c, w / 2, h * 0.45 + s * 0.36, s * 0.11); }
  if (kind === 'feature') {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#101c2b'); g.addColorStop(0.55, '#263b42'); g.addColorStop(1, '#10151f');
    c.fillStyle = g; c.fillRect(0, 0, w, h); hero(c, w * 0.2, h * 0.52, h * 0.78); title(c, w * 0.66, h * 0.5, h * 0.17);
  }
  return cv.toDataURL('image/png').split(',')[1];
};
`;

const DENS = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const SPLASH = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent('<html><body></body></html>');
  await p.addScriptTag({ content: ART });
  const out = async (file, kind, w, h) => {
    const data = await p.evaluate(([k, ww, hh]) => window.make(k, ww, hh), [kind, w, h]);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  };
  for (const [d, k] of Object.entries(DENS)) {
    await out(`${RES}/mipmap-${d}/ic_launcher_foreground.png`, 'foreground', 108 * k, 108 * k);
    await out(`${RES}/mipmap-${d}/ic_launcher.png`, 'legacy', 48 * k, 48 * k);
    await out(`${RES}/mipmap-${d}/ic_launcher_round.png`, 'round', 48 * k, 48 * k);
    const [w, h] = SPLASH[d];
    await out(`${RES}/drawable-port-${d}/splash.png`, 'splash', w, h);
    await out(`${RES}/drawable-land-${d}/splash.png`, 'splash', h, w);
  }
  await out(`${RES}/drawable/splash.png`, 'splash', 480, 800);
  await out(`${ROOT}/store/icon-512.png`, 'store', 512, 512);
  await b.close();
  console.log('Android assets written.');
})();
