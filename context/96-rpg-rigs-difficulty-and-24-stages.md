# 96 — Articulated Monster/Boss Rigs, Swoop-Dive Flyers, Difficulty Modes & 24 Stages

**Date:** 2027-01-02 16:40 (UTC)

## Summary

Upgraded the hidden 2D Action RPG (`game.html` + `rpg-game/`) across animation craft, combat challenge, stage variety, and bug fixes:

1. **Unified Spring Motion Rig (`rpg-game/js/combat/enemyMotion.js`)**:
   - Eliminated double-breathing between AI and `spriteDrawer.js`.
   - Added damped harmonic squash/stretch springs (preserving external `damageTarget` hit squashes), hitbox-safe `visualOffsetX/Y`, feet-anchored `visualShearX`, smooth 2.5D card-flip `facingScale`, horizontal hitshake, and expressive `deathProgress` collapse animations.
2. **Articulated 2D Cutout Rigs & Swoop-Dive Flyers (`rpg-game/js/world/enemyRigDrawer.js`, `public/assets/rpg/enemies/lantern-wraith-flap.webp`)**:
   - **Wasp (`amber-wasp`)**: Independently flapping translucent back/front wings at 60 FPS + real **swoop-down dash-sting** dive attack (`swoopSting: true`: coil up → diagonal dive with nose-down pitch, swept-back wings & afterimages → sting sparks → smooth pull-up).
   - **Lantern Wraith (`lantern-wraith` + new generated `lantern-wraith-flap.webp`, `338×340`, 45,948 B, matched watercolor cut via BFS white-background removal)**: Smooth 2-frame silk ribbon alternation + swoop-lunge orb fire.
   - **Thorn Imp, Dune Beetle, Stone Snail**: Stepping legs + swinging/overhead club, 5-group alternating tripod scuttle, heavy stepping snail legs + gentle shell rock.
   - **Bosses (Oak Guardian, Crimson Oni, Dune Colossus, Lantern Dragon)**: Stepping root/stone/booted legs, swinging/slamming/raising arms, hand-grip-pivoted glaive, billowing capes, spinning sun halo, and 14-strip continuous serpentine spine undulation for dragons.
   - Sealed hip/shoulder cuts with targeted socket-only dark joint ovals (`socketDots`) instead of full-limb ghost silhouettes.
3. **Boss Choreography (No More Statue Bosses — `bossAI.js`)**:
   - Continuous pacing/back-step footwork in `approach` (ground stomp gait with dust & rumble vs flying dragon figure-8 glide), dramatic drop/swoop landing → crouch → roaring `intro`, distinct anticipation/active poses for all 7 patterns, per-volley `barrage` recoil kickback, real `opacity` fade during `teleport` warp squeeze, levitating Phase 2 power-up tremble, dizzy `staggered` wobble, panting `recover` slump, and collapsing `dead` fade.
   - Fixed `fxRuntime.js` afterimage rendering to respect `isEnemy`, `w`, `h`, and left-facing orientation.
   - Grounded all shadows, Phase 2 rings, recovery dashed rings, and stagger rings at `groundY = ry + (entity.y || 0)` with altitude-scaled shadows.
4. **4-Tier Difficulty Selection & 24 Interleaved Stages (`rpgConfig.js`, `stageVariants.js`, `rpgMapModal.js`)**:
   - Added `calm` (Gentle), `normal` (Balanced), `hard` (Hard, `+45%` loot), and `nightmare` (Nightmare, `+100%` loot) persisted in `localStorage`, selectable on Title, Pause, and World Map modals with responsive mobile 2×2 layout.
   - Expanded the 11 base realms into **24 stages** (`STAGE_ORDER`) interleaving biome × `dawn`/`sunset`/`night` × `clear`/`rain`/`windy`/`mist` with verified local audio/art paths, custom bilingual names/subtitles, and strictly ascending `recommendedLevel: 1..24`.
5. **Bugs Fixed**:
   - Restored missing `BIOME_ORDER`/`WORLD_STAGES` migration leftovers in `gameEngine.js` and `rpgHud.js`.
   - Restored `engineCtx.difficulty`, `saveProgress` difficulty persistence, accurate `spawnWave`/`spawnStageBoss` stat scaling from `ENEMY_TYPES` base stats, `stage.biome || stage.id` lookup for `SKY_THEMES`/terrain/audio, and `getSnapshot()` fields (`difficultyId`, `stages`).
   - Wired `main.js` map button/hotkey to `engine.openMapModal()` so gameplay properly pauses while browsing the World Map.
   - Aligned shrine interact hotkey copy (`[F]`) with actual `KeyF` binding in `main.js`.
6. **Skill Updated**: Updated `.agents/skills/rpg-game-feel-and-vfx/SKILL.md` with the articulated cutout rig, swoop-dive flyer, joint socket, difficulty scaling, and 24-stage guidelines.

## Verification

- `node --check` passed on every `.js` file under `rpg-game/js/`.
- Verified zero missing asset paths across `worldStages.js`, `stageVariants.js`, and `enemiesData.js` (`MISSING ASSETS: []`).
- Line counts all comfortably under the **850-line soft ceiling** (`spriteDrawer.js`: 810, `rpgHud.js`: 786, `gameEngine.js`: ~690, `enemyRigDrawer.js`: ~460, `enemyMotion.js`: ~553).
- Verified `npm run build` clean output (`dist/index.html` + `dist/game.html`).
- Headless Chrome QA (`1280×720` + `390×844`): zero console errors, zero asset `404`s, zero horizontal overflow on both desktop & mobile, visually inspected `rig_showcase_v2.png`, `rpg_title.png`, `rpg_map.png`, `rpg_combat.png`, and `rpg_mobile_title.png`.
