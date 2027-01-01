# 54 — Vietnam Scenic Landmarks & Roadside Props

Date: 2026-12-31

## Request
Add more scenic landmarks from Vietnam (`danh lam thắng cảnh Việt Nam`), search online for suitable roadside object assets, test and capture screenshots into `README.md`, and push the verified code.

## External Assets Downloaded & Verified
Inspected via headless Chrome contact sheet (`public/assets/vietnam/`):
- `bamboo-green.svg` (21 KB) — OpenClipart (CC0 Public Domain), `https://openclipart.org/detail/72403/bamboo`
- `paper-lantern.svg` (51 KB) — OpenClipart (CC0 Public Domain), `https://openclipart.org/detail/300450/paper-lantern`

Rejected after visual inspection (heavy black comic outlines clashed with the flat pastel storybook aesthetic; also `junk-boat.svg` was 740 KB):
- `junk-boat.svg` (OpenClipart 310234)
- `lotus-flower.svg` (OpenClipart 79357)
- `stone-lantern.svg` (OpenClipart 327218)

## New Modular Files
- `src/engine/canvas/backdropVietnam.js` — 4 iconic Vietnam scenic backdrops:
  - `halong` (**Vịnh Hạ Long**): layered limestone karsts, **Hòn Trống Mái** (Kissing Rocks), distant **Cầu Bãi Cháy**, emerald bay water, drifting ribbed-sail wooden junk boats, coastal seabirds.
  - `hoian` (**Phố cổ Hội An**): golden-ochre heritage shophouses with yin-yang tiled roofs, **Chùa Cầu** (Japanese Covered Bridge), glowing **hoa đăng** floating on the Thu Bồn River, overhead silk lantern strings.
  - `hanoi` (**Hà Nội Cổ Kính**): **Hồ Hoàn Kiếm**, **Tháp Rùa** (Turtle Tower), **Cầu Thê Húc**, **Chùa Một Cột** (One Pillar Pagoda) over lotus pond, drifting golden leaves.
  - `sapa` (**Sa Pa**): **Đỉnh Fansipan** summit with pagoda spire, valley sea of clouds (`biển mây`), curved golden-emerald **ruộng bậc thang** (terraced rice fields), stilt-house silhouette, mountain waterfall, drifting peach blossoms.
- `src/engine/canvas/propsVietnam.js` — Live-animated flat-storybook roadside props matching the existing game palette (`halongPalm`, `halongKarstRock`, `halongHarborLantern`, `halongShrub`, `hoianLanternPost`, `hoianBougainvillea`, `hoianLotusUrn`, `hanoiWillow`, `hanoiLampPost`, `hanoiLotusUrn`, `hanoiNonLaStand`, `sapaPeachTree`, `sapaStiltLantern`, `sapaTerraceRock`, `sapaBasket`).
- `src/engine/canvas/skyThemesVietnam.js` — Dawn, Sunset, and Night sky/lighting/mote palettes for all 4 Vietnam biomes.

## Wiring & Localization
- Registered backdrops in `src/engine/canvas/livingBackdrop.js`, props in `src/engine/canvas/props.js` and `src/engine/canvas/worldEntities.js`, midground accents in `src/engine/canvas/livingMidground.js`, and sky themes in `src/engine/canvas/skyThemes.js`.
- Added terrain contours in `src/engine/terrainMath.js`, audio/SFX mappings in `src/data/audioConfig.js`, levels/prop mappings in `src/data/worldData.js` (binding `assets/vietnam/bamboo-green.svg` and `assets/vietnam/paper-lantern.svg`), and biome list in `src/data/constants.js`.
- Added UI labels in `BiomePanel.jsx`, `StoryPanel.jsx`, `AudioPanel.jsx`, `sceneController.js`, and EN/VI biome names, ambient whispers, and short stories in `src/data/i18nEn.js` and `src/data/i18nVi.js`.

## Verification
- `npm run build` succeeded cleanly (`dist/bundle/index-C2OxNRMf.js`, zero errors).
- Headless Chrome verification at `1280×720` reported **0 console errors and 0 runtime exceptions**.
- Visually inspected and refined `hanoiWillow` (wider drooping canopy) and `sapaTerraceRock` (grounded mossy boulder) after first screenshot pass.
- Captured and added to `README.md`:
  - `docs/screenshots/vietnam-halong-dawn.png`
  - `docs/screenshots/vietnam-hoian-night.png`
  - `docs/screenshots/vietnam-hanoi-dawn.png`
  - `docs/screenshots/vietnam-sapa-sunset.png`
