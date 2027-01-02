# 80 — Fullscreen Toggle in Menu

## 2027-01-02 09:56

### Goal
Add a fullscreen toggle button inside the `...` (`panel-menu`) popover so players can enjoy the calm 2D world edge-to-edge on desktop and supported mobile browsers.

### Reasoning & Implementation
- Added `src/lib/fullscreen.js` wrapping the standard Fullscreen API along with `webkit`/`ms` prefixes (`getFullscreenElement`, `isFullscreenSupported`, `subscribeFullscreenChange`, `toggleFullscreen`).
  - Passes `{ navigationUI: 'hide' }` when supported with a clean fallback to plain `requestFullscreen()`.
  - Handles unsupported browsers gracefully (e.g., iPhone Safari where element fullscreen is unavailable) by disabling the button with an informative tooltip.
- Added `#btn-fullscreen` as a wide `.menu-tile.menu-tile--wide` in `src/components/panels/MenuPanel.jsx` right below **Text boxes**, using `Maximize2` / `Minimize2` icons from `lucide-react` and an On/Off state pill synced via `fullscreenchange` events (so pressing `Esc` also updates the button state).
- Added bilingual i18n keys in `src/data/i18nVi.js` and `src/data/i18nEn.js`: `fullscreen`, `fullscreenEnter`, `fullscreenExit`, `fullscreenUnsupported`.
- Verified production build passes via `npm run build`.
