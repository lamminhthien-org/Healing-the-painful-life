# 10 — Biomes Integration Log (4 2D Biomes)

## Summary
Integrated 4 distinct, calming biomes with instant switching via `body[data-biome]`:
1. **`meadow` (Meadow / `Thảo nguyên`)** — `assets/world/` asset set (grassy hills, pine forest, distant mountains, bushes, red mushrooms, snails/bees/frogs, pollen motes / night fireflies).
2. **`desert` (Warm Desert / `Sa mạc`)** — `assets/biomes/desert/` asset set (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` palm tree, `prop-big-2.png` pyramid, `prop-bush.png` orange shrub, `prop-small.png` cactus, `bg-far.png`). Warm soft amber sky & mist, drifting golden sand particles.
3. **`snow` (Snow Peak / `Núi tuyết`)** — `assets/biomes/snow/` asset set (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` snowy pine, `prop-big-2.png` cool stone castle, `prop-bush.png` snow mound, `prop-small.png` frosted boulder, `bg-far.png` transparent mountain range). Calm ice-blue/silver palette, diagonally falling white snowflakes.
4. **`autumn` (Autumn Forest / `Rừng thu`)** — `assets/biomes/autumn/` asset set (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` orange tree, `prop-big-2.png` warm castle, `prop-bush.png` orange shrub, `prop-small.png` amber mushroom, `bg-far.png`). Warm caramel/honey/peach palette, slowly spinning golden-orange autumn leaves.

## Preserved Bugfixes
- **Player character:** Kept `.player-sprite-wrap[data-pose]` with 5 pre-mounted `<img>` tags (`loading="eager"`), zero `playerImg.src` mutations.
- **Critters:** Kept 2-frame pre-mounted stacks (`data-frame="0"|"1"`), zero `critter.img.src` mutations. Smoothly hidden via CSS opacity on `desert` and `snow`.
- **Responsive `.hud-top`:** Preserved `min-width: 0; max-width: 100%; flex-wrap: wrap; white-space: nowrap` so the `i` button never clips at `1024px`, `1280px`, `1440px`, or `390px`.

## Detailed Changes

### `index.html`
- Added default `data-biome="meadow"` on `<body>`.
- Added 9 `<link rel="preload" as="image">` tags for `tile-top.png`, `tile-fill.png`, and `bg-far.png` across the 3 new biomes (`desert`, `snow`, `autumn`).
- Added parallax layer `<div class="parallax-strip bg-biome-far" id="bg-biome-far">`.
- Added bottom-center biome switcher bar `.biome-dock` (`Thảo nguyên` · `Sa mạc` · `Núi tuyết` · `Rừng thu`).

### `styles.css`
- Migrated `.ground-grass` and `.ground-dirt` to CSS variables `--ground-top-img` and `--ground-fill-img`.
- Defined sky palettes, lighting, mist bands, god rays, ground/prop filters, and ambient particles for all **4 biomes × 3 times of day (`dawn`, `sunset`, `night`) = 12 combinations**.
- Applied `mask-image: linear-gradient(to top, black 45%, transparent 92%)` to `desert` and `autumn` `bg-far.png` (opaque `1024x1024`) so dynamic skies, sun/moon, and light rays blend naturally behind them; kept transparent `snow/bg-far.png` crisp without masking.
- Pre-mounted `.biome-prop` (`.biome-prop--meadow|desert|snow|autumn`) with `object-fit: contain; object-position: bottom center;` so props of varying aspect ratios sit flush on the ground and switch via CSS `opacity`/`visibility` (no flicker, no `src` mutation).
- Added biome-specific particle keyframes: `moteSandDrift` (golden sand), `moteSnowFall` (falling snow), `moteLeafFall` (rotating autumn leaves).
- Positioned `.biome-dock` neatly above the touch controls on small screens (`<= 900px` / `<= 760px` / `pointer: coarse`), and raised `.key-hint` to `bottom: 60px` at `<= 1120px` to prevent overlap at `1024px`.
- Added `prefers-reduced-motion` support for the new transitions.

### `app.js`
- Added `BIOME_KEYS`, `BIOME_PROP_ASSETS`, and `BIOME_SIGNPOSTS` (8 gentle, grounded Vietnamese messages per biome).
- Updated `farTreeEls` and `midPropEls` to pre-mount all 4 biome image variants (`loading="eager"`).
- Increased `MOTES_COUNT` from `18` to `26` for comfortably rich snow/leaf density while staying lightweight.
- Added parallax scrolling for `bgBiomeFar` (`0.14x`).
- Wired `.biome-btn` click handlers to update `document.body.dataset.biome`, `aria-pressed` state, and immediately refresh the active signpost banner when standing near a signpost.

## Verification
- `node --check app.js` — **OK**.
- Scanned all `assets/world/*.png` and `assets/biomes/*/*.png` references in `index.html`, `styles.css`, and `app.js` — **46/46 exist on disk (0 missing)**.
- Confirmed zero `playerImg.src =`, zero `critter.img.src =`, and zero `<canvas>` elements.
