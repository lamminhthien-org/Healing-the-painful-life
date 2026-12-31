# 18 — Live Cache Busting & Console Cleanup Log

## 2026-12-31 12:50

### Root Cause of Broken Live Screenshot
- Commit `4047e44` (`Update ground color`) removed the `groundGrass` / `groundDirt` declarations from `app.js` when switching to the curved SVG ground path, while leaving `groundGrass.style.backgroundPositionX` inside `tick()` at line 1711.
- Commit `bd91916` fixed that crash by replacing those lines with `renderCurvedGround(camX)`.
- However, GitHub Pages serves static assets with `cache-control: max-age=600`. Returning browsers still executed the cached `app.js` from `4047e44`, hitting `Uncaught ReferenceError: groundGrass is not defined` on the first animation frame and leaving the player stuck in the bottom-left corner.

### Changes Made (`index.html`)
1. **Cache-busting query strings**: Added `?v=20261231b` to `styles.css` and `app.js` so returning visitors immediately fetch the current fixed bundle instead of stale cached files.
2. **Inline SVG favicon**: Added a lightweight inline SVG data-URI favicon (pastel sky, sun, rolling green hills) to eliminate the `404 favicon.ico` console error with zero extra network requests.
3. **Removed unused preload links**: Removed the 9 `<link rel="preload" as="image">` tags for inactive biome textures (`desert`, `snow`, `autumn`) that were triggering console preload warnings on initial meadow load.
