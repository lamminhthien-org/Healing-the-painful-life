# 23 — Living World, Weather System & Contextual Stories QA Log

**Timestamp:** 2026-12-31 13:41

## Changes Implemented
- **Weather System (`data-weather`):** Added `clear`, `rain`, `windy`, and `mist` weather selector dock alongside the biome switcher in `index.html`, styled in `styles.css`, and wired in `app.js`.
- **Living Animations (zero `<canvas>`, GPU-composited):**
  - Staggered CSS wind sway (`--sway-dur`, `--sway-delay`) on all trees, bushes, and flowers reacting to weather (`clear`, `rain`, `windy`, `mist`).
  - Slanted falling raindrops + ground rain ripple flashes + cooler sky mood & softer god rays in `rain`.
  - Sweeping translucent wind ribbons + faster cloud & particle drift in `windy`.
  - Layered soft drifting fog wisps across the horizon in `mist`.
  - Minimal gliding sky bird silhouettes during clear & windy daytime.
  - Graceful reduced-motion fallbacks (`@media (prefers-reduced-motion: reduce)`) so rain/wind/birds remain softly visible instead of stacking at `0,0` or staying offscreen.
- **Contextual Quotes & Short Stories (VI & EN):**
  - Added `weatherQuotes`, `timeQuotes`, and `stories` (`weather`, `time`, `biome`) pools in `I18N.vi` and `I18N.en`.
  - Added `panel-story` (`Chuyện ngắn bên đường` / `A quiet story`) popover with context badge (`Biome · Time · Weather`) and `Câu chuyện khác / Another story` cycling.
  - Upgraded ambient whisper rotation to cycle across weather, time of day, biome, and general calm lines, updating live on `VI ↔ EN` switch.
- **HUD Layout Polish:** Moved `.key-hint` cleanly above `.dock-stack` on desktop (`1280×720`) so it never overlaps the biome/weather docks.

## Verification Results
- `node --check app.js`: **PASS** (zero syntax errors).
- Headless Chromium (`1280×720` desktop & `390×844` mobile, `prefers-reduced-motion: no-preference`):
  - **Console / Runtime errors:** `0`.
  - **Desktop layout (`1280×720`):** `hintBottom: 658`, `dockTop: 670`, `hintOverlapDock: false`.
  - **Mobile layout (`390×844`):** `hudBottom: 139`, `dockTop: 154`, `dockBottom: 217`, `dockOverlapHud: false`, `overflowX: false`.
  - **Live VI ↔ EN check on open Story card:**
    - VI: `Sa mạc · Hoàng hôn · Gió lá` — `Cành cây mềm dẻo` (`Gió lá`)
    - EN: `Desert · Sunset · Windy` — `Flexible Branches` (`Windy`)
  - **Network check:** `0` asset 404s (the `net::ERR_ABORTED` entries occurred only when rapid biome switching canceled the previous streaming audio track).
- **Bugs caught & fixed during visual QA:**
  1. `.key-hint` overlapped the left edge of `.biome-dock` at `1280×720` → repositioned centered above `.dock-stack`.
  2. Under `prefers-reduced-motion: reduce`, `.sky-bird` piled at `left: 0` and `.rain-drop` stayed hidden offscreen → added static fallback coordinates so reduced-motion still renders cleanly.

## Screenshots Refreshed
- `docs/screenshots/meadow-dawn.png` (Clear + soaring birds)
- `docs/screenshots/meadow-rain.png` (Rain + ripples + rain quote bubble)
- `docs/screenshots/desert-sunset.png` (Windy + open Short Story popover)
- `docs/screenshots/snow-night.png` (Night + drifting mist)
- `docs/screenshots/autumn-sunset.png` (Windy + falling leaves + wind ribbons)
- `docs/screenshots/mobile-view.png` (390×844 mobile · Autumn · Sunset · Rain)
