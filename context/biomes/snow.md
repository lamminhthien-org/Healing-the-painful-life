# Snow Biome (`snow` — Snow Peak / `Đỉnh Núi Tuyết`)

Cohesive **CC0 Kenney** 2D flat-vector PNG assets sourced from `https://github.com/ETdoFresh/kenney.nl` (`master` branch) for the **Snow Peak (`snow`)** stage.

## License

- **CC0 1.0 Universal (Public Domain)** — Kenney (`https://kenney.nl`, mirrored at `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/`).
- No attribution required; safe for commercial and non-commercial use.

## Asset Inventory (`assets/biomes/snow/`)

| Local Filename | Role | Source Pack & Path | Exact Source URL | Dimensions | Color Mode / Alpha | Size (Bytes) |
| --- | --- | --- | --- | --- | --- | ---: |
| `tile-top.png` | Snow surface ground tile (horizontal seamless) | `platformer-pack-redux-360-assets/PNG/Ground/Snow/snowMid.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Snow/snowMid.png | `128 x 128` | RGB (opaque seamless) | `3,397` |
| `tile-fill.png` | Frosted rock / packed snow sub-surface fill tile | `platformer-pack-redux-360-assets/PNG/Ground/Snow/snowCenter.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Snow/snowCenter.png | `128 x 128` | RGB (opaque seamless) | `3,147` |
| `prop-big-1.png` | Snowy pine tree (primary tall landmark) | `background-elements-redux/PNG/Default/treePineSnow.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treePineSnow.png | `106 x 247` | Palette (`tRNS` alpha) | `3,231` |
| `prop-big-2.png` | Small cool-stone castle/keep (secondary landmark) | `background-elements-redux/PNG/Default/castleSmall.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/castleSmall.png | `108 x 85` | Palette (`tRNS` alpha) | `1,407` |
| `prop-bush.png` | Soft snow mound / drift accent | `platformer-pack-redux-360-assets/PNG/Tiles/snow.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Tiles/snow.png | `128 x 128` | RGBA (alpha) | `1,207` |
| `prop-small.png` | Small frosted boulder / rock accent | `platformergraphics-iceworld/Tiles/rock.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformergraphics-iceworld/Tiles/rock.png | `70 x 70` | RGBA (alpha) | `2,376` |
| `bg-far.png` | Far snowy mountain silhouette backdrop (horizontal seamless) | `background-elements-redux/Backgrounds/Elements/mountains.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/Backgrounds/Elements/mountains.png | `1024 x 400` | Palette (`tRNS` alpha) | `5,254` |

**Total size:** `20,019` bytes (~19.5 KB) across 7 PNG files.

## Visual Verification Notes

- Inspected all 7 finalized PNGs via `file`, PNG header/chunk inspection (`IHDR`, `tRNS`), and visual preview:
  - `tile-top.png` and `tile-fill.png` come from the same Kenney snow ground set and align seamlessly horizontally and vertically.
  - `prop-big-1.png` (`treePineSnow.png`) and `prop-big-2.png` (`castleSmall.png`) share identical flat-vector shading, crisp teal accents, and cool slate-blue/terracotta tones.
  - `prop-bush.png` (`snow.png`) matches the exact snow highlight tint of `tile-top.png` with a transparent background.
  - `prop-small.png` (`rock.png`) matches the cool grey-slate sub-surface palette of `tile-fill.png` with clean alpha transparency.
  - `bg-far.png` (`mountains.png`) provides a soft, seamless pale ice-blue range with transparent sky so any CSS sky gradient shows cleanly behind it.
- Note on `prop-bush.png` and `prop-small.png`: both have empty transparent space above the ground-anchored shape inside their square canvas, so anchor them by their **bottom edge** (`bottom: 0` / flush with the top of `tile-top.png`).

## Recommended Sky & Lighting Palette

Pair with the crisp white snow surface (`#F0FCFF`), pale ice-blue highlights (`#D3F3FD`), slate-grey rock (`#9BB0B4`–`#B9C9CC`), and cool teal accents (`#1EB59A`):

- **Sky gradient (top → horizon):**
  - Top zenith: `#1D3557` (deep alpine twilight blue) or `#5B8FB9` (crisp daylight mountain blue)
  - Mid sky: `#8ECAE6` (clear winter sky blue)
  - Horizon haze: `#E6F7FF` (soft glacial mist)
- **Ambient / atmospheric tint:** `rgba(210, 240, 255, 0.22)` cool radial glow near the horizon behind `bg-far.png`.
- **Foreground contrast accent:** Warm lantern / campfire / sunset rim glow (`#F4A261` / `#E76F51`) harmonizes nicely with the terracotta trunk on `prop-big-1.png` (`treePineSnow.png`).
- **Snow particles / falling flakes:** Soft white `#FFFFFF` at `0.55–0.85` opacity with gentle diagonal drift.
- **Far backdrop blend:** Place `bg-far.png` at ~`0.75–0.90` opacity behind the ground plane so the pale mountains read with subtle aerial perspective against the sky gradient.
