# Gunmunch — Implementation Plan

The approved engineering plan: architecture decisions, phase breakdown, MVP definition and acceptance criteria.
It complements the design docs (GDD, Gameplay Systems, Technical Architecture, Roadmap). Progress on each phase is logged in [PROGRESS.md](PROGRESS.md).

**Decisions confirmed by the project owner**
- Platform: browser build first (TypeScript + Canvas 2D + Vite) to validate the feel; mobile app wrap later.
- Game language: **English** (UI strings centralised once UI exists).
- **Mobile-only, portrait-only.** No keyboard controls and no landscape layout. Input is a floating touch joystick with free 360° analog movement (this replaces the GDD's keyboard "eight-direction" wording). Orientation is **locked to portrait**: when a phone turns, the game root is counter-rotated so the game stays vertical on the device (no rotate screen, no pause), plus the native Screen Orientation lock where the browser allows it; desktop browsers show a centred phone-shaped column, for development only (mouse drag drives the same joystick through Pointer Events).
- **Short missions** (owner, Phase 4): about 4–5 minutes, not 10. Beats: swarm rush at 1:00, miniboss (elite) at 2:00, mini rush at 3:00, boss at 4:00. Defeating the boss wins.
- **Auto-aim only targets enemies visible on screen** (owner, Phase 4).
- Phone testing: the repository is private, so there is no GitHub Pages. Every phase ships a **single self-contained HTML file** (`npm run build:single` → `dist-single/index.html`) that opens on a phone with no server.

---

## 1. Architecture

### Layering (dependencies only point down)
```
app/          wires everything: screen state machine, loop, Run creation
  ├── ui/         DOM overlays (HUD, level-up, pause, results). Reads state, sends commands.
  ├── rendering/  Canvas renderer. Reads RunState read-only, never mutates it.
  ├── input/      Touch joystick → one normalised MoveIntent (device-independent).
  └── game/       Pure simulation: no DOM, no canvas. Unit-testable.
        └── data/   Typed definitions (enemies, weapons, passives, missions, biomes)
              └── core/  Loop, RNG, hash, pools, spatial grid, math, event bus
```

### Key decisions
| Topic | Decision | Reason |
|---|---|---|
| Entity model | Pooled plain classes in dense arrays (`EntityStore<T>`: preallocated, active list, swap-remove). No full ECS. | ECS-level speed at this scale with far less complexity. |
| Run state | One `RunState` per run, built from `RunConfig`. No globals. | Clean restarts; tests can build any situation. |
| Game loop | Fixed 60 Hz simulation, accumulator, 250 ms frame clamp, max 5 steps/frame, render interpolation. | Deterministic, frame-rate independent, no spiral of death. |
| Randomness | Seeded sfc32 with separate streams (spawns, loot, level-up). World generation uses stateless `hash2(seed, cx, cy)`. | Reproducible runs (`?seed=`); world independent of visit order. |
| Events | Small typed synchronous EventBus. | Kills/drops/missions/achievements decoupled from combat code. |
| Meta seam | Stats = base + `StatModifier { stat, op: 'add' \| 'mul', value, source }[]`. `RunConfig.loadout = { survivorId, modifiers[], startingWeapons[] }`. A run ends with a `RunReport`. | Equipment, Tech Parts, pets, research and collections later only *produce modifiers*; persistence only *consumes RunReports*. No core rewrite. |
| Weapons | `WeaponDef` data + behaviour registry (`homingProjectile`, `spread`, `orbit`, later `beam`, `chain`, `boomerang`…). | New weapons are mostly data. |
| Damage | Single pipeline `DamageEvent → crit → armour → HP → events`. | One hook point for elites, armour, pets, Tech Parts. |
| UI | DOM overlay, HUD updated only on change. Modal screens in DOM. HP bar and pickups on canvas. | Accessible, touch-friendly, no per-frame DOM work. |
| App flow | `Boot → Run ⇄ LevelUp (paused) ⇄ Pause → Results → Run`. Tab hidden forces pause. | Never simulate behind a modal or in the background. |
| Dependencies | Zero runtime dependencies. Dev only: vite, typescript, vitest, eslint, typescript-eslint, globals. | Small, auditable, fast. |
| Build | `base: './'` (any static host or native wrapper). `build:single` inlines everything into one HTML file. | Phone testing without hosting; Capacitor later. |

### Target folder structure (folders appear only when a phase needs them)
```
src/
  main.ts
  app/          GameApp, config, ScreenState
  core/         GameLoop, Random, hash, math, EventBus, EntityStore, SpatialGrid
  input/        TouchJoystick, joystickMath
  game/         RunState, Run (tick order), Camera
    entities/   Player, Enemy, Projectile, Pickup
    systems/    movement, camera, enemyAI, collision, pickup, experience, levelUp, mission
    spawn/      SpawnDirector, spawnPlacement
    world/      ChunkManager, chunkGenerator, obstacles
  combat/       stats/ weapons/ (behaviors/) damage/ upgrades/
  data/         enemies, weapons, passives, missions, biomes, xpCurve
  rendering/    CanvasRenderer, Viewport, SpriteCache, GroundLayer, DebugOverlay
  ui/           Hud, LevelUpScreen, PauseScreen, ResultsScreen, dom
  styles/
tests/
```
Post-MVP additions: `progression/`, `persistence/` (versioned SaveRepository), `missions/modes/`, `audio/`, `public/assets/`.

## 2. World, camera, spawning and performance

**World: unbounded procedural chunks.** 512×512 world-unit chunks generated from `hash2(seed, cx, cy)`: ground decals and props, some with colliders. No boundaries ever; float64 precision is a non-issue at run distances. `ChunkManager` keeps visible chunks + a one-chunk margin, generates on a per-frame budget with movement prefetch, and drops far chunks (regenerated identically on return). The ground is a camera-offset `CanvasPattern`; decals and props come from a sprite cache with culling (no whole-chunk offscreen canvases unless profiling demands it). Biome regions come later from a low-frequency noise field. Static environment data stays separate from live entities.

**Obstacles:** small convex circles/AABBs, a clear radius at spawn, push-out + slide collision, queries limited to neighbouring chunks.

**Camera:** frame-independent exponential follow (`damp`). Look-ahead available but off by default. Portrait zoom: every phone sees the same world **width** (`worldWidth`, 480 units), so horizontal threat distance is identical on all devices; taller phones see more vertically up to `maxWorldHeight`. DPR capped at 2.

**Spawn director (data-driven):** mission timeline segments `{from, to, spawnRate, maxAlive, weights}` + timed events (ring, swarm burst, elite, boss). Budget accumulates per tick. Placement samples a band just outside the *actual* visible rectangle (+ margin + enemy radius), biases ~60% toward the player's movement direction, rejects obstacles and points too near the player, retries up to 8 times. **Leash recycling** moves enemies left far behind back into the spawn band ahead. Hard caps: ~400 enemies, ~600 projectiles. XP crystals merge above their cap.

**AI and collision:** pursuit + capped-neighbour separation (staggered for off-screen enemies). No pathfinding in the MVP. Small state machines for ranged enemies and bosses. Uniform hashed spatial grid (64-unit cells) rebuilt every tick with a counting sort into flat `Int32Array`s.

**Performance:** pools everywhere, no hot-loop allocations, sprite cache (vector shapes drawn once, then `drawImage`), batching by type, capped particles/text. Debug overlay with fps, update/render ms, pool counts, chunks, spawn rejections/recycles. `?stress=N` for load tests. Budgets: simulation ≤ 4 ms and rendering ≤ 8 ms on a mid-range phone at representative load.

## 3. Risks
| Risk | Mitigation |
|---|---|
| Canvas 2D fill rate on high-DPR phones | DPR cap, sprite cache, internal resolution scaling; `Renderer` interface allows a WebGL backend later. |
| GC stutter | Pools, typed arrays, 15-minute soak with flat pool counts. |
| Slow-device spiral of death | Frame clamp + step cap (unit-tested). |
| Running away removes pressure | Movement-biased spawns + leash recycling. |
| Enemies stuck or blobbing | Sparse convex obstacles, slide, separation. |
| Unfair spawns on different phones | Fixed world width; spawn from the real view rectangle; tests across phone sizes. |
| Chunk-boundary hitches | Budgeted, prefetched generation. |
| Tab or app backgrounding | Forced pause, accumulator reset. |
| Scope creep | Hard MVP boundary; modifier/loadout/RunReport seam. |
| Balance churn | All numbers in `data/`; URL params. |
| Native wrap later | Safe-area insets and portrait-only layout from the start; orientation locked in the native manifest. |

## 4. Phases

Every phase ends with `npm run check` + `npm run build` + `npm run build:single` passing, a headless-browser smoke test (phone and desktop sizes, no console errors), a single-file HTML delivered for phone testing, and an entry in [PROGRESS.md](PROGRESS.md).

### Phase 0 — Foundation
Vite + strict TS, ESLint, Vitest, scripts, single-file build, responsive canvas with DPR cap, fixed-step loop, seeded RNG/hash, zoom rule, debug readout, tests.
**Exit:** runs locally, builds, canvas resizes correctly on desktop and portrait mobile.

### Phase 1 — World and movement
- 1a: touch joystick, Camera, Player, RunState/Run, movement and camera systems, CanvasRenderer, SpriteCache, GroundLayer, portrait lock.
- 1b: ChunkManager, chunkGenerator, biome prop data; deterministic decals/props with culling.
- 1c: obstacle collision (push-out + slide), DebugOverlay.
**Exit:** move for minutes in any direction with no visible boundary; smooth camera; props block movement; overlay shows coordinates/chunks.

### Phase 2 — Enemies and combat
- 2a: EntityStore, SpatialGrid, enemy data (Basic), SpawnDirector, pursuit + separation, recycling.
- 2b: player HP, contact damage, i-frames, basic defeat.
- 2c: first weapon (homing projectile), damage pipeline, enemy death, XP crystals + magnet, EventBus, stress mode and instrumentation.
**Exit:** Roadmap Phase 2 criteria + measured stress result on desktop and phone.

### Phase 3 — XP and builds
StatBlock modifiers, XP curve, passives, upgrade pool and selection, level-up screen, HUD, weapon levels, weapons 2 and 3 (spread, orbit).
**Exit:** paused level-up with 3 valid cards; distinct builds.

### Phase 4 — Mission pacing (completes the MVP)
Mission timeline data, mission timer, enemies 2–4, elite modifier, boss with telegraphs, pause and results screens, RunReport + reward calculation.
**Exit:** MVP acceptance criteria below.

### Phase 5 — Campaign content
Chapter 1 with 3 missions (Outskirts, Gridlock, Last Light) unlocked in order, mission briefing, Challenge mode per mission (modifiers, ×1.5 rewards, unlocked by a normal clear), supply caches in the world (medkit / magnet / bomb), versioned save v1 (clears, best time, best kills, wallet).
**Owner decisions in this phase:** quit from pause ends immediately (no confirm, no rewards); debug hidden (5 taps on the timer or logo, or `?debug=1`); player HP 80; pickup radius stays 70 (growth only from the Magnet passive); mites give half XP; shots stop at obstacles; a 3 s red warning 30 s before each beat, then the countdown.
**Exit:** campaign playable end to end with progress persisting across reloads.

### Phase 6 — Hub and permanent progression
Home hub with a 5-tab bottom nav (Dungeons, Gear, Battle, Talents, Shop); daily and weekly quests, weekly ranking (offline), rotating weekly events; account level; gear (6 slots, 4 rarities, upgrade with gold + runes, chests); talent tree (3 branches × 4 tiers); shop with 4 sections × 6 offers (one rewarded video each); dungeons (2-minute survival runs, daily keys); start-of-run skill roulette with a video respin; minimal results with a video ×2; save v2 with migration from v1. Ads and real-money purchases are simulated until the native wrap.
**Owner decisions in this phase:** XP per level grows 30% compound; elites shoot; few texts, lots of motion.
**Exit:** every hub tab works offline with the save persisting.

### Phase 6.1 — Maps and polish
10 themed maps × 7 stages on a Map tab, Hero tab (Gear + Talents), gear fusion and filters, crate rebalance with a Mythic rarity, profile with achievements and a (simulated) Google Play link.

### Phase 7 — Evolutions, balance and hub clarity
Three weapon evolutions (max weapon + its passive), a balance pass on map difficulty (simulated against a modelled gear/talent power per map), and an owner-feedback pass on the hub: Gear/Talents docked above the nav, a journey-style Map, a clearer Battle card, explained Dungeons, a cleaner item sheet and unlockable profile icons.

### Phase 7.1 — Map pager and type scale
One map per swipeable page with its own road shape, future maps fully locked, smaller results screen, a shared font/button scale.

### Phase 8 — Skills, talent tree, gear kinds, art
- 10 new skills (laser, death blasts, field, drones, chain lightning, boomerang, mines, frost nova, missiles, thunder) and new stats (crit, crit damage, defense, ATK, XP gain).
- One branching talent tree where converging nodes need both parents.
- 6 gear kinds per slot, shown on a hero portrait and on the in-run sprite.
- Dungeon unlocks at 1-4 / 2-5 / 3-6; the start wheel opens 3 s in.
- Android back button, pause audio switches, character portraits and framed skill icons.


### Phase 8.1 — Languages, settings, dungeon confirm, crate odds

- `src/i18n`: 20 languages (Arabic text runs right to left inside the same layout), English text as key, English fallback, device language on first start, `settings.lang` in the save.
- Settings sheet from the Battle lobby (above ranking): music, sound effects, language dropdown.
- Dungeon cards: one button with tries left (n/total); confirm modal with level, reward, keys and Enter.
- Gear tab hero: static top-down sprite render.
- Roulette: 12 thin strips, icon + two-word label, random skills each run.
- Ranking: weekly point total (every run adds), rivals climb through the week (leader ends at 5k–11k), varied names, top 10 only win gems, goal bar.
- Shop: crate odds modal per crate; Elite 10% epic; Epic Crate (95% epic / 5% legendary) replaces the Legend Crate; Mythic only from fusion.

### Phase 9 — Audio

- Web Audio synthesis only (no files): engine with music / effects buses, unlocked on first tap.
- A sound per attack type, hits, crits, kills, pickups, level-up, boss, UI, roulette, rewards; throttled with a voice cap.
- Generative music per map theme and for the lobby; boss intensity.

### Phase 9.1 — Living ranking, boss smashes props, victory crate

- Rivals gain points in run-sized sessions spread over the week.
- Bosses break obstacles on contact (persist for the run).
- Victory drops a surprise crate (84/12/4, hidden).

### Phase 10 — Evolutions for every skill

- 10 new evolved forms (one per Phase 8 skill), each with a recipe passive.
- Evolved look per skill (gold / prismatic / violet variants) and an evolved shot sound layer.

### Phase 11 — Companion pets

- 6 pets with an in-run ability and a permanent stat bonus; unlock with gems, level 1–10 with gold.
- Hero tab gets a Pets sub-tab; pets follow the hero in every run with their own art, effects and sounds.

### Phase 12 — Android app + store assets

- Capacitor 9 Android project: portrait, full screen, splash, adaptive icon, double-back exit, haptics with a settings toggle.
- Google Play store art (8 posters en/pt-BR, feature graphic, icon), store texts, publishing guide (`docs/PUBLICAR_GOOGLE_PLAY.md`), studio website pages, CI build of APK/AAB.
- Package `com.gunmunch.game`; every signed CI build attaches the AAB to a GitHub Release `v<versionName>-<versionCode>`.

### After that
Native Play Games Services (sign-in, cloud save, achievements, leaderboard), AdMob rewarded ads and Play Billing replacing the simulations; balance pass for evolutions and pets.

## 5. MVP definition
- **Map:** one unbounded procedural "Abandoned City lite" world with props and obstacles.
- **Enemies (4):** Basic, Runner, Brute, Swarm. **Elite:** modifier usable on any archetype. **Boss (1):** arrives at 4:00, 2–3 telegraphed attacks, HP bar.
- **Weapons (3):** homing dart, scattergun spread, orbiting energy orbs. 5 levels each.
- **Passives (6):** Damage, Attack Speed, Max HP, Move Speed, Pickup Radius, HP Regen. Slots: 4 weapons / 4 passives (data).
- **Mission:** data-driven beats — rush 1:00, miniboss 2:00, mini rush 3:00, boss 4:00 (owner decision; replaces the original 10:00 timer). Defeating the boss wins; HP 0 loses.
- **Screens:** HUD, level-up, pause, results with reward summary (calculated, not saved).
- **Visuals:** procedural vector shapes in the concept palette. No audio.
- **Out of scope:** evolution, survivors, equipment, hub, saving, more biomes, ranged/bomber enemies.

### MVP acceptance criteria
1. Move in any direction for 10+ minutes (sandbox/soak) without seeing a world edge; smooth camera at 60/120 Hz.
2. Touch joystick works (floating, 360° analog); speed is equal in every direction (unit test). Portrait lock: turning the phone keeps the game vertical and playable.
3. Zero spawns inside the visible rectangle or obstacles (unit test + zero runtime-violation counter); enemies still reach a player running in a straight line.
4. All 4 archetypes, 1 elite and 1 boss appear in a normal run, visually distinct.
5. All 3 weapons fire automatically with their own targeting patterns.
6. XP drops, is collected and levels up; level-up pauses the simulation (timer frozen), shows 3 valid cards and handles the all-capped case.
7. At least 5 upgrades available (6 passives + 12 weapon levels).
8. Win (boss killed) or loss (HP 0) leads to results with reward summary; Retry starts a clean run with no leaked state.
9. Hiding the tab or app pauses the game.
10. Desktop holds 60 fps with 400 enemies / 300 projectiles / 200 pickups; a mid-range phone holds ≥ 50 fps at 250 enemies; 15-minute soak shows bounded pools and no steady memory growth.
11. `npm run check` and `npm run build` pass; `dist/` works from a static host; `dist-single/index.html` works opened directly on a phone.
