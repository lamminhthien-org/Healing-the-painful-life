# Auto-Walk Wait For Music End Log

## 2026-12-31 15:30 — Wait until the current music track finishes before switching biome, time, and weather

### Request
User asked that during the Auto-walk ("Tự dạo") feature, the scene should wait until the current music track finishes playing before switching to a different landscape and weather, then push the changes.

### Decisions & Rationale
1. **Music-end trigger instead of fixed 45s timer**:
   - `createAudioDeck(src, { loop = true })` now lets music decks disable looping (`loop: !state.autoWalk`) while ambient and weather decks continue looping seamlessly.
   - `attachMusicDeckEndHandler(deck)` listens for the `ended` event on `audio.activeDeck` and calls `handleAutoTrackEnded()`. The main loop also checks `audio.activeDeck.ended` as a safeguard.
   - `toggleAutoWalk()` now calls `ensureAudio()` when turning Auto-walk ON so music unlocks and plays right away, and calls `syncMusicLoopMode()` when toggling ON/OFF so normal looping resumes when Auto-walk is disabled.
2. **Switch landscape, time of day, and weather together**:
   - Extracted `advanceAutoScene()`, which advances both `BIOME_KEYS` (`+1 mod 10`) and `TIME_KEYS` (`+1 mod 3`) and picks a different random weather via `pickRandomWeather()`, all inside the existing `.biome-veil` crossfade via `setActiveBiome(...)`.
   - Because `gcd(10, 3) = 1`, each transition visibly changes the biome, time of day, and weather while cycling through all 30 combinations.
3. **Graceful queueing & fallback**:
   - If the track ends while the player is resting or holding left/right, `state.autoTrackEnded = true` queues the transition until Auto-walk resumes; manual biome/time changes clear the flag.
   - If audio is muted, volume is `0`, locked, paused, or errored (`!isAutoMusicActive()`), Auto-walk falls back to the existing `AUTO_BIOME_INTERVAL` (45s) timer so it never gets stuck.
   - While music IS actively playing, `state.autoBiomeTimer` is held at `0` so slow buffering or long tracks are never cut off early.
4. **Progress bar & cache busting**:
   - `updateAutoProgress()` now reflects `deck.currentTime / deck.duration` when music is playing, falling back to `autoBiomeTimer / AUTO_BIOME_INTERVAL` otherwise.
   - Updated `autoTitle` tooltips in VI/EN (`app.js`) and initial `title` on `#btn-autowalk` (`index.html`).
   - Bumped `app.js?v=20261231ae` → `app.js?v=20261231af` in `index.html`.

### Verification
- `node --check app.js` passed with exit code 0.
- Reviewed `git diff` across `app.js`, `index.html`, and `context/48-auto-walk-wait-for-music-end-log.md`.
