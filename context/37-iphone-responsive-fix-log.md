# iPhone & Multi-Viewport Responsive Fix Log

## 2026-12-31 15:22

### Problem Reported (iPhone Landscape Screenshot)
- Solid dark-blue (`#17274e`) safe-area strip appeared on the left edge in iPhone landscape (Chrome iOS with `viewport-fit=cover`).
- Two `BẢNG GỖ` speech bubbles overlapped horizontally right across the middle of the screen, covering the yellow player character, with the left bubble clipped past the screen edge.
- Missing dedicated short/landscape phone CSS media queries (`max-height: 520px` and `max-height: 360px`), causing iPhone landscape (e.g., `844×390`, `932×430`, `667×375`) to receive desktop ground height (`112px`), oversized touch buttons (`54px`), and desktop-sized speech bubbles.

### Changes Made
1. **Edge-to-edge full-bleed viewport (`styles.css`, `app.js`)**:
   - Switched `.game-root` from `position: relative; width: 100vw; height: 100dvh;` to `position: fixed; inset: 0; width: 100%; height: 100%;`.
   - Updated `updateViewportMetrics()` in `app.js` to measure `worldCanvasEl.parentElement.getBoundingClientRect()` alongside `window.innerWidth`/`clientWidth`, read live `env(safe-area-inset-*)` insets, and re-run on `orientationchange` and `visualViewport.resize`.
2. **Safe, non-overlapping speech bubbles (`app.js`, `styles.css`)**:
   - Added `isCompactBubbleViewport()` (`width <= 900 || height <= 520`) to display at most **1** bubble at a time on mobile/landscape viewports with a wider horizontal gap (`360px` vs `290px`).
   - Replaced hardcoded `116px` horizontal clamping in `updateBubbles()` with actual bubble half-width (`el.offsetWidth * 0.5`) plus safe-area insets (`safeLeft`/`safeRight` + `12px` margin) and top HUD clearance (`topHudReserve`).
   - Added safe-area-aware `max-width` on `.speech-bubble`.
3. **Landscape phone & small screen scaling (`styles.css`, `app.js`)**:
   - Added `@media (max-height: 520px)` and `@media (max-height: 360px)` rules for ground height (`68px` / `58px`), compact top HUD (`32px` / `30px` controls), compact touch buttons (`42px` / `38px`), compact dock triggers, scrollable popovers, and smaller speech bubbles.
   - Synced `getGroundOffsetPx()` in `app.js` with the same height breakpoints (`58px` for `<=360px`, `68px` for `<=520px`, `92px` for `<=760px`, `112px` desktop).
   - Tuned small portrait phone touch button size (`44px` on `<=380px`, `48px` on `<=760px`).
4. **Cache-busting (`index.html`)**:
   - Bumped `styles.css` and `app.js` query parameters to `?v=20261231t`.

### Verification Results (Headless Chrome CDP)
All 10 tested viewports reported `canvasFull=true`, `topOverlap=false`, `topOverflow=false`, `dockLeftOverlap=false`, `dockRightOverlap=false`:
- `iphone-se-portrait` (`375×667`): `topH=36`, `touch=44px`
- `iphone-15-portrait` (`393×852`): `topH=36`, `touch=48px`
- `iphone-promax-portrait` (`430×932`): `topH=36`, `touch=48px`
- `iphone-se1-landscape` (`568×320`): `topH=32`, `touch=38px`
- `iphone-se-landscape` (`667×375`): `topH=34`, `touch=42px`
- `iphone-14-landscape` (`844×390`): `topH=34`, `touch=42px`
- `iphone-promax-landscape` (`932×430`): `topH=34`, `touch=42px`
- `ipad-mini-portrait` (`768×1024`): `topH=38`, `touch=54px`
- `ipad-landscape` (`1024×768`): `topH=38`, `touch=off`
- `desktop-1280` (`1280×720`): `topH=38`, `touch=off`

Bubble positioning check after walking to the first signpost:
- `iphone-14-landscape` (`844×390`): 1 bubble (`237×44px`), `clippedL=false`, `clippedR=false`, `overlapsTop=false`.
- `iphone-se-portrait` (`375×667`): 1 bubble (`236×71px`), `clippedL=false`, `clippedR=false`, `overlapsTop=false`.
