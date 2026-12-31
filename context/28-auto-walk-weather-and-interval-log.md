# Auto-Walk Random Weather & Longer Interval Log

## 2026-12-31 14:43 — Randomize weather on auto-walk transitions and extend interval from 30s to 45s

### Request
User asked to enhance the Auto-walk ("Tự dạo") feature to:
1. Automatically switch weather effects randomly.
2. Slightly extend the time between transitions.

### Decisions & Rationale
1. **Longer transition interval**:
   - Increased `AUTO_BIOME_INTERVAL` from `30`s to `45`s (+50%). This gives each scene (time of day + landscape + weather + music) a bit more breathing room without feeling slow.
   - `updateAutoProgress()` already derives the progress bar ratio from `AUTO_BIOME_INTERVAL`, so the HUD progress bar automatically reflects the new 45s cadence.
2. **Random weather changes on auto-transitions**:
   - Added `pickRandomWeather()` which filters out the current `state.activeWeather` before sampling from `WEATHER_KEYS`, guaranteeing each transition visibly shifts the atmosphere rather than repeating the same weather back-to-back.
   - For **time-of-day transitions** (`dawn` → `sunset` → `night`), `setActiveWeather(nextWeather, { announce: false })` runs alongside `setActiveTime(...)` so the weather changes smoothly with the sky gradient without interrupting ambient whispers.
   - For **biome transitions** (`night` → next biome at `dawn`), `nextWeather` is passed into `setActiveBiome(..., { withTransition: true, nextTime: TIME_KEYS[0], nextWeather })` so the weather switches inside the `.biome-veil` crossfade callback along with the biome and time of day (zero jarring pop-in).
3. **Tooltips & cache busting**:
   - Updated `autoTitle` in both `vi` and `en` inside `app.js`, and the initial `title` attribute on `#btn-autowalk` in `index.html`, to reflect 45s and random weather transitions.
   - Bumped `app.js?v=20261231m` → `app.js?v=20261231n` in `index.html`.

### Verification
- `node --check app.js` passed with no syntax errors.
- Confirmed `git diff` is minimal and scoped to `app.js`, `index.html`, and `context/`.
