# Visual & Audio Anxiety-Relief Therapy + Audio Engine Fixes Log

## 2027-01-01 03:28

### Context & Goal

The user shared that they often feel anxious from life pressures and unexpected incidents and asked to use this game as a calming visual and sound therapy tool (and then push the changes).

### Audit Findings (Existing Bugs Fixed)

Before adding new therapy tools, auditing the React-migrated engine uncovered five real bugs that weakened visual and sound therapy:

1. **Music volume slider disconnected (`src/engine/gameLoop.js`)**: `gameLoop.js` read/wrote `audioEngine.audio.musicVolume`, while `audioEngine.js` uses `audio.volume`. Adjusting the slider had no effect on music playback, and `syncStoreState()` reset the displayed slider back to `45%` whenever changing scene, time, weather, or auto-walk.
2. **12 missing ambient soundscape 404s (`src/engine/audioEngine.js`, `src/data/audioConfig.js`)**: Vietnam landmark biomes (`halong`, `hoian`, `hanoi`, `sapa`) had music mappings in `AUDIO_TRACKS` but no corresponding files in `public/assets/sfx/amb/`, causing silent ambient beds across all 12 Vietnam scene/time combinations.
3. **Footsteps always playing at jog cadence/volume (`src/engine/gameLoop.js`)**: `audioEngine.playStepSfx?.(state.activeBiome)` passed a non-empty string for the boolean `isJog` parameter, making gentle walks use the faster/louder jog SFX path.
4. **Wildlife cues never ticked & thunder/lightning out of sync (`src/engine/gameLoop.js`)**: `audioEngine.maybePlayWildlifeCue(dt)` was never called in the React game loop, and thunder SFX ran on a separate timer from `particleAndWeather.js` lightning flashes instead of wiring `onLightning`.
5. **Invisible thought-release floating orb (`src/components/world/WorldStage.jsx`, `src/engine/worldEntities.js`, `src/engine/gameLoop.js`)**: `.release-orb` was appended to `.effects-layer`, which `effects.css` hides with `display: none !important` whenever `html.use-canvas` is active. In addition, `spawnReleaseMotes()` used a `nullEl()` stub rect, originating motes from `(0, 0)` instead of `#panel-release` or the lower-center viewport.

### Design & Implementation Decisions

- **Reused existing sourced assets only (no new procedural artwork or unverified files)**:
  - All breath phase sound cues reuse bundled CC0/CC-BY audio (`chime-dawn.mp3`/`chime-sunset.mp3`/`chime-night.mp3`, `rest-chime.mp3`, `transition-breeze.mp3`) at gentle volume.
  - Visual breathing guidance uses CSS radial aura / transform transitions over the existing Canvas 2D world, matching the existing `.breath-orb` and respecting `prefers-reduced-motion`.
- **Ambient soundscape alias map (`AMB_TRACK_ALIASES` in `src/data/audioConfig.js`)**:
  - Mapped `halong → coast`, `hoian → asia`, `hanoi → meadow/autumn`, and `sapa → forest`, matching their curated soundtrack pairings and enabling waves/bamboo/night-owl wildlife cues for those landmarks.
- **Independent Nature & Ambience slider (`ambVol`)**:
  - Extended `readSavedAudioVolumes()` / `saveAudioVolumes()` and `AudioPanel.jsx` so players can blend **Music**, **Nature & ambience**, and **Chimes & effects** separately, plus quick soundscape chips (`clear`, `rain`, `windy`, `mist`, `storm`).
- **Guided Breathing & 5-4-3-2-1 Grounding (`src/engine/breathController.js`, `BreathPanel.jsx`, `GroundingSection.jsx`, `TopHud.jsx`)**:
  - Added the **`4-7-8`** rhythm alongside `4-4-6` and `4-6` with exact per-phase CSS animation timing (`breathPhaseSecs`), cycle tracking, optional breath-phase chime toggle, a **Soften scene** action (`softenScene`: enables warm eye-comfort tint, eases storm/windy weather to gentle rain, sits the traveler down to rest, triggers calm mood + chime), and a subtle screen-edge ambient breath aura synced across Canvas 2D.
  - Added a bilingual **5-4-3-2-1 Grounding** tab tailored to sudden anxiety and unexpected stress, anchored in the sights and sounds of the world.
  - Placed a compact quick-access Breathe icon button (`#btn-breath-quick`) in `TopHud.jsx` so support is one tap away.
- **Canvas-visible Thought Release (`WorldStage.jsx`)**:
  - Moved floating `.release-orb` pills into React state (`releaseOrbs` in `useGameStore.js`) inside a visible `.release-orbs-layer` above Canvas 2D, and fixed `spawnReleaseMotes()` fallback origin coordinates.
- **Code Modularity (`AGENTS.md`)**:
  - Extracted `src/engine/breathController.js` and `src/engine/gameLoopHelpers.js` so `src/engine/gameLoop.js` dropped from 908 lines to comfortably below the 850-line soft ceiling.
  - Added therapy UI styles in a dedicated `src/styles/therapy.css` stylesheet loaded before `responsive.css`.

### Verification

- **Audio Asset Audit**: Verified all music tracks, ambient beds (via `AMB_TRACK_ALIASES`), weather loops, thunder SFX, breeze, rest chime, wildlife cues, chimes, and footstep pairs exist under `public/assets/` — **0 missing files** (previously 12 missing Vietnam landmark ambient beds).
- **Syntax Checks (`node --check`)**: Passed on all modified/created JS modules (`audioEngine.js`, `breathController.js`, `gameLoopHelpers.js`, `gameLoop.js`, `worldEntities.js`, `audioConfig.js`, `constants.js`).
- **Production Build (`npm run build`)**: Succeeded cleanly (`dist/index.html`, `dist/bundle/index-*.css`, `dist/bundle/index-*.js`).
- **Browser QA (`http://localhost:4173/?biome=hoian&time=night&weather=rain&lang=vi`)**:
  - Zero JS runtime errors and zero `404`s.
  - `#btn-breath-quick` opens `#panel-breath` with `Nhịp thở` and `5-4-3-2-1` tabs, `4-7-8` / `4-4-6` / `4-6` patterns, breath chime toggle, and `Làm dịu cảnh`; starting `4-7-8` sets `#breath-phase` to `"Hít vào..."` and activates `.breath-screen-aura.is-active`.
  - Fixed a layering issue caught during QA where the expanding `.breath-halo` could overlap `.breath-tools` (`pointer-events: none` on `.breath-halo`/`.breath-orb` and `position: relative; z-index: 2` on controls below).
  - `5-4-3-2-1` tab displays step `5` (`Nhìn thấy`).
  - `#panel-audio` displays 5 soundscape chips and 3 independent sliders (`#vol-music`, `#vol-amb`, `#vol-sfx`); setting `#vol-music` to `72` updates `#val-music` to `72%` and persists after switching time of day to `Hoàng hôn`.
  - Submitting `"hơi lo lắng hôm nay"` in `#panel-release` renders a visible `.release-orb` inside `.release-orbs-layer` above Canvas 2D.
  - Mobile `390×844` screenshot confirmed single-row non-overlapping top HUD (`banner` right edge `380px <= 390px`, zero horizontal overflow).
