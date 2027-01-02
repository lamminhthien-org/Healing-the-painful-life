# 94 — RPG Movement, Jump, Dash & Skill FX Animation Audit & Polish

**Date:** 2027-01-02 22:28 (+07)

## Issues Caught in Frame-by-Frame Headless Chrome Audit (`anim-shots/`)

Inspected 11 mid-action frames (`idle`, `run-a`, `run-b`, `jump-air`, `dash`, `slash-1`, `bolt`, `tempest`, `sanctuary`, `judgment`, `slash-left`):

1. **Static idle pose while running & jumping**: `hero-idle.webp` was reused across idle, run, and jump states.
   - **Fix**: Generated 3 reference-locked matching watercolor poses via Agent Sprite Forge `route_media.py image --route codex-cli --reference hero-idle/generated.png`:
     - `public/assets/rpg/characters/hero-run-1.webp` (`380×261`, `28 KB`)
     - `public/assets/rpg/characters/hero-run-2.webp` (`377×380`, `35 KB`)
     - `public/assets/rpg/characters/hero-jump.webp` (`380×379`, `32 KB`)
   - Wired into `rpgConfig.js`, `assetLoader.js`, and `spriteDrawer.js` (`stridePhase`-driven alternation, air pitch tilt from `vy`).
2. **Old Peaceful Walk sprite leaking into dash afterimages**: `fxRuntime.js` hardcoded `player-body.webp` / `player-body-rain.webp` for dash ghosts.
   - **Fix**: `skills.js` `spawnAfterimage()` now passes the exact active RPG hero pose (`hero-attack`, `hero-jump`, `hero-run-1/2`, `hero-rain`, `hero-idle`) and `fxRuntime.js` matches its exact draw dimensions.
3. **Cooldown digits overlapping skill SVG icons**: In `rpg.css`, icons stayed opaque behind cooldown numbers (`4.3`, `8.3`, `14`).
   - **Fix**: Dim `.rpg-skill-btn.is-cooldown .rpg-svg` to `opacity: 0.22`.
4. **Painted Tempest cyclone & Sanctuary golden lotus mandala rarely triggered**: `fxRuntime.js` checked literal hex substrings instead of an explicit ring sprite flag.
   - **Fix**: Added explicit `fxSprite: 'tempestVortex' | 'sanctuarySeal'` on `spawnRing()` in `skills.js` and rendered both cleanly in `fxRuntime.js`.
5. **Overlapping `+HP` / `+MP` floating text**: Staggered `+MP` upward (`y + 148`, `x + 18`) in `gameEngine.js`.
6. **Meadow parallax plate vertical seam**: Mirrored alternating tiles (`scale(-1, 1)`) in `worldRenderer.js` `drawParallaxPlate()`.

## Verification

- `node --check` passed on all 7 modified JS files.
- `npm run build` succeeded in `942ms`.
- Re-captured all 11 frames (`anim-shots-v2/`) and visually inspected `run-a`, `run-b`, `jump-air`, `dash`, `slash-1`, `tempest`, `sanctuary`, and `slash-left`: alternating run stride, airborne leap, matching RPG dash afterimages, left/right ink-brush slashes, swirling emerald tempest vortex, glowing golden lotus mandala, readable cooldown timers, staggered floating text, and seamless mirrored parallax background all confirmed clean.
