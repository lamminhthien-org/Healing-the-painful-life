# Autumn Biome Assets (`autumn` — Golden Autumn Forest / `Rừng Thu Vàng`)

All assets are **CC0 (Public Domain)** 2D flat-vector PNG sprites by Kenney, sourced from the `ETdoFresh/kenney.nl` GitHub mirror.

- **Local folder:** `assets/biomes/autumn/`
- **Total size:** 34,922 bytes (~34.1 KB across 7 PNG files)
- **License:** CC0 1.0 Universal (Public Domain Dedication) — Kenney.nl

## Asset Inventory

| Local Filename | Dimensions | Size (bytes) | Color Mode / Transparency | Source Pack & File | Exact Source URL |
| --- | --- | ---: | --- | --- | --- |
| `bg-far.png` | 1024×1024 | 20,649 | 8-bit colormap (opaque) | `background-elements-redux/Backgrounds/backgroundColorFall.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/Backgrounds/backgroundColorFall.png` |
| `tile-top.png` | 128×128 | 3,308 | RGB (opaque, seamless horizontal) | `platformer-pack-redux-360-assets/PNG/Ground/Sand/sandMid.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Sand/sandMid.png` |
| `tile-fill.png` | 128×128 | 3,488 | RGB (opaque, seamless tile) | `platformer-pack-redux-360-assets/PNG/Ground/Sand/sandCenter.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Ground/Sand/sandCenter.png` |
| `prop-big-1.png` | 101×259 | 2,854 | 8-bit colormap (`tRNS=True`, transparent) | `background-elements-redux/PNG/Default/treeOrange.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treeOrange.png` |
| `prop-big-2.png` | 108×85 | 1,479 | 8-bit colormap (`tRNS=True`, transparent) | `background-elements-redux/PNG/Default/castleSmallAlt.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/castleSmallAlt.png` |
| `prop-bush.png` | 124×59 | 959 | 8-bit colormap (`tRNS=True`, transparent) | `background-elements-redux/PNG/Default/bushOrange1.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/bushOrange1.png` |
| `prop-small.png` | 128×128 | 2,185 | RGBA (transparent) | `platformer-pack-redux-360-assets/PNG/Tiles/mushroomRed.png` | `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/platformer-pack-redux-360-assets/PNG/Tiles/mushroomRed.png` |

## Selection & Cohesion Notes

- **Why `sandMid.png` + `sandCenter.png` instead of `dirtMid.png` + `dirtCenter.png`?**
  Visual inspection showed that Kenney's `Dirt` set has a cool blue-grey chevron underground pattern that clashes with a warm autumn forest, and `Grass` has a bright lime-green top. `Sand` (`sandMid.png` / `sandCenter.png`) has a warm cream-gold top band flowing seamlessly into rich wavy caramel/ochre earth layers that harmonize directly with the orange hills in `backgroundColorFall.png`.
- **Why `castleSmallAlt.png` instead of `castleSmall.png`?**
  `castleSmall.png` uses cool grey stone with bright teal roofs. `castleSmallAlt.png` uses warm sandstone beige walls with autumn-red roofs and banners, matching `treeOrange.png` and `bushOrange1.png` while adding architectural landmark variety.
- **Why `mushroomRed.png` instead of `mushroomBrown.png`?**
  Despite its filename, `mushroomRed.png` is rendered as a warm burnt-orange/amber cap with soft peach spots and a cream stem—visually brighter and more cohesive with the golden-autumn palette than the plain brown cap.
- **Note on `prop-small.png` framing:**
  `mushroomRed.png` occupies the lower half of its 128×128 transparent canvas (centered horizontally, anchored flush at the bottom edge), so grounding it directly on the tile surface requires no extra vertical offset.

## Recommended Sky & Lighting Palette

- **Sky gradient (matches `bg-far.png` top):** Soft pale sky blue fading to warm cream/peach near the horizon (e.g., `#cceeff` → `#e8f6ff` → `#fff2e0` with subtle golden afternoon warmth).
- **Midground / hill tint:** Warm burnt orange & terracotta (matches the layered orange/amber rolling hills in `bg-far.png`).
- **Sunlight / ambient light:** Warm golden-hour directional wash (soft amber glow from upper-right/left, low contrast, calm healing mood).
- **Optional particle / accent hues:** Drifting autumn leaves in marigold orange, amber gold, and muted crimson; subtle cream/gold dust motes.
- **Ground grounding tint:** Slightly darken the seam beneath props with a soft warm-umber contact shadow (`rgba(105, 58, 28, 0.25)`) to anchor them onto `tile-top.png`.
- **UI/contrast consideration:** Because `bg-far.png` transitions from pale sky above to rich orange hills below, light cream/white text should include a subtle warm dark shadow or sit in the upper sky region; dark espresso/umber text works cleanly against the upper sky.
