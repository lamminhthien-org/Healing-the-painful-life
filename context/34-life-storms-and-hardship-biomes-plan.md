# 34 — Life Storms & Hardship Biomes Plan

## 2026-12-31 15:15 — User Motivation & Design Direction

The creator built **Peaceful Walk** to feel more hopeful and optimistic about life (~50% effective so far). To make the experience genuinely healing and emotionally honest, the world should not only depict bright peaceful days — it also needs to reflect **quiet sadness, disappointment, exhaustion, and sudden storms** (*"khoảng lặng buồn, đoạn thất vọng, khó khăn, sóng gió cuộc sống"*).

### Emotional Pillars
1. **Honest scenery as metaphor** — Dark skies, rain-soaked ruins, windswept cliffs, distant lightning, and one small warm light (lighthouse / lantern / campfire) to show that darkness is real *and* you are not lost forever.
2. **No toxic positivity** — Advice, signposts, whispers, and short stories validate grief, frustration, and tiredness first, then offer one tiny grounded step to keep breathing.
3. **Visual clarity on the map selector** — Hardship / storm biomes carry a clear **red dot marker** (`.is-storm-biome`) inside `#panel-biome` and on the active dock trigger `#btn-biome`, plus a concise legend (`● Sóng gió cuộc sống` / `● Life storm stages`).
4. **Special Thunderstorm weather (`storm`)** — Heavy slanted rain, fierce wind gusts, puddle ripples, darkened brooding sky tint, branching procedural lightning bolts, soft capped sky flash (respecting `prefers-reduced-motion`), and real stereo thunder SFX.
5. **Moody audio beds** — Thunderstorm rain/wind loop, 2 distinct rolling thunder one-shots, wet footsteps, and biome ambient loops mapped alongside our most contemplative minor-key music tracks (*Thunderbird*, *Gymnopedie No. 1*, *Night Vigil*, *Evening*, *At Rest*, *Eastern Thought*).

### 3 New Hardship Biomes (`STORM_BIOMES = ['storm', 'ruins', 'gale']`)
| Key | VI Name | EN Name | Emotional Theme | Signature Weather | Key Visual Metaphor |
| --- | --- | --- | --- | --- | --- |
| `storm` | Đèo Giông Bão | Storm Pass | Sóng gió & Bế tắc (Turbulence) | `storm` | Jagged dark cliffs, heavy rain, lightning over the ridge, distant warm lighthouse beacon cutting through the storm |
| `ruins` | Lối Mưa Lặng | Quiet Ruins | Thất vọng & Khoảng lặng buồn (Disappointment & Sadness) | `rain` | Broken misty stone arches, puddles reflecting gray sky, solitary warm streetlamp, weeping willow silhouettes |
| `gale` | Vách Ngược Gió | Headwind Ridge | Áp lực & Kiệt sức (Pressure & Exhaustion) | `storm` | High exposed ridge, crimson-amber dusk behind storm clouds, whipping prayer flags, lone gnarled pine, faint campfire |

### Multi-Agent Execution Breakdown
- **Audio Subagent**: Generate and `ffprobe`-verify local MP3 assets for `storm.mp3`, `thunder-1.mp3`, `thunder-2.mp3`, `step-storm-1/2.mp3`, and ambient beds for `storm`, `ruins`, `gale` across dawn/sunset/night.
- **Narrative Subagent**: Draft bilingual (VI/EN) signposts, ambient whispers, short stories, NPC contextual lines, and mood reasons tailored to `storm`, `ruins`, `gale`, and `weather: 'storm'`.
- **Main Agent**: Implement `canvas-renderer.js` (themes, living backdrops, thunderstorm & lightning engine, mid-ground props), `index.html` / `styles.css` (red map markers, storm weather button, legend), `app.js` (wiring biomes, weather auto-switch, thunder sync, audio, emotion engine, narrative), verify in browser, and record verification logs.

### Safety & UX Notes
- Lightning flash opacity is gently capped (max ~0.26 alpha) and disabled under `prefers-reduced-motion` while still showing static distant bolts/atmosphere.
- Switching into a storm biome defaults to its signature weather (e.g., `storm` or `rain`) so the player immediately feels the atmosphere; they can still freely switch weather to `clear` anytime.
