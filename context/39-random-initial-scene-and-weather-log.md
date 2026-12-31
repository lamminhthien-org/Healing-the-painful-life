# 39 — Random Initial Scene, Time & Weather Log

## 2026-12-31 16:45

### Requirement
The user requested that every time the app opens, it automatically picks a random scene and random weather effect instead of always starting with the hardcoded default (`meadow` / `dawn` / `clear`).

### Design Decisions
- **Randomize `biome`, `time`, and `weather` before first level build** (`app.js`):
  - Added a small `pickRandomItem(items)` helper and initialized `initialBiome`, `initialTime`, and `initialWeather` from `BIOME_KEYS`, `TIME_KEYS`, and `WEATHER_KEYS` right before creating `state`.
  - Applied `document.body.dataset.biome`, `htmlEl.setAttribute('data-time', ...)`, and `htmlEl.setAttribute('data-weather', ...)` immediately before `rebuildLevel(state.activeBiome)` so the level is built only once with the chosen biome (no double rebuild, no unintended transition breeze SFX before user interaction).
  - Kept the random weather intact even when a storm biome (`storm`, `ruins`, `gale`) is selected on initial load, instead of forcing `BIOME_SIGNATURE_WEATHER`.
- **Sync active HUD controls** (`app.js`):
  - Added `syncSceneSelectionButtons()` and called it right after `timeButtons` is queried so `.is-active` and `aria-pressed` match the randomized biome, time, and weather instead of the static defaults in `index.html`.
  - Existing `applyLanguage(currentLang, false)` at the end of `app.js` already calls `syncDockTriggers()` and `syncEmotionState(true)`.
- **Cache-busting** (`index.html`):
  - Bumped `app.js?v=20261231v` to `app.js?v=20261231w`.

### Verification
- `node --check app.js` passed with exit code `0`.
- Headless Google Chrome (`--dump-dom`) loaded the app 6 times against a local static server:
  1. `biome=ruins`, `time=sunset`, `weather=windy`
  2. `biome=meadow`, `time=dawn`, `weather=mist`
  3. `biome=coast`, `time=night`, `weather=rain`
  4. `biome=gale`, `time=night`, `weather=rain`
  5. `biome=forest`, `time=night`, `weather=mist`
  6. `biome=desert`, `time=sunset`, `weather=windy`
- Confirmed on every load that the active biome, time, and weather dock buttons (`is-active`) matched `body[data-biome]`, `html[data-time]`, and `html[data-weather]`.
