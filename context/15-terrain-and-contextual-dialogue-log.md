# 15 — Undulating Terrain, Thorns, NPCs & Contextual In-World Dialogue

## 2026-12-31 12:37 — User Request & Design Intent

The user asked for two meaningful upgrades to reflect that life is not always flat:
1. **Non-flat level design**: Add ups and downs, stepped terraces, floating stepping ledges (*bậc thềm / bậc kẻ*), and gentle thorns/brambles (*chông gai*) across the levels.
2. **Contextual in-world dialogue (EN / VI)**: Instead of relying solely on a static banner fixed near the top of the screen, have animals, traveler NPCs, signposts, and occasional ambient whispers speak context-aware encouraging lines in speech bubbles right inside the game world, supporting both Vietnamese and English.

## Implementation Summary

### 1. Per-Biome Level Geometry (`app.js`, `styles.css`, `index.html`)
- Added `#terrain-layer` and `#npcs-layer` in `index.html`.
- Defined `BIOME_LEVELS` with distinct layouts for `meadow`, `desert`, `snow`, and `autumn`:
  - **Solid stepped terraces (`blocks`)**: Built with each biome's existing `tile-top` and `tile-fill` assets, top rim light, and subtle side/bottom shading.
  - **One-way stepping ledges (`ledges`)**: Jump-through-from-below platforms for vertical variety.
  - **Gentle thorns/brambles (`thorns`)**: Biome-themed spikes (dark bramble in meadow, desert cactus spikes, frost crystal thorns in snow, autumn dry thorns).
- Physics & UX:
  - Solid horizontal side collision with gentle auto-step lip (`<= 18px`).
  - Increased `JUMP_VELOCITY` from `510` to `545` (`~110px` apex) so all steps (`46–56px` rise) clear effortlessly.
  - **Zero-punishment thorn interaction**: Brushing a thorn causes a soft hop recoil, gentle glow, soft chime, and a comforting reminder speech bubble — no HP loss or game over.
  - **Auto-walk lookahead jump**: When `Tự dạo` / `Auto` is active, the character looks ahead and automatically jumps onto higher terraces and over thorn patches.
- Ground props, signposts, snails, bees, frogs, and stars now query `getBlockHeightAt()` so they sit flush on elevated terraces.

### 2. Contextual Companion NPCs & In-World Speech Bubbles
- Added `#bubbles-layer` and hid the old fixed `.sign-banner` pill from primary visual display.
- Added 3 stylized companion traveler NPCs per biome (`rest`, `outlook`, `guide`), reusing the existing character sprites with distinct CSS color filters so art style remains 100% cohesive without external assets.
- Implemented bilingual (`vi` / `en`) contextual dialogue for:
  - **Snail (`snail`)**, **Bee (`bee`)**, **Frog (`frog`)** (active when critters are visible in `meadow` and `autumn`).
  - **Resting Traveler (`rest`)**, **Sky Watcher (`outlook`)**, **Gentle Guide (`guide`)** (visible in all 4 biomes).
  - **Signposts (`sign`)** — now appear as floating speech bubbles anchored above each wooden sign.
  - **Thorn brush reminders (`thorn`)** and **ambient whispers (`ambient`)** drifting gently when walking quietly.
- Added viewport horizontal clamping, max 2 concurrent bubbles, per-entity cooldowns, and live language updates in `refreshActiveBubbleLanguage()`.

## Verification

- `node --check app.js` passed with zero syntax errors.
- Verified live in Orca browser at `http://localhost:8765`:
  - **Meadow (VI)**: Confirmed stepped grass terraces, grounded snail/mushroom/frog/tree, thorn patch, floating ledges, auto-walk climbing onto the plateau, and contextual speech bubble (*"Đoạn dốc vừa rồi mỏi chân lắm, ngồi nghỉ với mình một lát nhé."*).
  - **Snow (EN)**: Confirmed 3-tier snowy switchback climb, auto-jump mid-air, frosty ice thorns, English HUD/bubbles (*"Even the mountains let themselves sleep under the snow."*), and zero console errors.
- Polished during verification:
  - Preserved each NPC's hue-rotate filter while `.is-speaking` so speaking companions keep their distinct color palette.
  - Nudged `meadow-rest`, `desert-rest`, `autumn-rest`, and `snow-outlook` slightly away from nearby signposts for cleaner visual spacing.
