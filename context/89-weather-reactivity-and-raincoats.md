# 89 — Weather Reactivity Across World Objects & Character Raincoats

## 2027-01-02 20:52

### User Request
- Make each weather state (`clear`, `rain`, `windy`, `mist`) visibly affect objects across the world instead of looking identical underneath a single overlay:
  - Characters (fox guide, resting bunny, calico cat lookout, Milo standing/resting) wear raincoats during rain.
  - Trees, groves, bushes, and flowers look wet and sway noticeably more with directional wind lean and dripping water.
  - Ground appears wet with reflective puddles and rain ripples in rain (dewy mist / skimming dust in mist / wind).
  - Background ridges, villages, groves, and town houses sit behind pouring rain curtains / drifting mist banks / wind gusts.
  - All rivers, lakes, bays, and oceans (`coast`, `halong`, `hoian`, `hanoi`) show lively ripples, raindrop rings, choppy swells/whitecaps, and rocking boats.
- Follow up: Ensure **all** characters wear raincoats in rainy weather.
- Update project rules (`AGENTS.md`) and skills (`.agents/skills/`) so future agents follow the weather-reactivity rules.

### New Hand-Painted Watercolor Raincoat Assets (`public/assets/characters/`)
All 5 sprites were generated locally via the built-in `image-generator` (Nano Banana) subagent directly from each base sprite in matching Studio Ghibli watercolor ink-and-wash style with sepia outlines, exterior BFS flood-fill alpha cutout (`cutout_rain.swift`, preserving interior whites/fur/scarf/teacup), feathered edges, and WebP compression (`cwebp -q 88 -alpha_q 95`):

| Filename | Dimensions | Size | Description | Source / License |
|---|---|---|---|---|
| `npc-guide-rain.webp` | `282×300` | `24,392 B` | Fox guide in mustard-yellow hooded raincoat beneath nón lá holding glowing lantern | Locally generated AI art, no third-party restrictions |
| `npc-rest-rain.webp` | `211×280` | `17,006 B` | Sleepy cream bunny in sage-green hooded raincoat with dewdrops holding teacup | Locally generated AI art, no third-party restrictions |
| `npc-outlook-rain.webp` | `276×300` | `22,942 B` | Calico cat lookout in dusty-teal wooden-toggle raincoat over knit sweater holding spyglass | Locally generated AI art, no third-party restrictions |
| `player-idle-rain.webp` | `167×320` | `19,496 B` | Milo standing in honey-yellow hooded raincoat poncho (base for slicing) | Locally generated AI art, no third-party restrictions |
| `player-body-rain.webp` | `169×320` | `17,498 B` | Articulated torso slice masked against `player-body.webp` hem so swinging boots align seamlessly | Derived locally from `player-idle-rain.webp` |
| `player-rest-rain.webp` | `184×280` | `16,530 B` | Milo resting/sitting peacefully in honey-yellow hooded raincoat | Locally generated AI art, no third-party restrictions |

### Architecture & Key Changes
1. **Centralized weather engine (`src/engine/canvas/weatherEffects.js`, 712 lines)**:
   - `getWeatherProfile()`: smooth dual-wave gust envelope, `windSwayMult`, `windFreq`, directional `windLean`, `rainSlant`, `overcastAlpha`, `waterChop`, `boatRock`, `windowWarmBoost`, `lanternWarmBoost`, honoring `reducedMotion`.
   - `composeWeatherFilter()`: cache-friendly CSS filter suffixes (`tree`, `prop`, `building`, `ridge`, `boat`, `rim`, `character`) for wet saturation/darkening in `rain` and aerial haze softening in `mist`.
   - `drawDistantWeatherPass()` & `drawMidWeatherPass()`: multi-depth rain curtains + batched slanted streaks + valley fog banks + wind gust ribbons rendered behind groves/town and between town/player.
   - `drawWetGroundOverlay()`: darkened wet terrain wash, glossy rim highlight, cached offscreen organic multi-lobe puddles (`getPuddleCanvas(time)` — zero per-frame `createRadialGradient`) with expanding concentric ripples & splash ticks, mist ground veil, and windy ground dust wisps.
   - `drawTreeRainDrips()` & `drawEaveRainDrips()`: glistening water droplets falling from wet canopies and house eaves.
   - `drawWaterWeatherFX()`: organic segmented tapered wave arcs (no rigid edge-to-edge lines), perspective-scaled raindrop ripple rings, windy whitecaps, and low water mist for `sea`, `bay`, `river`, and `lake`.
2. **Renderer integration**:
   - Wired across `renderer.js`, `worldEntities.js`, `sceneDepth.js`, `scenicDetails.js`, `livingBackdrop.js`, `backdropWorlds.js`, `backdropVietnam.js`, `forestGroves.js`, `townStreet.js`, `livingMidground.js`, `skyLayers.js`, `props.js`, `particleAndWeather.js`, and `gameLoopHelpers.js`.
   - `assetCache.js`: bumped `MAX_TINTED_ENTRIES` from `72` to `128` to avoid thrashing across weather filter combinations.
   - Sheltered fair-weather wildlife (bees in `worldEntities.js`, butterflies in `livingMidground.js`, seabirds in `backdropWorlds.js` & `backdropVietnam.js`) during `rain`, while keeping snails and frogs active.
3. **Bugfix discovered during visual QA (`src/engine/gameLoop.js`)**:
   - `rebuildLevel()` previously invoked `worldEntities.rebuildLevel()` with no biome argument, causing every biome to silently reuse `BIOME_LEVELS.meadow` NPC positions (`rest: 700, guide: 1025, outlook: 2210`). Passed `biome || state.activeBiome` so every biome renders its own NPC roster layout (verified calico cat lookout at `coast x=1180`).
4. **Rules & skills updated**:
   - Updated `AGENTS.md` with **Weather-reactive world (all 4 states)** guardrails.
   - Updated `.agents/skills/2d-art-assets/SKILL.md` with **Weather variant sprites** convention.
   - Updated `.agents/skills/healing-qa-and-design/SKILL.md` with weather caching, segmented wave arcs, puddle softness, cozy window warmth, and browser QA verification across weather states.

### Verification
- `node --check` passed on all modified engine/canvas JS files.
- Line counts checked: every file remains well under the 850-line soft ceiling (`renderer.js` 686, `worldEntities.js` 684, `weatherEffects.js` 712).
- `npm run build` passed cleanly (`dist/bundle/index-sCsN0DCG.js`, `dist/bundle/index-Cu7u0vBs.css`, ~0.95s).
- Orca browser visual QA (`1280×720` & `390×844`):
  - Verified `meadow` `clear` vs `rain` vs `windy` vs `mist`.
  - Verified **all 4 characters wearing raincoats live**: Milo standing (`player-body-rain.webp`), Milo resting (`player-rest-rain.webp`), bunny (`npc-rest-rain.webp`), fox guide (`npc-guide-rain.webp`), calico cat lookout (`npc-outlook-rain.webp`).
  - Verified `hoian` sunset rain (Thu Bồn River ripples, wet shophouses, glowing windows/lanterns), `coast` dawn rain & wind (ocean swells, whitecaps, rocking sailboats, puddles), `halong` night rain.
  - Verified mobile `390×844` layout (`scrollWidth: 390 === innerWidth: 390`, single-row HUD).
  - `CONSOLE_ERRORS: 0`, `NETWORK_4XX_5XX: 0`.
