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

## 3. Living Creeps (No "Statue" Enemies)

- **Continuous Procedural Idle & Locomotion** (seeded with unique `randomOffset` per unit so crowds never bob in unison):
  - **Idle Breathing:** Squash & stretch `3–6%` via `sin(time + randomOffset)`.
  - **Flyers:** Smooth Y bobbing + velocity bank tilt.
  - **Slimes / Hoppers:** Squish down before hop, stretch upward on launch, squash on landing.
  - **Walkers / Brutes / Chargers:** Subtle left/right waddle `tiltAngle` while moving + small footstep dust puffs.
- **5-State Finite State Machine (`rpg-game/js/combat/creepAI.js`):**
  1. `wander`: Roam small radius around `homeX` for `2–3s`, pause `1–2s`, flip X facing direction.
  2. `alert`: Player enters aggro range → pop `!` icon overhead, play short alert ping, perform 1 small hop before chasing.
  3. `chase`: Move toward player with gentle **separation force** so creeps never stack onto the exact same coordinate.
  4. `telegraph` & `attack`: Halt `0.35–0.5s` to wind up (squash back, subtle warm-amber rim/glow, ground telegraph) → strike or shoot → brief recovery cooldown.
  5. `hurt` & `death`: Knockback + 2–3 frame pure-white silhouette flash on hit; on defeat trigger multi-layer burst + rising smoke + bouncing loot orbs instead of disappearing abruptly.

### Enemy Readability & Inked Watercolor Contrast (`rpg-game/js/world/enemyVisuals.js`)
- **Always-Visible Overhead HP Bars:** Render an overhead HP bar on every live enemy **and** boss even at 100% HP (`hp > 0 && maxHp > 0`), framed with dark ink, a delayed cream-gold damage trail (`_hpTrail`), top sheen, and a `50%` Phase-2 notch tick on bosses. Position `!` alert badges and stagger stars cleanly **above** the HP bar so they never overlap.
- **Hand-Inked Dark Contours (No Loud Red Wash):** Separate watercolor enemies from matching backgrounds using an **LRU-cached padded offscreen sprite** (`drawOutlinedContain`) with a thin dark-charcoal contour (`#1d1418`, `~2.0px` creeps / `~2.6px` bosses) and a gentle value adjustment (`contrast(1.15) saturate(1.02) brightness(0.86)`).
  - **Avoid** thick solid-red outlines, heavy red glow blobs, or neon saturation boosts on idle/normal enemies — they wash out the hand-painted art.
  - Reserve a **subtle warm-amber inner rim & low-alpha glow** strictly for `windup`/`telegraph` states, and a **soft magenta rim** for Boss Phase 2.
  - Ground every enemy with a subtle dark contact ring (`rgba(20,12,16,0.5)` + muted `rgba(186,72,74,0.44)` hairline); keep the heroine and peaceful NPCs **un-outlined** for instant figure-ground clarity.
  - Keep biome `tint`/`filter` values in `enemiesData.js` harmonious and low-saturation (e.g. cool smoky indigo `saturate(0.68)` rather than harsh neon magenta) so enemies never clash with the scenery.
- **Subtle Combat Backdrop Separation:** Apply a light cool-dark atmospheric veil (`0.06` when creeps are alive, `0.14` during bosses) in `worldRenderer.js` so actors, outlines, and additive FX pop without darkening the scenery harshly.
- **Asset Path Hygiene:** Always reference full `assets/...` relative paths in `rpg-game/js/data/` (`worldStages.js`, `enemiesData.js`), including `leafEffect` entries like `assets/effects/butterfly.svg` (never bare filenames).

## 4. Boss Presence & Combat Rhythm

- **Presence & Intro:**
  - Deeper, slower breathing cycle with continuous drifting aura embers/smoke matching Phase color.
  - On spawn: short camera focus/lock + roar + expanding shockwave + screen shake while the Boss HP bar fills `0% → 100%`.
- **Alternating Patterns (3–4+ distinct behaviors):**
  - **Close Pressure:** Dash/Charge leaving afterimage ghosts, or Jump-Slam creating an AoE shockwave + scorch aftermath.
  - **Ranged / Area Control:** Fan fireball volley with ribbon trails, meteor rain, or chasing flame pillars.
  - **Tactical Reposition:** Smoke-burst teleport away/behind after heavy chains.
  - **Recovery Window (`1.5–2.0s`):** Visible pause after major combos to reward dodging and invite counter-attacks.
- **Ground Telegraphs (`0.6–1.0s`):** Translucent red circle/rectangle on the ground with a darker inner fill expanding smoothly from center → edge; damage triggers right when the fill reaches `100%`.
- **Phase 2 Transition (`50% HP`):** `1.5s` invulnerable power-up, outward pushback shockwave, aura shifts (e.g. warm orange → blazing crimson/violet), shorter cooldowns, and denser/new attack combos.

## 5. Rollout Order & Verification

1. **Batch 1 — Instant Life & Hit Weight:** `sin(t + randomOffset)` breathing + facing flip for creeps/bosses; pure-white Hit Flash, Knockback, Directional Screen Shake, parabolic Damage Numbers.
2. **Batch 2 — Explosion VFX & Audio:** Additive Particle Emitter with 4 reusable presets (`sparks`, `smoke`, `shockwave`, `slashArc`), 3-phase skills, scorch/ash aftermath, Hitstop, multi-layer `±10%` pitch-jittered audio.
3. **Batch 3 — AI & Boss Rhythm:** 5-state Creep FSM with Separation & `!` alert; Boss intro fill, 4+ patterns with expanding center→edge ground telegraphs, recovery windows, and `50% HP` Phase 2 shift.

Before finishing changes:
- Keep every file focused and under the `850`-line soft ceiling (`1,000` hard limit).
- Run `node --check` on every changed `.js` file under `rpg-game/`.
- Run `npm run build` and verify zero build errors.
- Capture and inspect mid-action frames in headless Chrome (`1280×720` and `390×844`) verifying zero console errors, zero `404`s, visible white-core additive VFX, living creeps, clean dark-ink outlines (no red glow wash over watercolor sprites), always-visible non-overlapping overhead HP bars, telegraphs, and boss bar fill.
