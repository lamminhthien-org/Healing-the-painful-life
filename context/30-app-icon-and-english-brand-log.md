# App Icon & Unified English Brand Log

## 2026-12-31 14:52

### Context & Goal
The user noted two branding gaps:
1. The app lacked a real app icon (only a tiny green CSS dot `.brand-dot` in the top-left HUD pill and a minimal inline data-URI favicon).
2. The app name was still localized to Vietnamese (`Dạo bước yên bình`) by default rather than using a single universal English name across languages.

### Decisions & Rationale
- **Unified English Name**: Standardized the app brand name to **`Peaceful Walk`** across both Vietnamese (`vi`) and English (`en`) modes, matching the existing `README.md` heading and live demo identity.
  - `I18N.vi.brand = 'Peaceful Walk'`
  - `I18N.en.brand = 'Peaceful Walk'`
  - `I18N.vi.pageTitle = 'Peaceful Walk — Thế giới 2D thư giãn'`
  - `I18N.en.pageTitle = 'Peaceful Walk — Calm 2D World'`
  - Default static HTML `<title>` in `index.html` switched to `Peaceful Walk — Calm 2D World`.
  - `README.md` heading updated to display the new icon alongside `Peaceful Walk` (removed `· Dạo bước yên bình`).
- **Custom App Icon (`assets/icon.svg`)**: Designed a cohesive, serene 512×512 squircle icon matching the app's dawn meadow aesthetic — sky gradient, warm glowing sun with halo, drifting clouds, floating 4-point star, three layered curving rolling hills, winding sunlit walking path, and a tiny scarfed traveler silhouette. Kept shapes clean and high-contrast so it stays legible at `16px` (tab favicon), `22px` (HUD pill), `180px` (iOS home screen), and `512px` (PWA splash).
- **Raster Icons & Web Manifest**: Rendered `assets/icon.svg` via headless Google Chrome (transparent background) and resized with `sips` to generate:
  - `assets/icon-512.png` (512×512 RGBA PNG)
  - `assets/icon-192.png` (192×192 RGBA PNG)
  - `assets/apple-touch-icon.png` (180×180 RGBA PNG)
  - Added `manifest.webmanifest` with `name: "Peaceful Walk"`, `short_name: "Peaceful Walk"`, `#bfe4f7` theme/background colors, and SVG/PNG icon declarations.
- **HUD Integration**: Replaced `.brand-dot` with `<img class="brand-icon" src="assets/icon.svg?v=20261231p" width="22" height="22" />` inside `.brand-pill` (`styles.css` adjusted padding and gave `.brand-icon` a `22×22` desktop / `24×24` mobile rounded badge).

### Verification
- Visually inspected `assets/icon-512.png` after iterative polish:
  - Lifted the 4-point star cleanly above the left cloud.
  - Lowered the right cloud slightly to clear the sun glow.
  - Placed the foreground hill rim highlight behind the sunlit path so the trail flows uninterrupted.
- Verified zero remaining `Dạo bước yên bình` references in `index.html`, `app.js`, `styles.css`, `README.md`, and `manifest.webmanifest`.
- Captured and visually checked desktop (`1280×720`) and mobile (`390×844`) screenshots via headless Chrome — the new icon and `Peaceful Walk` label render sharply and match the calm dawn meadow palette.
