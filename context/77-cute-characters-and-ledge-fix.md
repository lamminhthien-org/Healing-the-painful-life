# 77 — Cute Watercolor Characters & Floating Ledge Fix

## 2027-01-02 09:37

### User Request
1. Fix the occasional horizontal bars from legacy pixel-art graphics still appearing in the world.
2. Replace the moving player character and roadside companion NPCs with cuter cartoon characters that fit the new watercolor storybook graphics.

### Root Cause of Legacy Horizontal Bars
- `src/engine/canvas/props.js` (`drawBiomeLedge`) drew flat rectangular floating bars using `cache.getImage(baseSrc)` and legacy top tiles (`assets/world/tile-grass-top.png`, `assets/biomes/*/tile-top.png`).
- `src/engine/canvas/assetCache.js` only mapped `TERRAIN_TEXTURES` inside `getPattern()`, so `getImage()` / `getTintedStrip()` returned the old pixel-art fill tiles (`tile-dirt.png`, `tile-fill.png`) when called by `drawBiomeLedge`.

### Changes Made
1. **Floating Ledges (`props.js`, `assetCache.js`)**
   - Mapped `TERRAIN_TEXTURES` inside `getImage()` so every caller uses the new painted WebP terrain textures (`soil.webp`, `sand.webp`, `snow.webp`, `autumn.webp`).
   - Rebuilt `drawBiomeLedge` as a soft, rounded floating earthen mound clipped to the painted terrain texture, with subtle bottom shading, soft drop shadow underneath, and biome-matched `assets/terrain/rim-*.webp` turf lip.
2. **New Cute Watercolor Character Assets (`public/assets/characters/`)**
   - Generated via built-in `image-generator` (Nano Banana) in matching Studio Ghibli watercolor ink-and-wash style with sepia outlines, flood-fill background cutout via Swift CoreGraphics (`cutout.swift`), edge feathering, tight cropping, and WebP compression (`cwebp -q 88 -alpha_q 95`):
     - `player-idle.webp` — 169×320, 18,068 bytes — Milo (chibi traveler, chestnut bob hair, leaf sprout, sage hooded cape, cream scarf, woven satchel, ochre boots)
     - `player-rest.webp` — 185×280, 15,042 bytes — Milo sitting peacefully with closed eyes
     - `npc-rest.webp` — 210×280, 17,432 bytes — Cozy resting cream bunny with sky-blue knitted scarf & teacup (pre-flipped right so `facing: -1` faces left cleanly)
     - `npc-guide.webp` — 284×300, 22,168 bytes — Friendly red fox traveler wearing a woven bamboo nón lá & terracotta poncho holding a glowing paper lantern
     - `npc-outlook.webp` — 274×300, 21,226 bytes — Dreamy calico cat lookout in lavender knit beanie & oatmeal cardigan holding a brass spyglass
   - **Provenance / License**: Original AI-generated artwork created locally for this repository during this session; bundled locally in `public/assets/characters/` for offline & GitHub Pages use.
   - **Note on Animation Quota**: Dedicated `walk-1`, `walk-2`, and `jump` frames hit the image generation quota (`RESOURCE_EXHAUSTED`, resets in ~2h14m). Until generated, Milo uses `player-idle.webp` with gentle waddle tilt, vertical walk bobbing, jump lean, and idle breathing motion, and switches to the dedicated `player-rest.webp` when resting.
3. **Renderer Integration (`gameLoopHelpers.js`, `worldEntities.js`, `renderer.js`)**
   - Updated `PLAYER_ASSETS` to point to `assets/characters/*.webp`.
   - Removed `hue-rotate()` cloning in `drawNpcs`; each NPC type (`rest`, `guide`, `outlook`) now renders its own distinct sprite with gentle idle breathing and a warm pulsing lantern glow for the fox guide.
   - Tuned player draw dimensions (`84×108` standing, `84×92` resting) so feet sit flush on the rolling terrain and ground shadow.

### Verification
- `node --check` passed on all 5 modified JS files.
- `npm run build` succeeded (`dist/bundle/index-dpkFY_6t.js`, `dist/bundle/index-D9mySlBG.css`).
- Inspected all 5 WebP cutouts visually via `read_file` to verify clean alpha transparency, no white halos, and preserved cream/white details.
- File lengths: `gameLoopHelpers.js` (50), `assetCache.js` (198), `props.js` (150), `worldEntities.js` (546), `renderer.js` (563).
