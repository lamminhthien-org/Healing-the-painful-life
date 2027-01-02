# 78 — README Screenshots Refresh

## 2027-01-02 09:41

### Goal
Capture fresh gameplay screenshots reflecting the upgraded watercolor backdrops, painted foreground/terrain textures, and new Milo + companion characters across multiple biomes, times of day, and weather moods, then update `README.md`.

### Method
- Built the app with `npm run build` and served `dist/` locally via `npx vite preview --port 4173 --host 127.0.0.1`.
- Opened the live app in Orca's built-in browser at `1280×720` (desktop) and `390×844` (mobile), switched language to `EN` to match the README, and captured 15 screenshots across all 11 biomes, 3 times of day (`dawn`, `sunset`, `night`), and all 4 weather states (`clear`, `rain`, `windy`, `mist`).
- Visually inspected every captured PNG via `read_file` before updating `README.md`.
- Updated `README.md` screenshot table and alt texts to match the new scenes, added `vietnam-sapa-rain.png` (`Sa Pa Terraces · Sunset · Rain`) to fill the last table row, and removed the stale old-sprite `emotions-sheet.png` banner from `README.md` (file left on disk).

### Screenshots Captured (`docs/screenshots/`)
- `meadow-dawn.png` — Meadow · Dawn · Clear
- `meadow-rain.png` — Meadow · Dawn · Rain
- `desert-sunset.png` — Desert · Sunset · Windy
- `snow-night.png` — Snow · Night · Mist
- `autumn-sunset.png` — Autumn · Sunset · Windy
- `forest-dawn.png` — Forest · Dawn · Clear
- `coast-sunset.png` — Coast · Sunset · Clear
- `asia-dawn.png` — Zen Garden · Dawn · Clear
- `asia-night.png` — Zen Garden · Night · Clear
- `vietnam-halong-dawn.png` — Ha Long Bay · Dawn · Clear
- `vietnam-hoian-night.png` — Hoi An · Night · Clear
- `vietnam-hanoi-dawn.png` — Old Hanoi · Dawn · Clear
- `vietnam-sapa-sunset.png` — Sa Pa Terraces · Sunset · Clear
- `vietnam-sapa-rain.png` — Sa Pa Terraces · Sunset · Rain (new)
- `mobile-view.png` — Coast · Dawn · Clear (390×844 mobile viewport)

### Visual & Runtime Observations (Not Fixed Here)
1. **Console**: Zero console errors on initial load.
2. **Hit-testing on `#btn-biome`**: Playwright/Orca click reported `main#world-stage` covering `#btn-biome` at its center (`elementFromPoint` returned `MAIN#world-stage`).Worth checking CSS stacking/pointer-events on the bottom dock in a follow-up.
3. **Subtle visual polish items noticed in screenshots**:
   - `coast-sunset.png` / `mobile-view.png`: slight horizontal seam between the painted ocean horizon and the foreground sea layer.
   - `asia-dawn.png` / `asia-night.png`: Zen Garden currently shares the Sa Pa mountain/stilt-house painted backdrop.
   - `meadow-rain.png`: light rain streaks are very subtle over the bright dawn sky.
   - `mobile-view.png`: Milo appears slightly elevated above the sand rim (likely mid-bob frame).
