# 33 — Scalable Bottom Dock (2 Pill Triggers + Grid Popovers)

## 2026-12-31 15:07 — Problem & Root Cause

- Previously `.unified-dock` rendered all **7 biomes + 4 weather options (11 buttons)** in a single horizontal pill bar.
- On mobile (`<= 760px`), `overflow-x: auto` with hidden scrollbar silently clipped the bar after the 6th icon (`coast`), hiding `asia` and all 4 weather icons with no visual scroll affordance.
- As more biomes and weather types are added, a flat icon strip scales poorly on both desktop and mobile and forces users to guess what each icon represents.
- Additionally, inside `@media (max-width: 380px)`, `.biome-btn, .weather-btn` accidentally bumped back up from `30px` to `32px`.

## Solution Implemented

Replaced the horizontal 11-icon strip with a **fixed-width 2-pill trigger dock** that opens **compact, scrollable grid popovers**:

- **`index.html`** (bumped cache query to `?v=20261231r`):
  - `.unified-dock` now contains only `#btn-biome` (active biome icon + label + chevron) and `#btn-weather` (active weather icon + label + chevron), separated by `.dock-divider`.
  - Added `#panel-biome` (`.hud-panel.dock-popover.panel-biome`) with a count badge (`#biome-count-badge`) and 3-column grid of icon+label tiles keeping all existing `data-biome-btn` attributes.
  - Added `#panel-weather` (`.hud-panel.dock-popover.panel-weather`) with a count badge (`#weather-count-badge`) and 2-column grid of icon+label tiles keeping all existing `data-weather-btn` attributes.
- **`styles.css`**:
  - Styled `.dock-trigger`, `.dock-trigger-chevron` (rotates 180° when `aria-expanded="true"`), `.dock-popover` (upward `dockPopoverIn` animation, `max-height: min(46vh, 320px); overflow-y: auto`), `.dock-count-badge`, and `.dock-tile-label`.
  - Kept responsive positioning above `.dock-stack` on desktop, tablet/touch (`max-width: 900px, pointer: coarse`), mobile (`max-width: 760px`), and `<= 380px` (switches biome grid to 2 columns and removes the old `32px` button bump bug).
- **`app.js`**:
  - Added `syncDockTriggers()` to keep trigger icons (cloned from the active tile SVG) and localized labels in sync inside `applyBiome()`, `setActiveWeather()`, and `applyLanguage()`.
  - Populated `#biome-count-badge` and `#weather-count-badge` dynamically from the button counts.
  - Registered `btnBiome`/`panelBiome` and `btnWeather`/`panelWeather` in `panels` for unified open/close, Escape, and outside-click behavior (updated outside-click check to ignore `.dock-stack`).
  - Auto-closes the popover after selecting a biome or weather tile so the user immediately sees the scene change.

## Verification

- `node --check app.js` passed with exit code `0`.
- Pending visual check in browser (live screenshots on desktop/mobile) if user requests.
