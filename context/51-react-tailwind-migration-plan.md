# 2026-12-31 23:59 — ReactJS & Tailwind CSS Migration Plan

## Goal
Migrate **Peaceful Walk** (`Healing-the-painful-life`) from vanilla HTML/CSS/JS to **React 19 + Vite + Tailwind CSS v4**, using NPM libraries where helpful while preserving 100% visual and behavioral parity with the original baseline screenshots in `docs/screenshots/`.

## NPM Libraries Selected
- `react` & `react-dom` (v19) — UI component architecture
- `vite` + `@vitejs/plugin-react` — fast dev server & static bundle build (`base: './'` for GitHub Pages)
- `tailwindcss` + `@tailwindcss/vite` (v4) — utility-first styling integrated with CSS custom properties for time/biome themes
- `lucide-react` — crisp, consistent icons replacing hand-coded inline SVGs in HUD/panels/dock
- `zustand` — lightweight state store keeping HUD reactive without re-rendering during 60fps canvas loop
- `clsx` + `tailwind-merge` — clean conditional Tailwind class merging (`cn()`)

## Kept Intentionally Without Unnecessary Wrapper Bloat
- **Canvas 2D Renderer (`src/engine/canvas/*`)**: Direct 60fps procedural rendering of all 10 biomes, 3 times of day, 5 weather modes, player, NPCs, critters, terrain, and atmospheric FX. Preserving exact drawing logic guarantees 1:1 visual parity with `docs/screenshots/`.
- **Web Audio / HTMLAudio Engine (`src/engine/audioEngine.js`)**: Existing crossfade, ambient, footsteps, chimes, thunder, and voice logic works reliably on local MP3 assets without external runtime overhead.

## Sub-Agent Work Breakdown (Zero File Overlap)
1. **Canvas Engine Migrator** → `src/engine/canvas/*.js` (ES modules from `js/canvas/*.js` + `canvas-renderer.js`)
2. **Data & I18n Migrator** → `src/data/*.js` + `src/engine/terrainMath.js`
3. **Core Engine Migrator** → `src/engine/{audioEngine,bubbles,emotions,sceneController,worldEntities}.js`
4. **React HUD & Panels Builder** → `src/components/hud/*.jsx` + `src/components/panels/*.jsx`
5. **Main Agent** → `package.json`, `vite.config.js`, `public/`, `src/store/useGameStore.js`, `src/styles/*`, `src/components/world/WorldStage.jsx`, `src/engine/gameLoop.js`, `src/App.jsx`, `src/main.jsx`, build, browser verification & screenshot comparison, cleanup & push.

## File Size Policy
All source files stay concise and focused (aiming 200–700 lines, hard ceiling < 1,000 lines).
