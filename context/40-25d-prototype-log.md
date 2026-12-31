# 2.5D Sonic Rivals-Inspired View Prototype Log

## 2026-12-31 16:50

### Goal
Preserve the existing 2D side-scrolling view unchanged while adding a toggleable **2.5D prototype** inspired by *Sonic Rivals*' camera framing and depth — maximizing code and asset reuse across both modes.

### Architecture & Design Rationale
- **Isolated extension (`view-25d.js`)**: Instead of duplicating `canvas-renderer.js` or migrating to Three.js prematurely, all 2.5D-specific camera math and rendering live inside a single standalone module (`window.createView25D()`).
- **100% asset reuse**: Reuses every existing 2D CC0 sprite (`midProps` for the deeper Z-lane and fast-scrolling foreground framing silhouettes), terrain `groundPat` texture (cliff face), theme palettes, physics, audio, and UI from the 2D version. Zero external dependencies, zero build step.
- **Zero regression for 2D**: When `viewMode === '2d'` (default), `canvas-renderer.js` executes the exact original 2D code path.

### Files Added / Modified
- **[view-25d.js](../view-25d.js)** *(new)*:
  - `updateCamera()` & `applyCameraTransform()`: Smooth dynamic zoom (slight pull-back on jog/jump, cozy zoom-in on rest), directional look-ahead, gentle slope tilt (clamped to `±1.25°` for calm pacing), and subtle airborne lift.
  - `drawMidPropsBackLayer()`: Renders a deeper Z-lane (`0.88×` parallax, `0.76×` scale, atmospheric opacity) reusing `midProps`.
  - `drawRibbonTerrain()`: Renders a 3/4 oblique 3D ribbon track with a perspective top walking plane, worn center footpath, soft receding Z-depth lines, horizon rim lip, beveled overhang, and vertically shaded front cliff reusing `groundPat`.
  - `drawLedge3D()`: Extruded 3D beveled floating ledges with perspective side faces and projected drop shadow on the track below.
  - `drawForegroundLayer()` & `drawDepthOverlay()`: Fast-scrolling (`1.42×`) foreground bush/flower framing silhouettes and soft bottom AO band.
- **[canvas-renderer.js](../canvas-renderer.js)**: Added minimal `is25D` branch hooks calling `view25d` for camera transform, back Z-lane, ribbon terrain, 3D ledges, foreground layer, and shifted `midProps` base `bottomY` by `-20px` in 2.5D so tree trunks sit grounded on the upper deck edge.
- **[index.html](../index.html)**: Added `#btn-view-mode` (`2D` / `2.5D`) in `.hud-right` and loaded `view-25d.js?v=20261231a` before `canvas-renderer.js?v=20261231x`.
- **[styles.css](../styles.css)**: Added active pill styling for `#btn-view-mode[aria-pressed="true"]`.
- **[app.js](../app.js)**: Added `state.viewMode` (persisted in `localStorage` under `peacefulWalkViewMode`), `syncViewModeBtn()`, click toggle with mist veil transition, `viewModeTitle` VI/EN i18n strings, and passed `viewMode` + `playerVx` to `canvasRenderer.render()`.

### Verification
- `node --check view-25d.js && node --check canvas-renderer.js && node --check app.js` → **PASS**.
- Headless Google Chrome (`1280×720`, CDP script):
  - **2D mode**: Unchanged visual appearance, **0** console/runtime errors.
  - **Toggle to 2.5D mode**: `TOGGLE_RESULT: {"viewMode":"25d","btnLabel":"2.5D","pressed":"true"}`, **0** console/runtime errors.
  - Visual polish pass after inspecting initial screenshot: softened perspective lines (`alpha` 0.34 → 0.16), tuned meadow ribbon deck green/lip contrast, and raised `midProps` base `bottomY` by `-20px` in 2.5D so trunks sit cleanly on the rear shoulder of the top deck.
  - Final screenshot confirmed `#btn-view-mode` active green pill, 3/4 ribbon terrain, back Z-lane trees, foreground bushes, and all 2D sprites crisp and grounded.

## 2026-12-31 16:56 — Orca Browser Playtest & Fixes

### Issues Found & Fixed
1. **Semi-transparent top deck (glass-bridge glitch)**: In `drawRibbonTerrain()`, `deckGrad` started from `palette.backRim` (an `rgba` color with alpha `0.46–0.85`), letting tree trunks show faintly through the top walking surface.
   - **Fix**: Added opaque solid hex `deckTop` colors for all 8 biomes in `RIBBON_PALETTES`, kept `backRim` strictly for the rear horizon stroke, raised `midProps` offset to `-30px` in 2.5D, and `backDepthY` to `44` so the Z-lanes separate cleanly behind the solid deck.
2. **Mobile `#btn-view-mode` collapsed label**: At `390×844`, the existing mobile `.hud-right > .pill-btn` rule shrank `#btn-view-mode` to `34px` wide and risked clipping/hiding the `2.5D` label.
   - **Fix**: Added explicit `#btn-view-mode` sizing (`width: auto !important; min-width: 44px; padding-inline: 10px;`) and `#btn-view-mode .btn-label { display: inline !important; }`.

### Re-Verification in Orca Browser
- Desktop (`desert`, `night`, `2.5D`, auto-walk): **0** console errors; solid opaque ribbon deck, grounded palm trees behind the ridge, crisp perspective lines, foreground silhouettes, `2.5D` pill active and persisted across reload (`localStorage`).
- Mobile (`390×844`): **0** console errors; `overflowX: false`, `#btn-view-mode` width `44px` (`right: 224`) with clean `5px` gap before `#btn-autowalk` (`left: 229`).
- Bumped cache-bust versions in `index.html`: `view-25d.js?v=20261231b`, `canvas-renderer.js?v=20261231y`, `app.js?v=20261231y`.

## 2026-12-31 16:59 — Floating Palm Tree Fix & Sonic Rivals Reference Notes

### Root Cause of Floating Trees / Palm Trees
- `drawMidPropsBackLayer()` in `view-25d.js` scrolled the back Z-lane at `backParallax = 0.88`, placing each prop at screen `sx`, but sampled `getBlockHeightAt(shiftedX, biome)` instead of the actual terrain height underneath `sx` — causing palm trees above valleys to float in mid-air.
- **Fix**: Sample terrain at `const terrainX = camX + (sx - anchorX)` and tuck the base `8px` below the rear lip (`groundYHere - DECK_BACK_OFFSET + 8`). Also aligned `DECK_BACK_OFFSET = 42` / `DECK_FRONT_OFFSET = 12` and anchored `midProps` at `-22px` in `canvas-renderer.js`.

### Sonic Rivals Visual Upgrade (Canvas 2D)
- Researched *Sonic Rivals* (PSP) 2.5D visual anatomy:
  - True *Sonic Rivals* uses **fully 3D polygonal geometry** and a **3D spline track** that twists around corners while locking player movement to a 2D plane.
  - Within our zero-build Canvas 2D layer, added a deeper **cast drop shadow** under the overhanging front lip and subtle **Sonic-style alternating 3D bevel blocks** along the front rim.
- **Verified in Orca Browser**: Checked both `Lối Mưa Lặng · Hoàng hôn` and `Sa mạc · Quang` (`desert` palm trees) — **0** console errors and **0** floating trees/palms.
