# Context Journal Index

This directory stores all working notes, refined plans, graphics asset provenance, and AI reasoning logs for the **Healing the Painful Life** project.

## Document List

- [00-initial-analysis.md](./00-initial-analysis.md) — Original user requirements, technical constraints, and product design philosophy.
- [01-refined-plan.md](./01-refined-plan.md) — Refined implementation plan (switching to real downloaded assets, avoiding heavy procedural code drawing).
- [02-assets-log.md](./02-assets-log.md) — Asset provenance log (source URLs, licenses, file sizes, dimensions).
- [03-implementation-log.md](./03-implementation-log.md) — Implementation log covering UI, audio, interactions, and design rationale.
- [04-verification-log.md](./04-verification-log.md) — Verification log covering performance checks, fixes, and handoff notes.
- [05-companion-and-browser-test-log.md](./05-companion-and-browser-test-log.md) — Companion feature log (sleeping capybara / firefly) and browser visual test results.
- [06-2d-world-plan.md](./06-2d-world-plan.md) — Plan for the peaceful 2D side-scrolling world (Mario/Sonic feel with zero combat).
- [07-2d-world-implementation-log.md](./07-2d-world-implementation-log.md) — Implementation log for the 2D side-scrolling world (world engine, parallax, sprites, signposts, stars, Web Audio, relaxation tools).
- [08-browser-test-and-deploy-log.md](./08-browser-test-and-deploy-log.md) — Visual browser test log across 3 times of day / mobile and GitHub Pages deployment.
- [09-bugfix-log.md](./09-bugfix-log.md) — Bugfix log for player/critter image flickering and clipped `i` button on GitHub Pages.
- [10-biomes-integration-log.md](./10-biomes-integration-log.md) — Integration log for the 4 biomes (`meadow`, `desert`, `snow`, `autumn`), biome switcher dock, signpost messages, and per-biome particles.
- [11-qa-round-1.md](./11-qa-round-1.md) — QA & visual evaluation report Round 1 (`1280×720`, `1024×768`, `390×844`), scores, and prioritized fixes (`NEEDS_POLISH`).
- [12-polish-round-1-log.md](./12-polish-round-1-log.md) — Bugfix and visual polish log Round 1 (P0 mobile dock, P1 snow mountain seam, P2 landmark scale & lighting).
- [13-qa-round-2.md](./13-qa-round-2.md) — QA & visual evaluation report Round 2 after polish (`PASS`, **9.0 / 10**).
- [14-auto-walk-biome-transition-log.md](./14-auto-walk-biome-transition-log.md) — Auto-walk automatic biome transition (30s interval, mist crossfade, subtle progress bar).
- [15-terrain-and-contextual-dialogue-log.md](./15-terrain-and-contextual-dialogue-log.md) — Undulating per-biome terrain (steps, ledges, gentle thorns), auto-jump lookahead, companion NPCs, and bilingual in-world speech bubbles.
- [16-review-and-screenshots-log.md](./16-review-and-screenshots-log.md) — Review fixes (bubble overlap guard, night NPC tinting), live verification, and refreshed README screenshots.
- [17-curved-mountain-terrain-log.md](./17-curved-mountain-terrain-log.md) — Replaced flat stepped blocks with a smooth, periodic SVG-curved rolling mountain/hill ground path and slope tilting.
- [18-live-cache-and-console-fix-log.md](./18-live-cache-and-console-fix-log.md) — Cache-busting query strings, inline SVG favicon, and removal of unused biome preload tags.
- [19-thorn-balance-improvement-log.md](./19-thorn-balance-improvement-log.md) — Reduced thorn density (3 → 1 gentle patch per biome), tightened hitbox, soft forward hop instead of bounce-back, and softer spike proportions.
- [20-auto-walk-time-cycle-log.md](./20-auto-walk-time-cycle-log.md) — Auto-walk now cycles dawn → sunset → night within each biome before advancing to the next landscape.
- [21-real-music-and-sfx-log.md](./21-real-music-and-sfx-log.md) — Replaced all code-generated Web Audio with 12 real free music tracks (Incompetech CC BY 4.0) and per-biome / per-time ambient loops, footsteps, jump/land, voice, and chime SFX (OpenGameArt CC0 / CC-BY 3.0).
- [21-smooth-scene-transitions-log.md](./21-smooth-scene-transitions-log.md) — Smooth gradient crossfades for dawn/sunset/night, GPU-composited celestial disk crossfade, and blur-free misty biome veil transitions.
- [22-living-world-and-weather-plan.md](./22-living-world-and-weather-plan.md) — Plan for weather moods, living foliage/wind/rain/mist animations, sky birds, and contextual quotes/short stories.
- [23-living-world-implementation-and-qa-log.md](./23-living-world-implementation-and-qa-log.md) — Implementation, visual QA findings, layout fixes, and refreshed README screenshots for weather & stories.
- [23-human-character-emotions-plan.md](./23-human-character-emotions-plan.md) — Plan for replacing capsule sprites with an expressive inline SVG human traveler and 5 emotional states.
- [24-human-character-verification-log.md](./24-human-character-verification-log.md) — Multi-agent implementation, integration polish fixes, headless Chromium QA results, and refreshed screenshots.
- [25-responsive-minimal-hud-plan.md](./25-responsive-minimal-hud-plan.md) — UI audit & measurements across Desktop, iPad, and Mobile, plus icon-first minimal HUD redesign plan.
- [26-gpu-performance-optimization-log.md](./26-gpu-performance-optimization-log.md) — GPU/CPU performance optimization pass (paused hidden weather animations, removed heavy animated blur/drop-shadow/backdrop-filter, SVG ground memoization, off-screen culling, `visibilitychange` pause) and visual verification.
- [27-canvas-2d-renderer-log.md](./27-canvas-2d-renderer-log.md) — Migrated the 2D world renderer to a single hardware-accelerated HTML5 Canvas 2D layer (`canvas-renderer.js`) with zero external dependencies, offscreen-cached tinting/masking, and headless Chrome verification.
- [28-auto-walk-weather-and-interval-log.md](./28-auto-walk-weather-and-interval-log.md) — Auto-walk now randomly switches weather effects on each transition and extends the transition interval from 30s to 45s.
- [29-readme-screenshots-refresh-log.md](./29-readme-screenshots-refresh-log.md) — Refreshed all 7 `README.md` screenshots via Orca browser to reflect the Canvas 2D renderer, parallax edge fixes, and minimal responsive HUD.
- [30-app-icon-and-english-brand-log.md](./30-app-icon-and-english-brand-log.md) — Created custom app icon (SVG, PNG 192/512, Apple Touch Icon), added `manifest.webmanifest`, replaced the HUD brand dot with the icon, and unified the app name to `Peaceful Walk`.
- [30-visual-audio-living-biomes-plan.md](./30-visual-audio-living-biomes-plan.md) — Audit of existing screenshots/assets/audio and phased plan for emotion FX, living background objects, weather audio layering, and 3 new biomes (`forest`, `coast`, `asia`).
- [31-audio-weather-and-new-biomes-sfx-log.md](./31-audio-weather-and-new-biomes-sfx-log.md) — Provenance and `ffprobe`/`volumedetect` verification for 23 new weather, wildlife, transition, and new-biome MP3 audio assets (`1.50 MB`).
- [32-living-world-and-new-biomes-verification-log.md](./32-living-world-and-new-biomes-verification-log.md) — Integration summary, headless Chrome visual QA results across 7 biomes & mobile (`0` JS errors), and `.scene-toast` overlap fix.
- [34-unique-biome-soundtracks-log.md](./34-unique-biome-soundtracks-log.md) — Audited shared tracks across `forest`/`coast`/`asia`, downloaded and transcoded 9 unique Incompetech (Kevin MacLeod, CC BY 4.0) tracks, stripped cover art, and verified 21/21 unique scene soundtracks.
- [34-life-storms-and-hardship-biomes-plan.md](./34-life-storms-and-hardship-biomes-plan.md) — Plan for 3 hardship biomes (`storm`, `ruins`, `gale`), thunderstorm weather FX, red map markers, moody audio, and empathetic advice.
- [35-storm-audio-assets-log.md](./35-storm-audio-assets-log.md) — Provenance and `ffprobe`/`volumedetect` verification for 14 generated storm/thunder/hardship-biome MP3 assets (`1.11 MB`).
- [36-life-storms-verification-log.md](./36-life-storms-verification-log.md) — Integration summary and verification results for the Life Storms update.

### Biome Asset Logs

- [37-iphone-responsive-fix-log.md](./37-iphone-responsive-fix-log.md) — iPhone landscape safe-area, speech bubble overlap, and 10-viewport responsive verification log.
- [39-random-initial-scene-and-weather-log.md](./39-random-initial-scene-and-weather-log.md) — Randomized initial biome, time of day, and weather on each app load and synced HUD button states.
- [40-25d-prototype-log.md](./40-25d-prototype-log.md) — Modular Sonic Rivals-inspired 2.5D prototype (`view-25d.js`) with `2D`/`2.5D` HUD toggle, full 2D asset reuse, and headless Chrome verification.
- [41-threejs-3d-world-log.md](./41-threejs-3d-world-log.md) — Initial Three.js 2.5D/3D WebGL world engine (`three-renderer.js`) with Sonic Rivals angled camera.
- [42-threejs-real-glb-assets-log.md](./42-threejs-real-glb-assets-log.md) — Quaternius/Kenney GLB asset swap and exact terrain grounding/cliff-height fixes.
- [43-threejs-high-detail-botanical-upgrade-log.md](./43-threejs-high-detail-botanical-upgrade-log.md) — Replaced flat low-poly foliage with high-detail smooth `ez-tree` branching trees, AmbientCG CC0 bark PBR maps, botanical alpha-cutout leaf sprites (incl. sakura & palm), soft painterly clouds, atmospheric ridges, and ACESFilmic lighting.
- [44-richer-3d-scenery-and-travelers-log.md](./44-richer-3d-scenery-and-travelers-log.md) — Ten habitat recipes, clustered local GLB scenery, instanced trail stones, wet surfaces, and articulated 3D player/companion travelers with browser verification.
- [45-downloaded-3d-assets-log.md](./45-downloaded-3d-assets-log.md) — Source URLs and CC0 licenses for downloaded 3D GLB models and effect/surface textures.
- [46-remove-3d-mode-log.md](./46-remove-3d-mode-log.md) — Complete removal of 3D/2.5D mode, Three.js scripts, UI toggles, and bundled 3D models/textures, restoring the lightweight 2D Canvas world.
- [47-relaxing-scenery-upgrade-log.md](./47-relaxing-scenery-upgrade-log.md) — Offscreen-cached bespoke flora & lanterns across all 10 biomes, softer breathing aura, horizon seam fixes, terrain curves, and audio crossfade clamp fix.
- [49-modularize-long-files-log.md](./49-modularize-long-files-log.md) — Split `styles.css`, `canvas-renderer.js`, and `app.js` into ordered zero-build modules under `css/`, `js/canvas/`, and `js/`.
- [50-modularize-phase2-log.md](./50-modularize-phase2-log.md) — Phase 2 split bringing every JS and CSS file under ~850 lines (`app.js` 776, `canvas-renderer.js` 574, `living-backdrop.js` 29, `i18n.js` 40, `hud.css` split).
- [64-visual-audio-therapy-and-audio-fixes-log.md](./64-visual-audio-therapy-and-audio-fixes-log.md) — Visual & audio anxiety-relief therapy update (`4-7-8` breathing, breath chimes, `5-4-3-2-1` grounding, soften-scene button, independent ambient volume, soundscape chips) plus fixes for music volume slider, 12 Vietnam ambient 404s, footstep jog flag, thunder/lightning sync, and Canvas-visible release thought orbs.
- [65-remove-storm-and-uplifting-music-log.md](./65-remove-storm-and-uplifting-music-log.md) — Replaced 8 somber/dark/mysterious Kevin MacLeod tracks with level-matched bright/calming/uplifting CC BY 4.0 tracks, and completely removed thunderstorm weather, storm/ruins/gale biomes, red storm markers, thunder/lightning logic, and unused storm assets.
- [72-iphone-background-track-recovery-log.md](./72-iphone-background-track-recovery-log.md) — Added iPhone/background playback recovery with deduplicated track-end handling, `timeupdate` and end-duration watchdogs, and visibility/pageshow resumption.
- [73-full-length-music-tracks-log.md](./73-full-length-music-tracks-log.md) — Replaced all 21 90s-truncated MP3s with full-length Incompetech originals (70.3 min total, 32.20 MB), bumped `AUDIO_VER` to `20270102a`, and fixed `scheduleEndWatchdog()` so tracks never skip prematurely when paused or buffering.
- [77-cute-characters-and-ledge-fix.md](./77-cute-characters-and-ledge-fix.md) — Replaced legacy flat horizontal floating ledges with painted rounded terrain mounds, and introduced cute watercolor chibi character sprites for Milo (player) and 3 distinct roadside NPCs (resting bunny, fox guide with nón lá & lantern, cat lookout).
- [78-nearby-town-and-forest-groves.md](./78-nearby-town-and-forest-groves.md) — Added nearby small-town houses, bakery cottages, windmills, and glowing heritage shophouses along the ground plane (`townStreet.js`), plus intertwined forest grove clusters with scenic vista clearings (`forestGroves.js`) so distant backdrops stay visible.
- [78-readme-screenshots-refresh.md](./78-readme-screenshots-refresh.md) — Captured 15 refreshed screenshots across all 11 biomes, 3 times of day, and 4 weather states (desktop `1280×720` + mobile `390×844`) and updated `README.md`.
- [83-repo-rename-peaceful-walk.md](./83-repo-rename-peaceful-walk.md) — Renamed GitHub repository from `Healing-the-painful-life` to `peaceful-walk`, updated `origin` remote, GitHub homepage URL, and `README.md` live demo link.
- [84-github-menu-icon-log.md](./84-github-menu-icon-log.md) — Added GitHub icon button in top-right HUD corner opening popover links for view project code, report issue, and feedback.
- [85-audio-panel-redesign.md](./85-audio-panel-redesign.md) — Redesigned the audio popover into 3 calm responsive tabs (`Music`, `Playlist`, `Effects`) with sticky header/tabs, balanced 2-column grids, and global `.hud-panel` scroll/max-height constraints.
- [89-weather-reactivity-and-raincoats.md](./89-weather-reactivity-and-raincoats.md) — Centralized weather reactivity across terrain/puddles, wet swaying foliage, houses, multi-depth rain/mist/wind curtains, ocean/river/lake ripples, and watercolor raincoat sprites for all 4 characters; updated `AGENTS.md` and project skills.
- [90-remove-leftover-storm-track.md](./90-remove-leftover-storm-track.md) — Removed `Evening` (`autumn-sunset.mp3`), `Equatorial Complex` (`desert-dawn.mp3`), `Ishikari Lore` (`asia-sunset.mp3`), and `Slow Heat` (`desert-sunset.mp3`) from `public/assets/audio/` and `AUDIO_TRACKS`, remapping those scenes to existing calm tracks (`21 → 17` playlist tracks).
- [92-hidden-rpg-and-agent-sprite-forge.md](./92-hidden-rpg-and-agent-sprite-forge.md) — Installed Agent Sprite Forge skills, built hidden 2D Action RPG (`game.html` + `rpg-game/`) reusing all `public/assets/` across 11 realms, wired subtle entry inside `#btn-menu` (`MenuPanel.jsx`), updated dual-game project rules/skills, and completed headless Chrome visual QA.
- [93-dedicated-rpg-assets-and-music.md](./93-dedicated-rpg-assets-and-music.md) — Generated 25 dedicated watercolor RPG sprites (hero `idle`/`attack`/`rain`, 6 monsters, 4 bosses, 4 items, 4 equipment relics, 4 FX) via `codex-cli` and composed 4 original stereo RPG soundtrack MP3s (`explore`, `battle`, `boss`, `victory`), wired dynamically across `rpg-game/`.
- [94-rpg-animation-and-fx-polish.md](./94-rpg-animation-and-fx-polish.md) — Frame-by-frame animation & FX QA pass: added reference-locked `hero-run-1`, `hero-run-2`, and `hero-jump` WebPs, fixed RPG dash afterimages, added explicit `tempestVortex` & `sanctuarySeal` FX ring triggers, dimmed icons during cooldown, staggered `+MP` text, and mirrored parallax backdrop seams.
- [95-enemy-contrast-and-hp-bars-log.md](./95-enemy-contrast-and-hp-bars-log.md) — Added LRU-cached dark-ink + crimson monster outlines, hostile ground markers, always-visible overhead HP bars (with damage trail) for enemies & bosses, cool indigo `autumnShade` contrast retune, fixed bare `leafEffect` 404 paths, and added verified RPG test screenshots to `README.md`.
- [95-rpg-game-feel-vfx-and-ai.md](./95-rpg-game-feel-vfx-and-ai.md) — Created `.agents/skills/rpg-game-feel-and-vfx/SKILL.md` and upgraded RPG with 3-phase VFX & additive particle presets, `±10%` pitch-jittered multi-layer audio, pure-white silhouette hit flash, projectile ribbon trails, parabolic damage numbers, 5-state Creep FSM with Separation & procedural motion, and Boss intro/teleport/recovery/Phase 2 rhythm; verified with headless Chrome QA (`0` errors, `0` 404s).
- [biomes/autumn.md](./biomes/autumn.md) — Asset provenance & palette notes for the Autumn Forest biome (`autumn`).
- [biomes/desert.md](./biomes/desert.md) — Asset provenance & palette notes for the Warm Desert biome (`desert`).
- [biomes/snow.md](./biomes/snow.md) — Asset provenance & palette notes for the Snow Peak biome (`snow`).

## Convention

This documentation workflow is saved as a project skill at [`.agents/skills/context-journal/SKILL.md`](../.agents/skills/context-journal/SKILL.md).
