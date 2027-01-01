# <img src="assets/icon.svg" alt="Peaceful Walk icon" width="32" height="32" align="absmiddle" /> Peaceful Walk

A gentle, zero-goal 2D side-scrolling world designed as a quiet breathing space to slow down, wander, and let heavy thoughts drift away.

**[Open the Live Demo →](https://lamminhthien-org.github.io/Healing-the-painful-life/)**

---

## Character Emotions

<p align="center">
  <img src="docs/screenshots/emotions-sheet.png" alt="Original traveler sprite with 5 emotional states: Calm, Happy, Sad, Angry, and Crying" width="100%" />
  <br />
  <sub><em>Original CC0 traveler sprite across 5 moods: Calm, Happy, Sad, Angry, and Crying — with animated FX overlays reacting to scenery, weather, stories, and events.</em></sub>
</p>

## Screenshots

| Meadow · Dawn · Clear | Meadow · Dawn · Rain |
| :---: | :---: |
| ![Meadow at dawn with blossoming trees and wildflowers](docs/screenshots/meadow-dawn.png) | ![Meadow at dawn with light rain and ripples](docs/screenshots/meadow-rain.png) |

| Desert · Sunset · Windy | Snow · Night · Mist |
| :---: | :---: |
| ![Desert at sunset with desert sagebrush and trail lantern](docs/screenshots/desert-sunset.png) | ![Snow at night with frosted pines, lanterns, and aurora](docs/screenshots/snow-night.png) |

| Autumn · Sunset · Windy | Forest · Dawn · Clear |
| :---: | :---: |
| ![Autumn at sunset with golden ginkgo, crimson maple, and warm lamp](docs/screenshots/autumn-sunset.png) | ![Deep forest at dawn with layered pines, ferns, and mushrooms](docs/screenshots/forest-dawn.png) |

| Coast · Sunset · Clear | Zen Garden (Asia) · Dawn · Clear |
| :---: | :---: |
| ![Peaceful coast at sunset with sea grass, pier lantern, sailboat, and lighthouse](docs/screenshots/coast-sunset.png) | ![East Asian zen garden at dawn with sakura trees, zen pine, stone lanterns, and Mt. Fuji](docs/screenshots/asia-dawn.png) |

| Zen Garden (Asia) · Night · Clear | Storm Pass · Night · Thunderstorm |
| :---: | :---: |
| ![East Asian zen garden at night with warm stone and paper lanterns](docs/screenshots/asia-night.png) | ![Storm Pass at night with warm refuge lantern shrines and rain](docs/screenshots/storm-night.png) |

| Quiet Ruins · Dawn · Rain | Headwind Ridge · Sunset · Windy |
| :---: | :---: |
| ![Quiet Ruins at dawn with ivy-draped pillars, blossoms, and sanctuary lamps](docs/screenshots/ruins-dawn.png) | ![Headwind Ridge at sunset with highland heather, cairns, and windbreak lanterns](docs/screenshots/gale-sunset.png) |

| Ha Long Bay (Vịnh Hạ Long) · Dawn · Clear | Hoi An (Phố cổ Hội An) · Night · Clear |
| :---: | :---: |
| ![Ha Long Bay at dawn with misty limestone karsts, Kissing Rocks, Bai Chay Bridge, coastal palm, and bamboo](docs/screenshots/vietnam-halong-dawn.png) | ![Hoi An at night with glowing heritage shophouses, Japanese Covered Bridge, overhead silk lanterns, and hoa dang river lanterns](docs/screenshots/vietnam-hoian-night.png) |

| Old Hanoi (Hà Nội Cổ) · Dawn · Clear | Sa Pa Terraces (Sa Pa) · Sunset · Clear |
| :---: | :---: |
| ![Old Hanoi at dawn with Hoan Kiem Lake, Turtle Tower, The Huc Bridge, weeping willow, streetlamps, and non la stand](docs/screenshots/vietnam-hanoi-dawn.png) | ![Sa Pa at sunset with Fansipan summit, terraced rice fields, wild peach blossom tree, stilt lantern, and bamboo basket](docs/screenshots/vietnam-sapa-sunset.png) |

<p align="center">
  <img src="docs/screenshots/mobile-view.png" alt="Mobile view in Coast biome at dawn with 10-biome dock" width="280" />
  <br />
  <sub><em>Mobile view (390×844) with touch controls and compact biome + 5-weather dock</em></sub>
</p>

---

## Features

- **Original Cozy Sprites & 5 Emotional States** — Keeps the charming original CC0 traveler and companion NPC sprites paired with a full **Emotion Engine** and subtle animated FX overlays (**Calm / Bình yên** soft radial breathing halo, **Happy / Vui** sparkles, **Sad / Buồn** sigh drop, **Angry / Giận** cross-pop & steam, **Crying / Khóc** falling teardrops). Mood shifts automatically with biomes, weather, time of day, short stories, stars, thorns, resting, and thought release — plus a quick Mood popover (`#btn-mood`) to preview any state or see why the traveler feels that way.
- **14 Restorative Biomes (7 Peaceful + 4 Vietnam Landmarks + 3 Life Storm Scenes)** — Switch seamlessly between **Meadow**, **Desert**, **Snow**, **Autumn**, **Forest**, **Coast**, **Zen Garden (Asia)**, four iconic Vietnamese scenic landmarks (**Ha Long Bay / Vịnh Hạ Long**, **Hoi An / Hội An**, **Old Hanoi / Hà Nội Cổ**, **Sa Pa Terraces / Sa Pa**), and three empathetic **Life Storm** scenes (**Storm Pass**, **Quiet Ruins**, **Headwind Ridge**) — each with its own terrain contour, custom flora and warm lanterns (limestone karsts & Kissing Rocks, Hoi An silk lanterns & Japanese Covered Bridge, Turtle Tower & One Pillar Pagoda, Fansipan & rice terraces, sakura trees, zen pines, golden ginkgo & crimson maple, layered pines & glowing mushrooms, coastal sea-grass & driftwood, ivy-draped ruins with resilient blossoms, refuge lantern shrines), time-of-day atmospheric color harmony, swaying ground-rim details, and subtle animated landmarks.
- **5 Living Weather Moods & Dynamic World Animations** — Switch anytime between **Clear**, **Rain**, **Windy**, **Mist**, and **Thunderstorm**. Trees, bushes, flowers, and ground-rim blades sway gently in staggered rhythms that intensify with wind and rain; rain adds slanted streaks, cooler skies, and ground ripples; wind sweeps translucent gust ribbons and drifting leaves/dandelion seeds; mist drifts soft fog wisps across the horizon; thunderstorms pair lightning flashes and rain puddles with warm wayside lantern shelter.
- **Contextual Quotes & Short Stories (Biome × Time × Weather)** — Ambient whispers rotate intelligently across the active **weather**, **time of day**, and **biome**. Open the **Stories / Chuyện ngắn** card in the top HUD to read a calming 2–3 sentence short story tailored to the exact mood you are in, with instant **VI ↔ EN** switching.
- **Curved Mountain & Hill Terrain, Ledges & Gentle Thorns** — The walking path itself curves smoothly up and down like rolling hills, dunes, shores, and mountain ridges (rendered via seamless Canvas 2D terrain with each biome's texture and a calm vertical depth fade), paired with biome-styled floating one-way ledges and soft natural bramble/cactus/frost obstacles. Touching a thorn never punishes you — just a soft hop recoil, chime, and comforting reminder.
- **Contextual Companion NPCs & In-World Speech Bubbles** — Pass by snails, bees, frogs, signposts, or companion travelers (*Resting Traveler*, *Sky Watcher*, *Gentle Guide*) to trigger floating speech bubbles tailored to their situation, plus occasional quiet ambient whispers. Bubbles automatically space apart so they never overlap and update live when switching **VI ↔ EN**.
- **3 Times of Day** — Shift the mood between **Dawn**, **Sunset**, and **Night** with smooth sky gradients, celestial lighting, fireflies/pollen motes, and an optional **Eye-Comfort (Soft)** warm overlay.
- **Layered Parallax & Atmospheric Lighting** — Multi-depth scrolling hills, clouds, distant silhouettes, volumetric sunbeams/moonbeams, mist bands, ambient occlusion shadows, and soft horizon bounce light.
- **Peaceful Critters** — Snails, bees, and frogs wander the world purely for gentle company and encouragement — no enemies, no score.
- **Weather, Wildlife & Interaction Audio** — Dedicated layered loops for **Rain**, **Windy**, and **Mist**, 9 new stereo ambient beds and footstep pairs for **Forest**, **Coast**, and **Zen Garden**, plus soft transition breeze, rest chime, and subtle periodic wildlife cues (shoreline waves, bamboo clack, distant night owl).
- **Pentatonic Star Chimes** — Brush past or tap floating stars along the path to hear soft synthesized wind chimes.
- **Web Audio Ambient Mixer** — Built-in real-time procedural mixer for **Wind**, **Rain**, **Distant Waves**, and **Warm Pad**, plus a quick mute toggle.
- **Guided Breathing Orb** — Expandable visual breathing guide with selectable **4-4-6** and **4-6** rhythms.
- **Private Thought Release** — Write down whatever feels heavy and release it upward into the sky. Nothing is saved or sent anywhere.
- **EN / VI Auto-Detect Toggle** — Full English and Vietnamese support across UI, signposts, NPC/critter dialogue, and ambient whispers with automatic detection and instant live switching.

---

## Controls

### Desktop Keyboard
- **`←` / `→`** or **`A` / `D`** — Walk left or right
- **`Shift`** — Gentle jog
- **`Space`** — Soft jump
- **`S`** — Sit down and rest

### Mobile & Touch
- On-screen buttons at the bottom provide **Left (`◀`)**, **Right (`▶`)**, **Rest (`☾`)**, and **Jump (`↑`)**.
- Tap any floating star along the trail to trigger its chime.

---

## Architecture Highlights

- **Single-Layer Canvas 2D Renderer** — Hardware-accelerated HTML5 Canvas 2D world renderer (`canvas-renderer.js`) with offscreen-cached tinting/masking, layered parallax, and semantic HTML HUD.
- **Zero Build Step & Zero External CDNs** — No bundlers, frameworks, or third-party network calls. Just `index.html`, `styles.css`, `app.js`, `canvas-renderer.js`, and local assets.
- **100% Offline-Safe** — Runs directly from any static server (or GitHub Pages) with all textures and sprites bundled locally.
- **CC0 Art Assets** — Lightweight, optimized PNG sprites and tiles licensed under Creative Commons Zero.

---

## Credits

- **Visual Assets** — [Kenney.nl](https://kenney.nl/) (CC0 1.0 Universal) and [OpenClipart](https://openclipart.org/) (CC0 Public Domain: `bamboo-green.svg`, `paper-lantern.svg`). See [`context/02-assets-log.md`](context/02-assets-log.md) and [`context/54-vietnam-scenic-landmarks-log.md`](context/54-vietnam-scenic-landmarks-log.md) for source details, dimensions, and licensing notes.
- **Design, Plans & QA Logs** — Full development notes, refined plans, biome integration logs, and visual QA reports live in [`context/`](context/README.md).

---

## Privacy & Well-Being Note

This project is a quiet digital resting place, not a medical or crisis service. Everything stays **100% private in your browser** — there are no accounts, no analytics, no tracking, and anything written in the **Let Go / Release** card is discarded immediately after floating away.

If things ever feel too heavy to carry alone, please consider reaching out to a trusted friend, family member, healthcare professional, or a local crisis support line.

### Artwork credits

“Beach and Ocean Background” by [vinish.dev](https://vinish.dev/free-2d-game-assets/beach-background), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The sea layer is cropped, scaled and tinted in-game.
