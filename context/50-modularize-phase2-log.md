# Modularize Long Source Files — Phase 2

## 2026-12-31 23:47 — Bringing Every Source File Under ~850 Lines

### Goal
Following Phase 1 (`32e4ca3`), split the five remaining files above 1,000 lines (`app.js`, `canvas-renderer.js`, `js/canvas/living-backdrop.js`, `js/i18n.js`, `css/hud.css`) using 4 parallel `flash` subagents while preserving the zero-build offline static architecture.

### File Breakdown

#### App JS Controllers (`js/` + `app.js`, down from 2,604 → 776 lines; originally 4,859)
- `js/bubbles.js` — 374 lines (`CalmWorld.createBubbleManager(deps)`)
- `js/emotions.js` — 207 lines (`CalmWorld.createEmotionController(deps)`)
- `js/scene-controller.js` — 533 lines (`CalmWorld.createSceneController(deps)`)
- `js/world-entities.js` — 681 lines (`CalmWorld.createWorldEntities(deps)`)
- `js/ui-panels.js` — 409 lines (`CalmWorld.createUiPanels(deps)`)
- `app.js` — 776 lines (core state, DOM refs, viewport metrics, canvas setup, wiring, `tick()`, input bindings, `applyLanguage`)

#### Canvas Renderer (`js/canvas/` + `canvas-renderer.js`, down from 1,360 → 574 lines; originally 4,594)
- `js/canvas/asset-cache.js` — 162 lines (`CC.createAssetCache`, tiled strip/mist/sprite/shadow helpers)
- `js/canvas/particle-and-weather.js` — 510 lines (`CC.createWeatherAndParticles`)
- `js/canvas/world-entities.js` — 510 lines (far trees, mid props, rolling ground, signposts, NPCs, critters, stars, player)
- `canvas-renderer.js` — 574 lines (`window.createWorldCanvasRenderer`)

#### Living Backdrop (`js/canvas/living-backdrop.js`, down from 1,248 → 29 lines)
- `js/canvas/backdrop-nature.js` — 551 lines (`meadow`, `desert`, `snow`, `autumn`, `forest`)
- `js/canvas/backdrop-worlds.js` — 763 lines (`coast`, `asia`, `storm`, `ruins`, `gale`)
- `js/canvas/living-backdrop.js` — 29 lines (dispatcher preserving exact signature)

#### i18n (`js/i18n.js`, down from 1,088 → 40 lines)
- `js/i18n-vi.js` — 532 lines
- `js/i18n-en.js` — 532 lines
- `js/i18n.js` — 40 lines (`detectInitialLang` + `CW.I18N` guard)

#### HUD CSS (`css/hud.css` removed, 1,069 lines split cleanly)
- `css/hud-bar.css` — 509 lines
- `css/hud-panels.css` — 560 lines

### Verification
- Every single CSS and JS file referenced in `index.html` exists on disk and is ≤ 844 lines.
- `node --check` passed on all 26 JS files.
- `css/hud-bar.css` + `css/hud-panels.css` exact byte-for-byte match to Phase 1 `css/hud.css` (21,222 bytes, balanced braces).
- `js/i18n-vi.js` + `js/i18n-en.js` + `js/i18n.js` `assert.deepStrictEqual` match to Phase 1 `js/i18n.js`.
- Living backdrop VM test: 90 render invocations across 10 biomes with balanced `save`/`restore`, 0 errors.
- Canvas renderer VM test: 55 frames, 24,174 draw calls, 0 NaN warnings, 1 lightning callback.
- Full 26-script VM integration test passed for both `withCanvas=true` and `withCanvas=false` (DOM fallback).
