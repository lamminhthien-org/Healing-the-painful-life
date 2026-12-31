# Canvas 2D World Renderer Migration Log

## 2026-12-31 14:20

### Goal
Migrate the 2D side-scrolling world renderer from dozens of DOM + CSS-filter compositor layers to a **single hardware-accelerated HTML5 Canvas 2D layer** (`world-canvas`) to eliminate GPU heat/RAM spikes on MacBook Air M4 while keeping (and improving) visual quality with zero external dependencies.

### Architecture Choice: Canvas 2D vs WebGL2 (PixiJS) / WebGPU
- Selected **pure Canvas 2D** (`canvas-renderer.js`) because:
  - Zero external CDN dependencies or bundle bloat (works offline & on GitHub Pages).
  - Single Retina backing store (`dpr = Math.min(window.devicePixelRatio || 1, 2)`) composited by Chrome's Metal/Skia pipeline instead of 100+ promoted DOM layers.
  - Supports all 46 existing PNG assets, `CanvasPattern` ground tiling, smooth radial/linear lighting gradients, cached offscreen tinting/alpha masking, and automatic DOM fallback if Canvas 2D is unavailable.
  - Leaves HUD, speech bubbles, panels, audio, i18n, keyboard/touch controls, physics, and auto-walk intact in `app.js`.

### Files Added / Updated
- **[canvas-renderer.js](../canvas-renderer.js)** *(new)*:
  - Complete single-pass renderer for sky gradients (all 4 biomes × 3 times of day), twinkling night stars, sun/moon + atmospheric halo, volumetric god-rays, drifting PNG clouds, flapping sky birds, tiled parallax strips, aerial mist bands, far trees, curved `CanvasPattern` ground + cap shadow + grass cap + rim highlight, floating ledges, gentle thorns, signposts (with proximity glow), tinted companion NPCs, animated critters (snail/bee/frog), floating stars, hero character (5 poses, flip, slope tilt, squash/stretch, contact shadow, warm rim halo, resting `z`), ambient motes, weather layers (`rain` + ripples, `windy` ribbons, `mist` wisps — drawn only when active), particle effects (star burst & release motes), cinema vignette, top HUD AO, eye-comfort overlay, and biome transition veil.
  - Pre-tinted/alpha-masked offscreen strip cache (`getTintedStrip`) computed once per biome/time combination for zero per-frame `ctx.filter` cost.
- **[index.html](../index.html)**: Added `<canvas id="world-canvas" class="world-canvas">`, loaded `canvas-renderer.js?v=20261231k` before `app.js?v=20261231k`.
- **[styles.css](../styles.css)**: Added `.world-canvas` and `html.use-canvas` rules to hide redundant DOM world layers with `display: none !important;` when Canvas mode is active.
- **[app.js](../app.js)**: Initialized `canvasRenderer`, delegated `resize`, `spawnStarBurst`, `spawnReleaseMotes`, and world rendering in `tick()` to `canvasRenderer` while preserving all physics, input, audio, and UI logic.

### Bugs Caught & Fixed During Headless Chrome QA
1. `ReferenceError: slotType is not defined` in `createGroundedProp()` → fixed to `kind: 'sign'`.
2. `ReferenceError: CRITTER_ASSETS is not defined` → fixed to `CRITTER_FRAMES`.
3. `drawSpriteContain()` now supports both `HTMLImageElement` (`naturalWidth`) and cached `HTMLCanvasElement` (`width`) for offscreen-tinted NPC sprites.
4. Pre-tinted `bg-mountains.png`, `bg-hills-large.png`, and `bg-forest.png` (with vertical top fade mask) to match and elevate the original lush meadow aesthetic, plus per-role NPC tinting (`rest` green, `guide` cyan, `outlook` warm) so the golden player stands out cleanly.

### Verification
- `node --check canvas-renderer.js && node --check app.js` → **PASS**.
- Headless Google Chrome (`1280×720`, `http://127.0.0.1:8770/index.html`):
  - `use-canvas active: True`
  - **Zero JS/console errors**
  - Visual screenshot inspection (`canvas-meadow-dawn-final.png`): sky, sunbeams, birds, clouds, pine forest, hills, curved dirt ground, trees, signposts, critters, stars, tinted NPCs, glowing hero, and minimal HUD all render crisply on a single Canvas 2D layer.

## 2026-12-31 14:23

### Visual Bugfix: Boxy Horizon Edge & Tile Seam on `bg-forest.png`
- **Root cause 1 (sharp horizontal edge):** `PARALLAX_ASSETS.forest` (`bg-forest.png`, opaque solid background above clouds) was rendered with `fadeTopRatio = 0.52` (transparent only for `0%–33.8%` of height), but `drawTiledStrip` clipped it at `clipHeight = 310` of `tileH = 520` (`40.4%` from top) where alpha was already ~36%, creating a hard rectangular fog edge across the mountains and clouds.
- **Fix 1:** Raised `clipHeight` from `310` to `410` (matching CSS `.bg-forest { height: 410px }`), moving the clip boundary to `21.15%` — well inside the fully transparent `0%–33.8%` zone.
- **Root cause 2 (faint vertical seam):** `drawTiledStrip` used `Math.floor(x)` with width `tileW + 0.5`, causing ~0.5–1.5px overlap that double-blended on translucent strips.
- **Fix 2:** Switched to shared integer boundaries (`x0 = Math.round(x)`, `x1 = Math.round(x + tileW)`, width `x1 - x0`) so adjacent tiles meet cleanly with zero gap and zero overlap.
- **Check:**
  - `node --check canvas-renderer.js` → **PASS**.
  - Headless Google Chrome (`1280×720`, `http://127.0.0.1:8787/index.html`, `meadow` / `dawn` / `clear`) → **PASS**: screenshot visually confirmed both the sharp horizontal horizon edge across mountains/clouds and the faint vertical tile overlap seam are completely gone; mountains, clouds, and pine trees now blend smoothly into the mist.

## 2026-12-31 14:29

### Visual Bugfix: Boxy Sky Background on `desert` and `autumn` `bg-far.png`
- **Root cause:** Unlike `snow/bg-far.png` (transparent above peaks), both `assets/biomes/desert/bg-far.png` and `assets/biomes/autumn/bg-far.png` contain a solid opaque light-blue sky rectangle in their upper half. `canvas-renderer.js` drew both directly via `getImage()` with `clipHeight = 440` of `tileH = 560` and **no** vertical top fade mask.
- **Fix:** Switched both to `getTintedStrip()` with `clipHeight = 520` (matching CSS `height: 520px`, clip edge at `7.1%` from top) and `fadeTopRatio = 0.52` (`desert`) / `0.5` (`autumn`), matching the original CSS masks so the top edge fades completely to `alpha = 0` well below the clip boundary.
- **Check:**
  - `node --check canvas-renderer.js` → **PASS**.
  - Headless Google Chrome CDP screenshots (`1280×720`) for `desert-dawn`, `desert-sunset`, `autumn-dawn`, `autumn-sunset` → **PASS**: zero boxy horizon edge, zero vertical tile seam, clean atmospheric blending in both dawn and sunset.

## 2026-12-31 14:35

### Fix: Rain, Wind, Mist & Fireflies Frozen Under macOS Reduce Motion
- **Root cause:** `defaults read com.apple.universalaccess reduceMotion` is `1` on this Mac, so `window.matchMedia('(prefers-reduced-motion: reduce)').matches` evaluated to `true`. In [canvas-renderer.js](../canvas-renderer.js), all three effects were directly frozen when `reducedMotion` was `true`:
  - **Ambient motes / fireflies**: `if (!reducedMotion)` skipped position updates and locked `pulse = 1`, leaving them as static colored dots.
  - **Raindrops**: `if (!reducedMotion)` skipped falling updates (only ripples animated).
  - **Wind ribbons**: `const p = reducedMotion ? 0.5 : ...` pinned every ribbon motionless at mid-screen.
  - **Mist wisps**: `reducedMotion ? 0 : ...` stopped horizontal drift.
- **Fix:**
  - Removed the `reducedMotion` freeze guards for ambient motes/fireflies, raindrops, wind ribbons, and mist wisps in [canvas-renderer.js](../canvas-renderer.js).
  - Upgraded fireflies/motes with organic multi-frequency meandering flight (`sin`/`cos` drift + bobbing) and a soft radial-gradient breathing glow pulse (`0.35–1.0`, faster twinkle at night).
  - Bumped `canvas-renderer.js?v=20261231k` → `?v=20261231l` in [index.html](../index.html) to bust browser cache.
- **Check:** `node --check canvas-renderer.js && node --check app.js` → **PASS**.

## 2026-12-31 14:37

### Enhancement: Living World Motion for Birds, Clouds, Stars, Foliage & Critters
- **Root cause:** Same macOS `Reduce Motion` flag (`prefers-reduced-motion: reduce` = `true`) also froze:
  - Sky birds (position, vertical bob, wing flap)
  - Clouds (`clouds` PNGs and distant `cloudRidge` parallax strip)
  - Night stars twinkling, god-ray breathing, bee bobbing, collectible star bobbing, resting `z`
  - Snails, bees, and frogs movement in [app.js](../app.js)
  - Additionally, `farTrees` and `midProps` (trees, bushes, flowers) in [canvas-renderer.js](../canvas-renderer.js) had no wind-sway animation at all.
- **Fix:**
  - Unfroze sky birds, clouds, cloud ridge, stars twinkling, god-rays, bee bobbing, collectible stars, and resting `z` in [canvas-renderer.js](../canvas-renderer.js).
  - Added grounded horizontal-shear wind sway (`ctx.transform(1, 0, sway, 1, 0, 0)`) to both `farTrees` and `midProps` (trees, bushes, flowers) scaling dynamically with weather (`clear` 1.0x, `mist` 0.85x, `rain` 1.65x, `windy` 2.6x) and giving flowers/bushes softer, livelier sway than trunks.
  - Unfroze snails, bees, and frogs updates in [app.js](../app.js).
  - Bumped cache-bust query strings in [index.html](../index.html) to `?v=20261231m` for both `canvas-renderer.js` and `app.js`.
- **Check:** `node --check canvas-renderer.js && node --check app.js` → **PASS**.
