# 21 — Smooth Time-of-Day & Biome Transitions Log

## 2026-12-31 13:02

### Request
User requested smoother, more gradual transitions when switching between morning, afternoon/sunset, and night, as well as when changing scenes/biomes — eliminating abrupt snaps/cuts or frame stutters — and asked to test the result.

### Root Causes Identified
1. **Un-animatable CSS gradients**: `.sky-layer`, `.mist-band`, `.vignette-layer`, and `.celestial-body` relied on `transition: background 0.9s ease` over `linear-gradient()` / `radial-gradient()`. Browsers snap CSS gradients instantaneously instead of interpolating them.
2. **Instant SVG ground strokes**: `#ground-cap-shadow-path`, `#ground-cap-path`, and `#ground-rim-path` had no `transition: stroke`, so terrain rim colors jumped immediately.
3. **Full-screen blur stall**: `.biome-veil` applied `backdrop-filter: blur(4px)` over `100vw × 100dvh` during opacity animation, causing frame drops ("bị khựng").
4. **Abrupt veil color shift & opaque cut for time changes**: Auto-walk covered dawn → sunset → night with `.biome-veil`, swapped attributes instantly at 650ms, and changed the veil's own `background` underneath while visible. Manual time/biome button clicks had no crossfade orchestration at all.

### Changes Made
- **[styles.css](../styles.css)**:
  - Added shared transition tokens: `--time-transition: 2.2s cubic-bezier(0.37, 0, 0.63, 1)`, `--sun-transition: 2.4s cubic-bezier(0.37, 0, 0.63, 1)`, `--biome-layer-transition: 1.1s ease-in-out`.
  - Added `.crossfade-snapshot` overlay rule and set `overflow: hidden` on `.sky-layer`, `.mist-band`, and `.vignette-layer` so outgoing gradients crossfade smoothly via GPU-composited `opacity`.
  - Crossfaded `.celestial-body` sun/sunset/moon disks with pure CSS `::before` and `::after` opacity layers while arcing `transform` over `2.4s`.
  - Upgraded lighting/filter transitions across `.sky-stars`, `.god-rays`, `.cloud-img`, parallax strips, `.world-prop`, `.critter-sprite`, `.ambient-mote`, `.player-sprite`, `.ground-layer`, SVG ground paths (`stroke`), `.world-terrain`, `.npc-sprite`, `.sign-banner`, and `.biome-dock` to `--time-transition`.
  - Removed full-screen `backdrop-filter: blur(4px)` from `.biome-veil`, switched to rich soft misty radial gradients locked by `data-veil-time`, with asymmetric fade-in (`0.9s`) and fade-out (`1.1s`).
  - Extended `@media (prefers-reduced-motion: reduce)` to cover the new transition layers.
- **[app.js](../app.js)**:
  - Added `captureGradientSnapshots()` and `playGradientCrossfade()` (Web Animations API, `opacity: 1 → 0`, `2200ms cubic-bezier(0.37, 0, 0.63, 1)`) for `.sky-layer`, `.mist-band--far`, `.mist-band--mid`, `.mist-band--near`, and `.vignette-layer`, with automatic cleanup and cancellation on rapid clicks.
  - Updated `applyTime(time, { animate = true })` and `setActiveTime(time)` so both auto-walk and manual time clicks crossfade directly in-world without hiding behind an opaque veil (preserving `syncAudioTrack()`).
  - Updated `runAutoTransition()` to lock `biomeVeil.dataset.veilTime = getActiveTime()`, fade in (`900ms`), hold briefly (`180ms`) during the biome swap, and fade out smoothly (`1100ms`), with `biomeHoldTimer` properly cleared by `clearBiomeTransition()`.
  - Enabled the smooth mist veil transition by default for manual biome button clicks (`withTransition = true`).
- **[index.html](../index.html)**:
  - Bumped asset cache-busting query strings (`styles.css?v=20261231e`, `app.js?v=20261231f`).

### Verification Results (Headless Chrome via CDP, `1280×720`)
- Syntax check: `node --check app.js` passed.
- Runtime check with `prefers-reduced-motion: no-preference`:
  - `INITIAL`: `veilBlur: "none"`, `skyOverflow: "hidden"`, `capTransition: "stroke"`.
  - `MID_DAWN_TO_SUNSET_900MS`: `snapshotCount: 5`, `skySnapOpacity: 0.665`, `celestialBeforeOpacity: 0.335`, `starsOpacity: 0.100`, `veilActive: false`.
  - `END_SUNSET`: `snapshotCountAfter: 0`, `celestialBeforeOpacity: 1`.
  - `MID_SUNSET_TO_NIGHT_1000MS`: `snapshotCount: 5`, `skySnapOpacity: 0.596`, `celestialAfterOpacity: 0.404`, `starsOpacity: 0.567`.
  - `END_NIGHT`: `snapshotCountAfter: 0`, `starsOpacity: 0.96`.
  - `RAPID_SWITCH` (dawn → sunset → dawn within 400ms): `duringRapid.snapshotCount: 5`, `afterRapid.snapshotCount: 0` (no leaked overlays).
  - `MID_BIOME_VEIL_600MS`: `biomeBeforeSwap: "meadow"`, `veilActive: true`, `veilTime: "dawn"`, `veilOpacity: 0.898`.
  - `END_DESERT`: `biomeAfterSwap: "desert"`, `veilActive: false`, `veilOpacity: 0`.
  - `CONSOLE_ERRORS: []`, `EXCEPTIONS: []`.
- Visual inspection of screenshots (`01-dawn`, `02-mid-dawn-to-sunset`, `04-mid-sunset-to-night`, `05-mid-biome-veil`, `06-desert`) confirmed smooth sky/sun/stars blending and clean mist veil biome swaps.
- Reduced-motion check: confirmed `prefers-reduced-motion: reduce` properly disables snapshot overlays, veil fade, and stroke transitions.

### Mobile Viewport Verification (`390×844`, `dpr=2`)
- `MOBILE_SUNSET_MID` (900ms): `time: "sunset"`, `snapshots: 5`, `skySnapOpacity: 0.665`.
- `MOBILE_VEIL_MID` (550ms, meadow → snow at sunset): `biome: "meadow"`, `veilActive: true`, `veilTime: "sunset"`, `veilOpacity: 0.854`, `veilBlur: "none"`.
- `MOBILE_SNOW_END`: `biome: "snow"`, `veilActive: false`, `snapshots: 0`.
- `MOBILE_AUTUMN_NIGHT`: `biome: "autumn"`, `time: "night"`, `starsOpacity: 0.96`, `snapshots: 0`.
- `CONSOLE_ERRORS: []`, `EXCEPTIONS: []`.

### Notes
- The transition code edits in `styles.css`, `app.js`, `index.html`, and `context/README.md` were already included in commit `ff81e2c` alongside the audio overhaul. This log captures the full transition rationale and verification results.
