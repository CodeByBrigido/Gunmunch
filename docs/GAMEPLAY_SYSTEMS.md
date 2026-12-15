# Gunmunch — Gameplay Systems

This document describes the planned gameplay and meta-progression systems. Values must be data-driven and tuned through testing.

## 1. Survivors
Each survivor has an ID, name, description, portrait/sprite, base stats, signature ability/passive, unlock condition, individual progression and optional skins.

Archetype concepts:
- Soldier: firearm damage and balanced stats.
- Engineer: drones, turrets and devices.
- Medic: healing and sustain.
- Hunter: critical hits and precision.
- Pyromancer: fire and damage over time.
- Assassin: movement, evasion and burst damage.

Each character should enable a meaningful playstyle without making others obsolete.

## 2. Active weapons
Weapons attack automatically and define targeting behavior, cadence, damage/scaling, projectile/effect behavior, range/area, level path and optional evolution recipe.

Initial concepts:
- Kunai: fast homing projectile.
- Shotgun: multi-projectile spread at close range.
- Gatling Gun: rapid single-target fire.
- Rocket Launcher: explosive area projectile.
- Laser Cannon: piercing beam.
- Boomerang: travels outward and returns.
- Flamethrower: short-range cone and damage over time.
- Energy Orb: orbiting damage source.
- Combat Drone: independent companion weapon.
- Lightning Gun: chains between nearby enemies.

Limit equipped weapons during a run to preserve meaningful choices and readability.

## 3. Passive skills
Attack Damage, Attack Speed, Critical Chance, Critical Damage, Maximum Health, Armor/Damage Reduction, Movement Speed, Pickup Radius, Cooldown Reduction and Health Regeneration.

Passives may satisfy evolution requirements. Configure values and maximum levels in data.

## 4. Special abilities
Nuclear Blast, Meteor Shower, Electric Storm, Ice Nova, Poison Cloud, Healing Field and Orbital Strike. Define whether each is a cooldown ability, triggered effect or passive aura.

## 5. XP and level-up
Enemies drop XP crystals. XP is collected within pickup radius. On level-up, pause or slow simulation and show randomized upgrade cards. The player chooses one and gameplay resumes.

Selection logic must:
- Exclude invalid or capped upgrades.
- Offer a mix of relevant build choices and discovery.
- Support rarity/weighting.
- Handle the case where no valid choices remain.
- Show concise descriptions and current/new stats when useful.

## 6. Weapon evolution
An evolution recipe combines a weapon at a required level with a compatible passive item or condition. The evolved weapon must materially change behavior, coverage or effects.

Illustrative combinations:
- Flamethrower + Fuel Tank → Inferno Cannon.
- Lightning Gun + Energy Core → Thunderstorm.
- Rocket Launcher + Explosive Module → Nuclear Launcher.
- Combat Drone + Targeting Chip → Combat Swarm.

Recipes are concepts, not final balance. Evolution should be exciting but not mandatory for viability.

## 7. Enemies, elites and bosses
Each enemy definition includes base HP, damage, movement speed, attack/contact range, XP/reward drops, AI behavior, collision shape, spawn eligibility and scaling rules.

AI behaviors include direct pursuit, obstacle steering, ranged keep-distance, telegraphed charge, proximity explosion, swarm movement and boss state machines.

Elites are enhanced variants with clear visual modifiers. Bosses need readable silhouettes, health bars, attack telegraphs, learnable phases and rewards. Boss difficulty should test movement/build coverage, not just inflate HP.

## 8. Equipment
Permanent slots:
1. Weapon
2. Necklace
3. Gloves
4. Armor
5. Belt
6. Boots

Possible bonuses include attack damage, critical chance, cooldown, attack speed, HP, damage reduction, shield, recovery, movement speed and evasion.

Rarity proposal: Common → Uncommon → Rare → Epic → Legendary → Mythic.

Equipment data includes rarity, base stats, substats, level, upgrade cost, fusion recipe and special effect. Fusion combines eligible duplicates/materials into higher grade. Protect locked/equipped items from accidental consumption.

## 9. Tech Parts
Permanent modules enhance stats or modify weapon/skill behavior. Concepts: Projectile Amplifier, Energy Reactor, Precision Module, Explosive Core, Defense Matrix and Quantum Engine.

Each part has category, rarity, level, bonuses, compatible weapon/skill tags and upgrade requirements. Higher grades may change behavior, not just numbers.

## 10. Pets
Companions follow the player and provide an active attack, passive bonus or utility.
- Robo: automatic attack.
- Medic Drone: healing.
- Firebug: fire damage.
- Shield Bot: temporary protection.
- Scanner: resource/pickup utility.
- Thunder Cub: chain lightning.

Pets have rarity, level, progression, skill and possible evolution. Their effects must not overwhelm combat readability.

## 11. Armory and loadouts
Sections: Weapons, Equipment, Tech Parts, Pets and Materials.

Actions: inspect, compare, equip/unequip, upgrade, fuse, lock/favourite, view acquisition source and save loadouts. A loadout stores survivor, gear, tech modules and pet. Validate it before mission start.

## 12. Economy, shop and crafting
Proposed resources:
- Gold: common upgrades and basic purchases.
- Gems: special currency; monetization is not MVP scope.
- Equipment Materials: gear upgrades/fusion.
- Tech Components: Tech Part upgrades.
- Pet Food: pet progression.
- Character Fragments: survivor unlocks/progression.
- Event Tokens: limited-time events.

Separate run-only currency from permanent account resources. Define which rewards persist after defeat. The Shop sells gear/materials/fragments/pet items/event items. Workshop handles crafting and gear upgrades; Laboratory handles research and Tech Parts.

## 13. Collections
Collectibles include relics, documents, artifacts and lost technology. Sets grant permanent bonuses when completed. Example: Ancient Technology — Ancient Battery, Quantum Core, Energy Crystal and Lost Reactor. Bonuses should be modest and additive, never mandatory.

## 14. Modes and missions
Campaign, Challenge Chapters, Endless Survival, Boss Rush, Daily Challenge, Survival Trials, Treasure Hunt, Elite Missions and temporary Events. Mission definitions must be data-driven.

## 15. Daily/weekly tasks and achievements
Daily tasks: defeat enemies, complete a mission, collect resources, upgrade gear, defeat a boss. Weekly tasks: complete chapters, fuse gear, use different survivors and complete challenges. Achievements track milestones and award resources/cosmetics.

## 16. UI
Hub: Play/Mission Board, Survivors, Armory, Shop, Research, Pets, Collections, Missions/Achievements and Settings.

In-run HUD: HP, XP/level, mission timer/objective, weapon/skill indicators, boss bar, pause/settings and pickup/status feedback.

Level-up cards: icon, name, rarity, concise description and stat comparison where useful.

Results screen: mission result, time/chapter, enemies and bosses defeated, rewards, unlocks, retry and return-to-hub.

## 17. Balance principles
Maintain multiple viable builds. Communicate damage and enemy attacks. Avoid visual clutter. Recovery should help without making damage irrelevant. Scale with enemy composition and behavior, not only inflated stats. Make mobile upgrade choices easy to read. Permanent progression should not replace player skill.
