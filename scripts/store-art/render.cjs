/**
 * Renders the Google Play store art into store/ (see art.ts).
 * Run: node scripts/store-art/render.cjs   (starts Vite itself; needs Playwright's Chromium)
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../..');
const OUT = path.join(ROOT, 'store');
const PORT = 5199;

(async () => {
  const vite = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  try {
    await new Promise((r) => setTimeout(r, 3000));
    const b = await chromium.launch();
    const p = await b.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/scripts/store-art/index.html`);
    await p.waitForFunction(() => typeof window.renderArt === 'function', null, { timeout: 30000 });
    const only = process.argv[2];
    // Game language → Play Console locale folder (store/listings/<locale>/posters).
    const LOCALE = { en: 'en-US', pt: 'pt-BR', es: 'es-419', fr: 'fr-FR', de: 'de-DE', ru: 'ru-RU', id: 'id', ja: 'ja-JP', zh: 'zh-CN', hi: 'hi-IN' };
    const NAMES = ['1-horde', '2-bosses', '3-evolve', '4-gear', '5-pets', '6-worlds', '7-one-thumb', '8-daily'];
    for (const lang of Object.keys(LOCALE)) {
      const dir = path.join(OUT, 'listings', LOCALE[lang], 'posters');
      fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < 8; i++) {
        if (only && only !== String(i)) continue;
        const data = await p.evaluate(([k, l]) => window.renderArt(k, l), [String(i), lang]);
        fs.writeFileSync(path.join(dir, `${NAMES[i]}.jpg`), Buffer.from(data, 'base64'));
      }
    }
    if (!only || only === 'feature') {
      const data = await p.evaluate(() => window.renderArt('feature', 'en'));
      fs.writeFileSync(path.join(OUT, 'feature-1024x500.jpg'), Buffer.from(data, 'base64'));
    }
    await b.close();
    console.log(errs.length ? 'ERRORS ' + errs.join('\n') : 'Store art written, no errors.');
  } finally {
    vite.kill();
  }
})();
