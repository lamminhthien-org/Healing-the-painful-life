# 79 — Force Reload & Reset Cache Button in Menu

## 2027-01-02 09:54

### Goal
Add a force reload / reset cache button inside the `...` (`panel-menu`) popover so players (especially on mobile browsers / PWAs) can easily clear stale caches and reload the latest version of the game.

### Reasoning & Implementation
- Added `src/lib/cacheReset.js` exporting `forceReloadAndResetCache()`:
  - Unregisters any active service workers (if present).
  - Deletes all `window.caches` entries (Cache Storage).
  - Clears `localStorage` and `sessionStorage` so saved preferences don't keep stale state.
  - Uses `window.location.replace(url)` with a `_cb=<timestamp>` cache-busting query param instead of deprecated `location.reload(true)`, keeping behavior reliable on modern Chrome and Safari.
  - Each step is wrapped in `try/catch` so restricted contexts (`file://`, private browsing) never block the reload.
- Added bilingual labels in `src/data/i18nVi.js` and `src/data/i18nEn.js`:
  - `forceReload`, `forceReloading`, `forceReloadTitle`.
- Added `#btn-force-reload` as a wide `.menu-tile.menu-tile--wide` inside `MenuPanel.jsx` (matching the existing `Text boxes` tile) with a `RotateCcw` icon from `lucide-react` that spins and disables the button while resetting.
- Re-ran `npm run build` to confirm a clean production bundle.

## 2027-01-02 09:56 — Automatic Release Force-Update & Asset Cache-Busting

### Goal
Ensure every release automatically forces clients to update and re-fetch unhashed static assets (images, SVGs, audio, SFX) without manual version bumping.

### Reasoning & Implementation
- `vite.config.js`:
  - Computes a unique `buildId` (`<GITHUB_SHA-prefix><base36-timestamp>`) on every build and defines `__APP_BUILD_ID__`.
  - Inline plugin `releaseCacheBustPlugin` injects `<meta name="app-build-id">` and no-cache `<meta http-equiv>` headers into `dist/index.html`, and emits `dist/version.json` with `{ buildId, builtAt }`.
- `src/lib/cacheReset.js`:
  - Exported `getBuildId()`, `withAssetVersion(src)`, `clearBrowserCaches()`, and `reloadWithCacheBust(token)`.
  - `clearBrowserCaches()` removes Service Workers and `window.caches` without wiping user preferences in `localStorage`; `forceReloadAndResetCache()` (manual button in `...` menu) clears everything including storage.
- `src/lib/versionCheck.js` (invoked from `src/main.jsx`):
  - On startup, compares current `buildId` against `localStorage['peaceful-walk:build-id']` and clears stale caches when the build changes.
  - Fetches `./version.json?_=<ts>` with `cache: 'no-store'` on startup and when the tab becomes visible (throttled 30s). If a newer release exists, clears caches and triggers a single cache-busted reload guarded by `sessionStorage` to prevent reload loops.
- `src/data/audioConfig.js`: Replaced hardcoded `AUDIO_VER` and `SFX_VER` with `getBuildId()`.
- Canvas image loaders (`assetCache.js`, `backdropVietnam.js`, `backdropWorlds.js`, `backdropNature.js`, `livingMidground.js`, `particleAndWeather.js`, `fxAndIcons.js`): Wrapped `.src` assignments with `withAssetVersion(...)`.

## 2027-01-02 09:56 — Preserve User Configs on Manual Reset

### Reasoning
- Updated `forceReloadAndResetCache()` in `src/lib/cacheReset.js` to stop clearing `localStorage` and `sessionStorage`, so pressing the manual reload/reset button clears Service Workers and Cache Storage and forces a fresh fetch while keeping user preferences (language, audio volume, text boxes).
- Updated `forceReloadTitle` in `i18nVi.js` and `i18nEn.js` to reflect this.

