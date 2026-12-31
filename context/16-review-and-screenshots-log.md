# 16 — Code Review, Visual Testing & README Screenshot Update

## 2026-12-31 12:41 — Review Scope

Reviewed the undulating terrain, gentle thorns, companion NPCs, and bilingual in-world speech bubble system across all 4 biomes (`meadow`, `desert`, `snow`, `autumn`), 3 times of day (`dawn`, `sunset`, `night`), EN/VI live switching, and mobile viewport (`390×844`).

## Issues Found & Fixed

1. **Overlapping speech bubbles (`app.js`)**
   - *Observed*: In `autumn-sunset.png`, when the Guide NPC and nearby Bee both triggered within ~200px horizontally, their speech bubbles overlapped vertically and obscured text.
   - *Fix*: Added a horizontal spacing guard (`|wrappedDelta| < 290px`) in `showSpeechBubble()` so non-forced bubbles never stack on top of each other.
2. **Night-time NPC tint override (`styles.css`)**
   - *Observed*: In `snow-night.png`, `html[data-time="night"] .npc-sprite` overrode each companion's `hue-rotate` filter when not speaking, making the blue Guide NPC look muted olive/brown.
   - *Fix*: Replaced the generic night rule with per-role night rules (`.npc-wrap--rest`, `.npc-wrap--outlook`, `.npc-wrap--guide`) preserving each companion's distinct color hue at night.
3. **Stale EN/VI note in `README.md`**
   - *Fix*: Removed the outdated `*(in active development)*` qualifier and documented the new terrain, thorns, NPCs, contextual speech bubbles, and auto-walk lookahead jump features.

## Visual Testing & Fresh Screenshots

Verified with zero console errors and zero network errors via Orca browser against `http://localhost:8766/`:
- [`docs/screenshots/meadow-dawn.png`](../docs/screenshots/meadow-dawn.png) — VI, stepped meadow hill, resting/guide NPCs, critters, thorn patch, signpost speech bubble.
- [`docs/screenshots/desert-sunset.png`](../docs/screenshots/desert-sunset.png) — EN, stepped sandstone dunes, floating ledges, cactus thorns, Resting Traveler speech bubble.
- [`docs/screenshots/snow-night.png`](../docs/screenshots/snow-night.png) — EN, 3-tier snowy switchback climb, Sky Watcher perched on summit, moonbeams.
- [`docs/screenshots/autumn-sunset.png`](../docs/screenshots/autumn-sunset.png) — VI, autumn terraces, falling leaves, critters, clean companion spacing.
- [`docs/screenshots/mobile-view.png`](../docs/screenshots/mobile-view.png) — `390×844` mobile layout with player mid-jump onto snow terrace and touch controls.

Syntax check: `node --check app.js` passed.
