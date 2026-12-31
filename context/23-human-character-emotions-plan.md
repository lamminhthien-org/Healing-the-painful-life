# 23 — Human Character Rig & Emotional States Plan

**Timestamp:** 2026-12-31 13:39

## Goal
Replace the current non-human yellow capsule sprites (`assets/world/player-*.png`) for the playable character and traveler NPCs with a warm, expressive **layered inline SVG human traveler** that moves naturally and displays **5 distinct emotional states** (`calm`, `happy`, `sad`, `angry`, `crying`) reacting to the scenery, weather, time of day, gameplay events, and contextual short stories.

## Why Inline SVG Instead of External Sprites
- **Zero `<canvas>`, zero external network requests, zero build step** — aligns with repository architecture (`README.md`).
- **Crisp at every DPI & screen size** (desktop and `390×844` mobile).
- **Real-time composable poses × emotions:** 5 locomotion poses (`idle`, `walk-1`, `walk-2`, `jump`, `rest`) × 5 emotions (`calm`, `happy`, `sad`, `angry`, `crying`) = **25 distinct visual combinations** without generating 25 heavy PNG files.
- **Living secondary motion:** Scarf tail sways stronger in `windy` weather and while walking; soft blinking; falling animated teardrops when `crying`; subtle sparkles when `happy`; cute frustration puff when `angry`; gentle breathing while `rest`ing.
- **Unified cast:** Companion traveler NPCs (`rest`, `outlook`, `guide`) use matching inline SVG human traveler silhouettes with distinct cozy coat/scarf color palettes.

## Exact Contract (Shared Across Agents)
- `#player-wrap`: gets `data-emotion="calm|happy|sad|angry|crying"` (and keeps `is-resting`, `is-stumbling`).
- `#player-sprite-wrap`: gets `data-pose="idle|walk-1|walk-2|jump|rest"` and `data-emotion="calm|happy|sad|angry|crying"`.
- `<svg class="human-char" viewBox="0 0 120 200">` inside `#player-sprite-wrap` with named groups for limbs, head, hair, scarf, satchel, torso, eyes/brows/mouth per emotion, blush, tears, sparkles, and anger puff.
- HUD Mood button + popover:
  - `#btn-mood` (`aria-controls="panel-mood"`, `aria-expanded="false"`) with `#mood-icon` and `#mood-label`.
  - `#panel-mood` containing quick emotion selector buttons `[data-mood-btn="auto|calm|happy|sad|angry|crying"]` so users can inspect the current reason or preview any mood directly.
- Companion NPCs in `createNpcEl()` render `.npc-human` inline SVG travelers instead of `player-*.png`.

## Emotion Triggers
1. **Scene baseline** (`weather` × `time` × `biome`):
   - `rain` + `night` → `crying`
   - `rain` → `sad`
   - `mist` + `snow` / `night` → `sad`
   - `windy` + `desert` → `angry` (brief bracing determination)
   - `clear` + `dawn` (`meadow`/`autumn`) → `happy`
   - `clear` + `sunset` → `happy` (meadow) / `calm` (others)
   - Default → `calm`
2. **Contextual events (temporary override, returns smoothly to scene baseline):**
   - Collect a floating star → `happy` (4.0s)
   - Brush a thorn → `angry` (1.4s) → `crying` (2.2s) → baseline
   - Sit & rest (`S` / Rest button) → `calm` while resting
   - Pass companion NPC / critter → `happy` (2.8s)
   - Release a heavy thought → `crying` (1.8s) → `calm` (2.6s) → `happy` (3.2s)
   - Open / cycle **Short Story** popover → adopts the story's `emotion` tag while reading (or 8s after switching)
3. **Manual override / preview:** Clicking a mood in `#panel-mood` pins that emotion; clicking **Auto** resumes scene & story reactivity.

## Multi-Agent Work Breakdown
1. **Agent A — Human Character SVG & Emotion CSS (`index.html`, `styles.css`):**
   - Author the inline SVG human character rig inside `#player-sprite-wrap`.
   - Author `#btn-mood` / `#panel-mood` HUD markup matching existing glassmorphism panel style.
   - Author CSS rules for all 5 poses, all 5 emotions, wind scarf animation, teardrop/sparkle/anger-puff animations, NPC human colorways, night rim lighting, mobile scaling, and `prefers-reduced-motion`.
2. **Agent B — Emotion Engine, NPC Human Builder & Story Integration (`app.js`):**
   - Add `EMOTION_KEYS`, bilingual `I18N` mood strings, and `emotion` tags on stories.
   - Implement scene baseline emotion + priority queue/timed event overrides + manual override.
   - Wire triggers: stars, thorns, rest, NPCs/critters, thought release, story open/next, biome/time/weather change.
   - Update `createNpcEl()` to render cozy inline SVG human travelers.
3. **Lead Agent — Integration, QA Verification, Screenshots, README & Push:**
   - Verify syntax and DOM/CSS/JS contract alignment.
   - Run headless Chromium (Playwright) tests across emotions, poses, biomes, weather, story panel, and mobile `390×844` viewport.
   - Visually inspect screenshots, fix any polish issues, update `docs/screenshots/*.png`, update `README.md`, update `context/` logs, commit intended files (leaving `antigravity-token-usage-tracker/` untouched), and push to `origin/main`.
