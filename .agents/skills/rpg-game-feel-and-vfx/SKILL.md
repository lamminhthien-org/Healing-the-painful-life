---
name: rpg-game-feel-and-vfx
description: Game Feel, 3-phase Skill VFX, Living Creep FSM, and Boss Combat Rhythm guide for the hidden 2D Action RPG ("Hồi Âm Con Đường" / `game.html` + `rpg-game/`). Use whenever tuning combat juice, particle emitters, enemy AI, Boss patterns, ground telegraphs, hit feedback, or combat audio.
---

# RPG Game Feel, 3-Phase VFX & Combat AI Skill

Apply this blueprint whenever creating, polishing, or auditing combat skills, VFX, enemies, bosses, or audio inside `rpg-game/` (`game.html`). Never leak combat UI, screen shake, or penalties into the calming **Peaceful Walk** sanctuary (`index.html` / `src/`).

## 1. Three-Phase Skill VFX & Hit Feedback

Every active skill must read as **3 distinct phases** rather than a single sprite popping in and vanishing:

1. **Phase 1 — Anticipation / Telegraph (`100–250ms`)**
   - Draw a rotating rune/magic circle beneath the caster (`fx.spawnCharge`) or pull inward energy motes toward the weapon/hand.
   - Pull the hero slightly back (recoil crouch / windup tilt) or flash an edge glow before release.
   - Play a rising anticipation whoosh (`audio.playCharge`).
2. **Phase 2 — Impact / Active**
   - **White Core Rule:** Every explosion core, lightning pillar, slash center, and projectile keeps a pure `#ffffff` inner core framed by high-saturation outer ramps (`fire`: white → yellow → orange → crimson; `ice`/`bolt`: white → cyan → deep blue; `magic`/`violet`: white → neon pink → purple).
   - **Additive Blending (`globalCompositeOperation = 'lighter'`):** Always use `lighter` for sparks, flash orbs, explosion cores, and inner slash layers so overlapping particles brighten cleanly instead of muddying.
   - **Multi-Layer Explosion (`fx.spawnExplosion`):** Combine (1) 2–3 frame white flash orb → (2) fast-expanding shockwave ring → (3) gravity + friction sparks flying outward → (4) slower rising smoke cloud.
   - **Motion Trails:** Melee slashes use multi-hue crescent arcs (`fx.spawnSlash`); projectiles maintain a `trail[]` ribbon rendered additively behind them with a white core.
3. **Phase 3 — Aftermath (`2–4s`)**
   - Leave a scorch/crack ground mark (`fx.spawnScorch`), rising ash embers (`fx.spawnAsh`), and a soft pulsing radial ground glow fading smoothly over `2–4s`.

### Mandatory Impact Feedback ("Game Feel")
- **Hitstop:** Freeze combat simulation (`40–80ms`, longer up to `95ms` on heavy finishers/boss defeat) while keeping the FX presentation clock alive.
- **Directional Screen Shake:** Apply a camera impulse vector `(dirX, dirY)` aligned with the slash or blast direction (mild for normal hits, strong for explosions/boss slams). Damp cleanly for `prefers-reduced-motion`.
- **White Silhouette Hit Flash:** Render a crisp 2–3 frame pure-white silhouette (`source-in` offscreen buffer) on hit targets — never rely solely on faint CSS brightness filters.
- **Parabolic Damage Numbers:** Launch damage text with upward velocity + gravity arc (`vx`, `vy`, `g`). Crits render **1.5× larger**, gold/crimson with a crisp `!` and pop scale.
- **Multi-Layer Audio (`±10%` Pitch Jitter):** Layer anticipation whoosh + sub-bass punch + mid crackle/chime tail, randomizing pitch/rate within `±10%` on repeated hits/steps so audio stays punchy without ear fatigue.

## 2. 2D Action RPG Reference Principles

| Reference | Technique to Apply |
| --- | --- |
| **Dead Cells** | Multi-hue crisp slash arcs, snappy short hitstop, directional sparks matching cut angle, strong actor-vs-background contrast |
| **Hades** | Lower-contrast muted backdrops during heavy combat/bosses so additive FX & telegraphs pop instantly; unmistakable ground warning zones |
| **Hollow Knight** | Solid hit-ring flash at exact impact point, recoil knockback impulse, dust kicking opposite the strike |
| **MapleStory / Sea of Stars** | Multi-stage layered skills (summon circle → energy pillar → chained bursts); slight backdrop dim during ultimates |

## 3. Living Creeps & Articulated Motion (No "Statue" Enemies)

- **Unified Spring Motion Rig (`rpg-game/js/combat/enemyMotion.js`):** Single source of truth for procedural transforms so AI and `spriteDrawer.js` never double-breathe or clobber hit squashes:
  - Damped harmonic spring (`springScaleX/Y`, `springVelX/Y`) that absorbs external `scaleX/Y` impulses from `damageTarget` / landings.
  - Hitbox-safe `visualOffsetX/Y`, feet-anchored dynamic skew `visualShearX`, `tiltAngle`, smooth 2.5D card-flip `facingScale`, and `opacity` + `deathProgress` animations (always render dying enemies/bosses until `opacity <= 0.01`, hiding HP bars once `dead`).
- **Articulated 2D Cutout Rigs (`rpg-game/js/world/enemyRigDrawer.js`):** Slice the LRU-cached outlined watercolor sprite (`getOutlinedSprite`) into overlapping anatomical parts with **socket-only dark joint ovals** (never full-limb ghost silhouettes behind swinging weapons/arms/wings!):
  - **Flyers — Wasp (`amber-wasp`):** Independently flapping translucent back & front wings + wings swept back during real **swoop-down dash-sting** dives (`swoopSting: true`, coil up → lock target → diagonal dive with nose-down pitch & afterimages → sting sparks → smooth pull-up).
  - **Flyers — Lantern Wraith (`lantern-wraith` + `lantern-wraith-flap.webp`):** True 2-frame hand-painted silk ribbon alternation + swoop-lunge orb fire.
  - **Walkers / Brutes / Hoppers / Chargers:** Thorn Imp (stepping legs + swinging/overhead club), Dune Beetle (5-group alternating tripod scuttle + charge afterimages), Stone Snail (heavy stepping legs + gentle shell rock), Moss Slime (elastic teardrop bounce even in `wander`).
  - **Bosses:** Oak Guardian (stepping root legs, leaf cloak sway, swinging/raising outer arm), Crimson Oni (striding legs, billowing cape, hand-grip-pivoted glaive), Dune Colossus (stomping stone legs, spinning sun halo, fluttering cape, giant fist), Lantern Dragon (14-strip continuous serpentine spine wave from head to tail).
- **5-State Finite State Machine (`rpg-game/js/combat/creepAI.js`):**
  1. `wander`: Roam small radius around `homeX` (hoppers bounce, turrets sway & hop periodically).
  2. `alert`: Player enters aggro range → pop `!` icon overhead, play short alert ping, perform 1 surprised jump before chasing.
  3. `chase`: Move toward player with **separation force**; turrets actively weave/reposition instead of rooting in place.
  4. `telegraph` & `attack`: Windup pose + ground telegraph → strike/charge/fire/swoop-sting with recoil kickback → brief recovery cooldown.
  5. `hurt` & `death`: Knockback + 2–4 frame pure-white silhouette flash + horizontal hitshake; on defeat play hop-tilt-flatten death arc + multi-layer burst + rising smoke + bouncing loot orbs.

### Enemy Readability & Inked Watercolor Contrast (`rpg-game/js/world/enemyVisuals.js`)
- **Always-Visible Overhead HP Bars:** Render an overhead HP bar on every live enemy **and** boss even at 100% HP (`hp > 0 && maxHp > 0`), framed with dark ink, a delayed cream-gold damage trail (`_hpTrail`), top sheen, and a `50%` Phase-2 notch tick on bosses. Position `!` alert badges and stagger stars cleanly **above** the HP bar so they never overlap.
- **Hand-Inked Dark Contours (No Loud Red Wash):** Separate watercolor enemies from matching backgrounds using an **LRU-cached padded offscreen sprite** (`getOutlinedSprite` / `drawOutlinedContain`) with a thin dark-charcoal contour (`#1d1418`, `~2.0px` creeps / `~2.6px` bosses) and a gentle value adjustment (`contrast(1.15) saturate(1.02) brightness(0.86)`).
  - **Avoid** thick solid-red outlines, heavy red glow blobs, or neon saturation boosts on idle/normal enemies — they wash out the hand-painted art.
  - Reserve a **subtle warm-amber inner rim & low-alpha glow** strictly for `windup`/`telegraph` states, and a **soft magenta rim** for Boss Phase 2.
  - Ground every enemy with a subtle dark contact ring (`rgba(20,12,16,0.5)` + muted `rgba(186,72,74,0.44)` hairline), keeping all rings strictly planted at `groundY = ry + (entity.y || 0)` during jumps/swoops and scaling shadows down with altitude. Keep the heroine and peaceful NPCs **un-outlined**.
  - Keep biome `tint`/`filter` values in `enemiesData.js` harmonious and low-saturation.
- **Subtle Combat Backdrop Separation:** Apply a light cool-dark atmospheric veil (`0.06` when creeps are alive, `0.14` during bosses) in `worldRenderer.js`.
- **Asset Path Hygiene:** Always reference full `assets/...` relative paths in `rpg-game/js/data/` (`worldStages.js`, `stageVariants.js`, `enemiesData.js`).
- **Afterimage Sizing & Orientation:** Always pass `{ isEnemy: true, w, h, src }` when spawning enemy/boss afterimages so `fxRuntime.js` uses actual sprite dimensions and left-facing orientation (never hero defaults).

## 4. Boss Presence & Combat Rhythm

- **Never Frozen Like a Statue:**
  - **Ground Bosses:** Feet stay planted during breathing (torso heave + shear, never floating PNG cutouts!). Purposeful stomp gait, dust puffs, and micro-screen rumble while moving; tactical pacing/back-step in `approach` even at close range.
  - **Dragon Bosses (`FLYING_BOSS_IDS`):** Serpentine spine wave, figure-8 hover glide, velocity bank tilt, and swooping dives.
- **Intro & Choreography:** Dramatic drop/swoop-in landing dust → coil crouch → towering roar stretch with shockwave while Boss HP bar fills `0% → 100%`. Distinct anticipation/active poses for `slam`, `charge`, `barrage` (per-volley recoil kickback!), `summon`, `meteor`, `leap`, and `teleport` (vertical warp squeeze + true `opacity` fade).
- **Ground Telegraphs (`0.55–1.0s`):** Translucent circle/line expanding smoothly from center → edge.
- **Phase 2 Transition (`50% HP`):** `1.5s` invulnerable levitating tremble power-up, outward pushback shockwave, aura shift, shorter cooldowns, and denser combos.
- **Stagger & Recovery:** Dizzy side-to-side wobble when staggered; tired heavy panting slump during heavy recovery windows (`Hở đòn` / `Open`).

## 5. Difficulty Modes & 24-Stage Variety

- **4 Difficulty Tiers (`DIFFICULTIES` in `rpgConfig.js`, persisted in `localStorage`):** `calm` (Gentle), `normal` (Balanced), `hard` (Hard: `+45%` loot, extra minions, bonus boss barrage wave), `nightmare` (Nightmare: `+100%` loot, fast telegraphs/projectiles, minimal HP regen). Always scale enemy `atk`/`def` directly from `ENEMY_TYPES[typeId]` base stats (never divide by `enemyHpMult`).
- **24 Interleaved Stages (`rpg-game/js/data/stageVariants.js`):** Combine the 11 base biomes (`worldStages.js`) × `time` (`dawn`/`sunset`/`night`) × `weather` (`clear`/`rain`/`windy`/`mist`) with strictly ascending `recommendedLevel: 1..24`. Always read **`stage.biome || stage.id`** (never raw `stage.id`) for `SKY_THEMES`, terrain height/slope, water rendering, and footstep audio!
- **UI & Pause Hygiene:** Render difficulty selector & time/weather stage badges via `rpg-game/js/ui/rpgMapModal.js`. Wire `main.js` map button/hotkey to `engine.openMapModal()` so gameplay properly pauses while browsing the map. Keep shrine interact hotkey copy aligned with `KeyF`.

## 6. Verification Before Finishing

- Keep every file focused and under the `850`-line soft ceiling (`1,000` hard limit).
- Run `node --check` on every changed `.js` file under `rpg-game/`.
- Verify zero missing asset paths referenced in `worldStages.js`, `stageVariants.js`, and `enemiesData.js`.
- Run `npm run build` and verify zero build errors.
- Capture and inspect mid-action frames + a live rig pose showcase sheet (`rig_showcase.png`) in headless Chrome (`1280×720` and `390×844`) verifying `CONSOLE_ERRORS: 0`, zero asset `404`s, zero white joint gaps or ghost weapon silhouettes, visible flapping wings & swoop dives, living bosses, crisp dark-ink outlines, always-visible HP bars, difficulty selector, and 24-stage map.
