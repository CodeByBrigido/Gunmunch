# Gunmunch — Visual Direction

## Overall look
Use an original, readable, colorful stylized top-down art direction. The setting is post-collapse sci-fi, but the tone should remain approachable and arcade-like rather than relentlessly grim.

Survivor.io and Brotato are references for genre conventions and readability only. Do not reproduce their characters, exact UI, icons, palettes, animations, sprites or assets.

## Camera and composition
- True or slightly angled top-down view.
- Player remains near the center.
- Environment scrolls under the camera.
- Use ground shapes and subtle shadows for depth.
- Keep pickups readable over the ground.
- Preserve negative space for movement and threat reading.

## Characters and enemies
- Player silhouette must be immediately identifiable.
- Enemy archetypes need distinct silhouettes and movement cues.
- Elites need clear visual treatment.
- Bosses must read at small mobile sizes and telegraph attacks.
- Avoid giving every entity the same glow/outline.

## Combat feedback
- Weapon families use distinct projectile shapes, colors and motion.
- Hits have concise impact feedback.
- Damage numbers are optional and capped.
- XP pickups differ visually from permanent loot.
- Rare rewards use stronger but controlled effects.
- Screen shake is subtle and configurable.

## Biomes
1. Abandoned City — cracked roads, abandoned cars, ruined storefronts.
2. Dead Forest — overgrown trees, mutated plants, spores and roots.
3. Industrial Zone — factories, pipes, machinery and containers.
4. Research Facility — broken containment chambers and equipment.
5. The Rift — anomalous terrain and energy structures.

## UI
- Mobile-first, large touch targets.
- Strong hierarchy, short labels and clear icons.
- Consistent rarity cues; do not rely on color alone.
- Level-up cards readable at a glance.
- Inventory supports compare/equip/upgrade/fuse flows.
- Combat HUD must not cover too much of the playfield.

## Asset pipeline
Organize runtime assets under public/assets:
- sprites/characters
- sprites/enemies
- sprites/weapons
- backgrounds
- icons
- audio

Keep source art and runtime-ready assets organized. Use consistent sprite dimensions, pivots, naming and atlas metadata. Track each asset's source/licence. Do not add assets from other games.

## Repository concept assets
The assets folder contains original SVG visual references: gunmunch-key-art.svg, world-map-concept.svg and ui-style-guide.svg. These are concept/moodboard assets, not final production sprites.
