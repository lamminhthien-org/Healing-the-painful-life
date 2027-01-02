# 81 — Per-SFX Toggles & Firefly Chime Tone Options

## 2027-01-02 09:57

### Request
User reported occasionally hearing a metallic "coang" chime sound when the character touches a firefly/floating star, asked for an option to turn that sound off, and requested additional sound options.

### Reasoning & Design
- Located the trigger in [worldEntities.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/worldEntities.js#L650): touching a floating star/firefly calls `playChimeSfx()`, which plays `chime-dawn.mp3`, `chime-sunset.mp3`, or `chime-night.mp3`.
- Rather than adding only a single firefly mute flag, exposed every existing SFX category as an independent, persisted toggle in the Audio panel using the existing `.audio-chips` / `.audio-chip` visual system:
  - `chime`: Firefly chime (turns off the "coang" sound completely)
  - `steps`: Footsteps, jump, and landing SFX
  - `voice`: Thought bubble voice SFX
  - `thorn`: Thorn bump SFX
  - `breeze`: Transition breeze & rest chime SFX
  - `wildlife`: Ambient wildlife cues (owl, bamboo, wave)
- Also added a `chimeStyle` selector shown when `chime` is enabled (`auto`, `soft`, `dawn`, `sunset`, `night`) with a live preview on selection. The `soft` option reuses `rest-chime.mp3` at reduced pitch and volume to avoid the sharp metallic chime without introducing new assets or synthetic Web Audio noise.
- Persisted all options in `localStorage` under `peacefulWalkSfxOptions` so preferences survive reloads.

### Files Changed
- `src/data/audioConfig.js` — Added `SFX_OPTIONS_STORAGE_KEY`, `CHIME_STYLES`, `DEFAULT_SFX_OPTIONS`, `readSavedSfxOptions()`, `saveSfxOptions()`.
- `src/engine/audioEngine.js` — Loaded `sfxOptions`, guarded each SFX playback function, added `chimeStyle` selection in `playChimeSfx()`, and exposed `saveSfxOptions` / `setSfxOption`.
- `src/store/useGameStore.js` — Added `sfxOptions` state slice initialized with `DEFAULT_SFX_OPTIONS`.
- `src/engine/gameLoop.js` — Synced `sfxOptions` in `syncStoreState()` and registered `toggleSfxOption` and `setChimeStyle` actions with preview chime playback.
- `src/components/panels/AudioPanel.jsx` — Added SFX toggle chip group and conditional firefly chime tone selector.
- `src/data/i18nVi.js` / `src/data/i18nEn.js` — Added Vietnamese and English labels.

### Verification
- `npm run build` passed (`dist/bundle/index-DdF3xlNT.js`, 902ms).

## 2027-01-02 09:59 — Added Wind Chime, Harp & Water Drop Tones

### Reasoning & Design
- User asked to add the extra chime sound options (`chuông gió`, `đàn harp`, `giọt nước`).
- Implemented them in a dedicated lightweight Web Audio API module [chimeSynth.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/src/engine/chimeSynth.js) so they work 100% offline with zero external audio downloads, gentle low-pass filtered envelopes, and no harsh metallic transients.
- Extended `CHIME_STYLES` in `src/data/audioConfig.js` with `windchime`, `harp`, and `water`, wired them into `playChimeSfx()` in `src/engine/audioEngine.js`, and exposed them as clickable preview chips in `src/components/panels/AudioPanel.jsx` with Vietnamese and English labels.

