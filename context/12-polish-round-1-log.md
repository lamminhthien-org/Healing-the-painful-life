# 12 — Polish & Bugfix Log (Round 1)

**Date:** 2026-12-31  
**Basis:** P0, P1, and P2 items from [11-qa-round-1.md](./11-qa-round-1.md).

## 1. Completed Fixes & Polish

### P0 — Mobile `390×844` `.biome-dock` overlapping player character
- **File:** `styles.css` (`@media (max-width: 760px)`).
- **Changes:**
  - Moved `.biome-dock` into the open sky directly below `.hud-top`:
    `top: calc(max(8px, env(safe-area-inset-top)) + 146px); bottom: auto;`
  - Lowered `.sign-banner` to `top: calc(max(8px, env(safe-area-inset-top)) + 190px);` so it never overlaps `.hud-top` or `.biome-dock`.
  - Lowered `.hud-panel` to `top: calc(max(8px, env(safe-area-inset-top)) + 148px);` so panels open cleanly beneath `.hud-top`.
- **Result:** The character, ground, signposts, and bottom `.touch-controls` now have full natural breathing room with zero overlap.

### P1 — ~12px dark blue horizontal gap under `snow` mountains
- **File:** `styles.css` (`body[data-biome="snow"] .bg-biome-far`).
- **Changes:**
  - Changed `bottom: calc(var(--ground-height) + 12px);` to `bottom: calc(var(--ground-height) - 8px);`.
  - Slightly increased rendered height from `360px` to `380px` (preserving native `1024×400` ratio → `background-size: 973px 380px`) so peaks stay prominently balanced after anchoring the base flush into the snow ground.
- **Comparison:** `desert` and `autumn` both inherit `bottom: calc(var(--ground-height) - 8px);` from `.bg-biome-far`.

### P2 — `prop-big-2` landmark scale, color harmony & visual polish
1. **Scaled up `prop-big-2` landmarks (`desert` pyramid, `snow` ice castle, `autumn` warm castle):**
   - Verified native dimensions: `desert/prop-big-2.png` (`204×200`), `snow/prop-big-2.png` (`108×85`), `autumn/prop-big-2.png` (`108×85`). Previously squeezed inside narrow `farTree` boxes (`60–74px`), making them smaller than `78×78px` signposts.
   - `styles.css`: Applied `transform-origin: bottom center` and per-biome scale factors:
     - `desert`: `scale(2.45)` (mobile `scale(1.85)`), `opacity: 0.86`.
     - `snow`: `scale(2.65)` (mobile `scale(1.95)`), `opacity: 0.88`.
     - `autumn`: `scale(2.65)` (mobile `scale(1.95)`), `opacity: 0.88`.
   - `app.js`: Added `.prop-ao.prop-ao--landmark` to `farTreeEls` (visible outside `meadow`) so contact shadows beneath pyramids and castles match their new scale.
2. **Warmed up `autumn/tile-top.png` ground surface:**
   - `styles.css`: Added `body[data-biome="autumn"] .ground-grass { filter: sepia(0.34) saturate(1.24) hue-rotate(-14deg) brightness(0.97); }` to harmonize with the golden-brown foliage and sand strata beneath.
3. **Softened player white helmet outline at `night`:**
   - `styles.css`: Added `html[data-time="night"] .player-sprite { filter: brightness(0.86) contrast(0.96) var(--player-rim); }`.
4. **Reduced flat cream band at the bottom of `desert/bg-far.png`:**
   - `styles.css`: Lowered `background-position-y: calc(100% + 56px);` (mobile `calc(100% + 36px)`) and added a soft dune-edge gradient (`body[data-biome="desert"] .bg-biome-far::after`) for a seamless sand transition.
5. **Added subtle painted text lines on wooden signposts:**
   - `app.js`: Added class `world-prop-wrap--sign` to signpost wrappers.
   - `styles.css`: Added two small dark painted horizontal strokes via `::before`/`::after` aligned to the wooden board of `prop-sign.png` (`top: 30%`, `width: 68%` and `top: 45%`, `width: 46%`).

## 2. Preserved Fixes & Technical Verification
- Preserved pre-mounted player frames (`data-pose`), no `playerImg.src` mutations.
- Preserved pre-mounted critter frames (`data-frame`), no `critter.img.src` mutations.
- Preserved pre-mounted biome props (`.biome-prop`), no `img.src` mutations.
- No impact to top HUD `i` button (`#btn-support`) layout.
- Zero `<canvas>`, zero external dependencies.
- Syntax check: `node --check app.js` passed cleanly (exit code 0).
