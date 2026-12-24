/**
 * Localized raw screenshots for the store art: node scripts/store-art/raw.cjs <lang>
 * (after npm run build:single). Writes store/raw/<lang>/{hub,pets,gear,shop,run0..3}.jpg
 * and settings.jpg for a quick check of the language.
 */
const path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const { chromium } = require('playwright');
const LANG = process.argv[2]; const D = ROOT + 'store/raw/' + LANG + '/'; require('fs').mkdirSync(D, {recursive: true});
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2.62, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const tap = async (sel, w=600) => { await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(w); };
  await p.goto('file://' + ROOT + 'dist-single/index.html?debug=1');
  await p.waitForTimeout(700);
  await p.evaluate((LANG) => { const s = JSON.parse(localStorage.getItem('gunmunch.save')); s.wallet = { gold: 48250, gems: 2380, runes: 640 }; s.account = { level: 23, xp: 40 }; s.profile.name = 'Gunner'; s.settings.lang = LANG; s.pets = { levels: { sparky: 6, mossy: 4, magpie: 3, ember: 8, frosty: 2, brutus: 5 }, active: 'ember' }; localStorage.setItem('gunmunch.save', JSON.stringify(s)); }, LANG);
  await p.reload(); await p.waitForTimeout(1200); await p.addStyleTag({content: '.debug-readout,.debug-button,.debug-row{display:none!important}'});
  await p.screenshot({ path: D + 'hub.jpg', quality: 90 });
  await tap('[data-open="settings"]', 700); await p.screenshot({ path: D + 'settings.jpg', quality: 90 });
  await p.keyboard.press('Escape'); await p.reload(); await p.waitForTimeout(1200);
  await p.addStyleTag({content: '.debug-readout,.debug-button,.debug-row{display:none!important}'});
  await tap('[data-tab="hero"]', 500); await tap('[data-hero="pets"]', 1200);
  await p.screenshot({ path: D + 'pets.jpg', quality: 90 });
  await tap('[data-hero="gear"]', 900); await p.screenshot({ path: D + 'gear.jpg', quality: 90 });
  await tap('[data-tab="shop"]', 900); await p.screenshot({ path: D + 'shop.jpg', quality: 90 });
  await tap('[data-tab="battle"]', 600);
  await tap('[data-play]', 400); await p.waitForSelector('[data-go]:not([hidden])', {timeout: 15000});
  await tap('[data-go]', 400);
  for (let i = 0; i < 4; i++) await tap('.debug-weapon', 50);
  for (let i = 0; i < 5; i++) { await tap('.debug-evo', 500); if (await p.$('.level-up:not([hidden])')) await tap('.level-up .cards button', 300); }
  await tap('.debug-stress', 200);
  await tap('.debug-button', 150); // DBG on
  await tap('.debug-button', 150); await tap('.debug-button', 150); // cycle off
  await p.waitForTimeout(5000);
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(700); if (await p.$('.level-up:not([hidden])')) await tap('.level-up .cards button', 300); await p.screenshot({ path: D + `run${i}.jpg`, quality: 90 }); }
  console.log('ERRORS', errs.length ? errs : 'none');
  await b.close();
})();
