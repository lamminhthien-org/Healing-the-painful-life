# 11 — QA & Visual Evaluation Report (Round 1)

**Date:** 2026-12-31  
**Scope:** 4-biome 2D side-scrolling web app (`meadow`, `desert`, `snow`, `autumn`) running on local server `http://127.0.0.1:8791` in the Orca built-in browser.  
**Verdict:** **`NEEDS_POLISH`** (not yet PASS due to 1 critical overlap bug on mobile `390×844`, 1 snow mountain gap bug in `snow`, and several quick visual polish items).

---

## 1. Technical Checks (Console, Images, Layout)

| Check | Result | Details |
| --- | --- | --- |
| Console errors | **PASS (0)** | `entries: []`, no JS warnings/errors or failed resources |
| All DOM `<img>` elements | **PASS (149/149)** | `brokenCount: 0`, all `complete === true && naturalWidth > 0` |
| Player character sprites | **PASS (5/5)** | `playerImgsBroken: 0` |
| Critter sprites | **PASS (24/24)** | `critterImgsBroken: 0` |
| Horizontal overflow (`1280×720`) | **PASS** | `scrollWidth: 1280 <= innerWidth: 1280` |
| Info button `i` (`#btn-support`) at `1280×720` | **PASS** | `left: 1236, right: 1266, top: 15, bottom: 45` (14px from right edge) |
| Horizontal overflow (`1024×768`) | **PASS** | `scrollWidth: 1024 <= innerWidth: 1024` |
| Info button `i` (`#btn-support`) at `1024×768` | **PASS** | `left: 984, right: 1012, top: 14, bottom: 42` (12px from right edge) |
| `.key-hint` vs `.biome-dock` (`1024×768`) | **PASS** | `keyRect.bottom: 708`, `dockRect.top: 718` (10px clearance, no overlap) |
| Horizontal overflow (`390×844` mobile) | **PASS** | `scrollWidth: 390 <= innerWidth: 390` |
| Info button `i` (`#btn-support`) at `390×844` | **PASS** | `left: 79, right: 107, top: 111, bottom: 139` (not clipped) |
| `.biome-dock` vs `.touch-controls` (`390×844`) | **PASS** | `dock.bottom: 764`, `touch.top: 772` (8px clearance) |
| `.biome-dock` vs `.player-wrap` (`390×844`) | **FAIL (P0)** | `dock.top: 732, bottom: 764` overlaps directly over the player's torso and legs (`player.bottom: 754`), leaving only the head/eyes visible |

---

## 2. Visual Evaluation by Scene (Screenshots)

### `meadow` — `dawn` (`1280×720`)
- **Strengths:** Calm bright sky, angled god rays, misty distant mountains, smooth green grass, cute sharp snails/bees/frogs. Very tidy top HUD.
- **Polish items:** Rounded green pillars in the midground hills feel slightly flat/geometric; wooden signposts look a bit blank from afar without subtle painted line details.

### `desert` — `sunset` (`1280×720`)
- **Strengths:** Warm violet-pink-peach sunset blending into amber dunes with good depth; palms and cacti sit flush on the ground.
- **Polish items:**
  - The sand area directly below the horizon of `bg-far.png` looks slightly flat pale cream.
  - The pyramid landmark `prop-big-2.png` is scaled far too small (smaller than the signpost and palm tree), reading as a tiny prop instead of a landmark.

### `snow` — `night` (`1280×720`)
- **Strengths:** Silver moonlight, cool gentle rays, slowly falling snow, snow-covered pines, and dark frosted HUD look very harmonious and soothing.
- **Bug (P1):** A **~12px dark blue horizontal gap** appears between the base of `snow/bg-far.png` mountains and the snowy ground. Root cause found at `styles.css:474`: `body[data-biome="snow"] .bg-biome-far { bottom: calc(var(--ground-height) + 12px); }`.
- **Polish items:** The ice castle `prop-big-2.png` is also scaled too small relative to signposts and pines. The moon appears slightly bright behind grey clouds.

### `autumn` — `sunset` (`1280×720`)
- **Strengths:** Terracotta/honey tones and birch trees match smoothly from foreground to background, natural falling leaves, poetic sun peeking through trees on the right.
- **Polish items:** The top ground tile (`autumn/tile-top.png`) leans slightly cool grey-beige compared to the warm brown-orange dirt and foliage above. The warm castle `prop-big-2.png` is also undersized.

### Laptop `1024×768` (`autumn` / `sunset`)
- Entire top bar fits cleanly on a single row; the `i` button is fully visible.
- `.key-hint` stacks cleanly above `.biome-dock` with zero collision.

### Mobile `390×844` (`meadow` / `dawn`)
- **Bug (P0):** `.biome-dock` sits right along the top of the grass (`top: 732, bottom: 764`) and **covers the player character's torso, arms, and legs**, even though there is ample empty sky (~450px) above.

---

## 3. Honest Evaluation Scores (1–10)

| Criterion | Score | Brief Note |
| --- | :---: | --- |
| **Visual depth & lighting polish** (aerial perspective, god rays, AO, rim glow, biome atmosphere) | **8.0 / 10** | Skies, god rays, mist, and biome particles feel very gentle, especially `snow/night` and `autumn/sunset`. Minor deductions for the flat band in `desert` and 12px seam gap in `snow`. |
| **Prop grounding & seam cleanliness** (flush grounding, no floating/crop/baked skybox) | **7.0 / 10** | Props sit flush with no hard skybox rectangles; deducted for the 12px gap beneath `snow` mountains (`+ 12px`), cool grey-beige `autumn/tile-top.png`, and undersized `prop-big-2` landmarks in all 3 new biomes. |
| **Character & critter rendering** (0 broken imgs, clear silhouette, smooth animation) | **8.0 / 10** | 100% loaded (0 broken), smooth animations and crisp silhouettes. Note the baked white helmet outline in the Kenney sprite (`player-idle.png`) creates a slightly harsh rim on `snow/night` and `autumn/desert` — not a CSS bug. |
| **HUD clarity & responsiveness** (no clip/overlap at 1280/1024/390) | **6.5 / 10** | Desktop `1280×720` and laptop `1024×768` score **9.5/10** (very clean, `i` button safe). Heavily docked for the **P0 mobile `390×844` bug**: `.biome-dock` blocks the player's body. |
| **Zero-combat calm mood & copy** | **9.5 / 10** | Deeply peaceful, zero pressure, grounded and comforting Vietnamese copy. |

**Overall average score:** **7.8 / 10**

---

## 4. Prioritized Issues & Actionable Fixes

### P0 — Must Fix Before PASS
1. **Mobile `390×844`: `.biome-dock` overlaps the player character**
   - *Current state:* `styles.css:1780` sets `--ground-height: 92px`, while `styles.css:1813` sets `.biome-dock` at `bottom: calc(max(18px, env(safe-area-inset-bottom)) + 62px)` → overlapping directly over the player's chest and legs (`player.bottom: 754`).
   - *Suggested fix:* Inside `@media (max-width: 760px)`, move `.biome-dock` into the open sky directly below `.hud-top` (e.g., `top: calc(max(8px, env(safe-area-inset-top)) + 144px); bottom: auto;`) **or** raise `--ground-height` to `~150px` on mobile. Moving it below `.hud-top` keeps ground proportions balanced and uses the ~450px open sky well.

### P1 — Fix in the Same Pass
2. **`snow`: ~12px dark blue gap under mountain range**
   - *Location:* `styles.css:474` (`body[data-biome="snow"] .bg-biome-far`).
   - *Fix:* Change `bottom: calc(var(--ground-height) + 12px);` to `bottom: calc(var(--ground-height) - 4px);` (or `- 8px` matching `desert`/`autumn`) so the mountain base anchors flush into the snow ground.

### P2 — Aesthetic & Polish Improvements
3. **Scale up `prop-big-2` landmarks (`desert` pyramid, `snow` ice castle, `autumn` warm castle):** Currently smaller than signposts and trees. Increase rendered height (or add a dedicated modifier class) so they read as proper distant landmarks.
4. **Warm up `autumn` top tile:** Apply subtle `sepia`/`hue-rotate` filter to `.ground-grass` on `body[data-biome="autumn"]` to harmonize with the warm golden-brown forest palette.
5. **Soften the player's baked white helmet rim at `night` / `desert`:** Add a gentle time-of-day filter (`filter: brightness(0.92) saturate(0.95)`) in `night` mode so the character blends softly into moonlight.
6. **Subtle signpost wood lines:** Add a couple of faint painted marks on wooden signposts so they don't look like blank rectangles when viewed from a distance.
7. **`desert` flat cream band under dunes:** Lower `bg-biome-far` slightly or add a soft dune gradient above the ground to break up the flat pale cream strip.
