# 09 — Bugfix Log (Live GitHub Pages)

## Reported Issues

1. **Player character showed a broken-image icon and alt text (`Nhân vật đang dạo bước`)**
   - **Root cause**: `app.js` directly mutated `playerSprite.src` when switching poses (`idle`, `walk-1`, `walk-2`, `jump`, `rest`), and similarly mutated `img.src` for background critters (`snail`, `bee`, `frog`). On live networks / GitHub Pages, if a new frame was not yet cached or was mid-swap, browsers could briefly display a broken-image icon and alt text.
   - **Fix**:
     - Pre-mounted all 5 player `<img>` tags inside `.player-sprite-wrap[data-pose="idle"]` in `index.html` with `loading="eager"`, `decoding="async"`, stacked absolutely (`position: absolute; inset: 0`).
     - Switched poses purely via CSS (`opacity` / `visibility`) controlled by the `data-pose` attribute (`idle` | `walk-1` | `walk-2` | `jump` | `rest`), eliminating all `img.src` mutations.
     - Applied the same pre-mounted frame stacking (`data-frame="0" | "1"`) to all `snail`, `bee`, and `frog` critters in `app.js` and `styles.css`.
     - Kept `alt="Nhân vật đang dạo bước"` on the `idle` frame and `alt=""` + `aria-hidden="true"` on the remaining frames to avoid duplicate alt text.
     - Verified exact filenames and casing for all 25 `assets/world/*.png` assets referenced in `index.html`, `styles.css`, and `app.js` against disk: 25/25 matched, 0 missing, 0 unused.

2. **Info button (`i`) in the top-right corner was clipped off the right viewport edge**
   - **Root cause**: On laptop/medium screens (around `1024px` and below), the combined width of `.hud-left` and `.hud-right` matched or exceeded the viewport, lacking `min-width: 0; max-width: 100%` on `.hud-group`, lacking `white-space: nowrap; flex: 0 0 auto` on buttons, and lacking compact spacing at the `<= 1120px` breakpoint.
   - **Fix**:
     - Added `min-width: 0; max-width: 100%` to `.hud-group`, `flex-wrap: wrap; max-width: 100%` to `.time-pills`, `white-space: nowrap; flex: 0 0 auto` to `.brand-pill` / `.pill-btn`, and `flex: 0 0 30px` to `.pill-icon`.
     - Right-aligned `.hud-right` on desktop (`justify-content: flex-end; margin-left: auto`) and left-aligned when wrapped on mobile (`<= 760px`).
     - Added an `@media (max-width: 1120px)` breakpoint tightening top HUD spacing/padding so every button (including `i`) remains fully inside the viewport at `1024px`, `1280px`, `1440px`, and `390px`.

## Verification

- `node --check app.js` — PASS (no syntax errors).
- Verified `assets/world/*.png` asset paths across `index.html`, `styles.css`, and `app.js` — PASS (`Checked unique assets: 25, Missing: 0, Unused on disk: []`).
- Browser screenshot checks were not executed in this bugfix session (re-verify visually at `1024px`, `1280px`, `1440px`, and `390px` after deploy or on a local server).
