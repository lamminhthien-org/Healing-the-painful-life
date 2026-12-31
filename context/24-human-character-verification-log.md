# 24 — Human Character Rig & Emotional States Verification Log

**Timestamp:** 2026-12-31 13:43

## Summary
Replaced the yellow capsule placeholder sprites (`assets/world/player-*.png`) for both the playable character and companion traveler NPCs with a warm, expressive **layered inline SVG human traveler** supporting **5 poses × 5 emotions**.

## Implementation (Parallel Subagents)
1. **Character SVG & Styles Author (`index.html`, `styles.css`):**
   - Replaced the 5 player `<img>` frames with `<svg class="human-char" viewBox="0 0 120 200">` featuring warm skin/hair/knit-coat/scarf/satchel/boot gradients, 5 distinct facial expression groups (`calm`, `happy`, `sad`, `angry`, `crying`), and animated FX (`happy` sparkles, `angry` cross-pop + steam wisps, `crying` staggered falling teardrops, `sad` sigh drop/wisp).
   - Added 5 GPU-composited pose animations (`idle`, `walk-1`, `walk-2`, `jump`, `rest`) plus stronger scarf flutter under `html[data-weather="windy"]`.
   - Added `.pill-mood` (`#btn-mood`) and `.panel-mood` (`#panel-mood`) glassmorphism Mood HUD popover matching existing panels and mobile layout.
   - Added `.npc-human` color palettes for `.npc-wrap--rest`, `.npc-wrap--outlook`, and `.npc-wrap--guide` with night lighting and `.is-speaking` glow.
2. **Emotion Engine & NPC Author (`app.js`):**
   - Added `EMOTION_KEYS`, `EMOTION_ICONS`, full VI/EN mood labels, and 17 localized `moodReason` explanations.
   - Tagged all 15 contextual stories in both `vi` and `en` with fitting `emotion` values; opening or cycling stories smoothly triggers that emotion.
   - Implemented scene baseline emotion (`weather × time × biome`) and timed event override queue: star (`happy`), thorn (`angry` → `crying`), rest (`calm`), NPC/critter greeting (`happy`), and thought release (`crying` → `calm` → `happy`).
   - Replaced `createNpcEl()` capsule `<img>` with `buildNpcHumanSvg(npc.type)`.

## Integration Fixes Found During Visual QA
1. Removed a duplicate `.npc-human` / `.npc-wrap--*` CSS block in `styles.css` (`43` redundant lines) and restored `html[data-time="night"] .npc-wrap--rest .npc-sprite`.
2. Grounded the player's boots flush into the AO contact shadow (`.human-char { transform: translateY(3px); }`).
3. Grounded the resting companion NPC flush on the curving terrain (`.npc-wrap--rest .npc-human { transform: translateY(24px); }`).

## Headless Chromium Verification Results
- `node --check app.js` passed (`0` syntax errors).
- Contract verification confirmed 100% alignment across `index.html`, `styles.css`, and `app.js`.
- Verified live in headless `Google Chrome for Testing` (CDP):
  - **Console / page errors:** `0`
  - **Old capsule `<img>` count:** `0`
  - **NPC SVG count:** `3`
  - Initial state (`meadow` / `dawn` / `clear`) → `happy` (`Vui nhẹ`)
  - Manual preview verified for all 5 emotions (`calm`, `happy`, `sad`, `angry`, `crying`)
  - Weather/time/biome transitions: `desert` + `sunset` + `windy` → `angry`; `snow` + `night` + `rain` → `crying`
  - Story popover & live `VI ↔ EN` switching verified (`Calm` / `Feeling the quiet story along the path.`)
  - Refreshed screenshots in `docs/screenshots/`: `meadow-dawn.png`, `desert-sunset.png`, `snow-night.png`, `autumn-sunset.png`, `mobile-view.png`, and new `emotions-sheet.png`.
