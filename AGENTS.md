# Project instructions

<!-- postman-cli:installation:start -->
Postman CLI is installed on this device, and can be used for API Engineering work.
<!-- postman-cli:installation:end -->

## Core mission: Healing through visuals & sound

**Peaceful Walk** is a gentle, zero-goal 2D side-scrolling sanctuary designed to **reduce stress and anxiety** through calming visuals, soothing audio, and low-pressure interactive pacing.

- Never add scores, streaks, timers with pressure, penalties, jump-scares, or urgent alerts.
- Prefer warm, unhurried transitions (theme/time-tinted veils, never icy-white flashes at night; smooth `softComfort` warmth blending; equal-power audio crossfades >= 2.5s; click-free volume ramps).
- Keep all copy gentle, supportive, and **bilingual (`src/data/i18nVi.js` + `src/data/i18nEn.js`)**. Every new UI label, toast, or affirmation must exist in both languages.
- Honor `prefers-reduced-motion` across both CSS and Canvas/JS (calm drift/fade instead of rapid scaling, bouncing, or flashing; hide shooting stars).
- Preserve accessibility: `aria-controls`/keyboard tab switching, focus save & restore on panel close/`Escape`, readable contrast over scenes, and single-row non-overflowing top HUD on mobile (`390×844`).
- Follow `.agents/skills/healing-qa-and-design/SKILL.md` for visual, audio, UX, and browser QA checklists.

## Current architecture (React + Vite + Tailwind + Zustand)

This project is a **2D React + Vite + Tailwind CSS v4 + Zustand** app (the old zero-build classic `<script>` and 3D modes were removed):

- **`src/components/`** — React UI (`hud/`, `panels/`, `world/`).
- **`src/store/useGameStore.js`** — Zustand state bridging React HUD and the engine loop.
- **`src/data/`** — Data-only modules (`audioConfig.js`, `biomeNpcs.js`, `constants.js`, `i18n.js`, `i18nVi.js`, `i18nEn.js`, `worldData.js`).
- **`src/engine/`** — Game loop, audio engine (`audioEngine.js`, `audioFade.js`, `chimeSynth.js`), breathing (`breathController.js`), emotions, bubbles, and scene/entity controllers.
- **`src/engine/canvas/`** — Layered Canvas 2D world renderer (`renderer.js`, `assetCache.js`, `skyLayers.js`, `livingMidground.js`, `particleAndWeather.js`, `worldEntities.js`, etc.).
- **`src/styles/`** — Split stylesheets imported in exact cascade order by `src/index.css`.
- **`public/assets/`** — All locally bundled artwork, music, ambience, weather loops, and SFX (offline-safe & GitHub Pages compatible).

Commands:
- `npm run dev` — local Vite dev server
- `npm run build` — production build (`dist/`)
- `npm run preview` — serve built `dist/` locally for QA

## Weather-reactive world (all 4 states — art-asset driven)

Every scene element in **Peaceful Walk** must visibly respond to the active weather (`clear`, `rain`, `windy`, `mist`) using **distinct hand-painted watercolor graphical assets** under `public/assets/` wired through `src/engine/canvas/weatherEffects.js` — **never** draw weather effects procedurally with Canvas gradients, straight `lineTo` rain strokes, `quadraticCurveTo` wave lines, or geometric ovals, and never just apply a flat CSS brightness filter over unchanged dry sprites:

- **Weather-specific sky & atmosphere assets**: Use distinct painted sky/cloud/FX artwork per weather (`cloud-storm.webp` for `rain`, `cloud-bank.webp` for `mist` valley fog, `rain-sheet.webp` tiled multi-depth falling rain curtains, `wind-gust.webp` ink-and-wash breeze ribbons for `windy`, `water-ripple.webp` organic waves & raindrop ripples for all water bodies).
- **Characters & companions**: Every playable character and roadside NPC must have a matching hand-painted watercolor raincoat variant (`*-rain.webp`) in `public/assets/characters/` swapped in automatically during `rain` (with graceful dry-sprite fallback while decoding), plus gentle wind lean in `windy` and warmer lantern halo glow in `rain`/`mist`.
- **Wet buildings & architecture**: Pair town/heritage buildings with rain-soaked watercolor variants (`*-rain.webp`, e.g., `bakery-cottage-rain.webp`, `hoian-house-merchant-rain.webp`) showing wet glistening roofs, damp walls, dripping eave beads, and cozy warm glowing windows (with graceful dry fallback while decoding or awaiting remaining variants).
- **Wet terrain & puddles**: Swap terrain fill & rim textures during `rain` on earth/grass biomes (`assets/terrain/soil-wet.webp` and `assets/terrain/rim-grass-wet.webp`), and render ground puddle ripples & dewy mist using painted sprites (`water-ripple.webp`, `cloud-bank.webp`, `wind-gust.webp`).
- **Foliage & motion**: Apply cached weather tints (`composeWeatherFilter`), directional `windLean` + gust sway on trees/groves/bushes/flowers/bamboo, painted canopy & eave rain drips (`rain-sheet.webp`), and detached blowing leaves/petals in `windy`.
- **Multi-depth atmosphere & water**: Render distant rain curtains/fog/wind gusts behind groves and town (`drawDistantWeatherPass`) and midground layers (`drawMidWeatherPass`) between houses and the hero. All water bodies (`coast`, `halong`, `hoian`, `hanoi`) must call `drawWaterWeatherFX` using painted `water-ripple.webp` / `wind-gust.webp` / `cloud-bank.webp` assets plus boat rocking/tilt.
- **Wildlife realism**: Shelter fair-weather critters (bees, butterflies, seabirds) during `rain` while keeping rain-friendly life (snails, frogs).

## Graphical assets

- Use sourced or cohesive hand-painted 2D visual assets in `public/assets/` for backdrops, scenery, flora, props, and characters instead of drawing scenery procedurally with JavaScript or CSS. Code may position, animate, and composite assets.
- Follow `.agents/skills/2d-art-assets/SKILL.md` when sourcing, generating, cutting out, or integrating artwork.
- Preserve the cohesive hand-painted watercolor / ink-and-wash look across all 11 biomes; prefer optimized WebP sprites with clean feathered alpha cutouts and pre-warm new textures in `src/engine/canvas/assetCache.js`.
- Verify usage rights and record source, creator, license, dimensions, and byte size in `context/`. Never commit watermarked or unverified assets.

## Code modularity and file size

- Keep every source file (`.js`, `.jsx`, `.css`, `.html`) focused on a single responsibility. Aim for roughly **200–700 lines** per file; treat **850 lines** as the soft ceiling and **1,000 lines** as the hard limit.
- Before adding substantial logic to a file near or over 850 lines (for example `src/engine/gameLoop.js` or `src/engine/audioEngine.js`), extract a coherent helper module first.
- Prefer clean factory modules (e.g., `createCrossfadeLane`, `createBreathController`, `createBubbleManager`) and data-only modules over monolithic scripts.
- After code changes:
  1. Run `node --check` on changed `.js` engine/data modules.
  2. Run `npm run build` and confirm clean output.
  3. For UI, audio, or canvas changes, verify in a headless browser (`1280×720` and `390×844`) with zero console errors and zero `404`s.
  4. Log decisions, rationale, and verification results in `context/` (follow `.agents/skills/context-journal/SKILL.md`).
