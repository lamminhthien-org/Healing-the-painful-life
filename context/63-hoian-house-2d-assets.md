# Hoi An Ancient Town 2D House Assets

## 2027-01-01 15:30

### Why
User noted that the procedurally drawn Hoi An Ancient Town houses in `backdropVietnam.js` looked crude and unlike real houses (flat brown boxes with simple trapezoid roofs and square yellow windows).

### External Search
Searched Wikimedia Commons, OpenGameArt, OpenClipart, Itch.io, and general repositories for CC0/CC-BY 2D side-view Hoi An heritage shophouse sprite packs. As previously noted in `context/58-vietnam-backdrop-art-review.md`, no freely licensed, redistributable 2D front-elevation Hoi An house sprite set matching the game's storybook style was found online (stock sites prohibit bundling/redistribution).

### Assets Created & Bundled
Generated four cohesive, original 2D storybook orthographic illustrations with the `image-generator` tool (Nano Banana), then converted to crisp, trimmed, alpha-transparent PNGs (white background flood-fill cutout + 1px edge halo softening via Python + `ffmpeg`). All files are original project assets bundled locally in `public/assets/vietnam/` for offline and GitHub Pages use:

| File | Description | Dimensions | Size |
| --- | --- | --- | --- |
| `public/assets/vietnam/hoian-house-merchant.png` | Single-story traditional Hoi An merchant house (mossy yin-yang clay roof, ochre stucco, carved teak folding doors, *mắt cửa* lattice vents, 3 silk lanterns, potted plants) | 400 × 227 px | 160,312 bytes |
| `public/assets/vietnam/hoian-house-shophouse.png` | Two-story Hoi An shophouse (teal-green louvered shutters, wooden balcony, cascading pink bougainvillea, hanging silk lanterns) | 272 × 332 px | 152,442 bytes |
| `public/assets/vietnam/hoian-house-tube.png` | Narrow two-story French-Vietnamese Hoi An tube house (curved roof ridge, arched shutters, Juliet balcony, lower tiled awning, 6 hanging lanterns) | 206 × 351 px | 145,071 bytes |
| `public/assets/vietnam/hoian-chua-cau.png` | Chùa Cầu (Japanese Covered Bridge) side elevation (weathered stone arch piers, crimson timber corridor, curved mossy roof, central miniature pagoda tower) | 504 × 223 px | 164,353 bytes |

### Implementation
Updated `src/engine/canvas/backdropVietnam.js`:
- Added lazy image caching (`getHoianSprite`) and per-time-of-day offscreen atmospheric tinting (`getTintedHoianSprite`) so houses feel naturally lit in `dawn`, `sunset`, and `night` without tinting the sky.
- Replaced the procedural box houses and procedural bridge in `drawHoianBackdrop` with the four 2D assets arranged along a Thu Bồn riverfront ledge with parallax (`0.14x` houses, `0.18x` Chùa Cầu).
- Added warm radial lantern/doorway glow halos at `night`/`sunset` and soft river shimmer reflections below the embankment.
- Kept minimal fallback geometry while images decode.

### Verification
- Visual inspection of cutout preview against dark navy background (`#1c1b33`): clean edges, no white halo, transparent arch and shrine gaps on Chùa Cầu.
- `node --check src/engine/canvas/backdropVietnam.js` passed.
- `npm run build` succeeded (`dist/bundle/index-CLgjw76z.js`).
- `src/engine/canvas/backdropVietnam.js` line count: 791 (under 850-line soft ceiling).
