# 2027-01-02 07:15 — Distinct Meadow & Autumn Backdrops + Livelier Sky Layers

## Problems Reported
1. **Meadow (`thảo nguyên`) and Forest (`rừng sâu`) shared duplicate backgrounds.**
2. **Autumn (`mùa thu`) looked like the deep forest background.**
3. **The sky across scenes felt empty/bare.**

## Root Cause
In `src/engine/canvas/sceneDepth.js`, `drawScenicRidges` fell through to `'assets/atmosphere/woodland-village.png'` for `meadow`, `forest`, AND `autumn` (`autumn` only applied a heavy `sepia(0.55)` CSS filter over the green woodland painting).
In `src/engine/canvas/skyLayers.js`, `cloud-bank.png` rendered at only `0.08–0.12` alpha and the upper sky only reused two small cloud sprites sparsely.

## New Assets (`public/assets/atmosphere/`)
Generated for this project with AI image generation (no third-party licence required), cropped cleanly to 3:1 aspect ratio and keyed to transparent RGBA PNGs using flood-fill / soft-luminance alpha:

- `meadow-village.png` — 1600×533 RGBA (~1.67 MB): Open sunlit rolling grassland with wildflowers, lone round oak trees, wooden fence, windmill, thatched farmhouse, grazing sheep, and hazy distant hills.
- `autumn-village.png` — 1600×533 RGBA (~1.64 MB): Vibrant crimson maples, golden birches, burnt-orange oaks, timber cottage with glowing windows & chimney smoke, pumpkins, hay bales, and an arched wooden bridge over an amber stream.
- `sky-cirrus.png` — 1200×400 RGBA (~448 KB): Sweeping feathery high-altitude cirrus cloud ribbons.
- `sky-cumulus.png` — 1200×400 RGBA (~438 KB): Layered sunlit cumulus cloud cluster with pale lavender-blue undersides.

## Code Changes
- `src/engine/canvas/sceneDepth.js`: Mapped `meadow` → `meadow-village.png`, `autumn` → `autumn-village.png`, and `forest` → `woodland-village.png`. Replaced the heavy sepia override on `autumn` with subtle time-of-day grading.
- `src/engine/canvas/backdropNature.js`: Removed duplicate procedural-placement `windmill` and `sheep` sprites from `drawMeadowBackdrop`, and duplicate `cottage` sprite from `drawAutumnBackdrop`, since those landmarks are now painted in the new backdrops. Kept the animated `rabbit` and `deer`.
- `src/engine/canvas/skyLayers.js`: Added a dedicated `HIGH_CIRRUS_CLOUDS` layer using `sky-cirrus.png`, mixed `sky-cumulus.png` into `HIGH_CLOUDS`/mid clouds/low horizon clouds, raised `cloud-bank.png` opacity (`0.28` day / `0.16` night), and scaled hero clouds up for fuller sky coverage.
- `src/engine/canvas/assetCache.js`: Preloaded `cloud-bank.png`, `sky-cirrus.png`, and `sky-cumulus.png`.
- `src/engine/canvas/particleAndWeather.js`: Expanded `skyBirds` from 7 to 11 varied swallows and added a distant gliding V-flock across the upper sky during clear/windy daytime and sunset.

## Verification
- `node --check` passed on all 5 edited JS modules.
- `npm run build` succeeded cleanly in 745ms.
- Visually inspected all 4 generated and keyed PNG assets.
