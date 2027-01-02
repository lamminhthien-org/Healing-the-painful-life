# 92 — Hidden 2D Action RPG (`game.html`) & Agent Sprite Forge

**Date:** 2027-01-02 22:14 (+07)

## Goal

1. Install the **Agent Sprite Forge** skill pack from GitHub (`https://github.com/0x0funky/agent-sprite-forge`) into `.agents/skills/`.
2. Reuse **all** Peaceful Walk artwork and audio under `public/assets/` to build a **hidden 2D side-scrolling Action RPG** (*Hồi Âm Con Đường / Echoes of the Path*) in its own separate folder (`rpg-game/`) with a standalone entry page (`game.html`).
3. Keep the original **Peaceful Walk** healing sanctuary completely calm and intact, exposing the RPG solely through a subtle link inside the three-dot menu (`MenuPanel.jsx` → `#btn-secret-rpg`).
4. Update project rules & skills (`AGENTS.md`, `2d-art-assets`, `healing-qa-and-design`) to reflect the **dual-game architecture** sharing one `public/assets/` library.

## Skill Installation

Installed via `tools/install_skills.py --apply --dest .agents/skills` from `0x0funky/agent-sprite-forge`:
- `codeart2d`, `generate2dmap`, `generate2dmedia`, `generate2dsprite`, `video2dsprite` (243 files + `.agent-sprite-forge.install.json` manifest).

## Architecture (`rpg-game/` + `game.html`)

Completely self-contained ES modules (zero imports from `src/`), built via Vite multi-page config (`vite.config.js`):

- **Entry**: `game.html`, `rpg-game/styles/rpg.css` (427 lines), `rpg-game/js/main.js` (202 lines), `rpg-game/js/ui/rpgHud.js` (792 lines).
- **Data (`rpg-game/js/data/`)**:
  - `rpgConfig.js` (361 lines) — constants, player/NPC/shared assets, 5 skills, upgrade relics, bilingual `vi`/`en` copy.
  - `skyThemes.js` (327 lines) — exact `SKY_THEMES` palettes for all 11 biomes × 3 times of day.
  - `worldStages.js` (568 lines) — all 11 stages covering all 4 weather states (`clear`, `rain`, `windy`, `mist`), water bodies (`coast`, `halong`, `hoian`, `hanoi`), buildings with `*-rain.webp` variants, shrines, waves, and real MP3 music/ambience/weather/SFX loops.
  - `enemiesData.js` (668 lines) — 13 enemy archetypes and 11 unique 2-phase biome bosses.
- **World & FX (`rpg-game/js/world/`, `rpg-game/js/fx/`)**:
  - `assetLoader.js` (351 lines) — `./assets/...` normalization, corner-checked luminance-to-alpha extraction (`light.png`, `trace_01.png`, `circle_02.png`, `star.png`), LRU tinted cache, cached 192×192 patterns & 96×96 glow canvases.
  - `terrainMath.js` (138 lines) — periodic rolling terrain softly flattened in the boss arena.
  - `fxRuntime.js` (554 lines) — code-drawn Agent Sprite Forge `codeart2d.fx.v1` runtime FX (deterministic 32-bit hash particles, hot-to-cold ramps, crescent slashes completing on impact tick, ground rings, feathered celestial pillars, dash afterimages, sprite petal bursts, telegraphs, floating damage numbers). Disclosed as code-drawn FX layered with bundled `public/assets/effects/*` textures.
  - `spriteDrawer.js` (435 lines) — articulated watercolor hero rig (distance-driven `stridePhase`, auto `*-rain.webp` raincoat swap, spirit blade swing, shield dome), companion NPCs, animated enemies, Phase 2 bosses, glowing projectiles, loot orbs, and portal gate.
  - `worldRenderer.js` (460 lines) — 11-layer parallax watercolor renderer with wet terrain/rims, feathered puddle ellipses, lantern pole anchors, soft water horizon blend, weather curtains, and crossfade veil.
- **Combat, Boss AI, Audio & Loop (`rpg-game/js/combat/`, `rpg-game/js/audio/`, `rpg-game/js/core/`)**:
  - `entities.js` (405 lines), `skills.js` (357 lines — 3-hit slash combo, air slam, Starlight Bolt, Petal Tempest, Sanctuary Bloom, Dawn Judgment, Wind Dash), `bossAI.js` (353 lines — Phase 2 at ≤50% HP, 2.4s stagger break, ≥0.5s telegraphs across `slam`, `charge`, `barrage`, `summon`, `meteor`, `leap`), `rpgAudio.js` (525 lines — real MP3 music/ambience/SFX + warm lowpass/compressor Web Audio combat SFX), `gameEngine.js` (639 lines — fixed 60Hz sim clock + separate hit-stop presentation clock, coyote time, jump buffer, double jump, `localStorage` save).
- **Hidden Entry in Healing Sanctuary**:
  - `src/components/panels/MenuPanel.jsx` — subtle `<a id="btn-secret-rpg" href="./game.html">` with `Compass` icon (`Cõi ẩn` / `Secret Realm`).
  - `src/data/i18nVi.js` & `src/data/i18nEn.js` — `secretRealm`, `secretRealmTitle`.
  - `vite.config.js` — added multi-page Rollup input (`main` + `game`).

## Dual-Game Documentation Updates

Updated `AGENTS.md`, `.agents/skills/2d-art-assets/SKILL.md`, and `.agents/skills/healing-qa-and-design/SKILL.md` so all future work preserves both games cleanly and reuses `public/assets/` across both without duplicating files.

## Verification & Visual Polish

- `node --check` passed on all JS modules and config files.
- Automated audit verified **0 missing asset paths** and **0 bad cross-references** across `BIOME_ORDER`, `WORLD_STAGES`, `SKY_THEMES`, `ENEMY_TYPES`, and `BOSS_TYPES`.
- `npm run build` succeeded cleanly in `<1.1s`, outputting `dist/index.html`, `dist/game.html`, and shared `dist/assets/`.
- Headless Chrome CDP QA (`1280×720` desktop + `390×844` mobile):
  - **Console errors:** 0
  - **Page errors:** 0
  - **HTTP ≥400 / 404s:** 0
  - **Mobile overflow:** `390 === 390` on both `index.html` and `game.html`
- Visual fixes applied after screenshot review:
  1. Increased HP/MP bar track height (`15px`/`13px`) with crisp `line-height: 1` so overlaid numbers never overlap.
  2. Feathered `spawnPillar` top/bottom edges with vertical linear gradients.
  3. Softened water horizon top edge with vertical alpha gradient fade.
  4. Clipped rain puddle `water-ripple.webp` patches inside rounded ellipses (removed rectangular edges).
  5. Added wooden anchor cords/poles to hanging lanterns and nudged terrain rims down `2–4px` to eliminate brown edge seams.
  6. Replaced legacy flat-vector `world/prop-tree.png`, `world/prop-bush.png`, `world/prop-flower.png`, `world/bg-mountains.png`, and grounded `seagull.webp` inside `worldStages.js` with cohesive hand-painted watercolor plates & flora (`oak.webp`, `pine-vinish.webp`, `wooded-ridges.webp`, `vietnam-valley.webp`, `shrub*.webp`).
