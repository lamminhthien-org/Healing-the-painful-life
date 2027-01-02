# 93 — Dedicated RPG Asset Pack (Characters, Monsters, Bosses, Items, FX & Original Music)

**Date:** 2027-01-02 22:23 (+07)

## Goal

Create **dedicated RPG-only hand-painted watercolor / ink-and-wash assets** under `public/assets/rpg/` for *Hồi Âm Con Đường / Echoes of the Path* (`game.html`) while continuing to reuse 100% of **Peaceful Walk**'s landscapes, weather sheets, buildings, terrain, and ambience loops (zero duplicated binary files; Healing game completely unchanged).

## Art Provenance & Processing Pipeline

- **Image route**: Agent Sprite Forge `route_media.py image --route codex-cli` (`local:codex-cli`, `codex-image_gen`, `estimateUsd: 0.0`, subscription quota — host Nano Banana returned HTTP `429 RESOURCE_EXHAUSTED`).
- **Cutout & WebP optimization**: Exterior BFS flood-fill from image borders with 1–2px feathered alpha defringe for `#FFFFFF` backgrounds (preserving cream clothing, highlights, and fur opaque), and luminance-to-alpha with un-premultiplied RGB for `#000000` VFX backgrounds, trimmed with padding and saved as optimized WebP (`public/assets/rpg/`, `2.9 MB` total including all 4 MP3s!).

### Generated Sprites (25 WebPs, ~0.95 MB total)
- **Hero Warrior (`public/assets/rpg/characters/`)**:
  - `hero-idle.webp` (`379×380`, `31 KB`)
  - `hero-attack.webp` (`380×191`, `20 KB`)
  - `hero-rain.webp` (`263×380`, `25 KB` — golden hooded raincoat poncho for `rain` weather)
- **Monsters (`public/assets/rpg/enemies/`)**:
  - `moss-slime.webp` (`340×322`, `33 KB`)
  - `thorn-imp.webp` (`333×340`, `40 KB`)
  - `lantern-wraith.webp` (`317×340`, `30 KB` — Hội An silk lantern spirit with painted Chùa Cầu bridge!)
  - `stone-snail.webp` (`340×233`, `27 KB`)
  - `amber-wasp.webp` (`340×243`, `23 KB`)
  - `dune-beetle.webp` (`340×209`, `28 KB`)
- **Bosses (`public/assets/rpg/bosses/`)**:
  - `boss-oak-guardian.webp` (`485×520`, `85 KB` — Elder Hollow Oak / Forest / Autumn)
  - `boss-lantern-dragon.webp` (`520×348`, `72 KB` — Ha Long / Hội An / Sa Pa Jade River Dragon carrying lantern pearl)
  - `boss-dune-colossus.webp` (`495×520`, `71 KB` — Desert / Coast / Snow Sentinel)
  - `boss-crimson-oni.webp` (`457×520`, `72 KB` — Zen Garden / Old Hanoi Gate Guardian)
- **Items & Drops (`public/assets/rpg/items/`)**:
  - `potion-hp.webp` (`138×220`, `11 KB`), `potion-mp.webp` (`205×220`, `13 KB`), `gold-coin.webp` (`211×220`, `16 KB`), `sword-spirit.webp` (`184×220`, `7 KB`)
- **Equipment Relics (`public/assets/rpg/equipment/`)**:
  - `relic-blade.webp` (`126×220`, `9 KB`), `relic-spirit.webp` (`119×220`, `10 KB`), `relic-vitality.webp` (`165×220`, `13 KB`), `relic-boots.webp` (`220×214`, `16 KB`)
- **Skill FX (`public/assets/rpg/fx/`, luminance-to-alpha)**:
  - `fx-slash-arc.webp` (`357×360`, `51 KB`), `fx-star-bolt.webp` (`360×300`, `37 KB`), `fx-tempest-vortex.webp` (`360×302`, `71 KB`), `fx-sanctuary-seal.webp` (`360×331`, `83 KB`)

### Original Soundtrack (`public/assets/rpg/audio/`, ~2.0 MB total)
Synthesized locally via pure Python stdlib multi-instrument engine (*đàn tranh*, low-passed *sáo trúc*, bowed string lead/pad, multi-body *taiko*, *song loan*, temple bell, Schroeder stereo reverb, seamless tail wrap) and encoded with `ffmpeg -c:a libmp3lame -b:a 128k` (44.1 kHz stereo, peak normalized to `0.88`):
- `rpg-explore.mp3` — `41.74s` (`668,777 B`, D major pentatonic, 92 BPM)
- `rpg-battle.mp3` — `37.50s` (`601,068 B`, D minor/Dorian pentatonic, 128 BPM)
- `rpg-boss.mp3` — `41.14s` (`659,164 B`, C minor pentatonic + b6, 140 BPM)
- `rpg-victory.mp3` — `8.20s` (`132,118 B`, D major pentatonic victory fanfare one-shot)

## Code Integration
- `rpg-game/js/data/rpgConfig.js` — Added `RPG_ITEM_ASSETS`, `RPG_FX_ASSETS`, `RPG_AUDIO_TRACKS`, hero sprite keys, and `iconImg` on `UPGRADES_DATA`.
- `rpg-game/js/data/enemiesData.js` — Mapped all 13 enemy archetypes to the 6 new monster WebPs and all 11 bosses to the 4 monumental boss WebPs with cohesive biome tinting.
- `rpg-game/js/world/assetLoader.js` — Preloaded all 25 new RPG WebPs.
- `rpg-game/js/world/spriteDrawer.js` — Rendered dedicated hero warrior (`idle`/`attack`/`rain`), corrected natural left-facing orientation on RPG enemies/bosses, rendered real painted `potion-hp`/`potion-mp`/`gold-coin`/`sword-spirit` drops and `fx-star-bolt` projectile.
- `rpg-game/js/fx/fxRuntime.js` — Composited `fx-slash-arc`, `fx-tempest-vortex`, and `fx-sanctuary-seal` with Agent Sprite Forge `fx.v1` geometry & sparks.
- `rpg-game/js/audio/rpgAudio.js` & `rpg-game/js/core/gameEngine.js` — Added dynamic soundtrack crossfades (`explore` → `battle` → `boss` → `victory` fanfare).
- `rpg-game/js/ui/rpgHud.js` & `rpg-game/styles/rpg.css` — Replaced placeholder dot with `gold-coin.webp` and added `relic-*.webp` equipment icons in Sanctuary Shrine upgrade cards.

## Verification
- `node --check` passed on all modified JS files.
- `npm run build` passed in `1.01s` (`dist/index.html` + `dist/game.html` + shared `dist/assets/`).
- Headless Chrome QA (`1280×720` + `390×844` mobile):
  - **Console errors / Page errors / HTTP ≥400:** `0 / 0 / 0`
  - **Mobile overflow:** `390 === 390`
- Visually inspected `final-01-shrine-relics.png`, `final-02-meadow-hero-attack-fx.png`, `final-03-hoian-rain-sanctuary.png`, and `final-04-hoian-mobile.png`: hero warrior, golden raincoat hero, moss slime, Hội An lantern wraiths with Chùa Cầu, gold lotus coin, and sanctuary lotus glow all composite crisply with clean transparent edges.
