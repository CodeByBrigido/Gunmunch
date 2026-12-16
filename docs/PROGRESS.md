# Gunmunch — Progress Log

One entry per phase: what was implemented, files, verification and known limitations.
The plan itself is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

| Phase | Status |
|---|---|
| 0 — Foundation | ✅ Done |
| 1 — World and movement | ✅ Done |
| 2 — Enemies and combat | ⏳ Next |
| 3 — XP and builds | Planned |
| 4 — Mission pacing (MVP) | Planned |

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
