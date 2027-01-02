# 95 — Enemy Contrast Outlines & Always-Visible Overhead HP Bars

**Timestamp:** 2027-01-02 22:58 (+07:00)

## User Request
1. Always display overhead health bars on every monster (not only after taking damage).
2. Make monsters pop cleanly against the soft watercolor scenery (reddish outline + dark-ink rim/darkening + improved color separation).
3. Add the verified test screenshots into `README.md` and push to `origin/main`.

## Decisions & Implementation
- **`rpg-game/js/world/enemyVisuals.js`** (403 lines, LRU-cached offscreen canvases):
  - Bakes a padded offscreen sprite per `(src, variant, inkR, filter)` with: (1) soft crimson outer glow, (2) bold dark-ink 12-angle contour (`#160609` / `#150509`), (3) crisp vivid crimson inner rim (`#e53238` normal, `#ff6e36` windup, `#ff367b` boss Phase 2), and (4) subtle contrast/richness filter (`contrast(1.12) saturate(1.12) brightness(0.90)` for normal creeps).
  - Keeps player & peaceful NPCs un-outlined so enemy-vs-ally separation reads instantly.
  - Added `drawEnemyGroundMarker` (dark-backed crimson ellipse ring under every enemy & boss, pulsing during windup/Phase 2).
  - Added `drawEnemyHpBar` (always shown whenever `hp > 0 && maxHp > 0`, including 100% HP) with dark ink border, cream-gold delayed damage trail (`_hpTrail`), crimson gradient (shifting orange-red during windup), and top sheen.
  - Added `drawBossHpBar` with 50% Phase-2 notch tick so bosses also display an overhead bar alongside the top HUD bar.
- **`rpg-game/js/world/spriteDrawer.js`**: Wired `drawOutlinedContain`, `drawEnemyGroundMarker`, `drawEnemyHpBar`, and `drawBossHpBar` into `drawEnemySprite` and `drawBossSprite`; nudged `!` alert badge and stagger stars cleanly above overhead HP bars.
- **`rpg-game/js/world/worldRenderer.js`**: Added subtle `0.06` atmospheric backdrop veil when normal enemies are alive (`0.14` during boss) to lift foreground actors off watercolor backgrounds.
- **`rpg-game/js/data/enemiesData.js`**: Retuned `autumnShade` from over-saturated magenta (`hue-rotate(-36deg) saturate(1.42)`) to deep cool indigo-slate (`hue-rotate(195deg) saturate(0.86) brightness(0.82)`) so it separates strongly from orange maple trees and pairs cleanly with the crimson outline.
- **`rpg-game/js/data/worldStages.js`**: Fixed bare `leafEffect` filenames (`butterfly.svg`, `maple-leaf.svg`, `blossom.svg`, `lizard.svg`, `swallow.svg`) to include `assets/effects/`, eliminating all `404`s during stage rendering.
- **`README.md` + `docs/screenshots/rpg-*.png`**: Added 5 verified screenshots (`rpg-meadow.png`, `rpg-meadow-combat.png`, `rpg-autumn.png`, `rpg-desert.png`, `rpg-autumn-mobile.png`).

## Verification
- `node --check` passed on all modified `.js` modules.
- `npm run build` succeeded cleanly in `1.01s`.
- Headless Chrome (`1280×720` and `390×844`) across `meadow`, `desert`, and `autumn`: `errors: []`, `badResponses: []` (zero console errors, zero `404`s).
- Visual inspection confirmed crisp dark-ink + crimson outlines, hostile ground rings, fluttering butterflies, refined indigo `autumnShade`, visible slash VFX, non-overlapping `!` badges, and always-visible HP bars across desktop and mobile.
