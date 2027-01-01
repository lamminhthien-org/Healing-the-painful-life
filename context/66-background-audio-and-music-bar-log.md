# 66 — Background Audio Playback & Music Menu Bar Controls

## 2027-01-01 04:33

### Audit Findings (Before Fix)

1. **Does audio keep playing in the background?**
   - Yes, once unlocked by a user gesture, HTML `<audio>` elements (`activeDeck`, `activeAmbDeck`, `activeWeatherDeck`) keep playing when the tab is hidden because `onVisibilityChange` only pauses the `requestAnimationFrame` render loop.
2. **Issues found with background track switching:**
   - `crossfadeToTrack()` animated volume from `0` to target using `requestAnimationFrame`. When `document.hidden` is true, browsers pause/throttle `rAF`, so newly started tracks could stay **silent (`volume = 0`)** until returning to the tab.
   - Outside `Auto-Walk`, `deck.loop` was `true`, so the current song repeated forever instead of advancing to the next track.
   - In `Auto-Walk`, `runAutoTransition()` waited on `setTimeout` + CSS veil transitions even while `document.hidden`, delaying scene/track switches in background tabs.
   - No `Media Session API` metadata or lock-screen / media-key handlers were wired up.

### Changes Made

- [src/data/audioConfig.js](../src/data/audioConfig.js): Added deduplicated `PLAYLIST_KEYS` (unique tracks by `src` so Vietnam-aliased scenes are not repeated during Prev/Next).
- [src/engine/audioEngine.js](../src/engine/audioEngine.js):
  - Added `flushAudioFade()` and immediate volume snap in `crossfadeToTrack()` when `document.hidden` is true (or `REDUCED_MOTION` / `forceImmediate`).
  - Added `prevTrack()` / `nextTrack()` / `stepTrack()` with `manualTrackKey` support.
  - Set music deck `loop = false` so tracks automatically advance when finished both in Auto-Walk (advancing scene + track) and outside Auto-Walk (advancing to the next track in `PLAYLIST_KEYS`).
  - Added `Media Session API` integration (`metadata`, `playbackState`, `previoustrack`, `nexttrack`, `play`, `pause`).
  - Added `onTrackMetaChange` callback reporting `title`, `meta`, `index`, and `total`.
- [src/engine/sceneController.js](../src/engine/sceneController.js): Updated `runAutoTransition()` to call `applyNext()` immediately when `document.hidden` is true.
- [src/engine/gameLoop.js](../src/engine/gameLoop.js): Called `audioEngine.flushAudioFade?.()` on `visibilitychange` when hidden, mirrored track index/total into Zustand, and registered `prevTrack`/`nextTrack` actions.
- [src/store/useGameStore.js](../src/store/useGameStore.js): Added `trackIndex` and `trackTotal`.
- [src/components/hud/TopHud.jsx](../src/components/hud/TopHud.jsx) & [src/styles/hud-bar.css](../src/styles/hud-bar.css) & [src/styles/responsive.css](../src/styles/responsive.css): Replaced the standalone audio icon with a compact `.music-bar-pill` displaying the current track title with Previous/Next buttons in the top menu bar (collapsing cleanly to icon-only on narrow mobile widths `<= 760px` to preserve single-row HUD layout).
- [src/components/panels/AudioPanel.jsx](../src/components/panels/AudioPanel.jsx): Added track counter (`index + 1 / total`) and Previous/Next transport buttons inside `.now-playing`.
- [src/data/i18nVi.js](../src/data/i18nVi.js) & [src/data/i18nEn.js](../src/data/i18nEn.js): Added `audioPrevTrack` / `audioNextTrack` labels and updated `audioNote`.

### Verification

- `npm run build`: Passed (`vite build`, 1682 modules transformed).
- `node --check`: Passed on `audioConfig.js`, `audioEngine.js`, `sceneController.js`, `gameLoop.js`, and `useGameStore.js`.
