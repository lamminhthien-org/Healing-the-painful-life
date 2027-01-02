# 85 — Audio Panel Redesign & Responsive Scroll Fix

## 2027-01-02 10:08

### Problem
- The audio popover (`#panel-audio`) stacked every control in one long vertical column (now playing card, 21-track playlist, 4 soundscape chips, 6 SFX toggles, 8 chime style chips, 3 volume sliders, note, and credits), making it visually cluttered.
- `.hud-panel` lacked a global `max-height` and `overflow-y: auto` outside `@media (max-height: 520px)`. On desktop, tablet, and portrait mobile screens (`height > 520px`), the bottom portion of the audio panel was clipped off-screen and could not be scrolled.

### Solution
1. **Global panel scroll safety** (`src/styles/hud-bar.css`):
   - Added `max-height: calc(100dvh - max(12px, env(safe-area-inset-top)) - 76px - max(12px, env(safe-area-inset-bottom)))`, `overflow-y: auto`, `overscroll-behavior: contain`, and `-webkit-overflow-scrolling: touch` to `.hud-panel`.
2. **Compact 3-tab audio panel** (`src/components/panels/AudioPanel.jsx`):
   - Added a sticky header with Mute/Unmute and a visible Close (`×`) button.
   - Split content into 3 calm, balanced tabs:
     - **Nhạc / Music** (default): compact Now Playing card (title, artist, count, Prev/Shuffle/Next), grouped 3-slider Volume card, and minimal attribution links.
     - **Danh sách / Playlist (21)**: focused scrollable track list with mini Shuffle button; active track scrolls into view when switching to this tab.
     - **Hiệu ứng / Effects**: neat 2-column grids for ambient soundscape (2×2), SFX toggles (3×2), and firefly chime tones (4×2 when chime is enabled), eliminating ragged wrapping pills.
3. **Dedicated stylesheet** (`src/styles/audio-panel.css`, imported in `src/index.css` before `responsive.css`):
   - Flex-column layout keeping the header and segmented tab bar pinned while `.audio-tab-body` scrolls smoothly.
   - Centered mobile sheet (`max-width: 420px`) on `<= 760px` and compact landscape layout on `max-height: 520px`.
4. **Bilingual tab labels** (`src/data/i18nVi.js`, `src/data/i18nEn.js`):
   - Added `audioTabNow`, `audioTabPlaylist`, and `audioTabEffects`.

### Verification
- `npm run build` succeeded cleanly (`dist/bundle/index-Dw8A7Giv.css`, `dist/bundle/index-rX2XSc2w.js`).
- File line counts remain well under the 850-line soft ceiling (`AudioPanel.jsx` 422, `audio-panel.css` 317, `hud-bar.css` 821).
