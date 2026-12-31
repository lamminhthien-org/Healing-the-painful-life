# Text Boxes Default-Off Toggle, Spacing & iPhone Landscape Font Fix

## 2026-12-31 15:30

### User Request
1. Default floating text boxes ("ô chữ") to **OFF**, and allow turning them on/off from the Options button (`#btn-menu` / `#panel-menu`).
2. Space out text boxes significantly so they do not appear densely every few steps.
3. Reduce oversized text on iPhone when rotated to landscape mode.
4. Push code when done.

### Changes Made
1. **Default-off Options toggle (`index.html`, `styles.css`, `app.js`)**:
   - Added a full-width toggle tile `#btn-text-boxes` (`Ô chữ` / `Text boxes` with `Tắt`/`Bật` / `Off`/`On` state pill) inside `#panel-menu` (`.menu-grid`).
   - Added `state.textBoxesEnabled = false` and gated `showSpeechBubble()` immediately on `!state.textBoxesEnabled`, which also prevents unnecessary voice SFX when text boxes are off.
   - Turning the toggle off immediately calls `clearAllBubbles()` and hides `#sign-banner`.
   - Added VI/EN i18n keys (`textBoxes`, `textBoxesTitle`, `textBoxesOn`, `textBoxesOff`) and synced via `applyLanguage()`.
2. **Spaced-out bubble triggers & cooldowns (`app.js`)**:
   - Added global spacing guards: `GLOBAL_BUBBLE_COOLDOWN_MS = 14000` (time between any two non-forced bubbles) and `GLOBAL_BUBBLE_MIN_DIST = 560` (world walk distance between non-forced non-ambient bubbles).
   - Kept `maxBubbles = 1` universally with `minWorldGap` raised to `560px` (compact) / `520px` (desktop).
   - Raised ambient whisper timers (`AMBIENT_WHISPER_MIN`: `15` -> `38`, `AMBIENT_WHISPER_MAX`: `23` -> `55`, initial timer: `9.5` -> `22`).
   - Increased per-entity cooldowns: signposts `14s -> 36s`, NPCs `18s -> 42s`, critters (snail/bee/frog) `18-19s -> 45s`, thorns `7s -> 12s`.
3. **iPhone landscape text sizing (`styles.css`)**:
   - Added `-webkit-text-size-adjust: 100%; text-size-adjust: 100%;` on `html, body` to prevent iOS WebKit automatic font inflation on rotation to landscape.
   - Scaled `.speech-bubble` down in `@media (max-height: 520px)` (`0.68rem`, tighter padding/radius, narrower `max-width`) and `@media (max-height: 360px)` (`0.64rem`).
   - Added matching overrides for `.speech-bubble.is-ambient` so ambient pills also shrink properly in landscape.
   - Scaled `.speech-bubble__speaker` (`0.56rem`) and `.sign-banner-text` (`0.72rem`) in landscape.
4. **Cache-busting (`index.html`)**:
   - Bumped `styles.css` and `app.js` query strings to `?v=20261231v`.
