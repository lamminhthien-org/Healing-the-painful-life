# Real CC0 3D GLB Asset Upgrade & Grounding Fix Log

## 2026-12-31 17:27

### User Feedback Addressed (from 6 Phone Landscape Screenshots)
1. **Procedural primitives looked cheap**: Replaced all procedural cones/spheres/palms/mountains/clouds/stars/signs with **64 real downloaded CC0-1.0 / MIT `.glb` models** loaded via `THREE.GLTFLoader` (`assets/vendor/GLTFLoader.js`), plus smooth organic rolling mountain ridges.
2. **Ground cliff ate 40–59% of screen height**: Lowered `GROUND_Y_BASE = -2.65`, narrowed `TRACK_BACK_Z = -2.25` / `TRACK_FRONT_Z = 0.85`, reduced `TRACK_CLIFF_DROP = 10.5`, and locked camera Y to `groundHereY = worldToY(getBlockHeightAt(camX, biome))` so the cliff stays a sleek **~18% strip (~24% total deck)** on Desktop (`1280×720`), Mobile Landscape (`844×390`, `932×430`), and Mobile Portrait (`390×844`).
3. **Player sank up to 70% into hills (snow, desert, ruins)**:
   - **Root cause A**: `player-*.png` sprites have `0px` bottom padding, so `playerMesh.position.y = 1.54` with height `3.8` buried feet `-0.36u` into the deck. Fixed to **`playerMesh.position.y = 1.9`** (NPC `mesh.position.y = 1.68`).
   - **Root cause B**: `playerPivot` stood at `pWorldX = (anchorX - vw*0.5) * PX` (135–205px left of `camX`) while physics sampled `camX`. Fixed to **`pWorldX = 0`** and shifted the camera right (`+2.2u`) so the player stays on the left third (~36–38% X) with **0% terrain mismatch**.
   - Tilted `playerShadow` using `player.shadowSlopeDeg` (`rotation.order = 'ZYX'`).
4. **Diagonal glowing triangle cutting through signposts**: Replaced obliquely intersecting `THREE.Sprite` glows with **coplanar `PlaneGeometry` meshes** strictly behind sprites (`z = -0.05`, `depthWrite: false`, `renderOrder: 1`).
5. **Floating ledges too thick & offset `+0.08u` above physics**: Reduced slab thickness to `0.26u` with exact local top at `y = 0.00` aligned at `worldToY(l.y)`.

### External Assets Downloaded & Provenance (`assets/models/`, 66 valid `.glb` files)
- **Three.js r147 `GLTFLoader.js`** (`assets/vendor/GLTFLoader.js`, 101 KB, MIT) — from `https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js`.
- **Quaternius CC0-1.0 packs** via `https://github.com/trebeljahr/quaternius-showcase/tree/main/public/glb/` (`LICENSES.md` verified CC0-1.0):
  - `nature_pack/`: `CommonTree_1/2`, `PineTree_1/2`, `CommonTree_Autumn_1/2`, `BirchTree_Autumn_1`, `Willow_Autumn_1`, `PineTree_Autumn_1`, `PineTree_Snow_1/2`, `BirchTree_Snow_1`, `CommonTree_Snow_1`, `CommonTree_Dead_1/2`, `Willow_Dead_1`, `BirchTree_Dead_1`, `PalmTree_1/2`, `Cactus_1/2`, `CactusFlower_1`, `Willow_1`, `BirchTree_1`, `Bush_1/2`, `BushBerries_1`, `Bush_Snow_1`, `Flowers`, `Grass`, `Wheat`, `Rock_1/2`, `Rock_Moss_1/2`, `Rock_Snow_1`, `WoodLog`, `WoodLog_Moss`, `WoodLog_Snow`.
  - `crops_pack/`: `Bamboo_1/2`.
  - `modular_dungeon_pack/` & `modular_dungeon_1/`: `Column`, `Column_Broken`, `Column_Broken2`, `Arch`.
  - `medieval_village_pack/`: `Bench_1`, `Well` (`windmill_lamp.glb`).
  - `survival_pack/`: `Bonfire_Fire`, `Torch`, `Tent`.
  - `platformer_game_pack/` & `platformer_pack/`: `Cloud_1/2`, `Star`, `Sign_Right`, `Sign_LeftRight`, `RockPlatforms_Medium`, `Bee`.
  - `easy_enemies_pack/`: `Frog`, `rpg_items_pack/`: `Crystal1`.
- **Kenney Nature Kit (CC0-1.0)** via `https://github.com/alliterhorst/ember-game` (`CREDITS.md` verified CC0-1.0):
  - `mushroom_red.glb`, `flower_yellowB.glb`, `flower_redA.glb`, `flower_purpleC.glb`.
- **Three.js official examples (MIT)**: `Stork.glb`, `Parrot.glb`.
- *Removed* 5 Kenney Starter Kit `.glb`s (`cloud_kenney`, `platform_kenney`, `platform_grass_kenney`, `flag_kenney`, `char_kenney`) that referenced an external missing `Textures/colormap.png`.

### Final Verification (21-Screenshot Headless Chrome WebGL Suite)
- **Desktop (`1280×720`)**: All 10 biomes (`meadow`, `forest`, `desert`, `snow`, `autumn`, `coast`, `asia`, `storm`, `ruins`, `gale`) + 4 weather modes (`rain`, `windy`, `mist`, `storm`).
- **Mobile Landscape (`844×390`)**: Re-tested all 6 exact scenarios from the user's phone screenshots (`coast`, `forest`, `autumn`, `snow`, `desert storm`, `ruins storm`).
- **Mobile Portrait (`390×844`)**: `asia` sunset.
- **Console / Runtime Errors**: **`0`** (`ERRORS_COUNT: 0`).
- **PBR Material Polish**: Clamped Quaternius GLB materials to `roughness = 0.9, metalness = 0.0` with subtle albedo lift (`0.24–0.32`), matte weather-reactive cloud material, and max-dimension normalization for horizontal props (`column_broken`, `wood_log`, `cactus_flower`, `rock`).
