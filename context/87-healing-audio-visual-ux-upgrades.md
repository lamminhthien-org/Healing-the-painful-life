# 87 — Healing Audio, Visual & Therapy UX Upgrades

## 2027-01-02 20:28

### Goal
Improve **Peaceful Walk** across audio, visuals, and interactive UX with the single goal of reducing stress and anxiety, using parallel sub-agents for audit and implementation while keeping every module clean, offline-safe, and within file-size guidelines.

### Summary of Changes

#### 1. Audio & Sound Therapy (`src/engine/audioFade.js`, `src/engine/audioEngine.js`, `src/engine/chimeSynth.js`, `src/data/audioConfig.js`, `src/components/panels/AudioPanel.jsx`, `src/styles/audio-panel.css`)
- **Weather loop fix**: `syncWeatherAudio()` now passes `{ loop: true }` so rain, wind, and mist ambience never stop after one playthrough.
- **Equal-power crossfades & orphan-deck cleanup**: Extracted `audioFade.js` (`equalPowerPair`, `stopAndClearDeck`, `createVolumeRamper`, `createCrossfadeLane`, `createSleepTimer`, etc.) so `audioEngine.js` stays at **795 lines**. Interrupted fades always dispose old decks, and weather transitions now crossfade smoothly (`AUDIO_FADE_MS` raised from `1400` → `2600ms`).
- **Click-free volume ramping**: Mute/unmute and slider drags smoothly ramp volume via `requestAnimationFrame` instead of snapping `.volume`.
- **Respect `sfxVolume === 0`**: `playBreathCueSfx()` now silences properly when SFX is 0% and reuses `playOneShot()`.
- **Warm chime bus & spacing**: `chimeSynth.js` adds a guarded shared Web Audio bus (`lowpass 2400 Hz` → `DynamicsCompressorNode` + subtle delay/feedback tail), softens wind-chime attack (`18ms` → `40ms`), and adds a 500ms cooldown in `playChimeSfx()`.
- **Breathing ducking**: Active guided breathing gently ducks music volume by ~18% and ramps back smoothly on pause/stop.
- **Unwind / Sleep timer**: Added `Off / 10m / 20m / 30m` presets in the Audio Effects tab with a smooth 60-second fade-out and calm completion toast (`sleepTimerDone`).
- Fixed duplicate `id="btn-panel-shuffle"` IDs across tabs.

#### 2. Visual Calmness & Canvas Breath Sync (`src/engine/canvas/renderer.js`, `livingMidground.js`, `particleAndWeather.js`, `worldEntities.js`, `fxAndIcons.js`)
- **Night-safe transitions**: Replaced icy-white biome crossfade flash with theme/time-tinted soft veils (peak `0.55` biome, `0.42` time-of-day) and added gentle `time`-of-day crossfades.
- **Smooth `softComfort` lerp**: Eased eye-comfort warm tint over ~0.45s instead of snapping in a single frame.
- **Calmer motion & wrap fixes**: Slowed meadow butterfly flapping (`11` → `5.0` rad/s), smoothed desert lizard ping-pong motion, fixed mist wisp negative-modulo wrap with `mod()`, spaced/softened shooting stars (`11s` → `24s`, alpha `0.45`), and softened the `angry` icon opacity.
- **Ha Long Bay living midground**: Added gentle water sparkles (`light.png`) and slow drifting sea-mist wisps (`trace_01.png`) for `halong`.
- **Sunset rim harmony & perf**: Added warm sunset tint to `rim-*.webp` terrain rims and cached soft radial glow canvases to reduce per-frame `createRadialGradient` allocations.
- **Canvas breath aura sync**: Passed `breathRunning`, `breathScale`, and `breathPhaseKey` into `renderer.render(...)` to softly breathe the hero's calm halo and ease vignette edges during guided breathing.
- **Honored `reducedMotion`**: Forwarded live `reducedMotion` across `renderer.js`, `livingMidground.js`, and `particleAndWeather.js` to damp sway/rain/wind and hide shooting stars.

#### 3. Therapy UX & Accessibility (`src/engine/breathController.js`, `BreathPanel.jsx`, `GroundingSection.jsx`, `ReleasePanel.jsx`, `PanelShell.jsx`, `TopHud.jsx`, `therapy.css`, `bubbles.css`, `gameLoop.js`, `useGameStore.js`, `i18nVi.js`, `i18nEn.js`)
- **One-tap "Dịu lại / Calm now" (`#btn-calm-now`)**: Softens screen warmth, eases windy weather to gentle mist, sits Milo down to rest, switches mood to `calm`, opens `#panel-breath`, and starts `4-6` breathing with a comforting toast. Collapses cleanly to an icon on mobile (`390×844`).
- **Monotonic breathing timer & warm affirmations**: Replaced drifting `setInterval` + `setTimeout` with a monotonic `phaseEndsAt` ticker, added gentle pause affirmation (`breathPauseWarm`) and warm cycle copy (`breathCyclesWarm`), and persisted `groundingStep` across tab switches in `useGameStore`.
- **Better thought-release ritual**: Lowered `.release-orbs-layer` / `.release-orb` behind open panels (`z-index: 38`) so floating pills never block readable text, added `releaseReply` confirmation inside `ReleasePanel`, and added soft fade fallback under `prefers-reduced-motion`.
- **Accessibility**: Added `aria-modal="false"`, focus save/restore on `Escape`/close in `PanelShell.jsx`, `aria-controls` + ArrowLeft/Right keyboard tab switching in `BreathPanel.jsx`, and full `prefers-reduced-motion` overrides for `.breath-orb`, `.breath-halo`, `.release-orb`, and `.grounding-dot`.

### Verification
- `node --check` passed on all 10 modified/created engine JS files.
- `npm run build` passed (`dist/bundle/index-Cu7u0vBs.css`, `dist/bundle/index-Li7u32vb.js`).
- Headless Chrome CDP QA against `vite preview`:
  - `0` runtime console/page errors, `0` failed network requests (`404`).
  - Desktop `1280×720` (`halong` · sunset · windy): clicking `#btn-calm-now` switched `soft=true`, `weather=mist`, opened `#panel-breath`, started `"Hít vào..."`, and activated `.breath-screen-aura.is-active`.
  - Audio Effects tab rendered sleep timer options `["Tắt", "10m", "20m", "30m"]` with zero duplicate shuffle IDs.
  - Mobile `390×844` (`coast` · night · clear): `scrollWidth === 390`, single-row crisp top HUD with zero overflow.
