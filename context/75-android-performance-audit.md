# Android Low-End Performance Audit & Measurement

## 2027-01-02 07:25

### Goal
Measure real Canvas 2D / asset / CPU / memory performance simulating weak Android devices (`390×844` mobile viewport) and identify exact root causes of lag, frame drops, memory pressure, and slow initial load.

### Test Environment & Method
- Build tested: `dist/` (Vite production bundle, `index-DXbqdtFK.js` + `index-Bt7uJYgh.css`).
- Browser: Playwright headless Chromium (`Google Chrome for Testing`, Chromium 1260) on macOS arm64.
- Note: No physical Android device was attached via `adb devices`. We ran two complementary profiles:
  1. **Hardware-backed headless Chrome + CDP CPU throttling (1×, 4×, 6×)** — captures network payload, JS heap, DOM node count, per-frame `CanvasRenderingContext2D` operation counts, and CPU profiler hotspots.
  2. **Software-rasterized Chrome (`--disable-gpu --disable-gpu-compositing --disable-accelerated-2d-canvas`) + CPU throttling (1×, 4×, 6×)** in isolated processes — exposes fill-rate, Skia filter, `screen`-blend, and overdraw costs that closely reflect low-end Android devices (Mali-G52 / Adreno 610 / WebView).

### Benchmark Results

#### 1. Software Rasterization (Weak Android Proxy, `390×844`)
| Scenario | DPR / Canvas | Throttle | FPS | Avg ms | P95 ms | Max ms | Script ms/f | Task ms/f | JS Heap | DOM |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `meadow-dawn-clear` | `2x` (`780×1688`) | `1x` | **28.2** | 35.5 | 50.0 | 50.1 | 0.28 | 36.45 | 5.9 MB | 136 |
| `meadow-dawn-clear` | `2x` (`780×1688`) | `4x` | **7.3** | 137.7 | 166.7 | 166.7 | 1.47 | 151.05 | 5.8 MB | 136 |
| `meadow-dawn-clear` | `2x` (`780×1688`) | `6x` | **4.9** | 205.5 | 216.7 | 216.7 | 2.57 | 232.96 | 5.2 MB | 136 |
| `meadow-night-rain` | `2x` (`780×1688`) | `6x` | **3.3** | 306.6 | 333.3 | 333.3 | 3.79 | 335.69 | 5.2 MB | 131 |
| `hoian-night-clear` | `2x` (`780×1688`) | `6x` | **4.3** | 233.3 | 250.0 | 250.0 | 3.14 | 251.49 | 5.3 MB | 133 |
| `halong-sunset-windy` | `2x` (`780×1688`) | `6x` | **3.6** | 278.8 | 283.4 | 283.4 | 3.25 | 330.90 | 5.3 MB | 128 |
| `forest-dawn-mist` | `2x` (`780×1688`) | `6x` | **1.6** | 640.0 | 650.0 | 650.0 | 4.43 | 899.07 | 4.2 MB | 130 |
| `meadow-night-rain` | `1x` (`390×844`) | `6x` | **11.3** | 88.7 | 116.6 | 116.7 | 2.24 | 94.19 | 3.8 MB | 131 |

**Key takeaway:** JavaScript logic is negligible (`0.28–4.43 ms/frame`). Over **98% of frame time** is Canvas 2D rasterization & pixel fill-rate (`taskMsPerFrame - scriptMsPerFrame`). Dropping DPR from `2x` → `1x` alone made `meadow-night-rain` **3.4× faster** (`3.3` → `11.3 FPS`).

#### 2. Per-Frame Canvas Ops & Initial Network Payload
| Scenario | Net Total | Images | Audio | `drawImage`/f | `save`/`restore`/f | `ctx.filter` (non-none)/f | `createLinearGrad`/f | `createRadialGrad`/f |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `meadow-dawn-clear` | **9.17 MB** | 7.33 MB (61) | 1.29 MB | **113.6** | 106.1 | **3.3** | 11.1 | 5.3 |
| `meadow-night-rain` | **8.87 MB** | 7.33 MB (61) | 0.99 MB | **214.4** | 209.1 | **4.3** | 11.1 | 5.3 |
| `hoian-night-clear` | **9.76 MB** | 7.52 MB (61) | 1.68 MB | **162.6** | 173.6 | **2.8** | 11.1 | **17.1** |

Hardware-backed baseline (`meadow-dawn-clear`, 1× CPU) still showed `avgMs: 17.24`, `maxMs: 99.9ms`, `17.9%` frames > `16.7ms`.

#### 3. Decoded Asset Memory Footprint (Selected PNG Folders)
- `public/assets/atmosphere/` + `painted-props/` + `terrain/` + `vietnam/`: **~62.8 MB decoded RGBA**!
- Largest single backdrops: 9 × `1600×533` PNGs (`0.9–1.7 MB` compressed, **`3.3 MB` decoded RGBA each**).
- `public/assets/audio/`: `42 MB` total (`1.0–2.2 MB` per loaded track).
- In addition, `softenRidgeBottom()` in `src/engine/canvas/sceneDepth.js` creates another `1600×533` offscreen canvas per ridge image, and `cache.getTintedStrip()` caches full-size tinted offscreen copies.

### Root Causes Ranked by Impact
1. **Huge `globalCompositeOperation = 'screen'` overdraw & `light.png` / `trace_01.png` full-screen blends**:
   - `src/engine/canvas/particleAndWeather.js` draws **52 rain drops**, **10 ripples**, **4 giant mist wisps** (`rad * 2 = 0.72 * vw`!), **24 motes**, and **54 stars** using `screen` blending every frame.
   - `src/engine/canvas/livingMidground.js` draws **3 full-height `trace_01.png` shafts (`90 × groundY`)** with `screen` blending in `forest`.
   - `screen` blend forces Skia/WebView to read back the destination framebuffer for every pixel covered.
2. **Per-frame `ctx.filter` calls (software filter pass on every `drawImage`)**:
   - `src/engine/canvas/backdropNature.js`: `drawForestBackdrop` wraps **two full parallax tree layers** inside `ctx.filter = ...`; `drawNatureSprite` sets `ctx.filter` per sprite.
   - `src/engine/canvas/props.js`: `drawGroundRimDetails` sets `ctx.filter` across rim wildflowers every frame; `drawBiomeLedge` sets `ctx.filter` when `isNight`.
   - `src/engine/canvas/renderer.js`: celestial sun sets `ctx.filter` every frame.
   - `src/engine/canvas/fxAndIcons.js`: `drawEmotionFx` and `drawSignIcon` set `ctx.filter` every frame.
   - `src/engine/canvas/backdropWorlds.js`: `withTime` sets `ctx.filter` every frame.
3. **Unnecessary DPR=2 pixel count on weak Android**:
   - `src/engine/canvas/renderer.js` caps DPR at `2` (`780×1688` = 1.32M pixels) unconditionally. Weak Android phones need adaptive DPR (`1.0–1.25`) or automatic downgrade when sustained frame times exceed `28–33ms`.
4. **Eager warmup of ALL biomes + large PNGs**:
   - `src/engine/canvas/assetCache.js` (`warmupAssets`) eagerly loads all biomes' props, ground tiles, and terrain textures (`7.0–7.5 MB` / 59–61 images downloaded on initial page load regardless of active biome).
   - Converting `1600×533` backdrop PNGs to WebP (or resizing for mobile) cuts download & decode time dramatically.
5. **High per-frame `drawImage` / gradient / `save()`+`restore()` churn**:
   - `113–214` `drawImage` calls/frame, `106–209` `save()/restore()`, `11.1` `createLinearGradient`, `5.3–17.1` `createRadialGradient` (`hoian-night` allocates 17 radial gradients/frame in `backdropVietnam.js`).
   - Offscreen static sky/backdrop layer caching & pre-allocated/reused gradients + simple geometric rain strokes instead of 52 rotated `trace_01.png` sprites would drastically cut raster cost.

### Recommended Next Steps (Priority Order)
1. **Eliminate all per-frame `ctx.filter` calls** (route through `cache.getTintedStrip()` or cached tinted sprites/icons).
2. **Replace `screen`-blended giant `mist` / `rain` / `forest` shaft sprites** with normal alpha gradients / crisp `stroke()` lines for rain (huge win for `forest-dawn-mist` and `meadow-night-rain`).
3. **Add adaptive DPR / low-perf quality mode** in `renderer.js` (e.g., auto-step DPR down to `1.0` when moving avg frame time > `28ms`, or respect `navigator.deviceMemory <= 4` / `hardwareConcurrency <= 4`).
4. **Lazy-load assets per active biome** instead of `warmupAssets()` downloading all biomes (`7.3 MB` → ~`2–3 MB` initial load) and optimize large `atmosphere/*.png` files (WebP/compressed PNG).
5. **Cache gradients & static backdrop layers** (sky gradient + horizon mist + distant `drawScenicRidges` only re-rendered when biome/time/resize/camera moves).

### Notes on Earlier Artifacts
- Initial benchmark script reused a single tab across `Page.navigate`, causing CDP's `Nodes` metric to accumulate detached docs (`1621 → 8136`). Verified in isolated fresh-process runs that actual live DOM count is stable at **128–136 nodes** and JS heap is **3.8–5.9 MB** (no DOM leak detected).

---

## 2027-01-02 07:30 — Optimizations Applied & Before/After Verification

### Changes Made
1. **Eliminated all per-frame `ctx.filter` calls (`0/frame` verified)**:
   - `src/engine/canvas/renderer.js`: Sun tint routed through `cache.getTintedStrip()`.
   - `src/engine/canvas/fxAndIcons.js`: Cached `32×32` tinted SVG icons per `${name}|${filter}`.
   - `src/engine/canvas/props.js`: Rim flora & night ledges routed through `cache.getTintedStrip()`.
   - `src/engine/canvas/backdropNature.js`: Added local FIFO-capped offscreen tint cache for `drawNatureSprite` and `drawForestBackdrop` (eliminating `ctx.filter` on 2 full parallax forest layers).
   - `src/engine/canvas/backdropWorlds.js`: Replaced `withTime` `ctx.filter` with cached tinted offscreen canvases for `sea` (cropped), `lighthouse`, and `torii`.
2. **Eliminated all `globalCompositeOperation = 'screen'` overdraw & per-frame gradient churn**:
   - `src/engine/canvas/particleAndWeather.js`: Converted dark-background glow sprites (`light`, `star`, `trace`, `ring`) once to luminance-alpha offscreen canvases for normal `source-over` drawing; batched 52 raindrops into 2 geometric `stroke()` passes and 10 ripples into `ellipse()` strokes; replaced 4 giant `screen`-blended mist sprites with a cached `128×64` soft mist puff canvas; skipped `save/translate/rotate/restore` when `angle === 0`.
   - `src/engine/canvas/livingMidground.js`: Removed `screen` blending; replaced 3 giant `forest` canopy shafts with a cached `64×256` soft shaft canvas.
   - `src/engine/canvas/backdropVietnam.js`: Replaced ~17/frame `createRadialGradient` allocations in Hội An night lanterns/river shimmers with cached `64×64` offscreen radial glow canvases.
   - `src/engine/canvas/renderer.js`: Cached static per-resize/per-theme gradients (`skyGrad`, `halo`, `rayGrads`, `horGlow`, `vig`, `topAo`).
3. **Adaptive DPR & Lazy Per-Biome Warmup**:
   - `src/engine/canvas/renderer.js` & `src/engine/gameLoop.js`: Added mobile/low-end initial DPR cap + runtime adaptive DPR down-scaling (`2.0 → 1.5 → 1.25 → 1.0`) when sustained frame times exceed `28ms` (with `?dpr=` override for testing).
   - `src/engine/canvas/assetCache.js`: Added `warmupBiome(biome)` and updated `warmupAssets()` to load only common assets + `initialBiome` instead of all 11 biomes; added FIFO cap (`MAX_TINTED_ENTRIES = 72`) on `tintedCache`.

### Before vs After Results

#### Software Rasterization (`390×844`, Weak Android Proxy)
| Scenario | Before FPS (Avg ms) | After FPS (Avg ms) | Speedup |
| --- | ---: | ---: | ---: |
| `meadow-dawn-clear (SW, 1x)` | 28.2 (35.5 ms) | **51.4 (19.4 ms)** | **1.8×** (at DPR 2x) |
| `meadow-dawn-clear (SW, 4x)` | 7.3 (137.7 ms) | **34.9 (28.6 ms)** | **4.8×** |
| `meadow-dawn-clear (SW, 6x)` | 4.9 (205.5 ms) | **15.1 (66.3 ms)** | **3.1×** |
| `meadow-night-rain (SW, 6x)` | 3.3 (306.6 ms) | **12.5 (80.3 ms)** | **3.8×** |
| `hoian-night-clear (SW, 6x)` | 4.3 (233.3 ms) | **15.4 (64.9 ms)** | **3.6×** |
| `halong-sunset-windy (SW, 6x)` | 3.6 (278.8 ms) | **15.6 (64.2 ms)** | **4.3×** |
| `forest-dawn-mist (SW, 6x)` | 1.6 (640.0 ms) | **11.1 (89.7 ms)** | **6.9×** (`taskMs`: 899 → 95 ms) |
| `meadow-night-rain (SW, dpr=1, 6x)` | 11.3 (88.7 ms) | **29.7 (33.7 ms)** | **2.6×** (apples-to-apples DPR=1) |

#### Per-Frame Ops & Initial Payload (HW-backed Chromium)
| Metric | Before | After | Delta |
| --- | ---: | ---: | ---: |
| `ctx.filter` calls/frame | 2.8–4.3 | **0** | **-100%** |
| `save()`/`restore()` per frame (`meadow-night-rain`) | 209.1 | **53.8** | **-74%** |
| `drawImage` per frame (`meadow-night-rain`) | 214.4 | **153.7** | **-28%** |
| `createLinearGradient` per frame | 11.1 | **4.0** | **-64%** |
| `createRadialGradient` per frame (`hoian-night`) | 17.1 | **3.3** | **-81%** |
| `maxMs` spikes (HW, `meadow-night-rain-6x`) | 116.7 ms | **16.8 ms** | **0% > 33ms** |
| Initial network transfer (`meadow-dawn`) | 9.17 MB (61 imgs) | **7.72 MB (48 imgs)** | **-1.45 MB** |

### Verification
- `node --check` passed on all 10 modified JS files.
- `npm run build` (`vite build`) passed in 741ms.
- `grep` confirmed zero main-canvas `ctx.filter` and zero `globalCompositeOperation = 'screen'` remain under `src/engine/canvas/`.

---

## 2027-01-02 07:35 — WebP Asset Compression & Final Verification

### Changes Made
- Converted all 34 large PNGs across `public/assets/atmosphere/`, `public/assets/terrain/`, and `public/assets/painted-props/` to WebP (`cwebp -q 82 -alpha_q 90 -m 6`), preserving full alpha transparency:
  - Total disk size for those 3 folders: **`20.60 MB → 2.87 MB` (`-86.1%`)**.
- Updated all 83 references across `src/data/worldData.js`, `src/engine/canvas/skyLayers.js`, `src/engine/canvas/backdropNature.js`, `src/engine/canvas/sceneDepth.js`, `src/engine/canvas/worldEntities.js`, `src/engine/canvas/assetCache.js`, `src/engine/canvas/props.js`, and `src/engine/canvas/scenicDetails.js`.

### Final Payload Results (Before → After WebP + Lazy Warmup)
| Scenario | Initial Images (Before) | Initial Images (After) | Total Transfer (Before → After) |
| --- | ---: | ---: | ---: |
| `meadow-dawn-clear` | 7.33 MB (61) | **1.30 MB (48)** (`-82.3%`) | 9.17 MB → **3.14 MB** (`-65.8%`) |
| `meadow-night-rain` | 7.33 MB (61) | **1.30 MB (48)** (`-82.3%`) | 8.87 MB → **2.85 MB** (`-67.9%`) |
| `hoian-night-clear` | 7.52 MB (61) | **1.51 MB (48)** (`-79.9%`) | 9.76 MB → **3.75 MB** (`-61.6%`) |
| `halong-sunset-windy` | 7.08 MB (60) | **1.30 MB (47)** (`-81.6%`) | 8.85 MB → **3.07 MB** (`-65.3%`) |
| `forest-dawn-mist` | 7.01 MB (59) | **1.35 MB (46)** (`-80.7%`) | 9.73 MB → **4.08 MB** (`-58.1%`) |

### Verification
- `npm run build` passed in 735ms.
- Verified all 133 static `assets/...` references in `src/` exist in `dist/` (0 missing).
- `perf_bench.mjs` confirmed 60.0 FPS, `maxMs: 16.8ms`, and `0` per-frame `ctx.filter` calls across all scenarios.
