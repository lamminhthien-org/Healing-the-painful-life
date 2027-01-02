# 03 — Implementation Log

**Timestamp:** 2026-12-31 11:54 (+07:00)

## 1. File Structure & Responsibilities

- **`index.html`** — Semantic Vietnamese UI (`lang="vi"`), offline-safe with zero external font/CDN dependencies.
  - Background stage (`#scene-stage`) rendering 3 full-bleed `<img>` layers pointing to `assets/images/scene-ocean-night.jpg`, `assets/images/scene-forest-lake.jpg`, and `assets/images/scene-rain-window.jpg`.
  - Ephemeral DOM layers (`#ripple-layer`, `#release-layer`) for self-cleaning CSS tap ripples and thought-release fade effects.
  - Quiet top bar (`#btn-mute`, `#btn-dim`, `#btn-hide-ui`, `#btn-info`), discreet support/info popover (`#info-popover`), and floating restore button (`#btn-restore-ui`) for Hide UI mode.
  - Main viewport housing sparse compassionate message (`#companion-message`) and optional CSS breathing orb (`#breathing-stage`).
  - Bottom glassmorphic dock with always-accessible 1-click scene switcher (`Đêm biển`, `Hồ rừng`, `Mưa bên cửa`) and expandable feature tabs (`Nhịp thở`, `Âm thanh`, `Buông bỏ`, `Đồng hành`).

- **`styles.css`** — Serene, dark-frosted glassmorphic styling using only GPU-friendly CSS animations (`opacity`, `transform`).
  - System font stack (serif + sans harmony) with full Vietnamese diacritic support and zero network dependency.
  - Smooth `1.6s` scene crossfade and slow `48s` Ken Burns drift (`scale(1.01)` → `scale(1.075)`) strictly on the active image layer.
  - Per-scene atmospheric CSS gradient tints and orb color palettes (`ocean`, `forest`, `rain`).
  - Responsive desktop pill dock and mobile bottom-sheet layout (`<= 720px`) with safe-area insets.
  - `prefers-reduced-motion: reduce` support disabling Ken Burns drift, hiding rising motes, and softening transitions.

- **`app.js`** — Zero-dependency vanilla ES2020 logic (no Canvas 2D rendering, no storage/network writes).
  - Scene switcher updating `data-scene`, active layer class, and `aria-pressed`.
  - Expandable dock tab controller and `Escape` key precedence (`popover` → `unhide UI` → `close dock panel`).
  - Breathing orb state machine (`4-4-6` and `4-6`) driving CSS `--phase-duration` and phase classes (`phase-inhale`, `phase-hold`, `phase-exhale`).
  - Compassionate companion messages (14 grounded, honest Vietnamese lines, no toxic positivity, sparse cycle with no consecutive repeats).
  - Privacy-first thought release: clears input immediately, spawns drifting text + 8 soft CSS light motes, and cleans up DOM nodes via `animationend` + fallback timeout.
  - Lazy Web Audio API ambient mixer (`Sóng biển`, `Mưa nhẹ`, `Gió qua cây`, `Nền ấm (Drone)`).
  - Gentle click/tap ripple on open background space.

## 2. Key Engineering & UX Decisions

1. **Full-bleed `<img>` photography + CSS crossfade instead of Canvas 2D**
   - Strictly honors the constraint against procedural graphics while delivering warmer, more calming visual quality and near-zero CPU/GPU overhead.
2. **Compact glassmorphic bottom dock with on-demand sub-panel**
   - Keeps ~85%+ of the viewport open so the photography remains the calm centerpiece rather than cluttering the screen with permanent sliders or forms.
3. **One-click quick audio start matched to active scene**
   - Clicking the top-bar `Âm thanh` button when all sliders are at `0%` smoothly brings in a subtle scene-matched preset (e.g., ocean waves + soft wind + faint drone) so users don't have to open the mixer just to hear calm audio, while still initializing `AudioContext` strictly after a user gesture.
4. **Grounded, non-preachy tone**
   - All copy avoids toxic positivity, scores, or streaks. The discreet `i` popover gently mentions reaching out to trusted friends, family, a doctor/psychologist, or local crisis support when things feel unbearable.
5. **100% local & offline-safe**
   - No `localStorage`, `sessionStorage`, cookies, analytics, fonts, or external requests. Thought-release text exists solely in memory for the duration of the fade animation.

## 3. How Audio, Animations & Thought Release Stay Lightweight

- **Audio synthesis**: Generates only two small looped mono noise buffers (3 seconds each: pink & brown noise) reused indefinitely through simple `BiquadFilterNode` stages and slow LFO oscillators, plus a 3-oscillator warm low fifth drone (`A2/E3/A3`). All gain changes use `setTargetAtTime` (`0.22–0.25s` time constant) for click-free transitions.
- **Animations**: Strictly compositor-friendly `transform` and `opacity` properties (`will-change` applied sparingly). No `requestAnimationFrame` render loops.
- **Ephemeral DOM nodes**: Both tap ripples and thought-release text/motes register `animationend` cleanup handlers with safety `setTimeout` fallbacks so zero detached/lingering nodes accumulate.

## 4. Verification

- Syntax check executed: `node --check app.js` (passed with exit code 0).
- Confirmed no `canvas`, `getContext`, `localStorage`, or external CDN references exist in `index.html`, `styles.css`, or `app.js`.


---

## 2027-01-02 22:28 — RPG Mobile Touch Joystick & MOBA/MMO Arc Skill Layout

### Why
- The user requested a touch joystick (núm xoay cảm ứng) for movement on mobile in RPG mode (`game.html`) and an ergonomic MMO/MOBA-style skill cluster layout.
- `rpg-game/js/ui/rpgHud.js` was at 807 lines (near the 850-line soft ceiling), so mobile controls were extracted into a dedicated module `rpg-game/js/ui/mobileControls.js`.

### Changes
- **`rpg-game/js/ui/mobileControls.js`** (353 lines):
  - Multi-touch analog virtual joystick (`pointerId`-tracked) with deadzone (`0.16`), walk/run threshold (`0.68`), directional glow ring, optional upward jump gesture (tracked independently from the dedicated Jump button so they never conflict), and safe `setPointerCapture` wrapper.
  - MOBA/MMO right-thumb arc skill pad: large hold-to-combo primary Attack button (`slash`), flanking utility buttons (`dash`, `jump`), curved active skills (`bolt`, `tempest`, `sanctuary`), and elevated Ultimate crown (`judgment`).
  - Supports both numeric (`gameEngine.js`) and object (`{ remaining, duration }`) cooldown shapes, radial cooldown sweeps, and low-MP states.
- **`rpg-game/js/ui/rpgHud.js`** (768 lines, down from 807):
  - Replaced legacy `.rpg-touch-left` / `.rpg-touch-right` arrow buttons with `createMobileControls`.
  - Fixed desktop dock cooldown reading to handle numeric `player.cooldowns[id]` values.
  - Exposed `releaseTouchInputs()`.
- **`rpg-game/js/main.js`** (207 lines):
  - Calls `hud?.releaseTouchInputs?.()` inside `releaseAllInputs()` on blur, visibility change, Escape, and map toggle.
- **`rpg-game/styles/rpg.css`** (581 lines):
  - Styled the watercolor/lantern-gold joystick and MOBA arc skill cluster; hid the desktop horizontal `.rpg-bottom-area` dock on `@media (pointer: coarse), (max-width: 900px)` and added `prefers-reduced-motion` transition guards.
