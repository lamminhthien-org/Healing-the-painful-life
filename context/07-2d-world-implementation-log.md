# 07 — 2D Side-Scrolling World Implementation Log

**Timestamp:** 2026-12-31 12:14 (+07:00)

## 1. Change Overview
Completely replaced `index.html`, `styles.css`, and `app.js` with a **peaceful (zero-combat) 2D side-scrolling world** offering a gentle Mario/Sonic feel, using 100% real Kenney (CC0) PNG assets inside `assets/world/`.

- **No `<canvas>`, no procedural code-drawn graphics**: the character, hills, grass, dirt, trees, bushes, mushrooms, signposts, clouds, and stars are all `<img>` / CSS `background-image`.
- **No CDN / external libraries / external fonts**: 100% vanilla HTML/CSS/JS, fully offline-safe, `lang="vi"`.
- **No combat, no enemies, no scores, no time pressure**.

## 2. World Engine Architecture (`app.js`)
- **Seamless circular world wrap**: `WORLD_WIDTH = 3600px`; `mod()` and `wrappedDelta()` compute the shortest wrapped distance across the `0 ↔ 3600` seam so the player can walk left/right infinitely without hitting walls or stuttering.
- **`requestAnimationFrame` loop with clamped delta-time (`MAX_DT = 0.05s`)**:
  - Walk: `195 px/s`, gentle jog (`Shift`): `320 px/s`, auto-walk (`Tự dạo`): `118 px/s`, smooth start/stop damping.
  - Soft jump: `JUMP_VELOCITY = 510 px/s`, `GRAVITY = 1350 px/s²`, with a dynamic ground shadow that shrinks with height and subtle landing squash-stretch.
- **Multi-layer Parallax Speeds**:
  - Sky (`sky-layer`), CSS twinkling stars (`sky-stars`), and sun/moon smoothly shift palette across 3 times of day: `dawn` (`Bình minh`), `sunset` (`Hoàng hôn`), `night` (`Đêm trăng`).
  - Drifting clouds (`prop-cloud-1.png`, `prop-cloud-2.png`): `0.08×` camera + individual cloud drift speeds.
  - Midground hills (`bg-hills.png`): `0.18×` camera via `background-position-x`, using a top CSS `mask-image` and time-of-day `filter` to blend naturally into the dawn / sunset / night sky.
  - Distant tree line (`prop-tree.png`): `0.62×` camera for subtle depth.
  - Ground props (`prop-tree.png`, `prop-bush.png`, `prop-flower.png`, `prop-sign.png`): `1.0×` camera, grounded flush along the top of the grass band (`--ground-height`).
  - Seamless repeating ground (`tile-grass-top.png` + `tile-dirt.png`): `1.0×` camera.
- **Player sprite cycle**:
  - Preloads all 5 frames (`player-idle.png`, `player-walk-1.png`, `player-walk-2.png`, `player-jump.png`, `player-rest.png`) to avoid flicker.
  - Steps every `0.19s` while walking (`0.12s` while jogging), flips via `scaleX(-1)`, displays `player-jump.png` airborne, and `player-rest.png` with a gentle `z` indicator while resting (`S` / `↓` / `☾`).
- **Message signposts (`SIGNPOSTS`)**:
  - 8 wooden signposts spaced around the `3600px` loop displaying gentle Vietnamese messages.
  - Triggered by circular distance (`SIGN_TRIGGER_DIST = 148px`), subtly highlighting the nearby signpost and showing a soft banner in the upper sky.
- **Floating stars (`STARS_DATA`) — no scoring**:
  - 10 stars bobbing along a sine wave at both walking and jumping heights.
  - Touching one triggers a radial CSS burst (`star-burst`) + pentatonic Web Audio wind chime, then softly respawns after `12000ms`.

## 3. UX & Technical Decisions
- Minimal frosted-pill top HUD keeps **~90%+ of the viewport open and bright**:
  - Left: `Dạo bước yên bình` badge + time-of-day switcher (`Bình minh` / `Hoàng hôn` / `Đêm trăng`).
  - Right: `Tự dạo` (Auto-walk), `Âm thanh` (4 Web Audio sliders: `Gió nhẹ`, `Mưa khẽ`, `Sóng xa`, `Nền ấm` + Mute/Unmute, lazy-initialized after user interaction), `Nhịp thở` (CSS breathing orb `4-4-6` / `4-6`), `Buông bỏ` (write a heavy thought and release it skyward as light motes — no storage/network), `Dịu mắt` (dim mode), and discreet support info button `i`.
- Any popover closes on `Escape` or outside click.
- Mobile touch controls (`◀`, `▶`, `↑`, `☾`) under `@media (max-width: 900px), (pointer: coarse)` with full `prefers-reduced-motion` support.
- Handled the baked opaque blue sky in `bg-hills.png` using a top-down fading `mask-image` so sunset and night skies show cleanly behind the hills with no mismatched bright strip.

## 4. Syntax & Asset Checks
- `node --check app.js`: **PASS (`SYNTAX_OK`)**
- Verified all 15 PNG filenames across `index.html`, `styles.css`, and `app.js` against `assets/world/`: **15/15 OK** (0 missing).

## 5. Depth, Background Critters & 2D Lighting Upgrade (2026-12-31)
- **Multi-layer Parallax & Aerial Perspective**:
  - `bg-cloud-layer.png` (`0.06×` + slow auto drift)
  - `bg-mountains.png` (`0.12×`, mist-tinted for `dawn` / `sunset` / `night`)
  - `mist-band--far` (soft mist separating distant mountains and large hills)
  - `bg-hills-large.png` (`0.22×`)
  - `bg-forest.png` (`0.29×`, top-faded mask blending into mist)
  - `mist-band--mid` (soft mist separating pine forest and near hills)
  - `bg-hills.png` (`0.36×`)
  - Distant tree line `prop-tree.png` (`0.64×`) + `mist-band--near` (soft bounce light along the grass path)
- **Peaceful background critters (zero collision, zero damage)**:
  - 4 **snails** (`critter-snail-1/2.png`, 2-frame `0.42s`, crawling back and forth with direction flip & AO shadow)
  - 5 **bees** (`critter-bee-1/2.png`, 2-frame wing flap `0.11s`, bobbing along sine waves near bushes/mushrooms)
  - 3 **frogs** (`critter-frog-1/2.png`, resting and occasionally hopping with height-reactive AO shadow)
- **GPU-friendly 2D Lighting Effects (pure CSS, no `<canvas>`)**:
  - **Volumetric God Rays**: 4 angled light shafts gently breathing by time of day (`dawn` warm gold, `sunset` amber-rose, `night` silver-blue).
  - **Global Illumination / Rim Glow**: wide atmospheric halo around the sun/moon, ground edge rim light (`ground-rim-light`), and `drop-shadow` rim-light on the player, trees, and critters.
  - **Ambient Occlusion (AO)**: soft elliptical contact shadows under the player (dynamically shrinking/fading during jumps), trees/bushes/mushrooms/signposts, snails/frogs, plus the grass-to-dirt seam (`ground-seam-ao`) and a subtle top HUD backdrop shadow (`hud-top-ao`).
  - **Atmospheric Particles (`ambient-motes`)**: 18 sunlit dust/pollen motes during `dawn`/`sunset`, shifting into softly glowing golden fireflies at `night`.
  - **Subtle Cinema Vignette** framing the center of the world.
- **Post-upgrade checks**:
  - `node --check app.js`: **PASS (`SYNTAX_OK`)**
  - Verified all `assets/world/*.png` references: **25/25 OK**
