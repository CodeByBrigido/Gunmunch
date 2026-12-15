# Gunmunch — Technical Architecture

## 1. Stack
- TypeScript.
- HTML5 Canvas 2D for real-time world rendering.
- Vite for development/build.
- HTML/CSS for menus and non-gameplay UI where appropriate.
- Local browser persistence initially, isolated behind an interface for future cloud saves.

Do not use React as the real-time game loop or render every frame through a component framework. Canvas owns world rendering. DOM/CSS may own menus, inventory, cards and accessible settings.

## 2. Principles
- Separate simulation, rendering, input, UI, data and persistence.
- Use data-driven definitions for weapons, enemies, survivors, skills, items and missions.
- Keep random generation seedable for debugging.
- Avoid global mutable state.
- Build a vertical slice before the full meta-game.
- Avoid unnecessary allocations in the render/update loop.

## 3. Suggested structure
```
src/
  app/                 GameApp, configuration
  core/                GameLoop, Clock, EventBus, Random, ObjectPool
  game/
    entities/          Player, Enemy, Projectile, Pickup
    systems/           Movement, Camera, Collision, Spawn, Combat,
                       Targeting, Experience, LevelUp, Difficulty, Loot
    world/             World, Chunk, Generator, Biome, PointsOfInterest
  combat/
    weapons/ skills/ effects/ damage/
  progression/
    survivors/ equipment/ fusion/ tech-parts/ pets/ collections/ account/
  missions/            Mission definitions, manager and modes
  ui/                  HUD, screens and reusable components
  input/               InputManager, keyboard and touch joystick
  rendering/           CanvasRenderer, Camera, layers and particles
  data/                Enemy, weapon, skill, survivor, item and mission data
  persistence/         SaveRepository and LocalSaveRepository
  audio/
  styles/
  main.ts
public/assets/
  sprites/
  backgrounds/
  icons/
  audio/
docs/
assets/
```
Adjust if there is a clear reason. Do not create empty folders just for appearance.

## 4. Game loop
Use a fixed or semi-fixed simulation timestep with an accumulator; rendering can interpolate. Loop responsibilities:
1. Read input.
2. Update player movement.
3. Update camera.
4. Run spawn director.
5. Update enemies and AI.
6. Update weapons/projectiles.
7. Resolve collisions and damage.
8. Process pickups and XP.
9. Update effects, timers and mission state.
10. Render visible world and UI.

Pause or deliberately slow simulation during level-up selection. Do not let the game continue accidentally behind modal screens.

## 5. World coordinates and camera
Store positions in world coordinates, not screen coordinates. Camera stores world-space position and viewport dimensions. Convert to screen coordinates only while rendering. Follow the player smoothly; use look-ahead only if it improves control. Use chunks for environment placement/rendering and render visible chunks plus a small margin. If procedural generation is used, derive chunk content deterministically from world seed and chunk coordinates.

A large-feeling map does not require every object to remain active. Separate static environment data from active gameplay entities.

## 6. Spawn director
Use player position, camera viewport, spawn safety margin, mission time, difficulty budget, enemy unlock schedule and active entity cap. Spawn outside the visible viewport but close enough to maintain pressure. Never spawn directly on the player or inside inaccessible geometry. Use weighted spawn tables and pacing windows. Increase challenge through composition, density, behavior and selected stat scaling. Enforce hard caps and fallback behavior.

## 7. AI and collision
Use efficient steering for common enemies. Add obstacle avoidance only where needed. Ranged enemies maintain distance and attack on cooldown. Bosses can use explicit state machines. Avoid expensive pathfinding for every enemy every frame; use spatial grids and staggered updates for distant/low-priority entities.

Use spatial hashing/grid broad-phase collision. Separate categories: player, enemy, projectile, pickup and obstacle. Prefer simple circles/AABBs where practical.

## 8. Object pooling
Pool frequently created projectiles, XP pickups, damage numbers, particles and reusable enemies where appropriate. Reset every relevant field when reusing an object.

## 9. Rendering
Render visible chunks/entities only. Batch repeated sprites where possible. Keep background detail low contrast. Use sprite atlases as assets grow. Separate ground, props, shadows, entities, projectiles, effects and HUD. Support device pixel ratio while limiting internal resolution on weaker devices. Cap particles/floating text. Avoid unnecessary Canvas state changes and allocations.

## 10. Input and responsive UI
Desktop keyboard and mobile joystick feed the same normalized input abstraction. Design portrait mobile first while supporting desktop browser testing. Resize Canvas correctly without changing world-space positions.

## 11. Data and persistence
Typed data definitions for enemies, spawn weights, weapons, skills, evolution recipes, survivors, equipment, fusion, pets, missions, biomes, modifiers and economy.

Start with a versioned local save schema containing account progression, unlocks, inventory/equipment, currency, mission progress/records and settings. Add migration hooks, validate loaded data and recover safely from corrupted/unsupported saves. Keep persistence behind a repository interface.

## 12. Performance and testing
Target smooth play on modern mobile browsers; measure rather than assume. Stress-test hundreds of enemies/projectiles, long sessions, memory growth, tab switching, pause/resume, aspect ratios, device pixel ratios, touch/keyboard input, save/load and spawn fairness.

## 13. Deployment
Use Vite output suitable for static hosting such as GitHub Pages or Cloudflare Pages. Configure the correct base path for repository-subpath deployment. Keep environment-specific configuration out of gameplay code.
