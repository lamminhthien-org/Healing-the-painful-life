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

## 2026-12-31 13:47 — Smooth Walk Cycle Upgrade & Orca Browser Verification
- **Walk animation upgrade (`styles.css`):** Replaced the frame-flipping `walk-1`/`walk-2` transition (`0.24s` vs `0.19s` flip jitter) with a continuous synchronized CSS `@keyframes` walk cycle (`[data-pose^="walk-"]`):
  - `hcWalkBob` (`0.36s`): smooth double vertical bounce + gentle forward lean
  - `hcWalkLegFront` / `hcWalkLegBack` (`0.72s`): wide natural stride (`-27°` to `+25°`) with subtle passing foot lift
  - `hcWalkArmFront` / `hcWalkArmBack` (`0.72s`): opposite arm swing (`+28°` to `-26°`)
  - `hcWalkScarf` (`0.56s`) & `hcWalkPack` (`0.36s`): flowing scarf and backpack bob
- **Signpost speech-bubble fix (`app.js`):** Raised signpost bubble anchor from `signBaseY + 96` to `signBaseY + 190` after Orca browser visual testing caught it overlapping the walking traveler's face.
- **Orca built-in browser test:**
  - Zero console errors (`entries: []`).
  - Confirmed live `hcWalkLegFront`, `hcWalkBob`, `walk-1` active during Auto-Walk.
  - Updated `docs/screenshots/meadow-dawn.png` and `docs/screenshots/desert-sunset.png` with live mid-stride walking screenshots captured directly in Orca browser.

## 2026-12-31 13:49 — Reverted to Original CC0 Sprites (Keeping Full Emotion Engine & FX)
- Per user feedback, removed the inline SVG human character and restored the original cozy Kenney CC0 sprites (`assets/world/player-*.png`) for both the playable character (all 5 poses) and companion NPCs (`rest`, `outlook`, `guide`).
- Kept the entire Emotion Engine intact: `#btn-mood` / `#panel-mood` popover, scene/weather/time mood baseline, all 15 tagged contextual stories, event triggers (star, thorn, rest, NPC greeting, thought release), and elevated signpost speech bubbles (`signBaseY + 190`).
- Added a lightweight `.mood-fx` SVG overlay (`sparkles`, `sigh drop/wisp`, `anger cross-pop/steam`, `falling teardrops`) plus gentle color/posture mood animations directly on the original sprite.
- Verified in **Orca built-in browser** and refreshed all `docs/screenshots/*.png` (0 console errors).
