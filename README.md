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

![3D coastal trail with clothed travelers, botanical palms, benches, and clustered trail details](docs/screenshots/3d-travelers-coast.png)

| Meadow · Dawn · Clear | Meadow · Dawn · Rain |
| :---: | :---: |
| ![Meadow at dawn with clear sky](docs/screenshots/meadow-dawn.png) | ![Meadow at dawn with light rain](docs/screenshots/meadow-rain.png) |

| Desert · Sunset · Windy (Short Story) | Snow · Night · Mist |
| :---: | :---: |
| ![Desert at sunset with wind and short story card](docs/screenshots/desert-sunset.png) | ![Snow at night with drifting mist](docs/screenshots/snow-night.png) |

| Autumn · Sunset · Windy | Forest · Dawn · Clear |
| :---: | :---: |
| ![Autumn at sunset with wind ribbons and falling leaves](docs/screenshots/autumn-sunset.png) | ![Deep forest at dawn with pine canopy and mist wisps](docs/screenshots/forest-dawn.png) |

| Coast · Sunset · Clear | Zen Garden (Asia) · Dawn · Clear |
| :---: | :---: |
| ![Peaceful coast at sunset with sailboat and lighthouse beam](docs/screenshots/coast-sunset.png) | ![East Asian zen garden at dawn with misty peak and sakura petals](docs/screenshots/asia-dawn.png) |

| Zen Garden (Asia) · Night · Clear |
| :---: |
| ![East Asian zen garden at night with floating paper lanterns](docs/screenshots/asia-night.png) |

<p align="center">
  <img src="docs/screenshots/mobile-view.png" alt="Mobile view in Coast biome at dawn with 7-biome dock" width="280" />
  <br />
  <sub><em>Mobile view (390×844) with touch controls and compact 7-biome + weather dock</em></sub>
</p>

---

## Features

- **Detailed 3D World** — Use the `2D / 3D` toggle to explore 10 landscapes with downloaded trees, clustered mushrooms, flowers, rocks, fallen branches, tents and benches. The player and companion travelers use an animated downloaded model. Trail details respond to terrain and weather, and nearby objects are culled. Downloaded models are bundled locally; some scenery, terrain and effects are still created procedurally.
- **Optional 3D ambient occlusion** — The menu offers a performance-intensive screen-space ambient occlusion effect. It is off by default and the choice is saved on the device.
- **Original Cozy Sprites & 5 Emotional States** — Keeps the charming original CC0 traveler and companion NPC sprites paired with a full **Emotion Engine** and subtle animated FX overlays (**Calm / Bình yên**, **Happy / Vui** sparkles, **Sad / Buồn** sigh drop, **Angry / Giận** cross-pop & steam, **Crying / Khóc** falling teardrops). Mood shifts automatically with biomes, weather, time of day, short stories, stars, thorns, resting, and thought release — plus a quick Mood popover (`#btn-mood`) to preview any state or see why the traveler feels that way.
- **7 Peaceful Biomes with Living Landmarks** — Switch seamlessly between **Meadow**, **Desert**, **Snow**, **Autumn**, **Forest**, **Coast**, and **Zen Garden (Asia)** — each with its own palette, carved signpost icons, contextual dialogue/stories, and subtle animated background landmarks (spinning windmill, hopping rabbits, camel caravan, snow spindrift & aurora, leaping forest deer, ocean waves & sailboat & rotating lighthouse beam, Mt. Fuji peak with curling mist, sakura petals & floating night paper lanterns).
- **4 Living Weather Moods & Dynamic World Animations** — Switch anytime between **Clear**, **Rain**, **Windy**, and **Mist**. Trees, bushes, and flowers sway gently in staggered rhythms that intensify with wind and rain; rain adds slanted streaks, cooler skies, and subtle ground ripples; wind sweeps translucent gust ribbons and speeds up drifting clouds/leaves; mist drifts soft fog wisps across the horizon; distant sky birds glide quietly during clear and windy daylight.
- **Contextual Quotes & Short Stories (Biome × Time × Weather)** — Ambient whispers rotate intelligently across the active **weather**, **time of day**, and **biome**. Open the **Stories / Chuyện ngắn** card in the top HUD to read a calming 2–3 sentence short story tailored to the exact mood you are in, with instant **VI ↔ EN** switching.
- **Curved Mountain & Hill Terrain, Ledges & Gentle Thorns** — The walking path itself curves smoothly up and down like rolling hills, dunes, and mountain ridges (rendered via seamless SVG terrain with each biome's real tile texture), paired with floating one-way ledges and biome-themed thorn patches (*brambles, cacti, frost crystals, autumn thorns*). Touching a thorn never punishes you — just a soft hop recoil, chime, and comforting reminder.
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

- **Canvas 2D and Three.js 3D** — Shared world simulation with separate renderers, a semantic HTML interface, and local Three.js dependencies. `three-world-details.js` handles habitat arrangements and articulated travelers.
- **Zero Build Step & Zero External CDNs** — No bundlers, frameworks, or third-party network calls. Just `index.html`, `styles.css`, `app.js`, and local assets.
- **100% Offline-Safe** — Runs directly from any static server (or GitHub Pages) with all textures and sprites bundled locally.
- **CC0 Art Assets** — Lightweight, optimized PNG sprites and tiles licensed under Creative Commons Zero.

---

## Credits

- **Visual Assets** — [Kenney.nl](https://kenney.nl/), [Quaternius](https://github.com/trebeljahr/quaternius-showcase/blob/main/LICENSES.md), [Grab3D](https://grab3d.com/models/nature/) and [ambientCG](https://ambientcg.com/) (CC0). See [`context/02-assets-log.md`](context/02-assets-log.md), [`context/42-threejs-real-glb-assets-log.md`](context/42-threejs-real-glb-assets-log.md) and [`context/45-downloaded-3d-assets-log.md`](context/45-downloaded-3d-assets-log.md) for source details and licensing notes.
- **Design, Plans & QA Logs** — Full development notes, refined plans, biome integration logs, and visual QA reports live in [`context/`](context/README.md).

---

## Privacy & Well-Being Note

This project is a quiet digital resting place, not a medical or crisis service. Everything stays **100% private in your browser** — there are no accounts, no analytics, no tracking, and anything written in the **Let Go / Release** card is discarded immediately after floating away.

If things ever feel too heavy to carry alone, please consider reaching out to a trusted friend, family member, healthcare professional, or a local crisis support line.
