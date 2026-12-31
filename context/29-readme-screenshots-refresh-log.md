# 29 — README Screenshots Refresh Log

**Timestamp:** 2026-12-31 14:48

## Context & Goal

The user reported that several images in `README.md` looked outdated and asked to refresh them with up-to-date screenshots from the current app.

After the previous screenshot refresh (`f42eb39`), the repository received major visual updates:
- Icon-first minimal HUD and unified responsive bottom dock (`7d62aed`)
- Single-layer HTML5 Canvas 2D world renderer (`3adaae5`)
- Removed boxy top clip edge and tile seam on `bg-forest` (`87415a7`)
- Faded top edge of desert and autumn `bg-far` parallax strips (`8ee23bf`)
- Always-animated ambient weather/critters/foliage (`0d7650f`) and auto-walk weather randomization (`7407a7b`)

## Screenshots Updated (`docs/screenshots/`)

Captured live from `http://127.0.0.1:8765/` via Orca's built-in browser:

| File | Viewport | State |
| --- | --- | --- |
| `meadow-dawn.png` | `1280×720` | Meadow · Dawn · Clear |
| `meadow-rain.png` | `1280×720` | Meadow · Dawn · Rain (toast faded) |
| `desert-sunset.png` | `1280×720` | Desert · Sunset · Windy (weather whisper) |
| `snow-night.png` | `1280×720` | Snow · Night · Mist (weather whisper) |
| `autumn-sunset.png` | `1280×720` | Autumn · Sunset · Windy (weather whisper) |
| `mobile-view.png` | `390×844` (2× mobile) | Autumn · Sunset · Rain with touch controls & unified icon dock |
| `emotions-sheet.png` | `1200×340` | 5-card mood strip composited directly from `#world-canvas` |

## Observations & Follow-Up Notes (Out of Scope)

1. **`emotions-sheet.png` / Canvas 2D emotion FX**: The player emotion FX overlays (sparkles, sigh drop, angry cross-pop, teardrops) and mood color tints from the previous DOM renderer were not yet ported into `canvas-renderer.js`. Switching moods updates the Mood popover label and reason text, while the canvas traveler sprite stays visually identical across moods. The refreshed `emotions-sheet.png` reflects the actual current live render accurately.
2. **`README.md` text**: Left untouched to keep the diff scoped to image updates. Two minor lines are now outdated:
   - `Architecture Highlights` still states **"Zero `<canvas>`"** (app now uses HTML5 Canvas 2D via `canvas-renderer.js`).
   - `Desert · Sunset · Windy (Short Story)` caption mentions the Short Story card, while the refreshed screenshot shows the ambient weather whisper.

## Verification

- Visually inspected every refreshed PNG in `docs/screenshots/` via `read_file`.
- Confirmed zero boxy clip edges on `bg-forest` and smooth faded edges on `desert` / `autumn` parallax strips.
- Confirmed the new icon-first minimal HUD and unified dock render cleanly on both desktop (`1280×720`) and mobile (`390×844`).
- Note: Existing untracked directory `antigravity-token-usage-tracker/` was left untouched.
