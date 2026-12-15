# GUNMUNCH — Game Design Document

## 1. High concept
Gunmunch is a top-down action-survival roguelite. The player controls a survivor moving freely through a continuous, expansive-feeling world while hostile creatures spawn around the player and close in from outside the visible screen.

Weapons and abilities attack automatically according to their targeting rules. The player focuses on movement, dodging, positioning, collecting experience and choosing upgrades. Each run creates a temporary build; rewards feed permanent progression between missions.

**Player fantasy:** start vulnerable, become increasingly powerful through smart choices, and build a devastating combination of weapons while still needing to move intelligently to survive.

## 2. Product identity
- Title: Gunmunch
- Genre: Top-down action survival / survivor-like / roguelite RPG
- Camera: top-down, player-follow
- World: continuous and much larger than the viewport
- Combat: primarily automatic weapons and abilities
- Initial mission target: approximately 10–15 minutes, tuned through playtesting
- Initial platform: browser; mobile-friendly input and UI
- Technology: TypeScript, HTML5 Canvas and Vite

## 3. Design pillars
### Expansive-feeling world
The player travels through a large world, not a small bounded arena. The viewport reveals only a small portion. The camera follows smoothly while the environment scrolls. Include ruins, abandoned buildings, vegetation, wreckage, resource caches, contaminated zones and landmarks. Movement itself should create the feeling of traversing a large territory; do not force traditional exploration quests into every run.

### Constant pressure
Enemies enter from outside the visible camera area and move toward the player. A spawn director controls pacing so enemies do not unfairly materialize on top of the player.

### Build expression
Run-time level-ups offer choices. Weapons, passive skills and special abilities interact to create different viable builds. Weapon evolution provides exciting run goals.

### Long-term progression
Between missions, the player returns to a hub to improve equipment, unlock survivors, manage pets, research technology and select missions.

### Readability and performance
Even with many enemies, projectiles and effects, threats must remain readable. Performance is a core design constraint.

## 4. Narrative
### The Collapse
Humanity discovered an anomalous energy source called Origin Energy. An attempt to extract and stabilize it triggered a planetary event known as The Collapse. Infrastructure failed and living organisms transformed into hostile creatures. Some machines and automated systems became corrupted.

The player is a field operative connected to The Vanguard, a survivor organization trying to reclaim territory, recover lost technology and understand the event.

Central mystery: the experiment did not create the threat; it awakened something that was already present.

### Story delivery
Reveal the narrative through chapter introductions/conclusions, boss encounters, recovered documents, collectibles, survivor bios, environmental storytelling and research unlocks. Keep interruptions during action short.

## 5. Player and controls
- Desktop: WASD or arrow keys.
- Mobile: virtual movement joystick.
- Eight-direction movement with normalized diagonal speed.
- Automatic combat by default.
- Automatic pickup collection within a configurable radius.
- Smooth camera follow, optionally with subtle look-ahead.

The player should remain near the center of the viewport in ordinary play while the world scrolls underneath.

## 6. World and camera
Use world-space coordinates independent of screen pixels. The camera maps world coordinates to viewport coordinates. The world must be substantially larger than the visible screen and should not reveal artificial boundaries during normal missions.

Initial regions:
1. Abandoned City — cracked roads, abandoned cars and ruined storefronts.
2. Dead Forest — overgrown trees, mutated plants and spores.
3. Industrial Zone — factories, machinery and electrical hazards.
4. Research Facility — laboratories and broken containment chambers.
5. The Rift — anomalous terrain and late-game threats.

World content includes obstacles, supply caches, abandoned camps, contaminated zones, resource deposits and boss sites. Not every point of interest needs to be a mandatory objective.

## 7. Core run loop
1. Select mission, survivor, equipment loadout and pet.
2. Spawn into the world with starting equipment.
3. Enemies approach from beyond the visible area.
4. Move to avoid being surrounded and collect drops.
5. Defeat enemies and collect XP crystals, currency and mission resources.
6. On level-up, pause or slow gameplay and choose one randomized upgrade.
7. Build synergies between weapons, passive skills and special abilities.
8. Face stronger compositions, elites, events and a boss.
9. Complete the objective or be defeated.
10. Receive rewards and return to Vanguard HQ.
11. Spend permanent resources and prepare for the next run.

## 8. Mission structure
- Campaign: chapters across regions, each with a map configuration, enemy roster, duration/objective and boss.
- Challenge Chapters: known regions with modifiers such as stronger enemies, limited healing or hazards.
- Endless Survival: no fixed completion timer; difficulty continues to scale.
- Future modes: Boss Rush, Daily Challenge, Survival Trials, Treasure Hunt and special events.

## 9. Difficulty pacing
Do not scale only enemy health. Combine spawn density, spawn budget, enemy composition, behavior, movement speed, elite frequency, boss mechanics, hazards and recovery opportunities. Early game teaches; mid-game introduces combinations; late game tests the build.

All balance values must be data-driven and tuned through playtesting.

## 10. Enemies
- Basic: standard melee pursuer.
- Runner: fast and fragile.
- Brute: slow, high-health tank.
- Armored: damage reduction or directional protection.
- Swarm: weak units in groups.
- Ranged: maintains distance and fires projectiles.
- Bomber: approaches and creates an area explosion.
- Elite: enhanced enemy with a modifier.
- Boss: distinct encounter with readable attack phases.

Enemies need distinct silhouettes, movement and attack telegraphs.

## 11. Progression layers
**During a run:** character run level, XP, randomized weapon/passive choices, weapon levels/evolution, temporary pickups and run currency.

**Permanent account progression:** account level, survivors, equipment collection/upgrades/fusion, Tech Parts, pets, collections/set bonuses, permanent research, mission unlocks and achievements.

Run level is separate from account level. A failed run can still award some permanent progress, balanced so mission completion remains valuable.

## 12. Vanguard HQ
The between-run hub can initially be a polished menu rather than an explorable base. Sections: Mission Board, Survivor Hall, Armory, Workshop, Laboratory, Training Center, Pet Center, Collection Room, Shop, Events and Daily Tasks.

## 13. Art direction
Use an original, readable, colorful stylized top-down look. Mix post-collapse sci-fi with approachable arcade action. Do not copy Survivor.io or Brotato characters, UI, icons, palettes, animations or assets. Prioritize a strong player silhouette, readable enemies, distinct projectile families, clear XP/loot pickups, concise impact effects and low-contrast background detail.

See VISUAL_DIRECTION.md and the SVG references in the assets folder.

## 14. Scope principles
- First prove movement, camera, enemy pursuit and automatic combat.
- Then prove XP, level-up choices and run pacing.
- Then add missions and permanent progression.
- Add equipment, fusion, pets, collections and events in separate milestones.
- Prefer a few polished systems over many shallow menus.
- Use original content only.
