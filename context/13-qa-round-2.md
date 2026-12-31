# 13 — QA & Visual Evaluation Report (Round 2)

**Date:** 2026-12-31  
**Scope:** 4-biome 2D side-scrolling web app (`meadow`, `desert`, `snow`, `autumn`) after [12-polish-round-1-log.md](./12-polish-round-1-log.md), running on local server `http://127.0.0.1:8792` in the Orca built-in browser.  
**Verdict:** **`PASS`** — all P0, P1, and P2 items from [11-qa-round-1.md](./11-qa-round-1.md) have been cleanly resolved.

---

## 1. Technical Checks (Console, Images, Layout)

| Check | Result | Details |
| --- | --- | --- |
| Console errors (start & end of session) | **PASS (0)** | `entries: []`, no JS errors or failed resources |
| All DOM `<img>` elements (`1280×720` & `390×844`) | **PASS (149/149)** | `brokenCount: 0`, 100% `complete === true && naturalWidth > 0` |
| Horizontal overflow (`1280×720`) | **PASS** | `scrollWidth: 1280 <= innerWidth: 1280` |
| Info button `i` (`#btn-support`) at `1280×720` | **PASS** | `left: 1236, right: 1266, top: 15, bottom: 45` (`inVp: true`, 14px from right edge) |
| Horizontal overflow (`1024×768`) | **PASS** | `scrollWidth: 1024 <= innerWidth: 1024` |
| Info button `i` (`#btn-support`) at `1024×768` | **PASS** | `left: 984, right: 1012, top: 14, bottom: 42` (`inVp: true`, 12px from right edge) |
| `.key-hint` vs `.biome-dock` (`1024×768`) | **PASS** | `keyHint.bottom: 708`, `biomeDock.top: 718` (10px clearance, no overlap) |
| Horizontal overflow (`390×844` mobile) | **PASS** | `scrollWidth: 390 <= innerWidth: 390` |
| Info button `i` (`#btn-support`) at `390×844` | **PASS** | `left: 79, right: 107, top: 111, bottom: 139` (`inVp: true`, not clipped) |
| `.biome-dock` vs `.hud-top` (`390×844`) | **PASS** | `hudTop.bottom: 139`, `biomeDock.top: 154` (15px gap) |
| `.biome-dock` vs `.player-wrap` (`390×844`) | **PASS** | `biomeDock.bottom: 186`, `playerWrap.top: 582` (396px clear sky, zero overlap) |
| `.player-wrap` vs `.touch-controls` (`390×844`) | **PASS** | `playerWrap.bottom: 754`, `touchControls.top: 772` (18px gap) |

---

## 2. Verification of Round 1 Issues

| Priority | Round 1 Issue | Round 2 Status | Visual Notes |
| --- | --- | --- | --- |
| **P0** | Mobile `390×844`: `.biome-dock` covered player torso/legs | **RESOLVED** | `.biome-dock` sits neatly beneath `.hud-top` (15px gap) in open sky; player, trees, signposts, and touch controls are completely unobstructed. |
| **P1** | `snow`: ~12px dark blue gap under mountain range | **RESOLVED** | The 12px gap is **completely gone**; snow mountain bases sit flush and seamlessly against the snow ground. |
| **P2** | `prop-big-2` landmark scale too small | **RESOLVED** | The pyramid (`desert`), ice castle (`snow`), and warm castle (`autumn`) now read as prominent, well-proportioned landmarks grounded with AO contact shadows. |
| **P2** | `autumn/tile-top.png` slightly cool grey-beige | **RESOLVED** | The top ground tile is noticeably warmer and blends nicely with terracotta hills and autumn leaves (retaining a pleasant light sand tone). |
| **P2** | Soften player white rim outline at `night` | **RESOLVED** | Dimming/softening filter (`brightness(0.86) contrast(0.96)`) helps the player blend under moonlight. The baked white outline remains a trait of the original Kenney PNG sprite. |
| **P2** | `desert` flat cream band at bottom of `bg-far.png` | **RESOLVED** | Lowering `background-position-y` plus the soft dune gradient blends smoothly into the ground with no harsh flat strip. |
| **P2** | Signposts lacked subtle painted lines | **RESOLVED** | Two dark painted lines on each wooden signpost look clear, cute, and consistent across all 4 biomes. |

---

## 3. Visual Evaluation by Scene (Screenshots)

- **`desert` / `sunset` (`1280×720`):** The pyramid behind cacti and signposts reads at true landmark scale, lower dune band blends smoothly into the sand ground, and sunset colors feel warm and calming.
- **`snow` / `night` (`1280×720`):** No dark blue gap beneath the mountains. Ice castle sits balanced among snowy pines, silver moonlight feels gentle, and the character softens comfortably into the night.
- **`autumn` / `sunset` (`1280×720`):** Red-roofed castle anchors the horizon cleanly behind bees, snails, mushrooms, and frogs. Ground tone is noticeably warmer and signpost strokes read crisply.
- **Mobile `390×844` (`meadow` / `dawn`):** Very clean and balanced layout: `.hud-top` at the top, `.biome-dock` floating lightly below against clouds, wide open sky in the middle, completely clear character/trees/signposts below, and crisp `.touch-controls` at the bottom.

---

## 4. Updated Scores (1–10)

| Criterion | Round 1 | Round 2 | Brief Note |
| --- | :---: | :---: | --- |
| **Visual depth & lighting polish** | 8.0 | **8.8 / 10** | Snow seam gone, flat desert band smoothed out, landmark proportions dramatically improved depth. |
| **Prop grounding & seam cleanliness** | 7.0 | **9.0 / 10** | All props and landmarks sit flush with AO shadows, signposts have cohesive painted lines, `snow` is seamless. |
| **Character & critter rendering** | 8.0 | **8.4 / 10** | 149/149 sharp images, 0 broken; night dimming helps eye comfort (only minor limitation is the baked white rim in the original PNG). |
| **HUD clarity & responsiveness** | 6.5 | **9.4 / 10** | Desktop `1280×720`, laptop `1024×768`, and mobile `390×844` are all clean, 0 overflow, 0 overlap, `i` button always in viewport. |
| **Zero-combat calm mood & copy** | 9.5 | **9.5 / 10** | Preserves the gentle, healing, zero-pressure spirit throughout. |

**Overall average score:** **9.0 / 10** (up from **7.8 / 10**)

---

## 5. Non-Blocking Optional Future Polish

- On mobile `390×844`, the vertical gap between `.biome-dock` (`bottom: 186`) and `.sign-banner` (`top: 188`) is only `2px`. Increasing it by `6–10px` when a signpost banner appears would give slightly more breathing room.
- Replacing the baked white helmet outline around the character at `night`/`desert` would require a custom/variant sprite in the future (optional; not required for the current release).
