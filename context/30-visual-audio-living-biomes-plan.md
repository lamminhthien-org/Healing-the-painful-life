# 30 — Visual, Audio & Living Biomes Improvement Plan

**Timestamp:** 2026-12-31 14:52 (+07:00)  
**Scope:** Audit of existing art/audio resources, new biomes (`forest`, `coast`, `asia`), subtle living background landmarks for all 7 biomes, Canvas 2D visual polish, and weather/wildlife audio layering.

---

## 1. Resource & Visual Audit (Findings from Screenshots & Assets)

Reviewed screenshots in `docs/screenshots/` (`meadow-dawn`, `meadow-rain`, `autumn-sunset`, `snow-night`, `desert-sunset`, `emotions-sheet`) and key source sprites (`assets/world/player-idle.png`, `assets/biomes/*/bg-far.png`).

### Key Issues Spotted
1. **Missing Emotion FX in Canvas 2D Renderer:**  
   In `docs/screenshots/emotions-sheet.png`, all 5 emotions (`Calm`, `Happy`, `Sad`, `Angry`, `Crying`) render identically because `canvas-renderer.js` currently draws only the base `player-idle.png` sprite without the animated emotion overlays (sparkles, sigh drop, steam/cross-pop, falling teardrops).
2. **Static Distant Backdrops & Baked-In Clouds:**  
   `desert/bg-far.png` and `autumn/bg-far.png` contain baked-in flat clouds that visually compete with the foreground drifting PNG clouds. `snow/bg-far.png` uses sharp triangular silhouettes with minimal depth shading.
3. **Empty Wildlife in Snow & Desert:**  
   In `canvas-renderer.js`, critters (`snails`, `bees`, `frogs`) only render for `meadow` and `autumn`, leaving `snow` and `desert` noticeably more static and empty.
4. **Blank Signposts & Repeating Props:**  
   Wooden signposts (`prop-sign.png`) appear as blank boards with no carved icon/arrow cue. Only 2 large props repeat per biome, making longer walks feel repetitive.
5. **High-Contrast Sprite Rim at Night:**  
   The white circular helmet ring on `player-idle.png` and tinted NPCs pops harshly against dark `snow-night` and `desert-sunset` palettes. Subtle tinting/softening by time-of-day would integrate characters better.

---

## 2. Audio & SFX Audit

Current setup (`context/21-real-music-and-sfx-log.md`): 12 unique Incompetech music tracks (`CC BY 4.0`, 90s stereo 64kbps), 12 ambient loops (24s mono 40kbps), and 18 one-shot SFX (`step-*`, `jump`, `land`, `voice`, `chime`, `thorn`).

### Gaps to Address
1. **No Weather-Specific Audio Layer:** Switching between **Clear**, **Rain**, **Windy**, and **Mist** changes visuals only — there is no dedicated rain loop, gusting wind swell, or muted mist atmosphere layered over the biome ambience.
2. **No Periodic Living-World One-Shots:** Adding rare, soft spatial sounds tied to landmarks and biomes makes the world feel genuinely alive (e.g., distant owl at night, gentle wave crash on coast, wind-chime / bamboo clack in Asia, soft bird/deer rustle in forest).
3. **Ambient Loop Variety & Width:** 24s mono `40 kbps` loops can repeat noticeably during long Auto-Walk sessions. Upgrading to stereo or crossfading subtle secondary nature beds increases immersion without bloating size.
4. **Soft Transition & Rest Cues:** Adding a gentle breeze sweep on biome transitions and a subtle sigh/chime cue on resting (`S`) rounds out the interaction feedback.

---

## 3. New Biomes Roadmap

Adding 3 new peaceful landscapes (expanding 4 → 7 biomes):

| Biome ID | Name (VI / EN) | Core Palette & Props | Signature Living Motion |
| :--- | :--- | :--- | :--- |
| `forest` | Rừng sâu / Deep Forest | Mossy ground, layered pines, ferns, wooden lanterns, mushrooms | Dappled sunbeams, leaping deer/rabbit behind distant trees, drifting mist between trunks, night owl silhouette |
| `coast` | Bờ biển / Peaceful Coast | Warm sand, seashells, driftwood, coastal grass, pier posts | Animated rolling ocean waves & sparkling water reflection, drifting sailboat, rotating lighthouse beam (sunset/night), gliding seagulls, fish jumping arcs |
| `asia` | Vườn Á Đông / Zen & Sakura | Stone/moss path, bamboo, sakura trees, torii gate / distant pagoda, stone lanterns | Swirling sakura petals, distant mountain mist curling around snow-capped peak, bobbing warm lanterns at night, crane gliding across sky, distant waterfall shimmer |

---

## 4. Living Background Objects ("Vật thể chuyển động nhẹ") — All 7 Biomes

Each biome gets 2–3 subtle, low-distraction procedural Canvas 2D animated landmarks anchored in the far/mid-ground parallax layer (respecting performance budget — zero blur/drop-shadow filters):

- **Meadow (`meadow`):** Slowly spinning distant windmill, fluttering butterflies between flowers, occasional hopping rabbit silhouette on mid-hill.
- **Desert (`desert`):** Tiny camel caravan silhouette crossing distant ridge, subtle sand-wisp ribbons skimming dune crests, circling desert hawk, oasis water shimmer.
- **Snow (`snow`):** Blowing spindrift/snow plume off the tallest distant peak, soft shimmering aurora ribbon at night, cozy distant cabin chimney puffing gentle smoke, hopping snow hare/arctic fox silhouette.
- **Autumn (`autumn`):** Mini swirling leaf eddies, distant deer silhouette pausing on ridge, warm chimney smoke from distant cottage, migrating V-shaped bird flock at sunset.
- **Forest (`forest`):** Occasional deer/fox peeking or jumping behind mid-far tree trunks, gentle firefly clusters rising near moss, shifting forest canopy light shafts.
- **Coast (`coast`):** Multi-layered animated ocean wave crests, sparkling sun/moon glitter path on water, distant sailboat & lighthouse beam, leaping fish splashes, gliding seagulls.
- **East Asian (`asia`):** Mist wisps curling past a distant snow peak & pagoda, falling sakura petals curving with wind, glowing sky/garden lanterns gently bobbing at night, gliding white crane.

---

## 5. Phased Implementation Plan

### Phase 1 — Living World & Visual Polish on Existing 4 Biomes (No New Downloads Required)
1. Implement Canvas 2D **Emotion FX overlays** (`happy` sparkles, `sad` sigh drop, `angry` steam/pop, `crying` teardrops) in `canvas-renderer.js` so all 5 moods are visibly distinct.
2. Add subtle **time-of-day character tinting** so the player & NPCs blend smoothly at night and sunset.
3. Add procedural **Living Background Landmarks** for `meadow`, `desert`, `snow`, and `autumn` (mountain spindrift snow plume, night aurora, chimney smoke, windmill, camel caravan, hopping rabbit/fox/hare silhouettes, butterflies, sand wisps).
4. Add gentle **critter presence** or ambient fauna cues to `snow` and `desert` so no biome feels empty.
5. Draw simple **painted icon/arrow markings** onto wooden signposts.

### Phase 2 — Weather & Wildlife Audio Layering
1. Add dedicated **Weather Audio Deck** (layered crossfade for `rain`, `windy`, `mist`) using free CC0 recordings (rain loop, soft wind swell).
2. Add subtle **periodic one-shot cues** synced to living landmarks/biomes (owl at night, gentle chimes, soft wind gusts).
3. Add subtle **biome transition breeze** and **rest chime/exhale** cues.
4. Expose weather audio subtly via the existing `Wind & SFX` volume slider (no extra HUD clutter).

### Phase 3 — New Biomes (`forest`, `coast`, `asia`)
1. Design/source clean CC0-compatible parallax layers, ground tiles, and props for `forest`, `coast`, and `asia` (keeping consistent flat cozy vector style).
2. Extend `SKY_THEMES`, `BIOME_KEYS`, `BIOME_LEVELS`, `BIOME_PROP_ASSETS`, `BIOME_GROUND_ASSETS`, and `app.js` quotes/short stories (VI & EN) for all 3 new biomes.
3. Add unique **living background landmarks** for each new biome (leaping forest deer, ocean waves + lighthouse + boat + jumping fish, pagoda + sakura + lanterns + crane).
4. Source/optimize 9 new music tracks (CC BY 4.0) + 9 ambient loops + 3 footstep pairs (`forest`, `sand/coast`, `stone/asia`).
5. Update biome switcher dock cleanly (compact scrollable or 2-group responsive layout so mobile `390×844` remains uncrowded).

### Phase 4 — Verification & Screenshots Refresh
1. Check `node --check app.js` and `node --check canvas-renderer.js`.
2. Visually inspect all biomes, weather moods, emotions, and living objects via headless/Orca browser on Desktop (`1280×720`) and Mobile (`390×844`).
3. Refresh `docs/screenshots/` including the updated `emotions-sheet.png` and showcase shots for the new biomes.
4. Update `context/` verification log and `README.md`.

---

## Open Questions for User
1. Should we start immediately with **Phase 1** (fixing emotion FX + adding living moving landmarks to the 4 existing biomes), or jump straight into adding the 3 new biomes (`forest`, `coast`, `asia`) as well?
2. For the new biomes (`forest`, `coast`, `asia`), do you prefer clean **flat-vector Canvas/SVG scenery** matching the existing Kenney style (fast, crisp, zero baked-in cloud artifacts, 100% consistent palette) or searching/downloading external **CC0 PNG art packs**?
3. Do you want to keep all 7 biomes in the bottom dock at once, or keep it minimal with a small icon row / expandable biome picker?
