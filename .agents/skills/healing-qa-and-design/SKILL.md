---
name: healing-qa-and-design
description: Design guardrails and verification checklist for improving Peaceful Walk's calming visuals, soothing audio, therapy UX, accessibility, and mobile responsiveness.
---

# Healing Design & QA Checklist

Use this skill whenever adding features, polishing visuals or audio, adjusting HUD/panels, or auditing **Peaceful Walk**.

## 1. Visual Calm Guardrails

- **No harsh flashes or pops**: Crossfade biome and time-of-day switches with a soft veil tinted from `theme.veil` (muted indigo at night, warm dusk at sunset) — never icy-white flashes.
- **Smooth state blending**: Lerp `softComfort` warmth, breath halo intensity, and vignette softening over `dt` instead of snapping in a single frame.
- **Unhurried motion**: Keep looping motion slow and soothing (e.g., butterfly flaps around `~5 rad/s`, spaced/soft shooting stars, smooth ping-pong easing instead of `%` teleports, `mod()` for negative wrap coordinates).
- **Canvas performance**: Cache reusable soft radial glow canvases and puddle lobe canvases instead of allocating `createRadialGradient` inside per-frame entity/puddle loops. Batch rain streaks into minimal `stroke()` calls.
- **Honor `reducedMotion`**: Pass live `reducedMotion` from `useGameStore` into `renderer.render(...)`; damp sway/rain/wind speeds, hide shooting stars, and avoid sudden zooms.
- **Weather reactivity consistency (asset-driven)**: Route weather behavior through `src/engine/canvas/weatherEffects.js` (`getWeatherProfile`, `composeWeatherFilter`, `drawDistantWeatherPass`, `drawMidWeatherPass`, `drawWetGroundOverlay`, `drawTreeRainDrips`, `drawEaveRainDrips`, `drawWaterWeatherFX`):
  - **Distinct graphical assets per weather**: Verify rain, windy, mist, and clear each use their dedicated hand-painted watercolor WebP sprites (`cloud-storm.webp`, `soil-wet.webp`, `rim-grass-wet.webp`, `rain-sheet.webp`, `water-ripple.webp`, `wind-gust.webp`, `cloud-bank.webp`, plus `*-rain.webp` wet buildings) rather than repeating dry assets with CSS tint filters or procedural Canvas strokes/gradients/ovals.
  - **All** characters (player + every NPC type) must wear matching `*-rain.webp` raincoats in `rain` weather.
  - Water FX (`coast`, `halong`, `hoian`, `hanoi`) must composite scrolling painted `water-ripple.webp` / `wind-gust.webp` / `cloud-bank.webp` sprites (never rigid unbroken procedural lines or geometric ellipses).
  - Wet ground must swap to painted muddy soil/grass (`soil-wet.webp`, `rim-grass-wet.webp`) in `rain` with world-anchored painted ripple patches (`water-ripple.webp`).
  - Keep rain comforting with warm cozy building window glows and lantern halos during `rain` and `mist`, and shelter fair-weather critters (bees, butterflies, seabirds) during `rain`.

## 2. Audio & Sound Therapy Guardrails

- **Every ambient & weather deck must loop**: Pass `{ loop: true }` when creating ambience and weather decks (`audioEngine.js`).
- **Equal-power crossfades & zero orphaned decks**: Route music, ambience, and weather through `createCrossfadeLane` (`audioFade.js`) with `AUDIO_FADE_MS >= 2500ms`. Always call `stopAndClearDeck()` when a new fade interrupts an in-flight fade.
- **No clicks/pops**: Ramp volume changes smoothly via `createVolumeRamper()` (~220ms mute/unmute, ~60ms slider drags).
- **Respect `sfxVolume === 0`**: Never override a muted/zero SFX slider for breathing cues or chimes.
- **Warm chime bus**: Route synthesized chimes in `chimeSynth.js` through the shared `lowpass → DynamicsCompressorNode` warmth bus with gentle delay tail and a cooldown (~500ms) so notes never stack harshly.
- **Breathing & unwind support**: Gently duck music while guided breathing runs (`setBreathDuck`) and keep the optional sleep/unwind timer fading smoothly over the final 60 seconds.

## 3. Therapy UX & Accessibility Guardrails

- **Zero pressure**: No scores, streaks, countdown stress, or punitive mechanics. Use warm, non-gamified copy in both `src/data/i18nVi.js` and `src/data/i18nEn.js`.
- **Gentle panel layering**: Keep floating thought-release orbs below open dialog panels (`z-index: 38` vs `z-40`) so text stays readable.
- **State continuity**: Persist active grounding step (`groundingStep`) across tab switches and pause/resume breathing cleanly with a monotonic `phaseEndsAt` timer.
- **Keyboard & focus**: Panels in `PanelShell.jsx` support `Escape` close and focus restore; tabs pair `aria-controls`/`aria-labelledby` with arrow-key navigation.
- **Reduced motion in CSS**: Include `@media (prefers-reduced-motion: reduce)` overrides for any new animated orb, halo, particle, or floating pill.

## 4. Verification Before Finishing

1. Run `node --check` on every changed `.js` file under `src/engine/` or `src/data/`.
2. Run `npm run build` and confirm zero build errors.
3. Run a quick headless browser check against `vite preview` covering:
   - **Desktop (`1280×720`)**: changed biome/time/panel state, `#btn-calm-now` flow, and zero console errors / `404`s.
   - **Weather states** (when touching world rendering or characters): verify `clear` vs `rain` vs `windy` vs `mist` in at least one land biome (`meadow`) and one water biome (`coast`, `halong`, `hoian`, or `hanoi`), confirming all visible characters wear raincoats in `rain`, ground is wet with soft puddles, background rain/mist passes behind groves/town, and water surfaces ripple naturally.
   - **Mobile (`390×844`)**: `document.documentElement.scrollWidth <= window.innerWidth` and clean single-row top HUD with no overlap.
4. Visually inspect captured screenshots before reporting completion.
5. Check line counts (`wc -l`) on touched files against the **850-line soft ceiling** and log results in `context/`.
