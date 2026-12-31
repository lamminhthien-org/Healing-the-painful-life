# 22 — Living World, Weather System & Contextual Stories Plan

**Timestamp:** 2026-12-31 13:38

## Audit of Current Game
- **Strengths:** 4 cohesive biomes (`meadow`, `desert`, `snow`, `autumn`), smooth SVG-curved rolling terrain, 3 times of day (`dawn`, `sunset`, `night`) with gradient crossfades, 12 real free music tracks + per-biome SFX, bilingual VI/EN support, auto-walk with time/biome cycling, breathing orb, and private thought release.
- **Gaps identified:**
  1. **Static foliage & world motion:** Trees, bushes, and flowers stand completely still even when wind or weather should animate them.
  2. **No weather system:** Only particles tied to biome exist; players cannot experience gentle rain, lively wind, drifting mist, or clear calm skies.
  3. **Limited, context-blind dialogue:** Signposts vary only by biome; companion/ambient whispers do not adapt to weather (`clear`, `rain`, `windy`, `mist`), time of day (`dawn`, `sunset`, `night`), or setting (`meadow`, `desert`, `snow`, `autumn`), and there are no short comforting stories.
  4. **Sky life:** Upper sky feels slightly quiet during daylight; adding minimal drifting birds adds depth and life without clutter.

## Design Plan
1. **Weather System (`data-weather` on `<html>`):**
   - 4 states: `clear` (Quang), `rain` (Mưa nhẹ), `windy` (Gió lá), `mist` (Sương mù).
   - Compact glassmorphism **Weather pill selector** in the HUD (responsive & non-clipping on desktop and mobile).
   - **Auto-walk integration:** Occasionally drift weather gently during long auto-walk journeys while letting manual selection override.
2. **GPU-Composited Living Animations (Zero `<canvas>`, respects `prefers-reduced-motion`):**
   - **Foliage sway:** Apply gentle `transform-origin: bottom center` CSS sway animations to trees, far trees, bushes, and flowers with staggered phase offsets. Amplitude and speed respond dynamically to `data-weather`.
   - **Rain layer:** Diagonal drifting raindrops + soft ground ripple hints + cooler atmosphere & softer god rays.
   - **Wind layer:** Translucent sweeping wind ribbons/gust streaks + tilted drifting particles and faster cloud drift.
   - **Mist layer:** Soft layered drifting fog bands across the mid and near horizon.
   - **Ambient sky birds:** Minimal gliding bird silhouettes high in the sky during `clear` and `windy` (`dawn` / `sunset`).
3. **Contextual Quotes & Short Stories (VI / EN):**
   - Expand `I18N` with curated pools keyed by:
     - **Weather** (`clear`, `rain`, `windy`, `mist`)
     - **Time of day** (`dawn`, `sunset`, `night`)
     - **Biome** (`meadow`, `desert`, `snow`, `autumn`)
   - Add **Short Stories** (2–3 poetic calming sentences each with a gentle title) matched to weather, time of day, and biome.
   - Surface them in two ways:
     - **Ambient whispers & signposts** rotate intelligently across biome + time + weather context (no immediate repeats).
     - **Compact "Chuyện ngắn / Story" popover** (discreet top-HUD pill) showing a context-matched short story for the current **Biome × Time × Weather**, with a "Câu chuyện khác / Another story" button and live VI ↔ EN switching.
4. **Verification & Delivery:**
   - Syntax-check `app.js`, run headless Chromium checks across multiple biome/time/weather combinations and mobile viewport (`390×844`), verify zero console/network errors.
   - Refresh `docs/screenshots/*.png` (including rain/wind/mist scenes) and update `README.md`.
   - Update `context/` journal logs and push only intended files (leave untracked `antigravity-token-usage-tracker/` untouched).
