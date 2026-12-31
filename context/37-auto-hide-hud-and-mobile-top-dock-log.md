# 37. Auto-Hide Navigation Controls & Mobile Top Dock

## 2026-12-31 15:22

### Requirements
- Automatically hide navigation/HUD controls (`.hud-top`, `.dock-stack`, `.touch-controls`) after 2 seconds (`2000ms`) of user inactivity.
- Move the space (biome) and weather selector dock (`.dock-stack`) to the top of the screen on mobile viewports so the lower screen stays clear for touch movement and the landscape.

### Key Decisions & Reasoning
1. **State-based auto-hide (`html.is-hud-idle`)**:
   - Uses a single root class toggled by `wakeHud()` / `scheduleHudIdle()` in [app.js](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/app.js) with `HUD_IDLE_MS = 2000`.
   - Sets `opacity: 0; pointer-events: none;` with a calm `0.4s ease` transition so hidden buttons never swallow accidental taps; tapping anywhere wakes the controls immediately without firing a hidden control.
   - Stays visible while any popover panel is open, while a pointer/touch is actively held down (`activePointersCount > 0`), or when keyboard focus is inside a control. Resets `activePointersCount` on `pointerup`, `pointercancel`, and `blur`.
   - Non-navigation world feedback (`.speech-bubble`, `.sign-banner`, `.scene-toast`) remains unaffected.
2. **Top-anchored biome & weather dock on mobile**:
   - In `@media (max-width: 760px)` (portrait phones), `.dock-stack` moves below `.hud-top` at `top: calc(max(10px, env(safe-area-inset-top)) + 42px); bottom: auto;`.
   - In `@media (max-height: 520px)` (landscape phones), `.dock-stack` moves to `top: calc(max(8px, env(safe-area-inset-top)) + 38px); bottom: auto;`, freeing the bottom center between touch buttons.
   - Popovers (`.dock-popover`), `.scene-toast`, and `.sign-banner` anchor below the dock and open downward (`dockPopoverDown`), with chevron rotation inverted (`180deg` closed, `0deg` open) to match the downward direction.
   - Bumped `styles.css` and `app.js` cache-busting query versions in [index.html](file:///Users/thienlam/Code/Personal/Healing-the-painful-life/index.html) from `20261231t` to `20261231u`.

### Verification
- Checked JS syntax with `node --check app.js` (passed).
- Reviewed CSS cascade across desktop, tablet, mobile portrait (`max-width: 760px`), mobile landscape (`max-height: 520px`), and ultra-short (`max-height: 360px`) media queries.
