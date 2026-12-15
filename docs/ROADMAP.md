# Gunmunch — Development Roadmap

Develop in deliberate, testable milestones. Do not implement every planned system at once.

## Phase 0 — Foundation
- Review design documents and confirm architecture.
- Create Vite + TypeScript project.
- Add typecheck, lint, test and build scripts.
- Create responsive game shell and Canvas.
- Add tests for pure logic.

**Exit:** runs locally, builds successfully and Canvas resizes correctly.

## Phase 1 — World and movement
- World-space coordinates.
- Player entity and movement.
- Keyboard controls.
- Smooth camera follow.
- Large-feeling world with chunked ground/environment rendering.
- Basic obstacles and collision.
- Debug overlay for player/camera/world coordinates.

**Exit:** player travels continuously through a world much larger than the viewport; camera is smooth; no obvious map boundary during normal movement.

## Phase 2 — Enemies and combat
- Enemy archetype data.
- Spawn director spawning beyond viewport with safety margin.
- Basic pursuit AI.
- Player health and damage.
- First automatic weapon, targeting and projectiles.
- Enemy damage/death and XP drops.
- Object pooling and performance instrumentation.

**Exit:** player moves while enemies approach; weapon attacks automatically; enemies can be defeated and drop XP; spawning is fair.

## Phase 3 — XP and builds
- XP bar and run levels.
- Level-up selection screen.
- Weapon levels and passive skills.
- Multiple weapons/targeting patterns.
- Rarity/weighting and invalid-choice filtering.
- Pause/resume behavior.

**Exit:** a run produces meaningful choices and several distinct builds.

## Phase 4 — Mission and enemy pacing
- Mission timer/objectives.
- Difficulty director.
- More enemy archetypes.
- Elite modifiers.
- First boss with telegraphed attacks.
- Results/game-over screen and reward calculation.

**Exit:** one polished 10–15 minute campaign mission can be completed or failed with clear results.

## Phase 5 — Campaign/world content
- Mission definitions.
- First biome: Abandoned City.
- Environmental props and points of interest.
- Chapter progression/unlocks.
- Challenge modifiers.
- Save mission progress.

## Phase 6 — Permanent progression
- Versioned save system.
- Account level/XP.
- Permanent currencies and rewards.
- Survivor selection/unlocks.
- Basic hub navigation.
- Armory inventory and equipment slots.

## Phase 7 — Meta systems
- Equipment rarity, upgrades and fusion.
- Tech Parts.
- Pets.
- Loadouts.
- Collections and set bonuses.
- Shop, crafting and economy.

Each system needs a data model, UI, save representation and balancing plan.

## Phase 8 — Modes and retention
- Endless Survival.
- Boss Rush.
- Daily challenges.
- Survival Trials.
- Achievements and weekly tasks.
- Event framework (initially local/offline if needed).

## Phase 9 — Polish and release
- Art/audio pass.
- Tutorial/onboarding.
- Accessibility and settings.
- Mobile touch polish.
- Performance profiling.
- Save migration/recovery tests.
- Browser compatibility and deployment.

## MVP acceptance criteria
The first playable MVP ends at Phase 4. It must include:
- One large-feeling continuous map.
- Player movement and camera follow.
- At least four enemy archetypes.
- At least three automatic weapons.
- XP pickups and level-up choices.
- At least five passive/weapon upgrades.
- One elite enemy and one boss.
- Mission timer/objective.
- Health, defeat and results screens.
- Basic reward summary.
- Stable performance under representative enemy/projectile load.

## Coding-agent working rules
- Work one phase or bounded task at a time.
- State files/components to be added or changed before each phase.
- Run typecheck, tests and production build after implementation.
- Report exactly what was implemented and what remains.
- Do not silently skip acceptance criteria.
- Do not add large dependencies without explaining why.
- Do not add placeholder UI for unimplemented systems; mark future systems as planned/locked.
- Avoid unrelated refactors.
