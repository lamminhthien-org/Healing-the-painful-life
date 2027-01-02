# 91 — Distinct Weather-Specific Watercolor Assets & Renderer Integration

## 2027-01-02 21:08

### User Request
Make each weather state (`clear`, `rain`, `windy`, `mist`) visually unique by using **distinct hand-painted watercolor graphical assets** (wet buildings, dark storm clouds, wet muddy terrain/grass, rain sheets, wind gusts, painted water ripples) instead of repeating dry assets with tint filters or procedural Canvas overlays. Update agent rules and skills after finishing.

### Generated Watercolor Assets (via `image-generator` subagents)

All assets were generated locally with AI (no third-party restrictions / watermark-free), alpha-cutout processed with `ffmpeg` + Node (`cutoutWhiteFloodFill` for buildings so interior cream walls/flowers remain opaque; `cutoutWhiteSoftWash` for clouds; `cutoutBlackLuminance` with RGB un-premultiplication for rain/water/wind FX sheets), and optimized to WebP via `cwebp`:

| Asset Path | Dimensions | Size | Method & Purpose |
|---|---|---|---|
| `public/assets/atmosphere/cloud-storm.webp` | `1024×435` | `171.5 KB` | AI watercolor (soft white-wash cutout). Heavy slate-indigo storm cloud bank for `rain` skies & horizon. |
| `public/assets/terrain/soil-wet.webp` | `512×512` | `65.3 KB` | AI watercolor (seamless full-bleed). Dark rain-soaked muddy soil with wet pebbles for `rain` ground fill. |
| `public/assets/terrain/rim-grass-wet.webp` | `960×189` | `56.1 KB` | AI watercolor (flood-fill white cutout). Wet muddy grass edge strip with glistening tufts & puddles. |
| `public/assets/town/bakery-cottage-rain.webp` | `486×440` | `77.7 KB` | AI watercolor (exterior flood-fill, matched to `bakery-cottage.webp`). Rain-soaked bakery with eave drips & warm amber windows. |
| `public/assets/vietnam/hoian-house-merchant-rain.webp` | `400×227` | `28.4 KB` | AI watercolor (exterior flood-fill, matched to `hoian-house-merchant.png`). Rain-soaked Hoi An merchant house with wet yin-yang tiles & warm lanterns. |
| `public/assets/weather/rain-sheet.webp` | `768×768` | `194.1 KB` | AI watercolor (black luminance-to-alpha). Diagonal falling rain streaks & droplets for multi-depth rain curtains and eave/canopy drips. |
| `public/assets/weather/water-ripple.webp` | `1024×529` | `378.4 KB` | AI watercolor (black luminance-to-alpha, trimmed). Organic painted wave crests & concentric raindrop ripples for water bodies and ground puddle patches. |
| `public/assets/weather/wind-gust.webp` | `960×423` | `111.6 KB` | AI watercolor (black luminance-to-alpha, trimmed). Sweeping translucent ink-and-wash breeze ribbons for `windy` sky, ground wisps, and water gusts. |

### Quota Note (Pending Remaining Variants)
During generation, the image model returned `HTTP 429 RESOURCE_EXHAUSTED` (reset ~4h38m later), leaving these optional extra variants to generate once quota resets:
- `meadow-cottage-rain.webp`, `windmill-rain.webp`, `hanoi-shophouse-rain.webp`
- `hoian-house-shophouse-rain.webp`, `hoian-house-tube-rain.webp`, `hoian-chua-cau-rain.webp`
- Dedicated `cloud-storm-puff.webp`, `cloud-wind.webp`, `fog-bank.webp`, `puddle.webp`, `puddle-ripple.webp` (currently covered cleanly by `cloud-storm.webp`, `cloud-bank.webp`, `wind-gust.webp`, and cropped `water-ripple.webp` — zero procedural shapes).

### Code Changes
- `src/engine/canvas/assetCache.js` — Pre-warm all 8 new weather assets in `warmupAssets()`.
- `src/engine/canvas/skyLayers.js` — Swap cloud layers to `cloud-storm.webp` during `rain` and adjust horizon density/opacity.
- `src/engine/canvas/townStreet.js` — Add optional `rainSrc` to `TOWN_BUILDINGS` (`bakery`, `hoianMerchant`) and swap seamlessly during `rain` (with dry fallback while decoding).
- `src/engine/canvas/worldEntities.js` — Swap terrain fill to `soil-wet.webp` and grass rim to `rim-grass-wet.webp` during `rain` on grass/earth biomes.
- `src/engine/canvas/weatherEffects.js` — Replaced procedural radial gradient fog ovals, linear gradient rain curtains, straight `lineTo` rain passes, `quadraticCurveTo` wave lines, and geometric puddle ellipses with composited hand-painted WebP sprites (`rain-sheet.webp`, `water-ripple.webp`, `wind-gust.webp`, `cloud-storm.webp`, `cloud-bank.webp`). File size dropped from `712` lines to `526` lines.
- `src/engine/canvas/particleAndWeather.js` — Replaced foreground procedural rain lines, ripple ellipses, wind traces, and mist radial gradient canvas with painted `rain-sheet.webp`, `water-ripple.webp`, `wind-gust.webp`, and `cloud-bank.webp` sprites.
- `src/engine/canvas/renderer.js` — Passed `cache` into `drawDistantWeatherPass`, `drawMidWeatherPass`, `drawWetGroundOverlay`, and passed `weather` into `drawRollingGround`.

### Agent Rules & Skills Updated
- `AGENTS.md` — Upgraded Weather-reactive world section to mandate distinct hand-painted weather assets (no procedural Canvas gradients/lines/ovals for weather FX).
- `.agents/skills/2d-art-assets/SKILL.md` — Added guidelines for weather variant buildings (exterior flood-fill cutouts), black-bg FX luminance-to-alpha extraction, and no procedural weather art.
- `.agents/skills/healing-qa-and-design/SKILL.md` — Updated weather reactivity consistency checklist to reflect asset-driven compositing.

### Verification
- `node --check` passed on all 7 modified `.js` engine modules.
- Line counts checked (`wc -l`): `assetCache.js` (217), `skyLayers.js` (280), `townStreet.js` (289), `worldEntities.js` (691), `weatherEffects.js` (526), `particleAndWeather.js` (448), `renderer.js` (688) — all well under the 850-line soft ceiling.
- `npm run build` succeeded cleanly in `1.00s` (`dist/` generated with zero errors).
- Visual alpha cutouts inspected directly for `bakery-cottage-rain.webp`, `hoian-house-merchant-rain.webp`, `rim-grass-wet.webp`, and `cloud-storm.webp` — clean feathered edges, zero white halo.
- Browser check note: Playwright is not installed in `node_modules` in this environment, so live screenshot capture was not run in this session.

### 2027-01-02 21:14 — Follow-up: Replace heavy curly `wind-gust.webp` ribbons
- **User feedback**: The `wind-gust.webp` curly swirl ribbons looked jarring/unnatural when repeated across sky, ground, water, and foreground.
- **Fix**:
  - Removed all `wind-gust.webp` rendering from `weatherEffects.js`, `particleAndWeather.js`, and pre-warm in `assetCache.js`.
  - In `drawDistantWeatherPass`: switched `windy` sky wisps to ultra-soft painted `assets/atmosphere/sky-cirrus.webp` drifting at low opacity (`0.11–0.18`).
  - In `drawWetGroundOverlay`: kept the ground clean during `windy` so swaying grass & trees lead the breeze naturally.
  - In `drawWaterWeatherFX`: kept clean scrolling `water-ripple.webp` waves without swirl stickers overlaid on top.
  - In `particleAndWeather.js`: used whisper-soft `trace` air shimmer (`alpha <= 0.12`) paired with a few delicate drifting `maple-leaf.svg` leaves.
  - Verified with `node --check` and `npm run build` (`940ms`).

### 2027-01-02 21:15 — Follow-up: Soften rain clouds to keep sky welcoming
- **User feedback**: Dense dark storm clouds during `rain` looked too gloomy/unfriendly.
- **Fix**:
  - `skyLayers.js`: Stopped replacing every cloud layer with `cloud-storm.webp`. Blended soft `cloud-bank.webp` and `sky-cumulus.webp` with only occasional brightened, low-opacity `cloud-storm.webp` accents (`0.46–0.48` relative alpha with `brightness(1.36) saturate(0.48)` in daytime). Softened `getCloudFilter` for `rain`.
  - `weatherEffects.js`: Replaced the 3 heavy distant `cloud-storm.webp` horizon banks in `drawDistantWeatherPass` with soft misty `cloud-bank.webp` (`alpha 0.16–0.28`).
  - Re-checked with `node --check` and `npm run build`.
