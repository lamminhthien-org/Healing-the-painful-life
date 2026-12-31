# Modularize Long Source Files

## 2026-12-31 23:42 — Refactoring Rationale & Breakdown

### Goal
Split the three oversized monolithic source files (`app.js`, `canvas-renderer.js`, and `styles.css`) into smaller, focused modules for readability and easier maintenance while keeping the zero-build static architecture (works offline via `file://` and on GitHub Pages without a bundler or ES module CORS issues).

### Design Decisions
- **Classic ordered `<script defer>` + shared namespaces**: Used `window.CalmCanvas` for renderer helpers and `window.CalmWorld` for app data, config, math, DOM builders, and the audio engine. Rejected ES modules (`type="module"`) so offline `file://` loading continues to work seamlessly.
- **Ordered `<link rel="stylesheet">` CSS modules**: Split `styles.css` strictly along section-comment boundaries to preserve exact cascade/specificity order. Updated all 16 `url("assets/...")` references inside `css/base.css` and `css/world-atmosphere.css` to `url("../assets/...")`.
- **Parallel delegation**: Used three cost-effective `flash` subagents to refactor CSS, Canvas Renderer, and App JS independently without file collisions, then wired everything in `index.html`.
- **Removed superseded `styles.css`**: Deleted the old monolithic `styles.css` once byte-equivalence (after `../assets/` normalization) was confirmed.

### File Breakdown

#### CSS (`css/`, replacing 4,090-line `styles.css`)
- `css/base.css` — 305 lines (`:root`, time-of-day themes, biome themes, root/stage)
- `css/world-atmosphere.css` — 737 lines (sky, celestial, god rays, clouds, parallax, backdrops, mist, props, critters, stars, motes)
- `css/world-entities.css` — 766 lines (player character, emotion FX, ground, vignette, veil, eye comfort, terraces/ledges/thorns, NPCs, speech bubbles, signpost banner)
- `css/hud.css` — 1,069 lines (top HUD, auto-hide nav, popover menus, panels, breathing orb, release form, toast, dock, story panel, mood pill)
- `css/effects.css` — 408 lines (foliage wind sway, birds, weather overlay, canvas layer, rain/ripples/wind/mist)
- `css/responsive.css` — 805 lines (touch controls, `@media` breakpoints, reduced motion, life storm markers)

#### Canvas Renderer (`js/canvas/` + `canvas-renderer.js`, down from 4,594 lines)
- `js/canvas/sky-themes.js` — 677 lines (`SKY_THEMES`, `PARALLAX_ASSETS`)
- `js/canvas/fx-and-icons.js` — 331 lines (`mod`, `wrappedDelta`, `drawFourPointStar`, `drawEmotionFx`, `drawSignIcon`, `drawPineSilhouette`, `drawCottageWithSmoke`)
- `js/canvas/props.js` — 844 lines (sprite cache, prop slot resolution, ground rim details, ledges, thorns)
- `js/canvas/living-backdrop.js` — 1,248 lines (`drawBiomeLivingBackdrop` for all 10 biomes)
- `js/canvas/living-midground.js` — 218 lines (`drawBiomeLivingMidground`)
- `canvas-renderer.js` — 1,360 lines (`createWorldCanvasRenderer` + `window.createWorldCanvasRenderer`)

#### App JS (`js/` + `app.js`, down from 4,860 lines)
- `js/constants.js` — 105 lines (world/motion/bubble constants, biome/time/weather/emotion keys, `BREATH_PATTERNS`)
- `js/i18n.js` — 1,088 lines (`I18N` EN/VI dictionary and `detectInitialLang`)
- `js/world-data.js` — 345 lines (`SIGNPOSTS`, `FAR_TREES`, `MID_PROPS`, `PROP_ASSETS`, `BIOME_PROP_ASSETS`, critters, stars, clouds, `BIOME_LEVELS`)
- `js/audio-config.js` — 141 lines (audio/SFX constants and volume persistence helpers)
- `js/terrain-math.js` — 114 lines (periodic math, terrain height/slope/ledge/auto-jump helpers)
- `js/dom-builders.js` — 400 lines (pure DOM builders for props, critters, terrain, thorns, NPCs, motes, weather)
- `js/audio-engine.js` — 392 lines (`createAudioEngine(deps)` managing decks, crossfade, weather audio, wildlife, SFX)
- `app.js` — 2,604 lines (stateful core, world instantiation, bubbles, emotions, scene transitions, UI bindings, `tick()`)

### Verification
- `node --check` passed on all 14 JS files.
- CSS split verified: `305 + 737 + 766 + 1069 + 408 + 805 = 4,090` lines, balanced braces, 16/16 `url("../assets/...")` targets exist on disk, exact byte-for-byte match to original `styles.css` after normalizing `../assets/`.
- Canvas renderer VM smoke test passed across all 10 biomes × 3 times of day (30 frames rendered, 0 `ReferenceError`s).
- App JS VM integration test passed: all 84 moved symbols bound on `window.CalmWorld`, `tick()` and UI interaction simulation clean.
- Combined HTML script load check verified every `<link>` and `<script>` referenced in `index.html` exists on disk.
