# Gunmunch — Progress Log

One entry per phase: what was implemented, files, verification and known limitations.
The plan itself is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

| Phase | Status |
|---|---|
| 0 — Foundation | ✅ Done |
| 1 — World and movement | ⏳ Next |
| 2 — Enemies and combat | Planned |
| 3 — XP and builds | Planned |
| 4 — Mission pacing (MVP) | Planned |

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
