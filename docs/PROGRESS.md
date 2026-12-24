# Gunmunch — Progress Log

One entry per phase: what was implemented, files, verification and known limitations.
The plan itself is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

| Phase | Status |
|---|---|
| 0 — Foundation | ✅ Done |
| 1 — World and movement | ✅ Done |
| 2 — Enemies and combat | ✅ Done |
| 3 — XP and builds | ✅ Done |
| 4 — Mission pacing (MVP) | ✅ Done — **MVP complete** |
| 5 — Campaign content | ✅ Done |
| 6 — Hub and permanent progression | ✅ Done |
| 6.1 — Maps, Hero tab, fusion, profile | ✅ Done — approved |
| 7 — Evolutions, balance, hub clarity | ✅ Done |
| 7.1 — Map pager, standard type scale | ✅ Done |
| 8 — New skills, talent tree, gear kinds, art pass | ✅ Done |
| 8.1 — Languages, settings, dungeon confirm, crate odds, ranking | ✅ Done — approved |
| 9 — Audio: synthesised effects and music | ✅ Done — approved |
| 9.1 — Living ranking, boss smashes props, victory crate | ✅ Done |
| 10 — Evolutions for every skill | ✅ Done — approved |
| 11 — Companion pets | ✅ Done — approved |
| 12 — Android app (Capacitor) + store assets | ✅ Done |
| 12.1 — Google Play Games: sign-in + cloud save | ✅ Done (to test on the phone) |
| 12.2 — Store listing in 10 languages | ✅ Done |
| 12.3 — Real rewarded ads (AdMob) + consent | ✅ Done (to test on the phone) |
| 12.4 — Package `com.gunmunch.game` + AAB on GitHub Releases | ✅ Done |

---

## Phase 12.5 — 20 languages: game + store listing ✅

**Game.** Five languages added: العربية, ไทย, 繁體中文, Bahasa Melayu and Filipino. That makes 20: English, Português, Español, 简体中文, 日本語, 한국어, Русский, Bahasa Indonesia, Deutsch, Français, हिन्दी, العربية, Türkçe, ไทย, Tiếng Việt, Italiano, Polski, 繁體中文, Bahasa Melayu, Filipino.
- Settings lists them in that order. The first start still follows the phone's language, now also for zh-TW / zh-HK / zh-Hant (Traditional Chinese), `in` (older Android code for Indonesian) and `tl` (Filipino). Anything else falls back to English.
- `strings.ts` keeps one column per language in `COLS` order, so the picker order is free.
- Arabic keeps the same layout; each piece of text takes its own direction (`unicode-bidi: plaintext`), so it reads right to left with punctuation in place.

**Store.** `store/listings/` has 20 folders (ko-KR, ar, tr-TR, th, vi, it-IT, pl-PL, zh-TW, ms-MY and fil are new).
- Each folder holds a localized store name ("Gunmunch: " plus a short line in that language, at most 30 characters), short and full description, 8 posters and its own feature graphic, with the line under the logo.
- `translations.csv` has the 19 languages besides English.
- New tools:
  - `scripts/store-art/fonts.mjs` downloads the headline font subsets: Jua, Baloo Bhaijaan 2, Mitr, Noto Sans TC, Baloo 2 for Vietnamese, Fredoka with Latin Extended.
  - `scripts/store-art/raw.cjs` takes the game screenshots in each language.
- The raw screenshots are JPEG now.

App version 1.0.4 (versionCode 5).

**Checked.** Hub, Settings, Shop and Gear screens in Arabic, Thai and Filipino; contact sheets of all new posters and feature graphics. Content names (skills, worlds, bosses) stay in English, as before.

## Phase 12.4 — Package `com.gunmunch.game` + AAB on GitHub Releases ✅

- The Android package is now `com.gunmunch.game` (the ID the app has in the Play Console): `capacitor.config.json`, `applicationId`/`namespace`, Java package, `strings.xml`.
- The Android workflow also creates a GitHub Release `v<versionName>-<versionCode>` with the signed AAB and the debug APK (the same version built again replaces the files). Needs the signing secrets.
- The first Play Console app was locked to `com.codebybrigido.gunmunch` by its first upload; the owner creates a new Play Console app for `com.gunmunch.game` (with its own Play Games Services configuration, whose project ID goes in `strings.xml`).
- App version 1.0.3 (versionCode 4).

## Phase 12.3 — Real rewarded ads (AdMob) + consent ✅

In the Android app the four video rewards (roulette respin, ×2 bonus, shop video offers, dungeons) now play real AdMob rewarded ads (`@capacitor-community/admob` 9.1). The web build keeps the simulated ad.

- Google's consent message (UMP) is asked for at launch where the law requires it; ads are only requested once it allows them. In those regions Settings shows a **Privacy settings** button (translated into the 15 languages).
- The next ad is loaded in the background after each one; if none can load within 8 s the game shows a short "no video" toast and gives no reward. Music and effects are muted while the ad plays, and the game doesn't drop a pause screen over the roulette or the results.
- App ID in `strings.xml` / `AndroidManifest.xml`, ad unit in `src/platform/ads.ts`; `VITE_ADS_TEST=1` builds use Google's test unit.
- Privacy policy on the studio site updated (privacy choices are in Settings). App version 1.0.2 (versionCode 3).

## Phase 12.2 — Store listing in 10 languages ✅

Google Play listing for the 10 most spoken languages the game supports: English, Portuguese, Spanish, French, German, Russian, Indonesian, Japanese, Chinese (Simplified) and Hindi.

- One folder per Play locale, as in Eternal Assault: `store/listings/<locale>/listing.md` (name, short and full description) and `posters/` (8 posters), headlines translated, with rounded fonts for Cyrillic, Japanese, Chinese and Devanagari (OFL font subsets in `store/fonts/`); the real screenshots inside the posters show the game in that language.
- Descriptions checked against Play's 80 / 4,000 limits; `store/LISTING.md` is the index.

## Phase 12.1 — Google Play Games: sign-in + cloud save ✅

In the Android app the Google Play button in the profile is now real (Play Games Services v2; project ID 843363392711).

- **Sign-in**: the Play Games SDK signs the player in on its own at launch; the profile button retries by hand. A default "Player" name takes the Play Games name.
- **Cloud save**: the whole save goes to one Play Games Saved Game, a few seconds after changes and when the app goes to the background. At launch a fresh install loads the cloud progress; a linked phone takes the cloud copy only when it has played more runs; a phone with its own progress that was never linked asks in the profile (Load / Keep), as before.
- Native code: `PlayGamesPlugin.java` (local Capacitor plugin) + `src/platform/playGames.ts`. The web build keeps the simulated cloud.
- Ready for later: unlock achievement, submit score and the Play Games screens, waiting for the IDs created in the Play Console.
- App version 1.0.1 (versionCode 2) for the next upload.

## Phase 12 — Android app (Capacitor) + store assets ✅

The web game is now also an Android app project (`android/`, Capacitor 9), ready to build an AAB for Google Play.

- **App**: package `com.gunmunch.game` (permanent once published), portrait only, full screen (system bars hidden, swipe to peek), screen kept on, Android 12+ splash with the mascot, adaptive launcher icon. Back button: closes sheets/pauses as before; on the hub home, press back twice within 2 s to exit.
- **Haptics**: short vibrations on level-up, bomb, smashing a prop, evolution, boss defeated and taking damage (native Haptics in the app, `navigator.vibrate` on the web). New **Vibration** toggle in Settings.
- **Store art** (`store/`): 8 portrait posters (1080×1920) in English and Portuguese, in a promo style — big art plus a diagonal amber band with a two-line headline — drawn with the game's own art (mascot, sprites, bosses, pets, skill and gear icons, the 10 worlds) and real screenshots; feature graphic 1024×500 and icon 512×512. Store texts in `store/LISTING.md`. Regenerate with `node scripts/store-art/render.cjs` and `node scripts/android-assets.cjs`.
- **Publishing guide**: `docs/PUBLICAR_GOOGLE_PLAY.md`, step by step for the Play Console and Google Cloud (Play Games Services), with sources.
- **Website**: `gunmunch/` page, privacy policy and terms on the studio site (`codebybrigido.github.io`, same model as Eternal Assault), on a branch waiting for merge.
- **CI**: `.github/workflows/android.yml` builds a debug APK on every push and a signed release AAB when the signing secrets exist. Release signing reads `android/keystore.properties` (never committed).
- Ads, purchases and Play Games are still simulated; their native plugins are a later phase.

## Phase 11 — Companion pets ✅

A pet follows the hero in every run (missions and dungeons), trails just behind them, and uses its ability on its own. The active pet also gives a small permanent bonus that grows with its level.

| Pet | Ability | Bonus per level | Unlock |
|---|---|---|---|
| **Sparky** (little robot) | Zaps the nearest enemy (14 → 59 damage) | +1% attack rate | Free, from the start |
| **Mossy** (moss turtle) | Heals 6% → 13% of max HP when you're hurt | +4 max HP | 250 gems |
| **Pip** (purple bird) | Fetches every crystal around you (260 → 485 range) | +2% pickup range | 400 gems |
| **Ember** (fire fox) | Homing fireballs that explode (20 → 83 damage) | +1% damage | 600 gems |
| **Frosty** (snow penguin) | Freezing burst that damages and slows | +1% defense | 800 gems |
| **Brutus** (bulldog) | Charges through enemies and lands with a slam | +1% crit chance | 1,100 gems |

Levels 1–10, upgraded with gold (200 gold for level 2 up to about 4,850 for level 10). Ability cooldowns shrink as the pet levels up. Damage scales with the hero's damage stat.

**Hub**: the Hero tab now has three sub-tabs, Gear · Pets · Talents (tap or swipe). The Pets page shows the selected pet on an animated stage (it hops and blinks; tap it to see its ability pose), the ability with the next level's value, the bonus, and Upgrade / Take buttons. Below it is a grid of all six pets; locked ones are silhouettes with their gem price.

**Art and sound**: six original pets drawn with canvas paths, the same art in the hub and in the run (hop, blink, a cast pose when the ability fires, faces the way it moves). New effects: fireball shot, green healing ring with rising plus signs, a purple ring that closes in while crystals fly to you. Each ability has its own short synthesised sound.

**Save**: `pets: { levels, active }`; existing saves get Sparky automatically.

**Tests**: 9 new (starter pet, migration, unlock, upgrade cost and cap, stats scale with level, follows the hero, attacking pets hurt enemies, Mossy heals only when hurt, Pip fetches far crystals). 209 tests in total.

---

## Phase 10 — Evolutions for every skill ✅

All 13 skills now evolve (before: only Seeker Dart, Scattergun and Orbit Orbs). Same rule as before: take the skill to max level, own its paired passive, and the evolve card shows up first at the next level-up.

| Skill | + Passive | Evolves into | What changes |
|---|---|---|---|
| Laser Beam | Power Core | **Prism Lance** | 6 wide rainbow lances, faster |
| Volatile Core | Armor Plating | **Cataclysm Core** | Much bigger violet death blasts |
| Static Field | Nano Repair | **Storm Shroud** | Huge storm field, fast pulses, crackling arcs |
| Attack Drones | Rapid Trigger | **Drone Legion** | 5 golden drones, piercing rounds |
| Chain Spark | Magnet Coil | **Storm Web** | 3 violet chains at once, 9 jumps each |
| Boomerang Disc | Sprint Boots | **Razor Halo** | 6 golden saw discs thrown in a full circle |
| Proximity Mines | Armor Plating | **Carpet Mines** | 5 gold mines scattered wide, big blasts |
| Frost Nova | Nano Repair | **Absolute Zero** | Double-size deep-blue wave, 4 s chill |
| Missile Pod | Power Core | **Missile Storm** | 8 dark-gold missiles, violet blasts |
| Thunder Call | Sprint Boots | **Skyfall** | 8 double violet bolts per volley |

**Look**: every evolved form has its own icon (gold badge with halo) and its own in-game look: projectiles, drones, mines and the field switch to a gold palette; beams turn prismatic; blasts, bolts and strikes turn violet with a gold ring; the frost wave gets deeper blue with more shards. Effects and shots carry an `evo` flag, so the base skills look exactly as before.

**Sound**: `weaponFired` now says whether the weapon is evolved; evolved shots play the base sound plus a bright rising fifth and a deep thump (`evo:<behavior>`).

**Tests**: 2 new (every base skill has a unique evolution with the same behaviour and more damage; every evolved skill damages enemies in a real run and fires evolved shots). 200 tests in total.

---

## Phase 9.1 — Living ranking, boss smashes props, victory crate ✅

**Ranking that looks alive** (`rivalSessions`): each rival's week is a list of play sessions. A session adds one run's worth of points (400–2,200) at its own moment, spread over the week with a personal pace; most rivals show up early on Monday, a few start later. So the board moves one or two players at a time (about one change per hour on average) instead of everyone jumping together, and nobody shows odd tiny scores: a rival is either at 0 (not played yet) or has at least one run's worth. The leader still ends between 5k and 11k; the last rival ends with a few runs' worth.

**Bosses smash obstacles**: a boss that touches a prop breaks it (dust burst, screen shake, a crunch sound) and the prop stays gone for the rest of the run, even if its chunk is unloaded and regenerated. Kiting a boss around walls no longer works; its charge goes straight through.

**Victory crate**: every victory also drops one surprise crate, opened straight into the bag and shown as a crate tile on the results screen (not doubled by the video). Hidden odds: 84% Supply, 12% Elite, 4% Epic (`victoryCrate`).

**Tests**: 3 new (sessions sum to the rival total with every session ≥ 400 and only a few rivals change per hour; crate odds and payout; a boss smashes an obstacle for good). 198 tests in total.

---

## Phase 9 — Audio: synthesised effects and music ✅

Every sound is generated live with Web Audio (oscillators, filtered noise, envelopes): no audio files, all original, and the single-file build stays small.

**Engine** (`src/audio/engine.ts`): one context, a compressor, a music bus and an effects bus. Browsers only allow sound after a touch, so the context starts on the first tap; it suspends when the app is hidden. Without Web Audio (tests, old browsers) it is silent.

**Effects** (`src/audio/sfx.ts`): a distinct sound for each of the 13 attack types (dart pew, scattergun blast, beam zap, chain crackle, boomerang whoosh, mine clicks, frost shimmer, missile launch, thunder strike, death blast, aura hum, drone blips, orbit chime), plus hit, crit, kill, elite kill, player hurt, XP pickup (pitch climbs while crystals keep coming), level-up arpeggio, cache, bomb, 30-second warning, boss horn, boss down, evolution, victory and defeat jingles, menu taps, roulette ticks that slow down with the wheel, and the reward chime. Each effect has a minimum gap and there is a cap on overlapping voices, so a big fight stays readable. New run events `weaponFired` and `enemyHit` feed them.

**Music** (`src/audio/music.ts`): a generative track per map theme (10) plus a calmer lobby track. Each song has its own tempo, key, scale, chord loop, drum, bass and lead patterns and instruments; a seeded generator writes its melody, so each map always sounds like itself. A look-ahead sequencer plays drums, bass, pad, arpeggio and lead on 16th-note steps. When the boss arrives the track speeds up slightly, the drums get busier and the lead plays every bar; it calms down when the boss falls. Tracks fade between lobby and runs.

**Switches**: the Music and Sound effects switches (Settings and pause) now really mute.

**Tests**: 5 new (every theme has a song, patterns are 16 steps, notes stay in key, melodies deterministic and different per map, every weapon has a shot sound, silent without Web Audio). 195 tests in total. Playwright: a run with sound produces no console errors (~30 voices/s).

---

## Phase 8.1 — Languages, settings, dungeon confirm, crate odds ✅

**15 languages** (`src/i18n`): English, Português, Español, Français, Deutsch, Italiano, Русский, Türkçe, Polski, Bahasa Indonesia, Tiếng Việt, 日本語, 한국어, 简体中文 and हिन्दी. `t('English text')` looks the text up in `strings.ts` and falls back to English, so a missing translation never breaks a screen. The first start follows the phone's language when it is one of the 15. Translated: navigation, Battle, Map, Dungeons, Gear, Shop, quests, ranking, profile, pause, level-up, roulette, results, HUD, mission banners and 30-second warnings. Content names (skills, gear, maps, stages, talents, quests) stay in English for now. A test fails if any `t('…')` text in the code has no translation.

**Settings** (gear icon above the ranking trophy on Battle): Music and Sound effects switches (shared with the pause screen) and a language dropdown. Changing the language re-renders the hub at once; the save keeps `settings.lang` ('' = follow the phone).

**Dungeons**: the reward row, level badge and key pips are gone from the cards. Each card has one big gold button on the right showing the tries left today (`🔑 2/2`, in black). Tapping it opens a confirm window: dungeon art, purpose and duration, level picker (‹ ›), reward for that level, keys, and **Enter** — or a video for +1 key, or the time until keys refill.

**Armory hero**: the Gear tab now shows the hero as seen in a run — top-down, facing up, drawn from the same sprite with the equipped gear colours — and it stands still.

**Roulette**: back to thin strips — 12 slices with a dark seam, each with the skill's icon at the rim and its name (up to two words) written along the strip. The 12 skills are drawn at random from all starting skills on every run.

**Crates and odds**: the Legend Crate is replaced by an **Epic Crate** (800 gems: 95% epic, 5% legendary), and the Elite Crate now gives 10% epic (89% rare, 10% epic, 1% legendary). Tap a crate in the shop (small % badge) to see the drop rate of each rarity, under the same crate art as the shop. Mythic shows "Only from fusion": crates never drop Mythic.

**Weekly ranking, reworked**: every run now **adds** its points to the week's total (before, only the best single run counted). Points: kill +1, elite +40, boss +400, victory +200 — shown as a row of icons at the top of the board. Rivals are still offline, but they **climb during the week**, each at their own pace (some rush early, some finish late), so the board moves every time it is opened and starts the week near zero. The leader's week-end total is drawn per week between **5k and 11k** points (#10 usually ends around 2.5k–5k); everyone else sits below. Rival names are varied: first names, gamer tags, callsigns, some with numbers, and default-style `Player12345`. A goal bar shows how many points to pass the next player (or to reach the top 10). **Only the top 10 win gems** (#1 300, #2–3 200, #4–10 100); the prize sits on each top-10 row with a line under #10. Only the list scrolls, so the legend and the goal stay in view.

---

## Phase 8 — New skills, talent tree, gear kinds, art pass ✅

**New combat stats** (`StatBlock`): Crit (5% base), Crit DMG (×1.5 base), Defense (damage blocked, capped at 60%), ATK (flat damage added to every hit) and XP gain. Crits and ATK are applied in `damageEnemy`, Defense in `damagePlayer`, XP gain when a crystal is collected.

**10 new skills** (`src/data/weapons.ts`, behaviours in `src/combat/weapons/behaviors/extra.ts`, visuals in `src/rendering/weaponFx.ts`). Each has 5 levels:
- **Laser Beam**: a beam that burns every enemy on a line. It stops at obstacles.
- **Volatile Core**: killed enemies explode. Chain kills blow up on the next tick.
- **Static Field**: a pulsing field that damages enemies around you.
- **Attack Drones**: drones orbit you and shoot from their own position.
- **Chain Spark**: lightning that jumps between enemies.
- **Boomerang Disc**: flies out, then comes back to you, cutting through enemies both ways.
- **Proximity Mines**: arm after 0.35 s and blow up when an enemy steps close.
- **Frost Nova**: a burst that damages enemies and slows them 50% (bosses are not slowed).
- **Missile Pod**: missiles launch sideways, home in and explode.
- **Thunder Call**: strikes random enemies on screen.

These skills needed new effect kinds (beam, bolt, blast, strike, frost) and projectile modes (boomerang, mine, missile). Shared code: an `explode()` helper and a per-tick kill queue. Every skill icon now sits on a framed badge: gold for evolved weapons, purple for weapons, blue for passives.

**Run start and level-up:**
- The start wheel opens 3 s into the run, while you already move and fight. It shows 8 random options, each with its name on the wheel.
- The level-up cards are centred on screen.

**Talent tree** (`src/meta/talents.ts`):
- One tree of 26 nodes. Rows are 2-3-2-4-3-2-4-3-2-1 nodes wide.
- A node with two parents opens only when both have a level.
- Stats spread over the nodes: DMG, ATK, Crit, Crit DMG, ATK Rate, HP (flat and %), Regen, Defense, Speed, XP, Pickup and Gold. The last node, Apex, is the capstone.
- Each row needs an account level (1 → 18).
- On screen, links light up as paths open, and node colour shows the type: offense red, defense blue, utility green.
- Saves from the old 3-branch tree are reset and refund every gold coin spent (`talentTree` save field).

**Gear:**
- Every slot has **6 kinds**, so 36 models in all, each with its own icon (`src/ui/gearArt.ts`). Items are named after rarity and kind, e.g. "Solar Railgun".
- Each kind adds a small bonus stat that grows with rarity, shown in gold on the item sheet.
- Old items get a stable kind from their uid.
- The Gear tab dropped the stat strip and the "Bag" title.
- A front-facing hero in the middle wears what is equipped: the weapon in hand, armour body, helmet, gloves, boots, and the charm as a glow.
- In a run the operative sprite takes the same colours and shapes: jacket, helmet, gun shape, gloves, boots, and a charm gem.

**Dungeons:**
- The "how it works" strip is gone.
- The play button sits on the reward row, with the keys under it.
- Unlocks: Gold Vault after clearing 1-4, Rune Mine after 2-5, Armory after 3-6.
- A "More dungeons coming soon" card closes the list.

**Battle tab:**
- The "Boss in N" / best-time line is removed.
- Play is 52 px tall, so the button fits on small phones.

**Android back button:**
- In the hub it closes any open sheet and goes to the Battle tab.
- In a run it pauses, or resumes if the game is already paused.
- How it works: one history entry is kept to catch the back press.

**Pause:**
- The stage line and the build list are removed.
- Two round switches turn **music** and **sound effects** on and off. Both are saved (`settings`).
- `src/audio/AudioService.ts` is the single place future sounds will go through (one effect per skill, hits, damage taken, one track per map and one for the lobby), so the switches already cover them.

**Profile icons:**
- The 18 icons are now character portraits drawn from parts (`src/ui/portraits.ts`): skin, headgear (helmet, hood, horns, crown, goggles, top hat, halo…), eyes (visor, glowing, patch, shades), outfit and extras (scar, beard, medal, scarf).
- They sit on a medallion with rays.

**Debug:** a **W+** button (in a run, with debug on) adds the next skill you don't have, past the slot limit.

**Verification:**
- `npm run check`: tsc, lint and 179 tests. The new tests cover every new skill, chill, death blasts, converging talents, the row shape and the refund of old talents.
- Both builds pass.
- Playwright on Pixel 7, no console errors: Gear with hero, item sheet, talent tree, Dungeons, Icons, back button → Battle, the wheel at 3 s, pause switches, a run with 13 skills.

### Known limitations
- No sound yet. The switches are saved, but nothing plays.
- The new skills have no evolutions yet.
- Kind bonuses and talent values are first-pass numbers.

---

## Phase 7.1 — Map pager, standard type scale ✅

**Owner feedback on Phase 7, delivered:**
- **Map, one map per page:** swipe left/right (or ‹ › arrows, or the dots) between the 10 maps. Each map has its own road shape: zig-zag, S, inward spiral, serpentine, stairs, wave, loop, hook, double zig-zag, outward spiral.
- **Locking:** stages open one at a time (beat a stage to open the next), and a map stays fully locked until the previous map's boss falls. A locked map shows only a dimmed road, a lock, the boss to beat and its stage code ("Bogmaw · 2-7"); its name shows as "???". The header follows the page (Map n/10, name, stars). The Battle card's map button opens the Map on the current map. Debug "Unlock all" is now a toggle ("Lock again"), because an unlocked debug save opens every map.
- **Victory / Defeat:** smaller title (36 px), stats, reward tiles and buttons. The video button glows instead of growing.
- **One scale** (`--fs-title 36 · --fs-head 22 · --fs-body 15 · --fs-label 13 · --fs-btn 17`, buttons 52 px tall with 22 px icons) defined in `hub.css`. Used by the results screen and the map pager first.

**Verification:** `npm run check`; both builds; Playwright on Pixel 7: map pages (open, locked, 4 layouts), stage preview, victory screen. No console errors.

---

## Phase 7 — Evolutions, balance, hub clarity ✅

**Weapon evolutions** (`src/data/weapons.ts`): a weapon at max level plus its paired skill evolves.
- Seeker Dart + Power Core → **Hunter Swarm** (5 bigger homing darts, pierce 4).
- Scattergun + Rapid Trigger → **Nova Blaster** (18 pellets in a full ring).
- Orbit Orbs + Magnet Coil → **Gravity Ring** (6 large orbs, wider and faster).
- When ready, the evolution always takes the first level-up card, with an animated rainbow border and the two recipe icons. Cards for a weapon or skill that is part of a recipe show the other half as a small icon. The evolved weapon replaces the base weapon in its slot and a banner announces it.
- Evolved shots and orbs are recoloured and drawn larger. Debug: an **EVO** button (in-run, with debug on) maxes the weapons and opens an evolution.

**Balance pass:** a headless bot (fixed loop movement, always picks the first card) played maps 1/3/5/7/10 at stages 1 and 7, with gear and talents modelled for each map (rarity rises every 2 maps, level +3 per map). With the old +25%/map HP, later maps came out *easier* than map 1. Now:
- Enemy HP is ×1.25 per map, compounding (map 10 ≈ ×7.5), and +7% per stage.
- Enemy contact damage is +18% per map, so armour keeps mattering.

**Hub, owner feedback:**
- **Gear / Talents** switch moved into a bar just above the bottom nav. Bag filter chips no longer clip at the top.
- **Map** is now one scrollable journey: each map is a themed region with its 7 stages on a winding road, the boss at the end. The player's avatar marks the current stage; a floating avatar button scrolls back to it. Tapping a stage opens a preview (map, name, stage n/7 or Boss, best time and kills) with Play.
- **Battle card:** region header (Map N, name, stars, button to the Map), **Stage n/7** with ‹ › arrows, a progress track with the avatar on the current stage and the boss at the end, "Boss in N" (or best time and kills once cleared). The ×1.5 button became a labelled **Hard mode** switch: "Tougher foes · ×1.5 loot".
- **Dungeons:** a 4-step strip explains the loop (use a key → survive 2:00 → get loot → level up). Each card shows its purpose (Gold farm / Rune farm / Gear crates), level, reward and keys, with a compact **Enter (−1 key)** button.
- **Item sheet:** the salvage (recycle) button was removed; buttons share one type size; the Fuse button glows instead of growing.
- **Profile icons:** 18 avatars, unlocked by kills, elites, bosses, wins, gear found, talent levels, crates opened and crates bought. Pick one in Profile → Icons (or tap the avatar); locked icons show their progress. A red dot marks new unlocks or ready achievements.
- Save gains `stats.gearFound / chestsOpened / chestsBought` and `profile.avatar / seenAvatars` (merged with defaults).

**Verification:** `npm run check` — 165 tests (new `tests/evolution.test.ts`, `tests/avatars.test.ts`); both builds; Playwright smoke on Pixel 7: evolution card, Hunter Swarm firing, Hero dock, Battle card and Hard mode, Map journey and stage preview, Dungeons, item sheet, profile icons. No console errors.

**Known limitations:** the balance sim uses a simple bot and a modelled account, so it checks the *shape* of the curve, not exact difficulty; real play feedback should tune the numbers.

---

## Phase 6.1 — Maps, Hero tab, fusion, profile ✅

**Owner feedback on Phase 6, delivered:**
- **Bottom nav:** Dungeons · **Hero** · Battle · **Map** · Shop. Hero holds **Gear** and **Talents** behind a two-way switch (tap or swipe).
- **Map tab — 10 maps × 7 stages** (`src/data/themes.ts`, `src/data/maps.ts`): Abandoned City, Toxic Bog, Scorched Dunes, Frozen Reach, Verdant Ruins, Rust Yard, Crystal Hollows, Ember Rift, Drowned Docks, The Hive.
  - Each theme has its ground and road colours, its own props (rock, crystal, pine, cactus, mushroom, log, barrel, bones, pool, pod, spire, plus the city props recoloured) and an **enemy skin**: a recolour plus an accessory (spores, horns, frost, bolts, crystals, embers). Each map has its own boss name.
  - Each of the 7 stages is a different scene of the theme: ground shade, dominant props, density and roads (grid / sparse / none).
  - Stages unlock in order; map N+1 opens after N-7. Enemy HP +25% per map and +7% per stage; stage 7 has a stronger boss. Rewards +20% per map. Enemy mix leans per theme.
  - Map list → path of 7 nodes (boss last) → picking a stage sets it on the Battle card. The first three city stages keep their ids, so old progress stays.
  - Dungeons use themes too (Gold Vault → dunes, Rune Mine → hollows, Armory → rust yard).
  - Rendering: shared sprites are recoloured once with a colour matrix when rasterised (`SpriteCache` `tint` / `post`), so themes cost nothing per frame.
- **Shop rebalance:** Elite Crate odds now 84% rare / 15% epic / 1% legendary (5 crates for 990 rarely give a legendary); **Legend Crate** (1,200) always gives a legendary. New top rarity **Mythic** (fusion only).
- **Gear:** filter chips per slot; **Fusion**: 4 items of the same slot and rarity → 1 of the next rarity at level 1 (the equipped one stays equipped). Bag items that can fuse show a badge.
- **Roulette:** the video button reads **"Spin again"**, glows and bobs.
- **Results:** **"Bonus ×2"** video button and a **"Home"** button; no retry button.
- **Profile** (tap the avatar): editable name (also shown on the ranking), level, lifetime stats, **17 achievements** with gem rewards, and **Google Play** link → "Account linked". Linking is simulated in this web build: the save is mirrored to a cloud slot and can be restored when linking again (real Play Games saved games come with the native app).
- Save gains `stats` counters, `profile` and `selected` (merged with defaults, no version bump).

**Verification:** `npm run check` — 155 tests (new `tests/maps.test.ts`); both builds; Playwright smoke on Pixel 7: map list, map path, stage pick, Hero gear/filters/fusion, talents switch, profile/link/awards, roulette, results; in-run screenshots of 9 themes. No console errors.

---

## Phase 6 — Hub and permanent progression ✅

**Gameplay tuning (owner):**
- XP per level now grows **30% compound** (`XP_CURVE = {base 7, growth 1.3}`: 7, 9, 12, 15, 20, 26, 34…).
- **Elites shoot** (`src/game/systems/eliteAI.ts`): every 3 s, only while on screen, with a 0.6 s red wind-up ring. Brute → 10-shot ring, runner → one fast aimed shot, others → 3-shot fan.

**Hub (`src/ui/hub/`, `src/styles/hub.css`):**
- Top bar: avatar with account XP ring and level, gold / gems / runes with count-up.
- Bottom nav: **Dungeons · Gear · Battle · Talents · Shop** with a sliding pill, red dots for things to do, and directional page transitions.
- **Battle**: animated hero, stage card (1-1, 1-2, 1-3), PLAY, challenge toggle, side buttons for **Quests** (daily/weekly), **Event** (weekly rotation: Gold Rush, XP Surge, Elite Hunt) and **Ranking** (weekly, 30 entries, top-rank gem rewards).
- **Dungeons**: Gold Vault, Rune Mine, Armory — 2-minute survival runs, 2 keys a day + 1 by video, level goes up on each clear.
- **Gear**: 6 slots, common/rare/epic/legendary, upgrade with gold + runes, salvage, chests.
- **Talents**: 3 branches × 4 tiers (tiers open at account level 1/3/6/10).
- **Shop**: Crates, Gold, Runes, Gems — **6 offers each, the first one by video** (daily limit). € packs show "Soon".
- Reward popup with rays, staggered tiles and flying icons.

**Run flow:**
- **Roulette** before each run picks the starting skill; one **video respin**.
- **Results**: VICTORY / DEFEAT, 4 stat icons, reward tiles, **video ×2** (victory and defeat), retry, collect. Almost no text.
- Level-up subtitle shortened to "Lv N".

**Meta layer (`src/meta/`):** pure functions over the save (time, account, gear, talents, quests, shop, dungeons, events, ranking, profile). Save **v2** with migration from v1.

**Limitations:** ads are simulated (`SimulatedAds`, 1.8 s); € purchases not available; the ranking is offline with generated rivals until there is a backend.

**Verification:** `npm run check` — 144 tests; both builds; Playwright smoke on Pixel 7 for every tab, sheets, shop purchase, ad, gear, talents, roulette, dungeon victory and results ×2, with no console errors.

---

## Phase 5 — Campaign content ✅

**Owner tuning + start screen (after Phase 5 review):**
- Boss Gorgemaw HP **2,200 → 4,400** (missions still scale it ×1 / ×1.35 / ×1.7).
- Skitters (runners) give **50% XP** (0.5), like mites.
- XP needed per level **×1.3** (`XP_CURVE_MUL`).
- **+20% enemies at every stage:** `SPAWN_RULES.densityMul = 1.2` multiplies each segment's spawn rate and alive cap (hard cap 450 still applies).
- **New start screen:** animated scene (hero shooting a ring of foes, drawn with the game's own sprites, `src/ui/MenuShowcase.ts`) under a big title, a mission path (1 → 2 → 3, tap to select), a big **PLAY** button that starts the selected mission, and "Briefing & Challenge". The animation only runs while the screen is open.
- 129 tests pass.

**Owner feedback after Phase 4 (commit `b3432b9`):**
- "Touch and drag anywhere to move" disappears on the first touch (and only appears once a mission starts).
- Pause → **Quit mission** ends at once, no confirmation (no rewards).
- Pickup radius back to **70**; bigger radius only through the Magnet passive.
- Debug readout hidden. Unlock: 5 quick taps on the timer (or the GUNMUNCH logo), or `?debug=1`.
- Swarm mites give **50% XP** (0.5 per crystal).
- Player and boss shots are **stopped by obstacles**.
- Player HP **100 → 80**.
- Countdown only in the last **30 s** before each beat, preceded by a **3 s red warning** ("A swarm is coming in 30 seconds!"). Logic in the pure `missionCue()`.

### Implemented
- **Campaign** (`src/data/missions.ts`, `src/game/campaign.ts`, `src/ui/CampaignScreen.ts`): Chapter 1 — *Outskirts*, *Gridlock*, *Last Light*. Each unlocks after clearing the previous one. All keep the 1:00 / 2:00 / 3:00 / 4:00 rhythm but escalate: runner rush, elite skitter pack (×3), double elite crushers, boss HP ×1.35 / ×1.7. The game now boots into the mission list; a briefing shows the beats, your record and Start.
- **Challenge mode** (`src/data/challenges.ts`): each mission has 2 modifiers (faster foes +20%, tougher foes +40% HP, elite surge, fragile −30% HP). Unlocked by a normal clear, rewards ×1.5, tracked separately.
- **Supply caches** (`src/game/systems/caches.ts`): ~30% of chunks hold a cache (deterministic per seed, never inside obstacles). Touch to open once; drops a **medkit** (only if HP < 80%), **magnet** (pulls every XP crystal) or **bomb** (damage + knockback to everything on screen, shockwave, screen shake).
- **Save v1** (`src/persistence/SaveRepository.ts`): versioned localStorage (`gunmunch.save`) with migration/corruption fallback and memory fallback when storage is unavailable. Stores per-mission clears, challenge clears, best time, best kills, and the wallet (gold, battle XP).
- **Results**: mission name, Challenge tag, notes ("First clear! Challenge mode unlocked.", "New best time!", "Gridlock unlocked!"), Continue (back to the campaign) and Try again.
- **Debug:** "Unlock all missions" on the campaign screen when debug is on.

### Files
New: `src/data/challenges.ts`, `src/game/campaign.ts`, `src/game/systems/caches.ts`, `src/persistence/SaveRepository.ts`, `src/ui/CampaignScreen.ts`, `src/ui/missionCue.ts`, `tests/campaign.test.ts`.
Changed: `src/app/GameApp.ts`, `src/app/config.ts`, `src/data/{biomes,enemies,missions,pickups,player}.ts`, `src/game/{Run,RunState,rewards}.ts`, `src/game/entities/{Effect,Pickup}.ts`, `src/game/spawn/{MissionDirector,SpawnDirector}.ts`, `src/game/systems/{effects,pickups,bossAI}.ts`, `src/combat/projectiles.ts`, `src/game/world/{ChunkManager,chunkGenerator}.ts`, `src/rendering/{CanvasRenderer,sprites}.ts`, `src/ui/{DebugOverlay,Hud,MoveHint,PauseScreen,ResultsScreen}.ts`, `src/styles/main.css`, `tests/mission.test.ts`.

### Verification
- `npm run check`: typecheck, lint, **126 tests** pass. New: save round-trip, corrupted/old save, failed writes; unlock order; defeat vs victory records and best time; challenge rewards ×1.5; mission data well-formed; multi-elite beat; challenge modifiers applied to enemies and player; caches deterministic and clear of obstacles, open once, no medkit at full HP, magnet and bomb; mission warning/countdown timing; mite half XP; shots blocked by obstacles.
- `npm run build` and `npm run build:single` (≈116 KB) pass.
- Playwright (Pixel 7): campaign list, debug hidden by default and unlocked by 5 taps, hint gone after the first touch, +30s → red warning at 0:30 then countdown chip, Pause → Quit back to campaign, unlock all, Mission 3 challenge start, save written to localStorage. No console errors.

### Known limitations
- Gold and Battle XP accumulate but can't be spent yet (Phase 6: hub, armory, account level).
- One biome; Chapter 2 and new enemy/boss types come later.

---

## Phase 4 — Mission pacing ✅ (MVP complete)

**Owner feedback applied first:**
- **Stronger damage feedback:** a deeper red edge vignette (clear centre so the action stays readable), longer pulse, plus a short **screen shake** scaled to the hit.
- **Auto-aim only targets enemies you can see:** `isTargetable` requires the enemy's centre inside the visible rectangle (`state.view`, updated each tick). Before, darts flew to enemies up to 380 units away, past the 240-unit half-width of the screen.
- **Short mission** (owner request): 1:00 swarm rush → 2:00 miniboss → 3:00 mini rush → 4:00 boss. A HUD chip counts down to the next beat ("Elite in 0:49"), pulsing in the last 10 s.

### Implemented
- **Mission data** (`src/data/missions.ts`): `MissionDef` = biome, spawn segments, timed events (`rush` / `elite` / `boss`), boss tuning. `MissionDirector` fires events in order (retries a spawn that finds no valid point next tick) and emits `missionEvent` for banners.
- **Enemies** (`src/data/enemies.ts`, original designs): Husk (basic), **Skitter** (runner: fast, fragile), **Crusher** (brute: slow, 70 HP, heavy hit, barely knocked back), **Mite** (swarm: spawns in packs of 6, all bodies guaranteed off-screen).
- **Elites** (`ELITE_RULES`): any non-boss enemy ×7 HP, ×1.3 size, ×1.5 damage, gold dashed aura; drops a scatter of XP crystals and a **medkit** (heals 30%). The 2:00 miniboss is an Elite Crusher; segments can also roll random elites (`eliteChance`).
- **Boss — Gorgemaw** (`src/data/bosses.ts`, `src/game/systems/bossAI.ts`): 2,200 HP, state machine chase → telegraph → attack → recover. Attacks, each telegraphed on the ground first:
  - *Charge*: a lane with chevrons fills up, then a fast dash (a wall stops it).
  - *Slam*: 3 circles (one on the player) fill up, then hit.
  - *Volley*: pulsing ring, then a ring of 12 slow shots (hostile projectile pool).
  - **Enraged** below 50% HP: shorter pauses and telegraphs (×0.8), 5 slams, 18 shots. Catches up when far away (never recycled), trembles while winding up, doesn't overlap the player.
  - HUD boss bar with name; "enraged" state. Killing it → **victory**.
- **Pause:** button at the top left; also opens automatically when the app goes to the background. Shows mission, time, level and the build list; Resume / Restart (needs a second tap to confirm).
- **Results screen** (`ResultsScreen`): Mission complete / You were overrun, time, kills, elites, boss, level, and **rewards** from `calculateRewards(RunReport)` (pure: gold from kills, elites, boss and time; Battle XP from time, level and victory; 60% gold on defeat). Calculated, not saved (saving arrives with the hub).
- **Banners** for each beat, the boss enrage and the boss kill.
- **Balance:** pickup radius 70 → 85; gentler XP curve `round(3 + 1.5·L + L^1.3)` so a 4-minute run reaches the boss around level 10–12.
- **Debug:** `+30s` button (visible with the readout) to jump to rushes and the boss quickly; readout shows elites and the boss state/HP.

### Files
New: `src/data/missions.ts`, `src/data/bosses.ts`, `src/game/spawn/MissionDirector.ts`, `src/game/systems/bossAI.ts`, `src/game/entities/BossBrain.ts`, `src/game/entities/HostileShot.ts`, `src/game/rewards.ts`, `src/ui/Banner.ts`, `src/ui/PauseScreen.ts`, `src/ui/ResultsScreen.ts`, `src/ui/buildList.ts`, `tests/mission.test.ts`.
Changed: `src/data/enemies.ts`, `src/data/spawnTimeline.ts`, `src/data/pickups.ts`, `src/data/player.ts`, `src/data/xpCurve.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/entities/Enemy.ts`, `src/game/entities/Pickup.ts`, `src/game/spawn/SpawnDirector.ts`, `src/game/systems/enemyAI.ts`, `src/game/systems/contactDamage.ts`, `src/game/systems/pickups.ts`, `src/combat/damage.ts`, `src/combat/targeting.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/SpriteCache.ts`, `src/rendering/sprites.ts`, `src/ui/Hud.ts`, `src/ui/DamageFlash.ts`, `src/ui/DebugOverlay.ts`, `src/app/GameApp.ts`, `src/styles/main.css`, `tests/combat.test.ts`, `tests/progression.test.ts`.
Removed: `src/ui/GameOverScreen.ts` (replaced by the results screen).

### Verification
- `npm run check`: typecheck, lint, **107 tests** pass. New: off-screen enemies aren't targeted; mission beats at 1:00/2:00/3:00/4:00 and contiguous segments covering all 4 archetypes; elite stats and drops; packs fully off-screen; elite chance; beats fire in order; boss spawns off-screen and catches up; slam/charge deal no damage during the telegraph and hit after; walking out of a slam avoids it; volley ring count and expiry; enrage at 50%; boss kill → victory and freeze; full 40 s boss fight cycles attacks; pause freezes; damage i-frames; medkit heal; reward formula.
- `npm run build` and `npm run build:single` pass.
- Playwright (Pixel 7): countdown chip, pause (timer frozen), rush banner and mite packs, elite aura, boss bar, telegraphs, defeat → results with rewards → Try again resets everything. No console errors; 60 fps, update ≈ 0.16 ms, render ≈ 0.4 ms.
- Headless balance runs with a naive bot (walks in circles, never dodges): reaches the boss in some seeds at level 9–12. Real tuning needs phone play.

### Known limitations
- Balance is first-pass; needs phone feedback (rush intensity, boss HP 2,200, XP pace).
- Rewards are not saved yet (Phase 6: versioned save + hub).
- Victory requires the boss kill; there's no time limit for the boss fight.

---

## Phase 3 — XP and builds ✅

**Owner feedback applied first:**
- **Damage vignette:** every damaging touch flashes a red radial shadow at the screen edges (`DamageFlash`, pure CSS animation restarted per hit; stronger for bigger hits).
- **Fixed joystick:** the base stays exactly where the finger landed; dragging far no longer drags the base along (the knob clamps to the ring and the player keeps full speed).
- **Visible XP attraction:** a crystal entering the pickup radius hops back slightly, then accelerates toward the player (start −110, +1500/s², max 700 u/s) and only counts when it **touches** the player.

### Implemented
- **Stats** (`src/combat/stats/StatBlock.ts`): player stats as `(base + Σflat) × (1 + Σpct)`, each modifier tagged with a `source` (passives now; loadout, gear and research plug in later). Run config can pass starting modifiers (meta seam).
- **XP and levels** (`src/data/xpCurve.ts`, `Run.gainXp`): `xpToNext(level) = round(3 + 2·level + level^1.45)`. Big gains queue several level-ups; each one opens its own choice.
- **Level-up pause:** while an offer is open the simulation is frozen (time, enemies, projectiles; interpolation held steady). Choosing a card applies it and opens the next pending offer.
- **Upgrade pool** (`src/combat/upgrades/`): 3 distinct weighted cards; new weapon / weapon level / new skill / skill level. Maxed items and new items past the slot limits (4 weapons, 4 skills) are excluded. If anything owned can still be upgraded, at least one card upgrades it. With nothing left, a Field Medkit (heal 30%) is offered.
- **Weapons (3), 5 levels each** (`src/data/weapons.ts`, behaviour registry in `WeaponSystem`):
  - *Seeker Dart* — homing darts at the nearest distinct targets (+darts, damage, fire rate, pierce).
  - *Scattergun* — cone of pellets at the nearest enemy, short range, strong knockback.
  - *Orbit Orbs* — orbs circling the player; each enemy can be hit once per 0.5 s; pushes outward.
- **Skills (6), 5 levels each** (`src/data/passives.ts`): Power Core (+12% damage), Rapid Trigger (+10% fire rate), Armor Plating (+20 max HP, heals the gain), Sprint Boots (+7% speed), Magnet Coil (+25% pickup radius), Nano Repair (+0.4 HP/s regen).
- **UI:** level-up screen with 3 large cards (icon, name, *New weapon* / *New skill* / *Lv a → b*, effect text, level pips; rare cards get a gold border, so rarity isn't shown by colour alone). Taps are ignored for 0.4 s after it opens so a moving finger can't pick by accident. The joystick is released when it opens. HUD: full-width XP bar, Lv badge, timer, kills, owned weapon/skill icons with levels. Game over shows the level reached. In STRESS mode, cards are auto-picked so the benchmark keeps running.
- **Rendering:** pellet and orb sprites, vector icons for all weapons/skills (`src/rendering/icons.ts`).

### Files
New: `src/combat/stats/StatBlock.ts`, `src/combat/upgrades/upgradePool.ts`, `src/combat/upgrades/applyUpgrade.ts`, `src/combat/weapons/behaviors/spreadShot.ts`, `src/combat/weapons/behaviors/orbit.ts`, `src/combat/weapons/behaviors/spawnProjectile.ts`, `src/data/passives.ts`, `src/data/xpCurve.ts`, `src/rendering/icons.ts`, `src/ui/LevelUpScreen.ts`, `src/ui/DamageFlash.ts`, `tests/progression.test.ts`.
Changed: `src/app/GameApp.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/entities/*`, `src/game/systems/pickups.ts`, `src/data/weapons.ts`, `src/data/pickups.ts`, `src/data/player.ts`, `src/combat/targeting.ts`, `src/combat/projectiles.ts`, `src/combat/weapons/*`, `src/input/joystickMath.ts`, `src/input/TouchJoystick.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/sprites.ts`, `src/ui/Hud.ts`, `src/ui/GameOverScreen.ts`, `src/styles/main.css`, `tests/combat.test.ts`, `tests/joystick.test.ts`.

### Verification
- `npm run check`: typecheck, lint, **89 tests** pass (new: StatBlock maths, XP curve, multiple level-ups, pause/resume, invalid card, pool exclusions/slots/owned guarantee/heal fallback, passive stats and max-HP heal, regen, weapon level progression, Scattergun pellet count, Orbit hit interval, multi-dart, XP flies and counts only on contact).
- `npm run build` and `npm run build:single` pass (single file ≈ 71 KB).
- Playwright, Pixel 7, touch: walking in circles reaches level 2 at ~0:40; the timer stays frozen while cards are shown; tapping a card resumes; Lv 5 by 1:45; damage vignette fired on hits; orbit orbs render; HUD shows owned items. No console errors. 60 fps, update ≈ 0.1 ms, render ≈ 0.25 ms.

### Known limitations
- Balance is a first pass (Phase 4 adds the difficulty director and more enemy types; tuning after phone tests).
- No weapon evolutions yet (later phase per the design docs).

---

## Phase 2 — Enemies and combat ✅

**Owner feedback applied first:** smaller joystick (radius 56 → 40 px); **hard portrait lock** instead of the rotate screen. Browsers can't force orientation, so when the phone turns, `OrientationLock` counter-rotates the game root by the screen angle: the game stays vertical on the device and never pauses. It also tries the native Screen Orientation lock (works on installed/fullscreen Android). Touch input and safe-area insets are remapped to the rotated frame. The native wrap will lock orientation in its manifest.

### Implemented
- **Core:** `EntityPool` (fixed capacity, dense active list, O(1) swap-remove, zero allocations after start), `SpatialGrid` (hashed uniform grid for an unbounded world, rebuilt each tick with a counting sort into typed arrays, duplicate-free queries), typed `EventBus` (`enemyKilled`, `playerDamaged`, `xpCollected`, `playerDefeated`).
- **Data** (`src/data/`): `enemies.ts` (Husk, the Basic archetype), `weapons.ts` (Seeker Dart), `spawnTimeline.ts` (pacing segments: rate, max alive, weighted enemy table, HP scale; spawn rules; stress timeline), `pickups.ts` (XP crystal tiers, cap, magnet speed), `player.ts` (HP, i-frames, pickup radius).
- **Spawn director:** a budget accumulates at the segment's rate; enemies come from the weighted table; `findSpawnPoint` casts a ray from the view centre into a band 40–120 units outside the **visible rectangle**, 60% biased toward the player's movement direction, rejects obstacles, retries 8 times. Hard cap 450. **Leash recycling** moves enemies left far behind into the band ahead of the player.
- **Enemy AI:** direct pursuit, capped-neighbour separation via the grid (crowds instead of one blob; off-screen enemies separate every other tick), no overlap with the player's body, obstacle push-out plus sideways stepping around props that block the way, knockback with decay, hit flash.
- **Player combat:** 100 HP, contact damage with 0.5 s invulnerability frames (the player blinks), HP bar under the player, defeat at 0 HP (the world freezes).
- **Seeker Dart:** fires automatically every 0.75 s at the nearest enemy within 380 units; homing with a limited turn rate; forgets a target that died or whose pooled object was reused (`uid` check); knockback.
- **Damage pipeline:** `damageEnemy` is the single entry point (crits, armour and on-hit effects plug in later). A kill drops XP, spawns a death puff and emits `enemyKilled`.
- **XP crystals:** dropped on death; inside the pickup radius (70) they fly to the player and are collected. Past 300 crystals, new XP merges into the nearest crystal (bigger tier), so the count stays bounded.
- **Rendering:** Husk sprite prerendered in 8 directions × hit flash, dart in 16 directions (no per-frame rotation), 3 crystal tiers, death puffs, player blink and HP bar. All original vector art.
- **UI:** HUD pill (kills · timer · XP), DOM-only and updated on change. "You were overrun" screen with time, kills, XP and **Try again** (a fresh run). Debug: **STRESS** button (visible when the readout is on) floods enemies to 400 with god mode on, for measuring performance on your phone. The readout shows enemies/shots/gems/effects counts, spawned/rejected/recycled, HP and lock angle.

### Tick order (`src/game/Run.ts`)
player movement → camera → chunk streaming → spawn director → grid build → enemy AI → grid rebuild → contact damage → weapons → projectiles → pickups → effects → cleanup (release dead entities) → defeat check.

### Files
New: `src/app/OrientationLock.ts`, `src/core/EntityPool.ts`, `src/core/SpatialGrid.ts`, `src/core/EventBus.ts`, `src/data/enemies.ts`, `src/data/weapons.ts`, `src/data/spawnTimeline.ts`, `src/data/pickups.ts`, `src/game/entities/Enemy.ts`, `src/game/entities/Projectile.ts`, `src/game/entities/Pickup.ts`, `src/game/entities/Effect.ts`, `src/game/spawn/spawnPlacement.ts`, `src/game/spawn/SpawnDirector.ts`, `src/game/systems/enemyAI.ts`, `src/game/systems/contactDamage.ts`, `src/game/systems/pickups.ts`, `src/game/systems/effects.ts`, `src/combat/damage.ts`, `src/combat/targeting.ts`, `src/combat/projectiles.ts`, `src/combat/weapons/WeaponInstance.ts`, `src/combat/weapons/WeaponSystem.ts`, `src/combat/weapons/behaviors/homingProjectile.ts`, `src/ui/Hud.ts`, `src/ui/GameOverScreen.ts`, `src/ui/format.ts`, `tests/pool.test.ts`, `tests/spawn.test.ts`, `tests/combat.test.ts`.
Changed: `src/app/GameApp.ts`, `src/game/Run.ts`, `src/game/RunState.ts`, `src/game/entities/Player.ts`, `src/data/player.ts`, `src/input/TouchJoystick.ts`, `src/input/joystickMath.ts`, `src/rendering/CanvasRenderer.ts`, `src/rendering/sprites.ts`, `src/rendering/Viewport.ts`, `src/ui/DebugOverlay.ts`, `src/styles/main.css`, `tests/run.test.ts`.
Removed: `src/ui/OrientationGuard.ts` (rotate screen replaced by the lock).

### Verification
- `npm run check`: typecheck, lint and **73 unit tests** pass. New coverage:
  - pools: capacity, swap-remove, reuse, double release;
  - grid: matches brute force over 200 random queries, no duplicates, negative coordinates;
  - spawning: 5 000 placements never inside or touching the view, ahead bias, blocked points, total failure;
  - director in a 20 s run: every new enemy off-screen and outside obstacles, max alive respected; hard cap; recycling keeps enemies within the leash while sprinting 30 s;
  - combat: the dart auto-kills, targets the nearest enemy, holds fire when nothing is in range; XP collection and merging at the cap; i-frames; defeat freezes the run; god mode;
  - a full 60 s default run is deterministic; a 90 s stress run keeps every pool bounded.
- `npm run build` and `npm run build:single` succeed (single file ~52 KB).
- Headless Chromium as Pixel 7 on `dist-single/index.html`:
  - enemies arrive from off-screen, the dart fires and kills, XP drops;
  - **landscape emulation (angle 90°):** game root `rotate(-90deg)`, canvas stays 412×839, and a touch drag toward the page's left moves the player up the screen (correct in the rotated frame);
  - **STRESS:** 400 enemies all on screen, update ≈ 0.25 ms, render ≈ 0.58 ms per frame;
  - turning STRESS off among 400 enemies leads to defeat, and **Try again** starts a clean run (timer 0, no enemies);
  - no console errors.

### Known limitations
- XP is collected but not yet used: the XP bar, levels and level-up cards are Phase 3.
- One enemy type and one weapon (Phase 3 adds weapons; Phase 4 adds enemy types, elites and the boss).
- The defeat screen is minimal; the full results screen and rewards are Phase 4. There is no pause menu yet (the game does pause automatically when the app is hidden).
- The rotation lock relies on the screen angle reported by the browser; if a phone reports it unusually, the game could appear upside-down in landscape. Please tell me if you see that.
- Balance values are first guesses (`src/data/`).

### How to test (phone)
Walk around: enemies come from outside the screen and chase you; the dart fires on its own; walk over the green crystals to collect XP; get touched and watch HP drop (blink = invulnerable). Rotate the phone: the game must stay vertical. Turn on STRESS to see 400 enemies and read fps/update/render in the readout; turn it off to get overrun and try the retry screen.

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
