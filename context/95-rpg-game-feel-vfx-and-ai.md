# 95 — RPG Game Feel, 3-Phase VFX, Living Creep FSM & Boss Rhythm

**Date:** 2027-01-02 22:55 (+07)

## Summary

Saved the complete combat polish blueprint as a reusable project skill (`.agents/skills/rpg-game-feel-and-vfx/SKILL.md`) and implemented all 3 rollout batches across `rpg-game/` in parallel via 3 specialized agents working on disjoint file sets:

1. **Skill Created**: `.agents/skills/rpg-game-feel-and-vfx/SKILL.md` — encodes 3-phase skill VFX, White Core + Additive Blending, multi-layer explosions, trails, Hitstop, directional screen shake, white silhouette hit flash, parabolic damage numbers, multi-layer `±10%` pitch-jittered audio, 2D game reference principles (Dead Cells, Hades, Hollow Knight, MapleStory / Sea of Stars), 5-state Creep FSM with Separation & procedural motion, and Boss combat rhythm / telegraphs / Phase 2 transitions.
2. **VFX & Audio (`vfxPresets.js` [new], `fxRuntime.js`, `rpgAudio.js`)**:
   - Extracted 4 reusable emitter presets (`sparks`, `smoke`, `shockwave`, `slashArc`) plus Phase 1/3 builders (`spawnCharge`, `spawnScorch`, `spawnAsh`, `spawnSmoke`, `spawnExplosion`, `spawnDeathBurst`).
   - Enforced White Core `#ffffff` + `globalCompositeOperation = 'lighter'` additive blending and true parabolic gravity trajectories for damage numbers (`1.5×` Crit `!` with gold-to-crimson gradient).
   - Added `pitchJitter(±10%)` and layered audio cues (`playCharge`, `playExplosion`, `playAlert`, `playBossTeleport`, `playBossPhase2`, enhanced `playHit` sub-bass + crackle + crit chime).
3. **Combat, Creep FSM & Boss AI (`entities.js`, `skills.js`, `creepAI.js` [new], `bossAI.js`)**:
   - Upgraded all 5 skills (`slash`, `bolt`, `tempest`, `sanctuary`, `judgment`) + `airSlam` into clear 3-phase Anticipation → Impact → Aftermath sequences with Hitstop and directional screen shake.
   - Extracted `creepAI.js` implementing the 5-state FSM (`wander` → `alert` `!` + hop → `chase` + Separation → `telegraph`/`attack` → `hurt`/`death` burst) and `randomOffset`-seeded procedural motion (breathing squash/stretch, flyer bob/bank, hopper launch/land, walker waddle + foot dust).
   - Upgraded `bossAI.js` with `1.35s` invulnerable intro roar (`introProgress`), ambient Phase 1/2 aura particles, `teleport` tactical reposition pattern, `0.7–1.05s` center→edge ground telegraphs, `1.5–1.8s` recovery windows, and `1.5s` invulnerable Phase 2 transition at `50% HP` with outward pushback shockwave and denser combos.
4. **Renderer, Sprite Polish, HUD & Engine Integration (`spriteDrawer.js`, `worldRenderer.js`, `rpgHud.js`, `rpg.css`, `gameEngine.js`)**:
   - Added LRU-cached pure-white silhouette hit flash (`source-in` offscreen buffer, 2–4 frames) for player, enemies, and bosses.
   - Added popping `!` alert badge, pulsing red telegraph aura, creature `tiltAngle`, Boss recovery slump, and projectile glowing tapered ribbon trails (vivid `source-over` outer aura + additive mid + razor-sharp white core).
   - Added directional camera shake (`shakeX`/`shakeY`), gentle Hades-style boss combat contrast dim (`0.12`), Boss HP bar `0→100%` intro fill shimmer, Phase 2 crimson/violet glow, and `Hở đòn` / `Open` recovery tag.
   - Fixed banner field mismatch (`banner.text || banner.title`, `banner.kind || banner.tone`), double `hitFlashFrames` decrement bug, and `ĐỢT 2/2` wave pill off-by-one bug.

## Verification

- `node --check` passed on every `.js` file under `rpg-game/js/`.
- Line counts: every file under the **850-line soft ceiling** (largest: `rpgHud.js` at `790` lines, `spriteDrawer.js` at `747` lines).
- `npm run build` succeeded cleanly (`dist/index.html` + `dist/game.html`, `1.15s`).
- Headless Chrome QA (`qa-rpg.mjs`, desktop `1280×720` + mobile `390×844` on both `index.html` and `game.html`):
  - `CONSOLE_ERRORS: 0`, `FAILED_HTTP: 0`, zero horizontal overflow (`scrollW === innerW`).
  - Visually inspected v1 & v2 mid-action frames: Wave `ĐỢT 1/2` pill matching banner, `!` alert icon on slime, sleek tapered converging runes on Tempest Phase 1, vivid jewel-toned cyan ribbon trail on Bolt Phase 2, dramatic backdrop dim + violet celestial pillar + white-core shockwave explosion + floating damage numbers on Judgment, and clean mobile `390×844` controls.
