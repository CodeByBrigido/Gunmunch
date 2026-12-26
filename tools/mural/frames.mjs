// Two screens of the real game: a run in the first city, and the two minutes of the Gold Vault.
export async function frames(browser, url, lang) {
  const page = await browser.newPage({ viewport: { width: 380, height: 676 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.error('game:', e.message));
  await page.addInitScript(() => {
    let s = 7;
    Math.random = () => ((s = (s * 48271) % 2147483647) - 1) / 2147483646;
  });
  await page.goto(url);
  await page.waitForFunction(() => window.app, null, { timeout: 60_000 });
  const shot = async (o) => {
    await page.evaluate(async (o) => {
      const { app } = window;
      const [{ MISSION_1 }, { DUNGEONS }, { setLang }] = await Promise.all([import('/src/data/missions.ts'), import('/src/meta/dungeons.ts'), import('/src/i18n/index.ts')]);
      app.save.update((d) => {
        d.settings.lang = o.lang;
        d.unlockAll = true;
        d.pets = { levels: { [o.pet]: 6 }, active: o.pet };
      });
      setLang(o.lang);
      app.startRun(o.vault ? { kind: 'dungeon', dungeon: DUNGEONS[0], stage: 5 } : { kind: 'mission', mission: MISSION_1, challenge: false });
      app.loop.stop();
      app.rouletteDue = false;
      app.hint?.dismiss();
      const { run, joystick } = app;
      const s = run.state;
      // The hero walks without skills first, so that the horde has time to gather.
      const arm = () => {
        for (let i = 0; i < o.weapons; i++) run.debugAddWeapon();
        run.debugEvolve();
      };
      const born = s.weapons.splice(0);
      if (o.skip) run.debugSkip(o.skip);
      const step = (n) => {
        for (let i = 0; i < n; i++) {
          s.player.godMode = true;
          const a = i / 90;
          joystick.vec.x = Math.cos(a) * 0.8;
          joystick.vec.y = Math.sin(a) * 0.8;
          app.update(1 / 60);
          while (s.offer) run.chooseUpgrade(0);
          app.levelUp.hide();
          if (i % 60 === 0) app.render(1, 1 / 60);
        }
      };
      step(o.gather);
      s.weapons.push(...born);
      arm();
      step(o.steps);
      Object.assign(joystick.view, { active: true, baseX: 190, baseY: 520, knobX: 224, knobY: 488 });
      app.render(1, 0);
      document.querySelectorAll('.banner, .move-hint, .debug-button, .damage-flash').forEach((e) => (e.style.visibility = 'hidden'));
      await document.fonts.ready;
    }, { lang, ...o });
    const jpg = await page.screenshot({ type: 'jpeg', quality: 92 });
    return `data:image/jpeg;base64,${jpg.toString('base64')}`;
  };
  const run = await shot({ pet: 'ember', weapons: 4, skip: 58, gather: 900, steps: 60 });
  const vault = await shot({ vault: true, pet: 'magpie', weapons: 5, skip: 44, gather: 840, steps: 46 });
  await page.close();
  return { run, vault, finger: [224 / 380, 488 / 676] };
}
