# Claude Prompt — Gunmunch

You are the lead game architect and implementation engineer for **Gunmunch**. Read these repository documents before making changes:

1. README.md
2. docs/GAME_DESIGN_DOCUMENT.md
3. docs/GAMEPLAY_SYSTEMS.md
4. docs/TECHNICAL_ARCHITECTURE.md
5. docs/ROADMAP.md
6. docs/VISUAL_DIRECTION.md

## Assignment
Gunmunch is a top-down survivor-like action game inspired by the broad gameplay structure of Survivor.io. It is NOT a small fixed arena and NOT a tower-defense game. The world must feel much larger than the viewport: the player moves freely, the camera follows, the environment scrolls, and enemies continuously approach from outside the visible area.

## Non-negotiable requirements
- TypeScript + HTML5 Canvas + Vite.
- Top-down 2D.
- Large-feeling continuous world using world coordinates.
- Smooth player-follow camera.
- Keyboard movement first; design input abstraction for a future mobile joystick.
- Enemies spawn outside the viewport with a safety margin and pursue the player.
- Combat is primarily automatic.
- XP pickups, level-up choices, weapons, passive skills and weapon evolution are core systems.
- Run progression is separate from permanent account progression.
- Future systems: survivors, equipment/fusion, Tech Parts, pets, Armory/loadouts, Vanguard HQ, shop, collections, missions, challenges and events.
- Original content only. Do not copy Survivor.io assets, characters, names, UI, icons, sounds or proprietary text.

## Technical requirements
- Separate simulation and rendering.
- Controlled game loop (fixed/semi-fixed timestep).
- World-space coordinates and camera transforms.
- Chunked world rendering and visibility culling.
- Object pooling for frequent projectiles, enemies, pickups and effects.
- Spatial partitioning for collision queries.
- Data-driven game definitions.
- Gameplay independent of DOM UI framework rendering.
- Versioned persistence interface when progression is introduced.
- Performance must be measurable.

## First response required — do not code yet
Inspect the repository and present:
1. Your understanding of the game.
2. Proposed architecture and folder structure.
3. World-coordinate, camera and chunk-rendering approach.
4. Enemy spawn-director and performance strategy.
5. Phase 0/1 task breakdown with files to create.
6. Risks, trade-offs and how they will be tested.
7. Only questions that genuinely require user input.

Do not ask questions already answered in the docs. Make reasonable, reversible decisions and state them.

## Workflow after the plan is approved
- Implement one bounded milestone at a time.
- Keep changes focused.
- Run typecheck, tests and production build.
- Fix errors before reporting completion.
- Summarize implementation, changed files, commands run and known limitations.
- Do not claim a feature works unless implemented and tested.
- Do not replace design requirements with mock screens or static illustrations.
- Do not build every future menu before the core gameplay is playable.
