# 2027-01-01 00:10 — ReactJS & Tailwind CSS Migration Verification Log

## Build Verification
- `npm run build` (Vite 6.4.6 + React 19 + Tailwind CSS v4) succeeded cleanly in `5.31s` with zero asset resolution warnings:
  - `dist/index.html` (`0.96 kB`)
  - `dist/bundle/index-*.css` (`64.59 kB`)
  - `dist/bundle/index-*.js` (`516.38 kB`)
- All legacy vanilla files (`app.js`, `canvas-renderer.js`, `js/`, `css/`, root `assets/`, root `manifest.webmanifest`) removed after staging assets in `public/`.

## Bug Caught & Fixed During QA
- Initial browser load left `<div id="root"></div>` blank after `html.use-canvas` was set because `worldEntities.js` called `.appendChild()` on unused DOM-fallback layers that were intentionally omitted in React mode.
- **Fix**: Passed lightweight `nullEl()` stubs for the 25 unused DOM-fallback layer dependencies in `src/engine/gameLoop.js` while keeping the real `effectsLayer` element mounted for star bursts and release sky orbs.
- Also updated `src/styles/theme.css` asset URLs from `./assets/` to `/assets/` so Vite resolves them cleanly without warnings.

## Visual Comparison Against `docs/screenshots/` (1280×720)
Tested 8 live states via headless browser and inspected screenshots side-by-side against baseline PNGs:
1. `meadow` / `dawn` / `clear` — matches baseline sky gradient, sun, god rays, clouds, mountains, pine backdrop, windmill, rolling ground, bees, snail, player, NPC, top HUD, and bottom dock.
2. `autumn` / `sunset` / `clear` — matches baseline sunset sky, birch trees, lantern glow, mushrooms, snail, bees, signs, and warm-tinted HUD.
3. `snow` / `night` / `clear` — matches baseline night sky, crescent moon, aurora, snowy peaks, street lanterns, snow particles, and dark HUD.
4. `coast` / `sunset` / `clear` — matches baseline waves, sailboat, lighthouse beam, palm trees, and sandy ground.
5. `desert` / `sunset` / `clear` — matches baseline pyramids, dunes, palms, desert lanterns, and warm HUD.
6. `asia` / `dawn` / `clear` — matches baseline snowy peak, cherry blossoms, falling petals, bamboo, stone lanterns, pagoda, and arched bridge.
7. `storm` / `night` / `storm` — matches baseline stormy sky, rain streaks, wind gusts, ground splashes, lanterns, red storm-dot indicators.
8. `meadow` / `dawn` / `rain` + Biome selector popover (`#btn-biome`) — renders all 10 biomes cleanly in a frosted 3-column grid with count badge `10`, red dots on hardship biomes, and legend.

## Remaining Notes
- File sizes: every file under 850 lines except `src/engine/gameLoop.js` (879 lines, under the 1,000-line hard limit).
- No console errors observed across all 8 tested scenes.
- Note: GitHub Pages deployment should serve `dist/` (or configure a GitHub Actions Vite build workflow) if publishing from `main`.
