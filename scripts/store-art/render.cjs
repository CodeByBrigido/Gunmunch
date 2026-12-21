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
    for (const lang of ['en', 'pt', 'es', 'fr', 'de', 'ru', 'id', 'ja', 'zh', 'hi']) {
      fs.mkdirSync(path.join(OUT, lang), { recursive: true });
      for (let i = 0; i < 8; i++) {
        if (only && only !== String(i)) continue;
        const data = await p.evaluate(([k, l]) => window.renderArt(k, l), [String(i), lang]);
        fs.writeFileSync(path.join(OUT, lang, `screenshot-${i + 1}.jpg`), Buffer.from(data, 'base64'));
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
