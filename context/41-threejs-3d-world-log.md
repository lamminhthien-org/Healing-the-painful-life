# Three.js 2.5D / 3D World Engine Log

## 2026-12-31 17:13

### Goal
Build a full **Three.js** WebGL 2.5D/3D renderer inspired by *Sonic Rivals*' angled 3/4 camera framing and track depth while preserving the existing Canvas 2D mode, all 10 biomes, 3 times of day, 5 weather systems, physics, audio, and HUD.

### Assets Added
- `assets/vendor/three.min.js` — Three.js r147 (`build/three.min.js`), MIT license, 594 KB, downloaded locally from `https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js` so the app runs cleanly offline with zero build step.

### Architecture & Implementation
- **[three-renderer.js](../three-renderer.js)** *(new)*: Drop-in companion to `canvas-renderer.js` implementing `resize`, `render`, `spawnStarBurst`, `spawnReleaseMotes`, `triggerBiomeVeil`, and `triggerLightning`.
  - **Sky & Atmosphere**: ShaderMaterial gradient sky dome, soft circular radial starfield, sun/moon orb with additive glow halo (`toneMapped: false`), dynamic `THREE.FogExp2` per `(biome, time, weather)`.
  - **Sculpted 3D Ribbon Terrain**: Procedural top deck + deep cliff wall (`TRACK_CLIFF_DROP = 18`) following `getBlockHeightAt()`, textured with smooth organic geological strata, overhang shadow lip, worn center footpath, receding Z-perspective lines, and alternating beveled front curb markers.
  - **Stylized 3D Biome Props**: Distinct procedural low-poly geometry for all 10 biomes (`meadow` round-crown trees, `forest` layered pines, `desert`/`coast` two-tier drooping palm trees with coconuts & cacti, `snow` frosted spruces, `autumn` amber/crimson maples, `asia` bamboo & sakura blossoms + stone lanterns, `storm`/`gale` windswept gnarled trees, `ruins` weathered stone columns & warm ember braziers). Coastal shimmering animated 3D ocean in `coast`.
  - **Sonic Rivals-Inspired 2.5D Camera**: Elevated 3/4 perspective (`camY ≈ 3.95`, `camZ ≈ 15.8`) angled slightly forward into the upcoming path (`lookX = +1.35 * facing`), with smooth calm slope banking/tilt (`±2.2°`) so the track depth, width, and receding perspective lines read clearly.
  - **HD-2D Actors**: Playable character, companion NPCs, signposts, and critters as crisp alpha-tested sprites inside 3D lighting + grounded contact shadows; collectible stars as glowing rotating 3D octahedron crystals.
  - **3D Weather Systems**: `clear` (clouds, birds, pollen/fireflies), `rain` (460 slanted 3D rain streaks + track surface ripple rings), `windy` (sweeping soft wind ribbons + tilted swaying trees), `mist` (thick fog + drifting layered mist banks), `storm` (dark brooding sky/clouds, heavy diagonal rain, jagged 3D lightning bolts + directional flash + thunder callback).
- **[index.html](../index.html)**, **[styles.css](../styles.css)**, **[app.js](../app.js)**: Added `#world-canvas-3d`, loaded local `three.min.js` + `three-renderer.js`, defaulted `state.viewMode` to `'3d'` with seamless toggle back to `'2d'`, routed resize/render/lightning/veil calls through `activeRenderer()`.

### Iterative Headless Chrome WebGL QA (4 Rounds, 17 Screenshots/Round)
Verified across **all 10 biomes**, **all 3 times of day**, **all 5 weather modes**, **2D toggle**, and **mobile portrait (`390×844`)** with **`ERRORS_COUNT: 0`** in every round.

Issues discovered visually and fixed:
1. **Gray daytime sun**: Switched off `ACESFilmicToneMapping` and set `toneMapped: false` on sun/halo so sunlight glows warm golden white.
2. **Foreground props floating on cliff wall**: Moved accent shrubs/flowers onto the rear deck shoulder (`z = -1.35..-1.75`) sampled at terrain height — zero floating props anywhere.
3. **Square star/mote particles**: Added radial soft-dot `CanvasTexture` for smooth round stars, fireflies, snow, and pollen.
4. **Rigid palm fronds**: Upgraded `desert`/`coast` palms to two-tier drooping tapered fronds with coconuts.
5. **Sky leak below cliff on mobile portrait**: Increased `TRACK_CLIFF_DROP` from `6.5` to `18.0`.
6. **Blocky cliff texture**: Replaced rectangular brick noise with smooth undulating geological strata and overhang drop shadow.
7. **Daytime overexposure**: Balanced `hemiLight` (`0.56`) and `dirLight` (`* 0.72`) for rich velvety colors.
8. **Sonic Rivals 2.5D camera angle**: Elevated 3/4 view, subtle forward look-ahead angle, calm slope tilt (`±2.2°`), and receding Z-perspective deck lines + alternating curb blocks after cross-referencing *Sonic Rivals* (PSP) camera analysis.
