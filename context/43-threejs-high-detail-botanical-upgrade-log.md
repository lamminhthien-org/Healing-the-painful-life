# High-Detail Smooth Botanical 3D Upgrade Log

## 2026-12-31 17:40

### User Feedback Addressed
The previous Quaternius low-poly GLB assets looked visibly **faceted, jagged, and untextured (`TEX: 0`, 48–2,950 flat triangles per mesh)** — far harsher than the soft, serene 2D Canvas world. Every biome (`meadow`, `forest`, `desert`, `snow`, `autumn`, `coast`, `asia`, `storm`, `ruins`, `gale`) was audited side-by-side against 2D via Orca browser screenshots before upgrading.

### Asset Research & Provenance
- **Evaluated Poly Haven CC0 (`api.polyhaven.com`)**: Hero trees (`fir_tree_01`: 464 MB, `pine_tree_01`: 913 MB, `jacaranda_tree`: 204 MB) are far too heavy for web delivery.
- **Adopted MIT `dgreenheck/ez-tree` (`v1.1.0`)**:
  - Bundled pure-browser script: `assets/vendor/ez-tree.js` (65 KB, adapted for global `THREE` r147 with `Uint32Array` indices to prevent overflow on high-poly meshes).
  - Generates smooth curved branching trunks/limbs (`sections ≥ 12`, `segments ≥ 12` on trunks) with **rounded spherical canopy normals** and subtle vertex-shader wind sway.
  - Botanical leaf sprites (`512×512` RGBA PNGs, MIT): `oak.png`, `ash.png`, `aspen.png`, `pine.png`.
  - Smooth textured props (`assets/models/`): `ez_rock1/2/3.glb` (1,304–1,756 tris, 3 PBR textures each vs old 70-tri flat rocks) and `ez_flower_blue/white/yellow.glb` (788 tris, 3–4 PBR textures each).
- **AmbientCG CC0-1.0 PBR Bark & Ground Maps** (bundled in `ez-tree`, resized to `512×512` JPEG in `assets/textures/bark/`):
  - `Bark001`, `Bark003`, `Bark008`, `Bark012` (color + normal maps), plus `ground_grass.jpg` and `ground_dirt.jpg` (~1.2 MB total).
- **Derived & Generated Botanical Alpha Textures (`assets/textures/leaves/`, `512×512` RGBA PNGs)**:
  - `sakura.png` (205 KB) — generated cherry blossom branch sprig with color-aware floodfill white removal (preserves pale pink petals).
  - `palm.png` (250 KB) — generated symmetrical tropical coconut palm frond with chroma-distance defringed alpha removal.
  - `pine_snow.png` (289 KB) — snow-frosted derivation of `ez-tree`'s `pine.png`.
  - `oak_autumn.png` (212 KB) — warm crimson/amber/gold derivation of `ez-tree`'s `oak.png`.

### Renderer Upgrades (`three-renderer.js` v3)
- **Hero Trees & Flora Per Biome** (`540,304` cached hero triangles across all 10 biomes):
  - `meadow`: Oak + Ash + Aspen with lush leafy sprays & smooth wildflowers.
  - `forest`: Tall multi-tier evergreen pines (`pine.png`) + oak + moss rocks.
  - `autumn`: Crimson/amber oaks (`oak_autumn.png`) + golden birch/aspen (`aspen.png`).
  - `snow`: Snow-frosted pines (`pine_snow.png`) + pale winter birch + snow-tinted rocks.
  - `asia`: Blush-pink sakura cherry blossom trees (`sakura.png`) + smooth 14-segment multi-stalk curved bamboo groves (`ash.png` leaf tufts + rounded culm nodes).
  - `desert` & `coast`: High-segment curved arched palms (`26×16` tapered ring-scarred trunk + 11–14 curved V-folded `palm.png` fronds + smooth coconuts) + `28`-segment ribbed saguaro cacti.
  - `storm` & `gale`: Gnarled wind-bent bare trees (`storm`) and heavy leaning autumn trees (`gale`) with cracked `Bark012` textures.
  - `ruins`: Weathered stone `arch`/`column`/`column_broken2` with `smoothStoneNormals()` blending + mossy overgrown oak trees + campfire embers.
- **Atmosphere & Lighting Polish**:
  - Replaced hard-faceted clay `cloud_1/2.glb` with **3 soft painterly layered cumulus cloud textures**.
  - Replaced flat untextured mountain planes with **3-layer atmospheric hazy ridge shaders** blending smoothly into horizon fog (hiding `ridgeNear` on `coast` so the ocean stretches end-to-end).
  - Enabled **`ACESFilmicToneMapping` (`1.02`) + `THREE.sRGBEncoding`** with `toneMapped: false` on sun orb/halo — eliminating blown-out white neon decks on `meadow`, `snow`, `desert`, `coast`, and `autumn`.
  - Replaced chunky low-poly wooden arrows and octahedron stars with **smooth rounded-bevel trail signposts** and **beveled golden 5-point stars**.
  - Fixed `NaN` bounding-sphere error in `makeFrondGeo` by clamping `yNorm` to `[0, 1]` before `Math.pow`.

### Verification (Orca Browser WebGL Suite)
- Audited **all 10 biomes** at Desktop (`1280×720`), **sunset/night** (`asia_sunset`, `meadow_night`), and **Mobile Landscape (`844×390`)** (`mob_coast`, `mob_autumn_sunset`).
- Console errors in fresh tab: **`0`** (`No console entries`).
- Total added asset weight: **~3.8 MB** (zero build step, fully offline-ready).
