# GUNMUNCH

**Genre:** Top-down action survival / survivor-like / roguelite RPG  
**Stack:** TypeScript + HTML5 Canvas + Vite  
**Status:** In development — Phase 12.5 complete — 20 languages in the game and the Google Play listing (localized name, texts, posters and feature graphic), Android app project (Capacitor, package com.gunmunch.game, signed AAB on GitHub Releases) with Google Play Games sign-in and cloud save, with store art and a Google Play publishing guide, 6 companion pets that fight beside the hero, every skill evolves (13 evolutions with their own look and sound), living weekly ranking, bosses that smash props, victory crates, synthesised sound effects and music per map, a language picker in Settings, 13 skills, branching talent tree, 6 gear kinds per slot shown on the hero, character portraits, balanced map scaling, 10 themed maps × 7 stages, hub with dungeons, hero (gear + talents), journey map, shop, quests, events, ranking and profile with unlockable icons. See [Progress](docs/PROGRESS.md).

Gunmunch is a top-down survival action game inspired by the broad gameplay structure of Survivor.io. The player moves freely through a continuous, expansive-feeling world while hostile creatures spawn around the player and relentlessly approach. Weapons attack automatically; the player focuses on movement, positioning, collecting XP and choosing upgrades.

## Documentation
- [Game Design Document](docs/GAME_DESIGN_DOCUMENT.md)
- [Gameplay Systems](docs/GAMEPLAY_SYSTEMS.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Development Roadmap](docs/ROADMAP.md)
- [Visual Direction](docs/VISUAL_DIRECTION.md)
- [Claude Implementation Brief](docs/CLAUDE_PROMPT.md)
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) — architecture, phases, MVP and acceptance criteria
- [Progress Log](docs/PROGRESS.md) — what each phase delivered and how it was verified
- [Visual concept assets](assets/)

## Development
Requires Node.js 20+.

```bash
npm install
npm run dev          # local dev server
npm run dev:host     # dev server reachable from a phone on the same Wi-Fi
npm run check        # typecheck + lint + unit tests
npm run build        # production build in dist/ (static hosting / native wrap)
npm run build:single # one self-contained HTML file in dist-single/ for phone testing
```

Gunmunch is a **portrait-only mobile game** controlled with a touch joystick. On desktop it runs in a phone-shaped column, and a mouse drag works as the joystick for development.

URL options: `?seed=<text>` sets the world seed, `?debug=0` starts with the debug readout hidden (the DBG button cycles it).

## Core pillars
1. A world much larger than the visible screen, with a smooth player-follow camera.
2. Constant enemy pressure from off-screen spawn locations.
3. Automatic weapons, satisfying combat and readable enemy behaviors.
4. Roguelite run builds through XP, randomized level-up choices and weapon evolution.
5. Long-term progression through survivors, equipment, fusion, Tech Parts, pets, collections, missions and a hub.

## Important
Gunmunch is not a tower-defense game and not a small fixed arena. The player is free to move through a large continuous world. Survivor.io is a genre/system reference only. Use original characters, art, names, UI, icons, sounds and content.

Build the core gameplay first. Do not implement every meta system in the first milestone. Read the docs in order, then follow the roadmap.
