# Sky depth and lower ground framing

## 2027-01-01 15:29

### Problem
Visual inspection of baseline desktop screenshots (`1280x720`, `meadow` dawn, `desert` dawn, `hoian` sunset) confirmed two composition gaps:
- The upper sky felt sparse, with mid-level clouds clustered in a narrow vertical band (`y = 88..154`), very faint birds, and untinted white clouds/ridge silhouettes during sunset and night scenes.
- The bottom ground strip occupied a tall band (`getGroundOffsetPx() = 112` on desktop plus hill height) of flat repeating dirt texture around the floating dock.

### Changes (reusing locally bundled assets only)
1. Added [src/engine/canvas/skyLayers.js](../src/engine/canvas/skyLayers.js):
   - `drawLayeredClouds`: renders three parallax cloud bands (high wispy `0.03x`, mid hero `0.08x`, low horizon `0.05x`), all time-tinted (`dawn`, `sunset`, `night`, and stormy moods). Uses `naturalWidth || width` and `naturalHeight || height` so offscreen tinted canvases size correctly instead of returning `NaN`.
   - `drawNightAurora`: adds a very soft atmospheric glow in the upper sky on clear nights (`snow`, `gale`, `sapa`, `meadow`, `forest`, `asia`).
   - `drawForegroundSoilStrata`: draws two soft layered subsoil bands inside the rolling ground mass for earth depth.
   - `drawForegroundFlora`: renders softly darkened parallax (`1.22x`) biome bush/flower sprites peeking along the bottom edge, keeping the center softer so the bottom dock remains crisp and legible.
2. Updated [src/data/worldData.js](../src/data/worldData.js): spread `CLOUDS_DATA` across a broader vertical range (`y = 74..184`) and varied widths (`138..192`).
3. Updated [src/engine/canvas/particleAndWeather.js](../src/engine/canvas/particleAndWeather.js): enlarged and balanced the daytime swallow flock (7 birds) and added an occasional gentle shooting star streak on clear nights.
4. Updated [src/engine/canvas/renderer.js](../src/engine/canvas/renderer.js) and [src/engine/canvas/worldEntities.js](../src/engine/canvas/worldEntities.js): integrated the new sky layers, tinted the distant `bg-cloud-layer.png` ridge by time-of-day/storm mood, added subsoil strata, and added foreground framing flora.
5. Updated [src/engine/gameLoop.js](../src/engine/gameLoop.js): lowered `getGroundOffsetPx()` (`112 -> 78` desktop, `92 -> 72` mobile, `68 -> 62` and `58 -> 54` short viewports) to reclaim vertical scene space while keeping the floating dock clear of the player's feet.

### Verification
- `node --check` passed on all 6 changed/added JS files.
- `npm run build` succeeded (existing Vite large-chunk warning remains).
- Inspected headless Chrome `1280x720` screenshots before and after (`meadow` dawn, `desert` dawn, `hoian` sunset, `snow` night).
- Caught and fixed a bug where `naturalHeight / naturalWidth` returned `NaN` for tinted offscreen canvas clouds on `sunset`/`night`; verified clouds now render and tint properly in `hoian` sunset and `snow` night.
