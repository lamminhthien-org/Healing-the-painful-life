# Biome Asset Provenance: Warm Desert (`desert` — `Sa Mạc Ấm Áp`)

Cohesive CC0 2D flat-vector PNG assets sourced from Kenney (`ETdoFresh/kenney.nl` mirror) for the **Warm Desert (`desert`)** stage.

## License
- **CC0 1.0 Universal (Public Domain Dedication)** — Kenney (`https://kenney.nl`), mirrored at `https://github.com/ETdoFresh/kenney.nl`.
- Free for personal and commercial use, no attribution required.

## Asset Inventory (`assets/biomes/desert/`)

| Local Filename | Source Pack & Path | Exact Source URL | Dimensions | Color / Alpha | Bytes | Role |
|---|---|---|---|---|---:|---|
| `tile-top.png` | `platformer-pack-redux-360-assets/PNG/Ground/Sand/sandMid.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Sand/sandMid.png | `128x128` | 8-bit RGB (opaque, seamless horizontal) | 3,308 | Sand surface ground tile |
| `tile-fill.png` | `platformer-pack-redux-360-assets/PNG/Ground/Sand/sandCenter.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Sand/sandCenter.png | `128x128` | 8-bit RGB (opaque, seamless strata) | 3,488 | Sandstone / underground fill tile |
| `prop-big-1.png` | `background-elements-redux/PNG/Default/treePalm.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treePalm.png | `200x238` | 8-bit colormap + `tRNS` transparency | 4,201 | Primary landmark: tall oasis palm tree |
| `prop-big-2.png` | `background-elements-redux/PNG/Default/pyramid.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/pyramid.png | `204x200` | 8-bit colormap + `tRNS` transparency | 3,122 | Secondary landmark: warm sandstone pyramid |
| `prop-bush.png` | `background-elements-redux/PNG/Default/bushOrange1.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/bushOrange1.png | `124x59` | 8-bit colormap + `tRNS` transparency | 959 | Ground shrub: warm orange desert bush |
| `prop-small.png` | `background-elements-redux/PNG/Default/cactus2.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/cactus2.png | `71x135` | 8-bit colormap + `tRNS` transparency | 1,378 | Small accent: flat-vector emerald saguaro cactus |
| `bg-far.png` | `background-elements-redux/Backgrounds/backgroundColorDesert.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/Backgrounds/backgroundColorDesert.png | `1024x1024` | 8-bit colormap (opaque) | 18,073 | Far parallax backdrop: dunes, palms, pyramid & soft clouds |

**Total size:** 34,529 bytes (~33.7 KB).

## Visual Cohesion Notes
- All props (`prop-big-1`, `prop-big-2`, `prop-bush`, `prop-small`) and `bg-far.png` come from `background-elements-redux`, ensuring identical flat-vector geometry, soft shadow planes, and palette harmony.
- `tile-top.png` (`sandMid.png`) and `tile-fill.png` (`sandCenter.png`) come from the same `platformer-pack-redux-360-assets/PNG/Ground/Sand/` set, so the wavy sandstone strata flow seamlessly downward and horizontally.
- `treePalm.png` and `cactus2.png` share the exact same emerald green palette (avoiding the mismatched lime green of `platformer-pack-redux/PNG/Tiles/cactus.png`).
- `pyramid.png` matches the distant pyramid silhouettes inside `backgroundColorDesert.png`.

## Recommended Sky & Lighting Palette
For **Warm Desert** (`Sa Mạc Ấm Áp`, warm, calm, healing desert ambiance):
- **Sky gradient (top → horizon):**
  - Top: `#BFE8FA` (soft clear sky blue — matches `backgroundColorDesert.png` zenith)
  - Mid: `#E6F4F9` (sun-bleached airy blue)
  - Horizon haze: `#FCEFD2` (gentle warm cream glow)
- **Sun & rim light:** `#FFF4C9` core with a subtle `#F7D288` golden halo.
- **Sand & dune palette:**
  - Surface crest: `#EFE5C5` (matches `tile-top.png` highlight)
  - Mid dune / sandstone: `#C9955E` (matches `tile-top.png` & `tile-fill.png`)
  - Deep earth shadow: `#A67241`
- **Accent foliage & shrubs:**
  - Palm / cactus emerald: `#22B56F` / `#1A8F57`
  - Warm desert shrub: `#EE8B3B` / `#D1732A`
- **Atmospheric lighting cue:** Low-contrast warm daylight with a very light golden dust-haze gradient near the horizon (`rgba(249, 224, 172, 0.22)`). Avoid harsh high-contrast red/orange tints so the stage feels serene and restorative rather than scorching.
