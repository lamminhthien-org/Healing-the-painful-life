# <img src="assets/icon.svg" alt="Peaceful Walk icon" width="32" height="32" align="absmiddle" /> Peaceful Walk

A gentle, zero-goal 2D side-scrolling world designed as a quiet breathing space to slow down, wander, and let heavy thoughts drift away.

**[Open the Live Demo →](https://lamminhthien-org.github.io/peaceful-walk/)**

---

## Screenshots

| Meadow · Dawn · Clear | Meadow · Dawn · Rain |
| :---: | :---: |
| ![Meadow at dawn with painted windmill, sheep, wildflowers, Milo, and bunny companion](docs/screenshots/meadow-dawn.png) | ![Meadow at dawn with light rain across the painted countryside](docs/screenshots/meadow-rain.png) |

| Desert · Sunset · Windy | Snow · Night · Mist |
| :---: | :---: |
| ![Desert oasis at sunset with camels, sandstone mesas, palms, and cacti](docs/screenshots/desert-sunset.png) | ![Snowy mountain village at night with cabins, frosted pines, moonlight, and mist](docs/screenshots/snow-night.png) |

| Autumn · Sunset · Windy | Forest · Dawn · Clear |
| :---: | :---: |
| ![Autumn countryside at sunset with cozy cottage, pumpkins, golden trees, and drifting breeze](docs/screenshots/autumn-sunset.png) | ![Mountain forest at dawn with waterfall, cottages, pines, and misty ridges](docs/screenshots/forest-dawn.png) |

| Coast · Sunset · Clear | Zen Garden (Asia) · Dawn · Clear |
| :---: | :---: |
| ![Peaceful coast at sunset with island lighthouse, sailboats, palms, and warm sky](docs/screenshots/coast-sunset.png) | ![Zen garden at dawn with mountain backdrop, autumn maples, bamboo, and wooden bench](docs/screenshots/asia-dawn.png) |

| Zen Garden (Asia) · Night · Clear | Ha Long Bay (Vịnh Hạ Long) · Dawn · Clear |
| :---: | :---: |
| ![Zen garden at night under moonlight with floating sky lanterns and warm glow](docs/screenshots/asia-night.png) | ![Ha Long Bay at dawn with misty limestone karsts, traditional junk boats, and coastal palms](docs/screenshots/vietnam-halong-dawn.png) |

| Hoi An (Phố cổ Hội An) · Night · Clear | Old Hanoi (Hà Nội Cổ) · Dawn · Clear |
| :---: | :---: |
| ![Hoi An at night with heritage shophouses, Japanese Covered Bridge, and floating river lanterns](docs/screenshots/vietnam-hoian-night.png) | ![Old Hanoi at dawn with Hoan Kiem Lake, Turtle Tower, The Huc Bridge, and blooming lotuses](docs/screenshots/vietnam-hanoi-dawn.png) |

| Sa Pa Terraces (Sa Pa) · Sunset · Clear | Sa Pa Terraces (Sa Pa) · Sunset · Rain |
| :---: | :---: |
| ![Sa Pa at sunset with misty mountains, waterfall, terraced hills, and stilt houses](docs/screenshots/vietnam-sapa-sunset.png) | ![Sa Pa at sunset with gentle rain over misty mountains, waterfall, and stilt houses](docs/screenshots/vietnam-sapa-rain.png) |

<p align="center">
  <img src="docs/screenshots/mobile-view.png" alt="Mobile view in Coast biome at dawn with touch controls and compact dock" width="280" />
  <br />
  <sub><em>Mobile view (390×844) with touch controls and compact biome + 4-weather dock</em></sub>
</p>

### Hidden Action RPG — Hồi Âm Con Đường (Echoes of the Path)

Accessible discreetly via the three-dot menu inside Peaceful Walk (`game.html`), featuring crisp hand-inked dark contours, subtle grounded rings, and always-visible overhead HP bars for clear figure-ground readability without washing over the watercolor art:

| Meadow · Outlined Enemy & HP Bar | Meadow · Slash Combat VFX |
| :---: | :---: |
| ![RPG Meadow showing moss slime with clean dark-ink outline, subtle ground ring, and always-visible overhead HP bar](docs/screenshots/rpg-meadow.png) | ![RPG Meadow mid-combat showing sword slash arc VFX, damage number, and inked slime](docs/screenshots/rpg-meadow-combat.png) |

| Autumn Valley · High-Contrast Enemies | Desert Dunes · Inked Silhouettes & HP Bars |
| :---: | :---: |
| ![RPG Autumn Valley showing smoky indigo shade enemies with crisp dark-ink outlines and overhead HP bars](docs/screenshots/rpg-autumn.png) | ![RPG Desert Dunes showing dune raiders with clean dark-ink outlines and overhead HP bars](docs/screenshots/rpg-desert.png) |

<p align="center">
  <img src="docs/screenshots/rpg-autumn-mobile.png" alt="RPG mobile view (390x844) in Autumn Valley with touch controls, dark-ink outlined enemy, and overhead HP bar" width="280" />
  <br />
  <sub><em>RPG mobile view (390×844) with touch controls, clean dark-ink enemy outline, and always-visible HP bar</em></sub>
</p>

---

## Features

- **Original Cozy Sprites & 5 Emotional States** — Keeps the charming original CC0 traveler and companion NPC sprites paired with a full **Emotion Engine** and subtle animated FX overlays (**Calm / Bình yên** soft radial breathing halo, **Happy / Vui** sparkles, **Sad / Buồn** sigh drop, **Angry / Giận** cross-pop & steam, **Crying / Khóc** falling teardrops). Mood shifts automatically with biomes, weather, time of day, short stories, stars, thorns, resting, and thought release — plus a quick Mood popover (`#btn-mood`) to preview any state or see why the traveler feels that way.
- **11 Restorative Biomes (7 Peaceful + 4 Vietnam Landmarks)** — Switch seamlessly between **Meadow**, **Desert**, **Snow**, **Autumn**, **Forest**, **Coast**, **Zen Garden (Asia)**, and four iconic Vietnamese scenic landmarks (**Ha Long Bay / Vịnh Hạ Long**, **Hoi An / Hội An**, **Old Hanoi / Hà Nội Cổ**, **Sa Pa Terraces / Sa Pa**) — each with its own terrain contour, custom flora and warm lanterns (limestone karsts & Kissing Rocks, Hoi An silk lanterns & Japanese Covered Bridge, Turtle Tower & One Pillar Pagoda, Fansipan & rice terraces, sakura trees, zen pines, golden ginkgo & crimson maple, layered pines & glowing mushrooms, coastal sea-grass & driftwood), time-of-day atmospheric color harmony, swaying ground-rim details, and subtle animated landmarks.
- **4 Gentle Weather Moods & Dynamic World Animations** — Switch anytime between **Clear**, **Rain**, **Windy**, and **Mist**. Trees, bushes, flowers, and ground-rim blades sway gently in staggered rhythms that respond to wind and rain; rain adds slanted streaks, cooler skies, and ground ripples; wind sweeps translucent gust ribbons and drifting leaves/dandelion seeds; mist drifts soft fog wisps across the horizon.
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

“Pine Tree” from [Platformer Decor](https://vinish.dev/free-2d-game-assets/platformer-decor) by vinish.dev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The sprite is resized and tinted in-game.
