# 01 — Refined Implementation Plan

**Timestamp:** 2026-12-31 11:54 (+07:00)

## 1. Overall Architecture
A pure static web app (Vanilla HTML/CSS/JS, no heavy frameworks, no build step) using **image assets downloaded from open online sources** and **lightweight GPU-accelerated CSS animations**.

```text
Healing-the-painful-life/
├── index.html
├── styles.css
├── app.js
├── assets/
│   └── images/
│       ├── scene-ocean-night.jpg    # Calm ocean night (moonlight / night sea)
│       ├── scene-forest-lake.jpg    # Early morning forest lake (mist / soft sunlight)
│       └── scene-rain-window.jpg    # Rain falling against a warm window
├── context/
│   ├── README.md
│   ├── 00-initial-analysis.md
│   ├── 01-refined-plan.md
│   ├── 02-assets-log.md
│   ├── 03-implementation-log.md
│   └── 04-verification-log.md
└── .agents/
    └── skills/
        └── context-journal/
            └── SKILL.md
```

## 2. Three Scenic Spaces (Real Downloaded Photos)
- Smooth scene transitions using CSS `opacity` crossfade (`1.4s ease`) — no Canvas redraws.
- Ultra-light motion (slow ambient Ken Burns `scale(1.0) -> scale(1.06)` over ~45s) with `prefers-reduced-motion` support.
- Soothing static CSS gradient overlays/vignettes so text stays readable and never glares at night.
- Keep all 3 images lightweight (~400–800 KB max each, ~1600–1920px wide, no watermarks, open licenses such as Unsplash/Pexels/Wikimedia Commons).

## 3. Core Features (Gentle, Zero Pressure)
1. **Switch between 3 scenes**:
   - Calm ocean night (`ocean`)
   - Early morning forest lake (`forest`)
   - Rain by the window (`rain`)
2. **Synchronized breathing orb**:
   - CSS light orb (animating only `transform` & `opacity`), two rhythms `4-4-6` and `4-6`, optional toggle, no scores or streaks.
3. **Release a heavy thought (Letting-go interaction)**:
   - Optional short text input; on submit, the text and a few soft CSS light motes drift upward and fade away (ephemeral `DOM`, auto-cleaned after animation).
   - No storage, no external network requests (100% local privacy-first).
4. **Minimal companion messages**:
   - Shown sparsely in the corner when enabled; honest, grounded tone.
5. **Ambient sound mixer (Web Audio API)**:
   - 4 independent sliders: Ocean waves, Soft rain, Gentle wind, Warm drone.
   - Quick mute/unmute toggle (smooth fade via `setTargetAtTime`).
   - Note: initialize `AudioContext` strictly after user interaction to comply with browser autoplay policies.
6. **Dim / Night mode** and a **Hide UI** toggle for a distraction-free full-screen view.
7. **Gentle tap interaction**: Clicking/tapping the background spawns a faint self-cleaning CSS ripple (no Canvas loop).
8. **Discreet safety/support note**: A small, unobtrusive button/link inside the info popover gently suggests reaching out to trusted loved ones or professionals if things feel overwhelming.

## 4. Subagent Assignment
1. **Asset Downloader Subagent (`self`)**:
   - Search and download 3 high-quality, on-theme, watermark-free photos from legal free sources (Unsplash / Pexels / Wikimedia Commons).
   - Optimize file sizes (using macOS `sips` if needed to cap width at 1920px and compress JPEG).
   - Verify each image (`file`, dimensions, byte size) and log complete provenance/licenses in `context/02-assets-log.md`.
2. **Frontend Builder Subagent (`self`)**:
   - Build `index.html`, `styles.css`, and `app.js` referencing `assets/images/scene-*.jpg`.
   - Ensure desktop & mobile responsiveness, zero console errors, and zero procedural canvas drawing.
   - Record all technical decisions and reasoning in `context/03-implementation-log.md`.
3. **Orchestrator**:
   - Verify the actual files once both subagents finish, test with a local static server, check JS syntax/HTML/assets, and update `context/04-verification-log.md`.
