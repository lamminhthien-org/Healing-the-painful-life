# 17 — Curved Rolling Mountain Terrain

## 2026-12-31 12:44 — User Feedback & Intent

The user clarified that *non-flat terrain* should mean the **actual walking path itself curves smoothly up and down like rolling hills and mountains** (*"cong lên, uốn xuống giống như ngọn núi"*), rather than remaining a flat horizontal floor with rectangular stepped blocks.

## Implementation

1. **Seamless Curved Ground SVG Layer (`index.html`, `styles.css`)**
   - Replaced the flat horizontal `.ground-grass` / `.ground-dirt` strip with an inline `<svg class="ground-svg" id="ground-svg">` inside `.ground-layer` (still zero `<canvas>`).
   - Uses an SVG `<pattern id="pat-ground-fill">` referencing each biome's existing real `tile-dirt` / `tile-fill` PNG texture, shifted horizontally via `patternTransform="translate(-camX, 0)"` so the wave/zigzag earth texture scrolls seamlessly inside the curving silhouette.
   - Added biome-matched curved cap, lower cap shadow, ambient occlusion line, and top rim-light strokes (`--ground-cap-color`, `--ground-cap-shadow`, `--grass-rim`).

2. **Periodic Smooth Hill / Mountain Function (`app.js`)**
   - Implemented `getBlockHeightAt(worldX, biome)` using integer-harmonic sine/cosine waves over `WORLD_WIDTH = 3600` so both elevation and slope match seamlessly at the world loop seam:
     - `meadow`: soft rolling grassy hills (`~0–105px`).
     - `desert`: sweeping sandstone dunes (`~0–126px`).
     - `snow`: taller alpine mountain ridges (`~0–180px`).
     - `autumn`: winding woodland slopes (`~0–126px`).
   - Added `getSlopeAngleDeg(worldX, biome)` (clamped to `±16°`) so the grounded player, player shadow, snails, and thorns tilt naturally along the curving slope.
   - Kept floating stepping ledges (`offsetY` relative to the curve beneath each ledge) and gentle biome-themed thorns anchored flush to the curve.
   - Updated `checkAutoJumpAhead()` so Auto-Walk smoothly strolls up and down the hills without unnecessary jumps and only auto-jumps cleanly before thorn patches.

## Verification

- `node --check app.js` passed.
- Verified live at `http://localhost:8767/` with zero console errors across all 4 biomes and mobile (`390×844`).
- Refreshed all 5 screenshots in `docs/screenshots/` (`meadow-dawn.png`, `desert-sunset.png`, `snow-night.png`, `autumn-sunset.png`, `mobile-view.png`).
