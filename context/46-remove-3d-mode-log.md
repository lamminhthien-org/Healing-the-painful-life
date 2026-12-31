# Remove 3D Mode Log

## 2026-12-31 08:25

### Goal
Completely remove 3D mode (including Three.js WebGL renderer, 3D scenery/details modules, unused 2.5D prototype hooks, 3D UI controls, and bundled 3D models/textures/vendor libraries) so **Peaceful Walk** returns to a lean, zero-dependency 2D Canvas world.

### Changes Made
- **UI & Markup (`index.html`, `styles.css`)**:
  - Removed `<canvas id="world-canvas-3d">` and its `.world-canvas-3d` / `html.use-three` CSS rules.
  - Removed the `#btn-view-mode` (`2D / 3D`) header toggle and its CSS rules.
  - Removed the `#btn-ambient-occlusion` ("Bóng tiếp xúc 3D" / "3D ambient occlusion") tile from the More Tools menu.
  - Removed all Three.js, `GLTFLoader`, SSAO, `scenic-assets.js`, `three-world-details.js`, `three-renderer.js`, and `view-25d.js` `<script>` tags, leaving only `canvas-renderer.js` and `app.js`.
- **Application & Renderer Logic (`app.js`, `canvas-renderer.js`)**:
  - Removed `state.viewMode`, `threeRenderer`, `activeRenderer()`, `syncViewModeBtn()`, `btnViewMode` handler, `btnAmbientOcclusion` handler, and 3D/2.5D i18n keys (`viewModeTitle`, `aoLabel`, `aoTitle`).
  - Routed rendering, resize, and storm lightning directly through `canvasRenderer`.
  - Removed dead `view25d` / `is25D` branches from `canvas-renderer.js`.
  - Preserved all recent non-3D improvements (audio volume persistence in `localStorage`, walking animation cadence fix, default `textBoxesEnabled: true`, idle breathing animations, and SVG companion NPC rendering).
- **Deleted 3D Files & Assets**:
  - `three-renderer.js`, `three-world-details.js`, `scenic-assets.js`, `view-25d.js`
  - `assets/vendor/` (Three.js, GLTFLoader, SSAO shaders/passes, SimplexNoise, ez-tree)
  - `assets/models/` (all `.glb` 3D models and licenses)
  - `assets/textures/` (bark, leaf, water normal, and particle textures)
  - `docs/screenshots/3d-travelers-coast.png`
- **Documentation (`README.md`)**:
  - Removed the 3D screenshot, 3D/AO feature bullets, Three.js architecture mention, and 3D asset credits.

### Verification
- `node --check canvas-renderer.js && node --check app.js` → **PASS**.
- Verified zero remaining references to Three.js, 3D mode, 2.5D mode, or removed assets across `index.html`, `app.js`, `canvas-renderer.js`, `styles.css`, and `README.md`.
- Verified in browser at `1280×720` (Desktop) and `390×844` (Mobile) via local static server:
  - `html.use-canvas` active, `#world-canvas` renders cleanly across biomes and weather transitions (`Zen Garden · Sunset · Rain` and `Coast · Sunset · Windy`).
  - `#world-canvas-3d`, `#btn-view-mode`, and `#btn-ambient-occlusion` absent (`count = 0`).
  - `0` uncaught JS/page errors and `0` mobile horizontal overflow.
