# GPU & CPU Performance Optimization Log

## 2026-12-31 14:05

### Problem Statement
User reported heavy heat and high Chrome GPU usage on a fanless MacBook Air M4 while playing the game:
- Chrome GPU process (`PID 2104`): `37–45.5% CPU`, `~1.3 GB RAM`, `Power 37.5`
- Chrome Renderer (`PID 42123`): `14–21% CPU`, `Power 14.6`
- WindowServer: `16–25% CPU`, `Power 18.2`
- Total image assets are only `~0.22 MB` (46 PNGs), confirming the bottleneck was **DOM + CSS GPU compositing** rather than asset size.

### Root Causes Found
1. **Inactive weather animations kept running on GPU**: `.weather-rain`, `.weather-wind`, and `.weather-mist` only toggled `opacity: 0`, without `visibility: hidden` or `animation-play-state: paused`. All 48 raindrops, 10 ripples, 11 blurred wind ribbons, and large blurred mist wisps animated infinitely even in clear weather.
2. **Heavy animated `filter: blur(...)` layers**: `.ray` (`blur(8px)`), `.mist-wisp` (`blur(18px)` on 68%-width ellipses), and `.wind-ribbon` (`blur(0.5px)`).
3. **Per-element `filter: drop-shadow(...)` on moving props/clouds/critters**: ~30 declarations forced Chrome to allocate offscreen textures and re-rasterize alpha shadows on GPU every frame.
4. **24 `backdrop-filter: blur(8px–18px)` declarations** across constantly-visible HUD pills and buttons caused per-frame backdrop readback/blur over the moving world.
5. **Unnecessary per-frame SVG ground rebuilds & regex**: `renderCurvedGround(camX)` ran on every `rAF` tick even when stationary, executing 3 `.replace()` regex passes and updating 5 `<path>` `d` attributes.
6. **Redundant `backgroundPositionX` writes, layout read (`playerWrap.offsetWidth`), missing off-screen culling, and no `visibilitychange` pause**.

### Changes Made
- **[styles.css](../styles.css)**:
  - Added `visibility: hidden` + `animation-play-state: paused` for inactive `.weather-rain`, `.weather-wind`, and `.weather-mist` (keeping the smooth `1.1s` opacity fade when switching weather).
  - Added `html.is-tab-hidden` rule to pause all CSS animations when the browser tab is hidden.
  - Replaced `filter: blur(8px)` on `.ray` with soft horizontal `linear-gradient` + vertical `mask-image` (and removed unused `transform` from `will-change`).
  - Removed `filter: blur(18px)` on `.mist-wisp` and `filter: blur(0.5px)` on `.wind-ribbon`, relying on smooth gradients so visuals stay soft.
  - Removed `drop-shadow(...)` from `--prop-filter`, `--critter-filter`, and `--cloud-filter` across all time/biome themes while keeping color-grading filters intact and preserving the hero `--player-rim` glow.
  - Removed `backdrop-filter: blur(...)` from continuously-visible HUD pills/buttons/toasts/speech bubbles (using slightly richer `--hud-bg-strong` for crisp contrast); reduced `.hud-panel` blur from `18px` to `8px` (only active when opened).
  - Removed invalid `will-change: background-position` from `.parallax-strip`.
- **[app.js](../app.js)**:
  - Cached `viewportH` and `playerWidth` inside `updateViewportMetrics()` (removed `offsetWidth` / `innerHeight` layout reads from `tick()`).
  - Added `lastGroundKey` memoization to `renderCurvedGround(camX)` and built all 4 SVG path strings in a single loop with zero regex `.replace()`.
  - Skipped redundant `backgroundPositionX` writes on static parallax strips when `camX` hasn't moved (`>= 0.25px` threshold; `0.4px` for cloud ridge drift).
  - Added `setEntityTransform()` off-screen culling helper for far trees, mid props, blocks, and ledges so parked off-screen nodes aren't rewritten every frame.
  - Added `visibilitychange` listener to cancel/resume `requestAnimationFrame` cleanly and toggle `html.is-tab-hidden`.
- **[index.html](../index.html)**: Bumped cache-busting query strings on `styles.css` and `app.js` to `v=20261231j`.

### Key Metric Reductions (`styles.css`)
| Property | Before | After |
| --- | ---: | ---: |
| `backdrop-filter: blur(...)` | 24 | 2 (`.hud-panel` only) |
| `drop-shadow(...)` | 30 | 14 (hero rim + hover/glow states) |
| Animated world `filter: blur(...)` | 3 rules | 0 |
| `will-change: background-position` | 1 | 0 |
| `animation-play-state: paused` guards | 0 | 2 (inactive weather + hidden tab) |

### Verification
- `node --check app.js` → **PASS** (zero syntax errors).
- Headless Google Chrome screenshot (`1280×720`, `http://127.0.0.1:8765/index.html`) → **PASS** (exit `0`, zero JS/console errors).
- Visual comparison against `docs/screenshots/meadow-dawn.png`: skies, sunbeams, mountains, clouds, trees, ground curve, critters, stars, and hero rim glow look indistinguishable and crisp.

### Architecture Note: WebGPU / Canvas 2D / WebGL2
Rewriting the entire 3,700-line DOM engine into WebGPU is **not recommended right now** (high rewrite cost + partial browser support vs. current tiny 0.22 MB 2D sprite set). If DOM performance on M4 Air is still warmer than desired after these fixes, the best next step is a **Canvas 2D or WebGL2 (e.g., PixiJS)** renderer — mature, cross-browser, and effortless at 60fps for 2D layered parallax games while keeping identical or richer lighting/rim effects.
