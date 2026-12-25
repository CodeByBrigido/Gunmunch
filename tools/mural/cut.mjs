// Draws the pictures of the Google Play page: takes screens of the real game (`frames.mjs`), composes the mural
// (`mural.*`) and cuts it. Needs Playwright with Chromium; starts the dev server by itself.
//   node tools/mural/cut.mjs             every language of the listing, into android/store/screenshots/<code>/
//   node tools/mural/cut.mjs pt,ja       some languages
//   node tools/mural/cut.mjs pt out/     into another folder, with a sheet of all eight side by side
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import * as game from './frames.mjs';

const { frames, shared } = game;

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const [only, dir] = process.argv.slice(2);
const W = 1080;
const H = 1920;

// Lettering for every script, fetched once (all under the SIL Open Font License).
const FONTS = {
  Lilita: 'lilitaone/LilitaOne-Regular.ttf', Rubik: 'rubik/Rubik%5Bwght%5D.ttf', Baloo2: 'baloo2/Baloo2%5Bwght%5D.ttf',
  BalooDa2: 'balooda2/BalooDa2%5Bwght%5D.ttf', BalooBhaijaan2: 'baloobhaijaan2/BalooBhaijaan2%5Bwght%5D.ttf',
  NotoSC: 'notosanssc/NotoSansSC%5Bwght%5D.ttf', NotoTC: 'notosanstc/NotoSansTC%5Bwght%5D.ttf',
  MPRounded: 'mplusrounded1c/MPLUSRounded1c-Black.ttf', BlackHan: 'blackhansans/BlackHanSans-Regular.ttf', Kanit: 'kanit/Kanit-ExtraBold.ttf',
};
mkdirSync(join(ROOT, '.cache/fonts'), { recursive: true });
await Promise.all(Object.entries(FONTS).map(async ([name, path]) => {
  const file = join(ROOT, `.cache/fonts/${name}.ttf`);
  if (existsSync(file)) return;
  const r = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${path}`);
  if (!r.ok) throw new Error(`could not fetch the font ${name}`);
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}));

const server = await createServer({ root: ROOT, logLevel: 'error', server: { host: '127.0.0.1', port: 5199, strictPort: false, hmr: false, watch: null } });
await server.listen();
const url = server.resolvedUrls.local[0];
const open = () => chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const browser = await open();

const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', (e) => console.error('mural:', e.message));
page.on('console', (m) => m.type() === 'warning' && m.text().startsWith('mural:') && console.warn(m.text()));
await page.goto(`${url}tools/mural/index.html`);
await page.waitForFunction(() => window.studio, null, { timeout: 90_000 });
const { names, langs } = await page.evaluate(() => ({ names: window.studio.names, langs: window.studio.langs }));
const todo = Object.entries(langs).filter(([l]) => !only || only.split(',').includes(l));

// The screens of the game are taken a few languages at a time, while the pictures are composed one by one. Each worker
// has its own browser, because the pages of one browser share a single thread to draw.
const shots = new Map();
const ready = new Map(todo.map(([l]) => [l, new Promise((ok, fail) => shots.set(l, { ok, fail }))]));
for (const p of ready.values()) p.catch(() => {});
// Screens without words are taken once for every language.
const queue = shared ? todo.slice(0, 1) : [...todo];
const workers = [0, 1, 2].slice(0, queue.length).map(async () => {
  const own = await open();
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { ok, fail } = shots.get(next[0]);
    // A busy machine may miss a deadline once.
    await frames(own, url, next[0]).catch(() => frames(own, url, next[0])).then(ok, fail);
  }
  await own.close();
});

for (const [lang, code] of todo) {
  const out = dir ? join(dir, code) : join(ROOT, 'android/store/screenshots', code);
  mkdirSync(out, { recursive: true });
  const f = await ready.get(shared ? todo[0][0] : lang);
  await page.setViewportSize({ width: 1024, height: 500 });
  await page.evaluate((l) => window.studio.feature(l), lang);
  await page.screenshot({ path: join(out, 'feature-graphic.png') });
  await page.setViewportSize({ width: W, height: H });
  const rtl = await page.evaluate(([l, x]) => window.studio.mural(l, x), [lang, f]);
  let last = null;
  for (const [i, name] of names.entries()) {
    const x = (rtl ? names.length - 1 - i : i) * W;
    let shot = null;
    // A busy machine may hand over the previous picture again: ask until it is a new one.
    for (let tries = 0; !shot || last?.equals(shot); tries++) {
      if (tries > 20) throw new Error(`${code}: picture ${i + 1} does not change`);
      await page.evaluate((left) => {
        document.getElementById('mural').style.marginLeft = `${-left}px`;
        return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      }, x);
      shot = await page.screenshot({ type: 'jpeg', quality: 88 });
    }
    writeFileSync(join(out, `${i + 1}-${name}.jpg`), shot);
    last = shot;
  }
  if (dir) {
    // All eight side by side, in the order of the store.
    await page.evaluate(() => {
      document.getElementById('mural').style.marginLeft = '0';
      document.getElementById('view').style.zoom = '0.25';
    });
    await page.setViewportSize({ width: (W * names.length) / 4, height: H / 4 });
    await page.screenshot({ path: join(dir, `sheet-${code}.png`) });
    await page.evaluate(() => (document.getElementById('view').style.zoom = ''));
  }
  console.log(code);
}
await Promise.all(workers);
await browser.close();
await server.close();
