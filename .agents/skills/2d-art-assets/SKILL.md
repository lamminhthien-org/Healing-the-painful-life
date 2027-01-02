---
name: 2d-art-assets
description: Source, prepare, and integrate cohesive 2D artwork under `public/assets/` for Peaceful Walk's watercolor world, scenery, props, and characters.
---

# 2D Art Assets

For world artwork, use existing 2D visual assets rather than drawing backdrops, scenery, or decorative artwork with JavaScript or CSS. Code may position, animate, tint, and composite assets and handle interactive behavior.

## Style & Quality Rules

- Match the game's cohesive **hand-painted watercolor / ink-and-wash** look across all 11 biomes (avoid mixing flat vector silhouettes onto painted scenes).
- Bundle files locally under `public/assets/` so the app runs offline and on GitHub Pages (never rely on external runtime CDN URLs).
- Prefer optimized **WebP** with clean feathered alpha cutouts for props/characters/critters, keeping file sizes light for mobile loading.
- Pre-warm frequently used textures in `src/engine/canvas/assetCache.js` so biome switches do not pop in blank frames.
- **Alpha/background check**: Inspect every sprite before compositing on Canvas. Never draw opaque or black-background effect sprites (such as raw masks or rings) directly with normal `source-over` blending — cut out transparency cleanly or use additive blending / cached soft radial glows.

## Provenance & Verification

1. Verify usage rights before adding any external asset (CC0, CC BY 4.0 with attribution in `README.md`, or locally generated with no third-party restrictions).
2. Record filename, source URL or generation method, creator/license, pixel dimensions, and byte size in `context/02-assets-log.md` or the numbered task log in `context/`.
3. If no suitable licensed artwork is available, explain the limitation instead of silently substituting procedurally drawn scenery or low-quality mismatched art.
4. Visually verify the integrated asset in the actual biome (at dawn, sunset, and night) via screenshot before finishing.
