# Gunmunch — Progress Log

One entry per phase: what was implemented, files, verification and known limitations.
The plan itself is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

| Phase | Status |
|---|---|
| 0 — Foundation | ✅ Done |
| 1 — World and movement | ✅ Done |
| 2 — Enemies and combat | ✅ Done |
| 3 — XP and builds | ✅ Done |
| 4 — Mission pacing (MVP) | ⏳ Next |

---

## Phase 3 — XP and builds ✅

**Owner feedback applied first:**
- **Damage vignette:** every damaging touch flashes a red radial shadow at the screen edges (`DamageFlash`, pure CSS animation restarted per hit; stronger for bigger hits).
- **Fixed joystick:** the base stays exactly where the finger landed; dragging far no longer drags the base along (the knob clamps to the ring and the player keeps full speed).
- **Visible XP attraction:** a crystal entering the pickup radius hops back slightly, then accelerates toward the player (start −110, +1500/s², max 700 u/s) and only counts when it **touches** the player.

### Implemented
- **Stats** (`src/combat/stats/StatBlock.ts`): player stats as `(base + Σflat) × (1 + Σpct)`, each modifier tagged with a `source` (passives now; loadout, gear and research plug in later). Run config can pass starting modifiers (meta seam).
- **XP and levels** (`src/data/xpCurve.ts`, `Run.gainXp`): `xpToNext(level) = round(3 + 2·level + level^1.45)`. Big gains queue several level-ups; each one opens its own choice.
- **Level-up pause:** while an offer is open the simulation is frozen (time, enemies, projectiles; interpolation held steady). Choosing a card applies it and opens the next pending offer.
- **Upgrade pool** (`src/combat/upgrades/`): 3 distinct weighted cards; new weapon / weapon level / new skill / skill level. Maxed items and new items past the slot limits (4 weapons, 4 skills) are excluded. If anything owned can still be upgraded, at least one card upgrades it. With nothing left, a Field Medkit (heal 30%) is offered.
- **Weapons (3), 5 levels each** (`src/data/weapons.ts`, behaviour registry in `WeaponSystem`):
  - *Seeker Dart* — homing darts at the nearest distinct targets (+darts, damage, fire rate, pierce).
  - *Scattergun* — cone of pellets at the nearest enemy, short range, strong knockback.
  - *Orbit Orbs* — orbs circling the player; each enemy can be hit once per 0.5 s; pushes outward.
- **Skills (6), 5 levels each** (`src/data/passives.ts`): Power Core (+12% damage), Rapid Trigger (+10% fire rate), Armor Plating (+20 max HP, heals the gain), Sprint Boots (+7% speed), Magnet Coil (+25% pickup radius), Nano Repair (+0.4 HP/s regen).
- **UI:** level-up screen with 3 large cards (icon, name, *New weapon* / *New skill* / *Lv a → b*, effect text, level pips; rare cards get a gold border, so rarity isn't shown by colour alone). Taps are ignored for 0.4 s after it opens so a moving finger can't pick by accident. The joystick is released when it opens. HUD: full-width XP bar, Lv badge, timer, kills, owned weapon/skill icons with levels. Game over shows the level reached. In STRESS mode, cards are auto-picked so the benchmark keeps running.
- **Rendering:** pellet and orb sprites, vector icons for all weapons/skills (`src/rendering/icons.ts`).

### Files
New: `src/combat/stats/StatBlock.ts`, `src/combat/upgrades/upgradePool.ts`, `src/combat/upgrades/applyUpgrade.ts`, `src/combat/weapons/behaviors/spreadShot.ts`, `src/combat/weapons/behaviors/orbit.ts`, `src/combat/weapons/behaviors/spawnProjectile.ts`, `src/data/passives.ts`, `src/data/xpCurve.ts`, `src/rendering/icons.ts`, `src/ui/LevelUpScreen.ts`, `src/ui/DamageFlash.ts`, `tests/progression.test.ts`.
Changed: `src/app/GameApp.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/entities/*`, `src/game/systems/pickups.ts`, `src/data/weapons.ts`, `src/data/pickups.ts`, `src/data/player.ts`, `src/combat/targeting.ts`, `src/combat/projectiles.ts`, `src/combat/weapons/*`, `src/input/joystickMath.ts`, `src/input/TouchJoystick.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/sprites.ts`, `src/ui/Hud.ts`, `src/ui/GameOverScreen.ts`, `src/styles/main.css`, `tests/combat.test.ts`, `tests/joystick.test.ts`.

### Verification
- `npm run check`: typecheck, lint, **89 tests** pass (new: StatBlock maths, XP curve, multiple level-ups, pause/resume, invalid card, pool exclusions/slots/owned guarantee/heal fallback, passive stats and max-HP heal, regen, weapon level progression, Scattergun pellet count, Orbit hit interval, multi-dart, XP flies and counts only on contact).
- `npm run build` and `npm run build:single` pass (single file ≈ 71 KB).
- Playwright, Pixel 7, touch: walking in circles reaches level 2 at ~0:40; the timer stays frozen while cards are shown; tapping a card resumes; Lv 5 by 1:45; damage vignette fired on hits; orbit orbs render; HUD shows owned items. No console errors. 60 fps, update ≈ 0.1 ms, render ≈ 0.25 ms.

### Known limitations
- Balance is a first pass (Phase 4 adds the difficulty director and more enemy types; tuning after phone tests).
- No weapon evolutions yet (later phase per the design docs).

---

## Phase 2 — Enemies and combat ✅

**Owner feedback applied first:** smaller joystick (radius 56 → 40 px); **hard portrait lock** instead of the rotate screen. Browsers can't force orientation, so when the phone turns, `OrientationLock` counter-rotates the game root by the screen angle: the game stays vertical on the device and never pauses. It also tries the native Screen Orientation lock (works on installed/fullscreen Android). Touch input and safe-area insets are remapped to the rotated frame. The native wrap will lock orientation in its manifest.

### Implemented
- **Core:** `EntityPool` (fixed capacity, dense active list, O(1) swap-remove, zero allocations after start), `SpatialGrid` (hashed uniform grid for an unbounded world, rebuilt each tick with a counting sort into typed arrays, duplicate-free queries), typed `EventBus` (`enemyKilled`, `playerDamaged`, `xpCollected`, `playerDefeated`).
- **Data** (`src/data/`): `enemies.ts` (Husk, the Basic archetype), `weapons.ts` (Seeker Dart), `spawnTimeline.ts` (pacing segments: rate, max alive, weighted enemy table, HP scale; spawn rules; stress timeline), `pickups.ts` (XP crystal tiers, cap, magnet speed), `player.ts` (HP, i-frames, pickup radius).
- **Spawn director:** a budget accumulates at the segment's rate; enemies come from the weighted table; `findSpawnPoint` casts a ray from the view centre into a band 40–120 units outside the **visible rectangle**, 60% biased toward the player's movement direction, rejects obstacles, retries 8 times. Hard cap 450. **Leash recycling** moves enemies left far behind into the band ahead of the player.
- **Enemy AI:** direct pursuit, capped-neighbour separation via the grid (crowds instead of one blob; off-screen enemies separate every other tick), no overlap with the player's body, obstacle push-out plus sideways stepping around props that block the way, knockback with decay, hit flash.
- **Player combat:** 100 HP, contact damage with 0.5 s invulnerability frames (the player blinks), HP bar under the player, defeat at 0 HP (the world freezes).
- **Seeker Dart:** fires automatically every 0.75 s at the nearest enemy within 380 units; homing with a limited turn rate; forgets a target that died or whose pooled object was reused (`uid` check); knockback.
- **Damage pipeline:** `damageEnemy` is the single entry point (crits, armour and on-hit effects plug in later). A kill drops XP, spawns a death puff and emits `enemyKilled`.
- **XP crystals:** dropped on death; inside the pickup radius (70) they fly to the player and are collected. Past 300 crystals, new XP merges into the nearest crystal (bigger tier), so the count stays bounded.
- **Rendering:** Husk sprite prerendered in 8 directions × hit flash, dart in 16 directions (no per-frame rotation), 3 crystal tiers, death puffs, player blink and HP bar. All original vector art.
- **UI:** HUD pill (kills · timer · XP), DOM-only and updated on change. "You were overrun" screen with time, kills, XP and **Try again** (a fresh run). Debug: **STRESS** button (visible when the readout is on) floods enemies to 400 with god mode on, for measuring performance on your phone. The readout shows enemies/shots/gems/effects counts, spawned/rejected/recycled, HP and lock angle.

### Tick order (`src/game/Run.ts`)
player movement → camera → chunk streaming → spawn director → grid build → enemy AI → grid rebuild → contact damage → weapons → projectiles → pickups → effects → cleanup (release dead entities) → defeat check.

### Files
New: `src/app/OrientationLock.ts`, `src/core/EntityPool.ts`, `src/core/SpatialGrid.ts`, `src/core/EventBus.ts`, `src/data/enemies.ts`, `src/data/weapons.ts`, `src/data/spawnTimeline.ts`, `src/data/pickups.ts`, `src/game/entities/Enemy.ts`, `src/game/entities/Projectile.ts`, `src/game/entities/Pickup.ts`, `src/game/entities/Effect.ts`, `src/game/spawn/spawnPlacement.ts`, `src/game/spawn/SpawnDirector.ts`, `src/game/systems/enemyAI.ts`, `src/game/systems/contactDamage.ts`, `src/game/systems/pickups.ts`, `src/game/systems/effects.ts`, `src/combat/damage.ts`, `src/combat/targeting.ts`, `src/combat/projectiles.ts`, `src/combat/weapons/WeaponInstance.ts`, `src/combat/weapons/WeaponSystem.ts`, `src/combat/weapons/behaviors/homingProjectile.ts`, `src/ui/Hud.ts`, `src/ui/GameOverScreen.ts`, `src/ui/format.ts`, `tests/pool.test.ts`, `tests/spawn.test.ts`, `tests/combat.test.ts`.
Changed: `src/app/GameApp.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/entities/Player.ts`, `src/data/player.ts`, `src/input/TouchJoystick.ts`, `src/input/joystickMath.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/sprites.ts`, `src/rendering/Viewport.ts`, `src/ui/DebugOverlay.ts`, `src/styles/main.css`, `tests/run.test.ts`.
Removed: `src/ui/OrientationGuard.ts` (rotate screen replaced by the lock).

### Verification
- `npm run check`: typecheck, lint and **73 unit tests** pass. New coverage:
  - pools: capacity, swap-remove, reuse, double release;
  - grid: matches brute force over 200 random queries, no duplicates, negative coordinates;
  - spawning: 5 000 placements never inside or touching the view, ahead bias, blocked points, total failure;
  - director in a 20 s run: every new enemy off-screen and outside obstacles, max alive respected; hard cap; recycling keeps enemies within the leash while sprinting 30 s;
  - combat: the dart auto-kills, targets the nearest enemy, holds fire when nothing is in range; XP collection and merging at the cap; i-frames; defeat freezes the run; god mode;
  - a full 60 s default run is deterministic; a 90 s stress run keeps every pool bounded.
- `npm run build` and `npm run build:single` succeed (single file ~52 KB).
- Headless Chromium as Pixel 7 on `dist-single/index.html`:
  - enemies arrive from off-screen, the dart fires and kills, XP drops;
  - **landscape emulation (angle 90°):** game root `rotate(-90deg)`, canvas stays 412×839, and a touch drag toward the page's left moves the player up the screen (correct in the rotated frame);
  - **STRESS:** 400 enemies all on screen, update ≈ 0.25 ms, render ≈ 0.58 ms per frame;
  - turning STRESS off among 400 enemies leads to defeat, and **Try again** starts a clean run (timer 0, no enemies);
  - no console errors.

### Known limitations
- XP is collected but not yet used: the XP bar, levels and level-up cards are Phase 3.
- One enemy type and one weapon (Phase 3 adds weapons; Phase 4 adds enemy types, elites and the boss).
- The defeat screen is minimal; the full results screen and rewards are Phase 4. There is no pause menu yet (the game does pause automatically when the app is hidden).
- The rotation lock relies on the screen angle reported by the browser; if a phone reports it unusually, the game could appear upside-down in landscape. Please tell me if you see that.
- Balance values are first guesses (`src/data/`).

### How to test (phone)
Walk around: enemies come from outside the screen and chase you; the dart fires on its own; walk over the green crystals to collect XP; get touched and watch HP drop (blink = invulnerable). Rotate the phone: the game must stay vertical. Turn on STRESS to see 400 enemies and read fps/update/render in the readout; turn it off to get overrun and try the retry screen.

---

## Phase 1 — World and movement ✅

**Owner decisions applied:** mobile-only (no keyboard), portrait-only.

### Implemented
- **Touch joystick** (`src/input/`): floating stick (appears where you touch, anywhere on screen), free 360° analog movement with dead zone and speed ramp, base follows the finger past the ring (no long swipe back to change direction), clean release on finger up, cancel, blur or pause. Built on Pointer Events, so a mouse drag also works for desktop testing. Drawn on the canvas (base ring + knob). First-run hint: "Touch and drag anywhere to move".
- **Portrait-only:** on a phone in landscape a "Rotate your phone to portrait" screen covers the game and the simulation pauses; desktop browsers show the game as a centred phone-shaped column. View rule changed to a fixed visible world width (480 units) so every phone sees the same horizontal distance; height follows the screen (capped at 1100).
- **Simulation** (`src/game/`): `Run` owns the tick order, `RunState` holds all run state (no globals), `Player` (velocity smoothing, facing follows movement), `Camera` (smooth exponential follow, visible-rect queries). Pure TypeScript with no DOM, unit-testable.
- **Unbounded procedural world** (`src/game/world/`, `src/data/biomes.ts`): 512-unit chunks generated from `hash2(seed, cx, cy)`, so the same seed always gives the same world, whatever order chunks are visited in. Abandoned City biome: a road grid (vertical every 4 chunks, horizontal every 3, curbs and lane marks) with wrecked cars along the lanes; off-road wrecked cars, striped barriers, crates, rubble, broken pillars, dead trees and collapsed-building roofs; ground decals (cracks, grass, pebbles, stains). Obstacles keep a minimum gap so the player can always pass, and the start area is clear.
- **Chunk streaming:** visible chunks are generated immediately; a prefetch ring is filled 2 chunks per tick; far chunks are evicted and regenerate identically on return. The loaded set stays bounded (~16–30 chunks) during endless travel.
- **Collision:** circle vs box/circle push-out; the velocity component into the obstacle is removed, so the player slides along walls instead of sticking.
- **Rendering** (`src/rendering/`): `CanvasRenderer` with layers (ground pattern → roads → decals → props → player → tree canopies above the player → debug → joystick), culling to the visible chunks, render interpolation of player and camera. `SpriteCache` rasterises the original vector art once per render scale and blits it. All art is original placeholder vector art in the concept palette.
- **Debug** (`src/ui/DebugOverlay.ts`): DBG button (top right) cycles readout → readout + colliders/chunk borders → off. Readout: fps, update/render ms, player/camera position, speed, chunk, loaded/generated chunks, props/decals drawn, cached sprites, screen, DPR, seed.
- **Pause:** the simulation stops when the tab or app is hidden or the phone is in landscape, and the joystick is released.

### Files
New: `src/game/types.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/Camera.ts`, `src/game/entities/Player.ts`, `src/game/systems/playerMovement.ts`, `src/game/systems/cameraFollow.ts`, `src/game/world/constants.ts`, `src/game/world/obstacles.ts`, `src/game/world/chunkGenerator.ts`, `src/game/world/ChunkManager.ts`, `src/data/player.ts`, `src/data/biomes.ts`, `src/input/joystickMath.ts`, `src/input/TouchJoystick.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/SpriteCache.ts`, `src/rendering/GroundLayer.ts`, `src/rendering/sprites.ts`, `src/rendering/palette.ts`, `src/ui/DebugOverlay.ts`, `src/ui/OrientationGuard.ts`, `src/ui/MoveHint.ts`, `tests/joystick.test.ts`, `tests/obstacles.test.ts`, `tests/world.test.ts`, `tests/run.test.ts`.
Changed: `src/app/GameApp.ts` (Phase 0 probe scene replaced), `src/app/config.ts`, `src/rendering/Viewport.ts`, `src/main.ts`, `src/styles/main.css`, `index.html`, `tests/Viewport.test.ts`.

### Verification
- `npm run check`: typecheck, lint and **50 unit tests** pass. Covered: joystick dead zone, ramp, equal magnitude in every direction and base follow; collision push-out (faces, corners, inside, circles) and sliding; chunk determinism, order independence and seed variation; obstacles inside chunks, spaced by the minimum gap and off the start area; only cars on roads; road grid with negative coordinates; bounded chunk streaming over 24 000 units; identical regeneration after eviction; equal speed in 8 directions, intent clamping, stopping, camera follow; **5 simulated minutes of wandering (~45 000 units) never ending inside an obstacle**; deterministic replay.
- `npm run build` and `npm run build:single` succeed (single file ~32 KB).
- Headless Chromium on `dist-single/index.html` (file://):
  - Pixel 7 portrait with **real touch events** (CDP): the joystick appears, the player reaches full speed (150 u/s), the camera follows, the player stops on release; DBG cycles modes and shows colliders.
  - Pixel 7 landscape: the rotate screen shows.
  - Desktop 1280×720: centred 332×720 portrait column; a mouse drag moves the player.
  - 60 fps, update ≈ 0.05 ms, render ≈ 0.2 ms, no console errors.

### Known limitations
- There are no enemies or combat yet (Phase 2).
- Player size and view width (480 units) are first guesses; tune after testing on a phone (`src/app/config.ts`, `src/data/player.ts`).
- Obstacles are axis-aligned boxes and circles (no rotated props yet).
- One biome only; biome regions come in Phase 5.
- Orientation can't be hard-locked in a browser; the native wrap will lock it.

### How to test (phone)
Open the build, touch anywhere and drag to walk. Check: the stick feels responsive; walking never ends at an edge; you slide along cars and walls; you pass under tree canopies; rotating to landscape shows the rotate screen; DBG shows colliders.

---

## Phase 0 — Foundation ✅

### Implemented
- **Tooling:** Vite 8, TypeScript 6 (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), ESLint 10 flat config with typescript-eslint, Vitest 5. Zero runtime dependencies.
- **Scripts:** `dev`, `dev:host`, `build`, `build:single`, `preview`, `typecheck`, `lint`, `test`, `test:watch`, `check`.
- **Single-file build:** a small Vite plugin (`vite.config.ts`) inlines the JS and CSS into `dist-single/index.html` (about 8 KB). It opens on a phone with no server.
- **Responsive shell:** full-screen canvas + DOM UI overlay, safe-area insets, no browser scrolling, zooming or pull-to-refresh on the game surface, portrait-first.
- **Viewport:** backing store matched to CSS size × DPR (capped at 2), redone on resize, orientation change and visual-viewport change. Zoom rule `computeViewScale` keeps the visible world area constant across screens, with a minimum short side.
- **Game loop:** `FixedStepper` (pure, tested) + `GameLoop` (requestAnimationFrame). 60 Hz fixed step, 250 ms frame clamp, max 5 steps/frame, interpolation alpha. The loop stops while the tab is hidden.
- **Core utilities:** seeded `Random` (sfc32, `fork()` for independent streams), stateless `hash32`/`hash2`/`hashString`, `clamp`/`lerp`/`damp`.
- **Phase 0 scene:** a probe moving through world space on a fixed path with the view following it over a world grid (128-unit cells, 512-unit chunk lines, origin axes) and a debug readout (fps, frame ms, sim steps/s, screen size, DPR, visible world size, zoom, position, chunk, seed). It exists only to verify the loop, interpolation and resizing on real devices; Phase 1 replaces it.

### Files
`package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.gitignore`, `index.html`,
`src/main.ts`, `src/styles/main.css`, `src/app/GameApp.ts`, `src/app/config.ts`,
`src/core/GameLoop.ts`, `src/core/Random.ts`, `src/core/hash.ts`, `src/core/math.ts`,
`src/rendering/Viewport.ts`,
`tests/GameLoop.test.ts`, `tests/Random.test.ts`, `tests/Viewport.test.ts`.

### Verification
- `npm run check`: typecheck, lint and 23 unit tests pass (loop accumulator/clamp/step cap, frame-rate independence, RNG determinism and distribution, hash stability, zoom rule across 5 aspect ratios, `damp` step independence).
- `npm run build` and `npm run build:single` succeed.
- Headless Chromium smoke test of `dist-single/index.html` opened from `file://` as Pixel 7, iPhone 14 and a 1280×720 desktop, including live resizes (portrait → landscape, desktop → tall window): canvas backing store follows CSS size × capped DPR, the visible world re-fits, 60 sim steps/s, no console errors.

### Known limitations
- There is no player or input yet: the moving probe is a test fixture.
- URL options (`?seed=`, `?debug=0`) work in the browser; a viewer that strips query strings (e.g. an embedded preview) uses the defaults.
- Not yet measured on a physical phone: please report fps and how it looks.

### How to test
- Phone: open the delivered `gunmunch.html` (single file). The grid should scroll smoothly, fill the screen with no white bars, and re-fit when you rotate the phone.
- Desktop: `npm install`, then `npm run dev`, or `npm run dev:host` to open it from a phone on the same Wi-Fi.
