---
name: 2d-art-assets
description: Source, prepare, and integrate cohesive 2D artwork under `public/assets/` shared across BOTH games in this repository — Peaceful Walk (healing sanctuary) and Hồi Âm Con Đường (hidden 2D Action RPG).
---

# 2D Art Assets (Shared Dual-Game Library)

For world artwork, use existing 2D visual assets rather than drawing backdrops, scenery, or decorative artwork with JavaScript or CSS. Code may position, animate, tint, and composite assets and handle interactive behavior.

## Dual-Game Compatibility Rule (Healing + RPG)

This repository contains **two games** sharing ONE `public/assets/` directory (never duplicate binary assets into `rpg-game/`):

1. **Peaceful Walk (Healing Game)** — `index.html` + `src/`
2. **Hồi Âm Con Đường / Echoes of the Path (Hidden 2D Action RPG)** — `game.html` + `rpg-game/` (entered from the three-dot menu `#btn-secret-rpg`)

Whenever creating, updating, or replacing an asset:
- **Design for dual reuse**: Author neutral, clean watercolor / ink-and-wash art with transparent feathered edges and consistent ground/foot baselines so **both** games can render it directly without re-cutting or duplicating files.
- **Reuse the entire Healing landscape in the RPG**: Every biome backdrop plate, sky/cloud sheet, wet/dry terrain texture, rim strip, building (plus `*-rain.webp`), flora prop, lantern, boat, weather sheet, character/NPC (plus `*-rain.webp`), and audio/SFX loop added for Peaceful Walk should also be wired into `rpg-game/js/data/worldStages.js`, `skyThemes.js`, or `enemiesData.js` when applicable.
- **Keep RPG-specific assets harmonious & actually wired**: Store dedicated combat/boss/monster/weapon/item/FX/audio artwork under `public/assets/rpg/` (`enemies/`, `bosses/`, `characters/`, `items/`, `equipment/`, `fx/`, `audio/`) in the same watercolor / ink-and-wash aesthetic with modular poses (no baked UI, hit bars, or text). Always wire newly created RPG assets into `rpg-game/js/data/enemiesData.js`, `rpgConfig.js`, `rpg-game/js/world/spriteDrawer.js`, and `worldRenderer.js` (plus pre-warm in `assetLoader.js`) so no new asset sits unreferenced while old sprites keep rendering.
- **Ban crude / recycled placeholders in the RPG**: Never turn buildings, trees, gates, lighthouses, boats, tiny critters, or flat legacy packs (`assets/backdrops/world-sprites/`, `assets/backdrops/nature/`, `assets/backdrops/kenney-forest/`, `assets/sourced-props/`, `assets/sourced-hazards/`, `assets/world/critter-*.png`, `assets/vietnam/paper-lantern.svg`) into RPG enemies, bosses, or projectiles via CSS `hue-rotate`/`saturate` filters, and avoid procedural Canvas weapons/slashes when painted sprites exist under `public/assets/rpg/`.
- **Use Agent Sprite Forge** (`.agents/skills/generate2dsprite`, `generate2dmap`, `video2dsprite`, `generate2dmedia`, `codeart2d`) for sprite/FX planning, matte/alpha hygiene, registration roots, and runtime timing contracts.

## Style & Quality Rules

- Match the game's cohesive **hand-painted watercolor / ink-and-wash** look across all 11 biomes (avoid mixing flat vector silhouettes onto painted scenes).
- Bundle files locally under `public/assets/` so the app runs offline and on GitHub Pages (never rely on external runtime CDN URLs).
- Prefer optimized **WebP** with clean feathered alpha cutouts for props/characters/critters, keeping file sizes light for mobile loading.
- Pre-warm frequently used textures in `src/engine/canvas/assetCache.js` so biome switches do not pop in blank frames.
- **Weather variant sprites (characters, buildings, terrain & FX)**:
  - **No procedural weather art**: Never substitute Canvas gradients, straight `lineTo` rain streaks, `quadraticCurveTo` wave arcs, or flat geometric puddle ovals for weather effects. Source licensed assets or generate cohesive hand-painted watercolor / ink-and-wash WebP sprites under `public/assets/` (`atmosphere/`, `terrain/`, `weather/`, `town/`, `vietnam/`, `characters/`).
  - **Characters**: Whenever adding a playable character or roadside companion NPC, also create and wire a matching `*-rain.webp` raincoat/poncho variant in the exact same pose, facing direction, foot placement, padding, and watercolor ink-and-wash style.
  - **Buildings**: For wet rain-soaked houses (`*-rain.webp`), match the exact silhouette, framing, roof shape, and aspect ratio of the dry sprite. Use **exterior flood-fill** (never global white removal) when cutting out white backgrounds so cream walls, flowers, and warm interior lights stay opaque.
  - **Sky, terrain & FX overlays**: Provide distinct assets per weather (`cloud-storm.webp` for stormy rain skies, `soil-wet.webp` + `rim-grass-wet.webp` for muddy rain-soaked terrain, `rain-sheet.webp` for multi-depth rain curtains, `water-ripple.webp` for waves/ripples/puddles, `wind-gust.webp` for wind ribbons, `cloud-bank.webp` for mist). For black-background FX sheets, extract luminance-to-alpha with un-premultiplied RGB so they composite cleanly with normal `source-over` blending.
  - Match dimensions closely to base sprites (e.g., slice `player-body-rain.webp` against `player-body.webp` alpha mask so articulated limbs stay aligned).
- **Alpha/background check**: Inspect every sprite before compositing on Canvas. Never draw opaque or black-background effect sprites (such as raw masks or rings) directly with normal `source-over` blending — cut out transparency cleanly or use additive blending / cached soft radial glows.

## Provenance & Verification

1. Verify usage rights before adding any external asset (CC0, CC BY 4.0 with attribution in `README.md`, or locally generated with no third-party restrictions).
2. Record filename, source URL or generation method, creator/license, pixel dimensions, and byte size in `context/02-assets-log.md` or the numbered task log in `context/`.
3. If no suitable licensed artwork is available, explain the limitation instead of silently substituting procedurally drawn scenery or low-quality mismatched art or we can use AI to generate image.
4. Visually verify the integrated asset in the actual biome (at dawn, sunset, and night) via screenshot before finishing.
