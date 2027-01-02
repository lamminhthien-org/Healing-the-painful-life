# 52 — Biome-Matched Buildings, Flora Variants, NPC Styling & Rabbit Sprite Fix

Date: 2027-01-01 19:46

## Summary of Changes

1. **Fixed Rabbit NPC (`npc-rest.webp`) Transparent Head Cutout ("bị lỏm phần đầu")**
   - Root cause: When the original white background was stripped, **5,129+ interior pixels** on the rabbit's white forehead and left ear were punched out to `alpha=0` (and semi-transparent fringes inside the closed outline), letting the dark sky show through.
   - Fix: Exterior BFS flood-fill from image borders to isolate true exterior background, then restored full opacity on interior pixels with a smooth warm-cream fur blend matching surrounding pixels.
   - Verified on dark blue background (`#283c5a`) with **0** interior transparent pixels remaining.

2. **Removed Misplaced Hoi An Houses from Other Biomes (`src/engine/canvas/townStreet.js`)**
   - Previously `hoianMerchant`, `hoianShophouse`, and `hoianTube` were scattered across `hanoi`, `meadow`, `autumn`, `coast`, `asia`, `sapa`, `halong`, and `desert`, while European `bakery` appeared in `hoian`, `hanoi`, `asia`, and `sapa`.
   - Generated 2 new hand-painted watercolor sprites matching the project's exact style (isolated on solid white, exterior-flood-filled to clean transparent WebP with 0 interior holes):
     - `public/assets/vietnam/hanoi-shophouse.webp` (244×460, 159.4 KB, lossless) — Hanoi Old Quarter French-colonial ochre shophouse with green louvered shutters and bougainvillea balcony.
     - `public/assets/town/meadow-cottage.webp` (602×420, 101.8 KB, q92) — European thatched-roof countryside stone cottage with moss and flower boxes.
   - Updated `BIOME_TOWN_LAYOUTS`:
     - `hoian`: exclusively Hoi An houses (`hoianMerchant`, `hoianShophouse`, `hoianTube`, `chuaCau`) — removed European `bakery`.
     - `hanoi`: exclusively `hanoiShophouse` with weathered/warm facade variations and horizontal flips — removed all Hoi An houses and `bakery`.
     - `meadow`, `autumn`, `snow`, `coast`: harmonized `meadowCottage`, `bakery`, and `windmill` (removed all Hoi An houses).
     - `forest`, `asia`, `sapa`, `halong`, `desert`: removed mismatched Hoi An/European buildings so vistas remain clean until dedicated custom watercolor buildings are added.
   - Updated `src/engine/canvas/assetCache.js` to preload `meadow-cottage.webp` and `hanoi-shophouse.webp`.

3. **Added Biome-Specific Watercolor Flora (`src/data/worldData.js`)**
   - Created 7 high-detail watercolor palette-shifted variants from `painted-props/` (preserving original brushwork; rejected flat cartoon sprites in `biomes/*` and `sourced-props/*`):
     - `tree-sakura.webp` (468×512, 90.9 KB) — `asia`
     - `tree-jade.webp` (468×512, 79.1 KB) — `halong`, `hanoi`, `sapa`
     - `shrub-autumn.webp` (512×256, 53.0 KB) — `autumn`
     - `shrub-sakura.webp` (512×256, 51.5 KB) — `asia`, `sapa`
     - `shrub-hoian.webp` (512×256, 56.9 KB) — `hoian`, `hanoi` (bougainvillea blooms)
     - `shrub-coastal.webp` (512×256, 53.1 KB) — `coast`, `halong`, `sapa` (replaces misplaced `cactus.webp` on `coast`)
     - `shrub-snow.webp` (512×256, 51.3 KB) — `snow`

4. **Added Modular Per-Biome NPC Configuration (`src/data/biomeNpcs.js`)**
   - Added `getBiomeNpcVariant(biome, type)` configuring per-biome tint harmony, aura glow color, scale, and optional future `sprite` override path.
   - Integrated into `drawNpcs` (`src/engine/canvas/worldEntities.js`).
   - Note: `generate_image` hit a temporary quota limit after creating the 2 new buildings, so unique animal NPC sprites were not substituted with mismatched flat cartoons; `biomeNpcs.js` is ready for drop-in custom watercolor sprites later.
