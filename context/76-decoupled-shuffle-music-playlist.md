# 76 — Decoupled Auto-Shuffle Music & Scrollable Playlist

## 2027-01-02 09:31

### Request
- Remove automatic music switching when changing scenes (biome/time) or weather.
- Keep music playing continuously with automatic track advance and automatic shuffle.
- Add a scrollable playlist UI inside the audio panel so users can scroll and pick any track.

### Decisions & Reasoning
1. **Decouple music from ambience/weather** ([audioEngine.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/audioEngine.js), [sceneController.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/sceneController.js)):
   - Previously, `crossfadeToTrack()` switched both the music deck and the ambience deck together, and `sceneController` called `syncAudioTrack()` on biome/time changes (which cleared `manualTrackKey` and jumped to the scene's track).
   - Split ambience handling into a dedicated `syncAmbience()` with its own fade loop (`ambFadeRaf`). Changing biome/time now updates only the ambient nature bed, and changing weather updates only weather SFX (`rain`/`windy`/`mist`), leaving the active music track playing uninterrupted.
2. **Continuous auto-shuffle queue** ([audioEngine.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/audioEngine.js)):
   - Added Fisher-Yates `buildShuffledQueue(avoidFirstKey)` across the 21 unique tracks in `PLAYLIST_KEYS`.
   - Playback starts on a random shuffled track instead of always `meadow-dawn`.
   - `handleMusicDeckEnd()` now always calls `stepTrack(1, { preserveUnlock: true })` to advance through the shuffled queue (reshuffling without immediate repeat at cycle boundaries). If `autoWalk` is active, it still triggers `onAutoTrackEnded()` so the scenery gently rotates.
   - Added `selectTrack(key)` and `shuffleNow()` APIs, wired into `useGameStore` via [gameLoop.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/gameLoop.js).
3. **Scrollable playlist UI** ([AudioPanel.jsx](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/components/panels/AudioPanel.jsx), [hud-bar.css](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/styles/hud-bar.css)):
   - Replaced the scene label in `.now-playing-top` with an auto-shuffle badge (`audioShuffleBadge`).
   - Changed `.now-playing-controls` to 3 columns: Prev / Shuffle / Next.
   - Added `.playlist-scroll` (`max-height: 176px; overflow-y: auto;`) displaying all 21 unique tracks with number, title, and artist. Active track is highlighted and auto-scrolled into view when opening the panel or switching tracks.
   - Updated i18n copy in [i18nVi.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/data/i18nVi.js) and [i18nEn.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/data/i18nEn.js).

### Verification
- `node --check` passed on `src/engine/audioEngine.js`, `src/engine/sceneController.js`, `src/engine/gameLoop.js`, `src/store/useGameStore.js`, `src/data/i18nVi.js`, and `src/data/i18nEn.js`.
- `npm run build` (`vite build`) succeeded with 0 errors (`dist/bundle/index-D9mySlBG.css`, `dist/bundle/index-CUFPyxI-.js`).

## 2027-01-02 09:34 — Fixed 2.5-minute auto scene/time/weather timer

### Request
- Automatically switch scene (biome), time of day (dawn/sunset/night), and weather every **2.5 minutes (150s)** instead of tying scene rotation to music track duration.

### Changes
- Updated `AUTO_BIOME_INTERVAL` from `45` to `150` in [constants.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/data/constants.js).
- Updated `updateAutoProgress(dt)` in [sceneController.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/sceneController.js) to accumulate `state.autoBiomeTimer += dt` during auto-walk and trigger `advanceAutoScene()` at `AUTO_BIOME_INTERVAL` (150s), completely independent of music playback duration.
- Removed `onAutoTrackEnded()` call from `handleMusicDeckEnd()` in [audioEngine.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/audioEngine.js) so music ending only advances/shuffles the music queue.

### Verification
- `node --check` and `npm run build` (`vite build`) both pass.
