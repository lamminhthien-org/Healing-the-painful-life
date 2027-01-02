# 86 — Coastal Scene Detail Density Upgrade

## 2027-01-02 11:21

### User Request
- The coastal scene (`coast` / "Bờ biển") looked too sparse from bottom to top and from far to near.
- Add richer graphical detail across all depth planes and push the changes when done.

### Root Cause Observed in Screenshot
1. `drawScenicRidges` ended `coastal-village.webp` at `baseGroundY - 135`, while `drawCoastBackdrop` drew the old flat vector `sea.png` band at `baseGroundY - 143` — creating a harsh flat orange-to-blue horizontal seam right across the middle of the bay.
2. `drawCoastBackdrop` still rendered legacy flat vector `sea.png` and `lighthouse.png` even though `coastal-village.webp` already contains hand-painted watercolor turquoise ocean waves, piers, boats, cottages, and a cliffside lighthouse.
3. `coast` was missing from `FOREST_GROVE_CONFIGS` (only 2 isolated palms) and `drawBiomeLivingMidground` (no sea sparkles or breeze wisps), and had sparse `BIOME_TOWN_LAYOUTS.coast` (4 buildings), sparse ground rim tufts (`hash < 0.78`), and faint bottom foreground flora.

### Asset Provenance
- **New asset**: `public/assets/painted-props/seagull.webp` (320×183 px, 12,004 bytes, transparent WebP)
  - Generated locally via built-in `image-generator` (Studio Ghibli hand-painted watercolor ink-and-wash style on solid white background), flood-fill cutout with 1px alpha feathering via Swift CoreGraphics, compressed with `cwebp -q 88 -alpha_q 95`.
  - Remaining 7 image-generator requests (pier, rowboat, umbrella, dune grass, driftwood/shells, sea stack, rope fence) returned HTTP 429 `RESOURCE_EXHAUSTED` (quota resets in ~33m), so we maximized cohesive reuse of existing locally bundled watercolor assets (`coastal-village.webp`, `palm.webp`, `shrub-coastal.webp`, `meadow-cottage.webp`, `bakery-cottage.webp`, `windmill.webp`).

### Changes Made
- **`src/engine/canvas/sceneDepth.js`**: Added a hazy secondary distant coastal parallax layer (`0.035x`), softened only the bottom `10%` of `coastal-village.webp`, and anchored it down to `baseGroundY - 8` so its painted ocean seamlessly meets the shoreline.
- **`src/engine/canvas/backdropWorlds.js`**: Replaced legacy flat vector `sea.png` and `lighthouse.png` with two gently counter-scrolling painted watercolor ocean wave layers cropped from `coastal-village.webp`, soft sunlit/moonlit water shimmer reflections, a gentle lapping shoreline foam crest, and 5 gliding watercolor seagulls (`seagull.webp`).
- **`src/engine/canvas/scenicDetails.js`**: Softened coastal `sailboat.webp` tint/opacity so distant boats blend atmospherically into the watercolor bay instead of reading as harsh black silhouettes.
- **`src/engine/canvas/forestGroves.js`**: Added `coast` palm grove configuration (soft `0.42x` back palm row + 6 intertwined mid-ground palm clusters with coastal shrubs).
- **`src/engine/canvas/townStreet.js`**: Expanded `BIOME_TOWN_LAYOUTS.coast` from 4 to 7 coastal cottages/bakeries/windmills with open sea vistas between clusters.
- **`src/engine/canvas/livingMidground.js`**: Added `coast` drifting sea-breeze shimmer sparkles (`light`) and gentle tide-line mist wisps (`trace`).
- **`src/engine/canvas/props.js`**: Increased coastal shore-rim foliage density (`threshold = 0.46`) with varied lush shrub tufts along the sandy lip.
- **`src/engine/canvas/skyLayers.js`**: Added `COAST_EXTRA_FLORA` to frame the lower sandy beach strip with denser overlapping dune shrubs while keeping the bottom dock area readable.
- **`src/engine/canvas/assetCache.js`**: Pre-warmed `seagull.webp` and `coastal-village.webp`.

### Verification
- `node --check` passed on all 9 modified JS modules.
- `npm run build` passed (`dist/bundle/index-CoyCTHQR.js`, `dist/bundle/index-CwBQ1Rif.css`).
- Headless Chrome CDP screenshots verified `coast` at sunset and night with **0 runtime errors**: seamless painted bay horizon, rich palm/cottage midground, gliding watercolor seagulls, denser shore rim & foreground dune shrubs, and no flat seams or vector lighthouse.
