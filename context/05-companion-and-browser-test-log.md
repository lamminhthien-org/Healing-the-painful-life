# 05 — Companion Feature & Browser Visual Test Log

**Timestamp:** 2026-12-31 12:00 (+07:00)

## 1. Companion Feature (`Bầu bạn`)
- Added `.pet-stage` in the bottom-left corner (keeping the center viewport and control panel clear); it remains visible when **Hide UI** (`Ẩn giao diện`) is toggled so users can sit quietly with the scene and companion.
- Added a 3-mode selector inside the **Companion** (`Đồng hành`) tab:
  - **Capybara** (default): uses an MIT-licensed sprite sheet (`assets/images/companion-capybara-sleep.png`, **529 bytes**) with an ultra-light 2-frame sleep animation via CSS `steps(2, end)` paired with a warm ambient glow.
  - **Firefly** (`Đom đóm`): gentle CSS light mote drifting slowly and pulsing softly.
  - **Off** (`Tắt`): displays only the natural scenery.
- Strictly maintains the **no Canvas / no procedurally drawn graphics** constraint.

## 2. Visual Verification in Orca Embedded Browser
Started a local static server (`http://127.0.0.1:8787`) and opened it with `orca browser`:

- **Console errors**: `No console entries` (0 JS errors, 0 failed asset loads) across all interactions.
- **Background photo assets**:
  - `scene-ocean-night.jpg` (`1920×1052`, `complete: true`) — Moonlight and calm dark sea easy on the eyes; cream sleeping capybara reads clearly.
  - `scene-forest-lake.jpg` (`1920×1284`, `complete: true`) — Crisp morning mist over the lake; text remains easy to read.
  - `scene-rain-window.jpg` (`1920×1280`, `complete: true`) — Raindrops on glass with warm amber bokeh create a safe, cozy atmosphere.
- **Interactions tested**:
  - Smooth scene transitions between **Ocean night** (`Đêm biển`) → **Forest lake** (`Hồ rừng`) → **Rain window** (`Mưa bên cửa`).
  - Quick audio toggle (`Âm thanh` → `Đang phát`).
  - Opened **Companion** (`Đồng hành`) tab and switched **Capybara** ↔ **Firefly** (`Đom đóm`).
  - Opened **Breathing** (`Nhịp thở`) tab and enabled the breathing orb (`Hít vào...` → `Giữ nhẹ...` matching `4-4-6`).
- **Responsive Mobile (`390×844`)**: Bottom dock wraps cleanly into 2 rows (3 scene buttons + 4 tool buttons), top bar hides text labels keeping crisp icons, and the breathing orb stays balanced in the center.
- Shut down the temporary local HTTP server after testing.
