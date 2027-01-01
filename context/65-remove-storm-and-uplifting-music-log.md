# Remove Storm Mode & Replace Somber Music Tracks Log

## 2027-01-01 11:53

### User Request

The user noticed that several bundled music tracks sounded sad and that the thunderstorm/storm scenery did not feel fitting, and asked to:
1. Replace all sad/somber music tracks.
2. Completely remove the storm mode and storm/hardship scenes.
3. Push the changes once finished.

### Audit of All 21 Bundled Tracks (Incompetech `pieces.json`)

Checked official Incompetech `feel` tags and descriptions for every track in `public/assets/audio/`:

- **Replaced (8 somber / dark / mysterious / intense tracks):**
  | Scene (`biome-time`) | Previous Track | Old Feel / Note | New Track (CC BY 4.0) | New Feel | Mean / Max Vol |
  | --- | --- | --- | --- | --- | --- |
  | `meadow-night` | At Rest | `Relaxed, Somber` | **Midsummer Sky** | `Relaxed, Calming, Uplifting` | `-23.5 / -4.4 dB` |
  | `desert-sunset` | Eastern Thought | `Mystical, Relaxed` ("moderately intense") | **Slow Heat** | `Bright, Calming, Relaxed` | `-26.3 / -1.4 dB` |
  | `desert-night` | Thunderbird | `Somber, Relaxed, Mystical, Calming` | **Silver Blue Light** | `Bright, Calming, Relaxed` | `-21.8 / -3.4 dB` |
  | `snow-sunset` | Floating Cities | `Somber, Relaxed, Mystical, Calming` | **Frozen Star** | `Calming, Mystical, Relaxed, Uplifting` | `-23.3 / -4.5 dB` |
  | `snow-night` | Night Vigil | `Mystical, Somber` | **Winter Chimes** | `Calming, Bright` | `-19.1 / -1.1 dB` |
  | `autumn-night` | Gymnopedie No. 1 | "slightly dark" / melancholic | **Clear Air** | `Bright, Calming, Relaxed` | `-20.0 / -0.8 dB` |
  | `forest-night` | Willow and the Light | `Mysterious, Mystical` ("dark overgrown forest") | **Bathed in the Light** | `Bright, Uplifting, Relaxed` | `-19.3 / -3.3 dB` |
  | `coast-night` | With the Sea | `Relaxed, Somber` ("Darker, slow") | **Sapphire Isle** | `Relaxed, Calming, Uplifting` | `-26.1 / -6.2 dB` |

- Also updated the 3 Vietnam landmark track entries that alias those replaced MP3s (`halong-night → Sapphire Isle`, `hanoi-night → Clear Air`, `sapa-night → Bathed in the Light`) and bumped `AUDIO_VER` to `20270101a`.
- Source: [Incompetech](https://incompetech.com/music/royalty-free/) by **Kevin MacLeod**, license **CC BY 4.0**.
- Encoding: `ffmpeg` → `90.04s`, stereo `44.1 kHz`, `64 kbps`, `720,605 B` each, `2s` fade-in, `3s` fade-out, `alimiter`, metadata & embedded cover art stripped (`-vn -map_metadata -1`). Gently level-matched `meadow-night` (`+9 dB`), `snow-sunset` (`+13 dB`), and `desert-sunset` (`-1.5 dB`) so scene transitions stay comfortable.

### Complete Storm Mode & Hardship Biomes Removal

- **World & weather scope**: Reduced from 14 biomes / 5 weather moods to **11 peaceful biomes** (`meadow`, `desert`, `snow`, `autumn`, `forest`, `coast`, `asia`, `halong`, `hoian`, `hanoi`, `sapa`) and **4 gentle weather moods** (`clear`, `rain`, `windy`, `mist`).
- **Removed code & UI**:
  - `src/data/constants.js`: removed `STORM_BIOMES`, `BIOME_SIGNATURE_WEATHER`, `storm`/`ruins`/`gale` from `BIOME_KEYS`, and `storm` from `WEATHER_KEYS`.
  - `src/data/audioConfig.js`, `src/engine/audioEngine.js`: removed `storm`/`ruins`/`gale` tracks and step files, `WEATHER_AUDIO_FILES.storm`, `THUNDER_FILES`, and `playThunderSfx()`.
  - `src/data/worldData.js`, `src/engine/terrainMath.js`: removed `storm`/`ruins`/`gale` props, ground assets, levels, and terrain curves.
  - `src/components/panels/BiomePanel.jsx`, `WeatherPanel.jsx`, `AudioPanel.jsx`, `StoryPanel.jsx`, `src/components/hud/UnifiedDock.jsx`: removed storm/ruins/gale options, red indicator dots, storm legend, and `STORM_BIOMES`/`STORM_WEATHERS` exports.
  - `src/engine/emotions.js`, `src/engine/sceneController.js`, `src/engine/gameLoop.js`: removed storm/ruins/gale mood overrides, signature storm auto-switching, `thunderTimer`, and `onLightning` hook.
  - `src/engine/canvas/{backdropWorlds,livingMidground,fxAndIcons,props,skyLayers,skyThemes,particleAndWeather,renderer}.js`: removed storm/ruins/gale backdrops, themes, dark cloud filter, lightning bolts/flashes, storm rain/ripples, and `triggerLightning`.
  - `src/styles/responsive.css`: removed `.storm-dot`, `.is-storm-*`, and `.dock-storm-legend` rules (keeping `.panel-biome` width).
  - `src/data/i18nVi.js`, `src/data/i18nEn.js`: removed storm/ruins/gale labels, mood reasons, signposts, weather quotes, and stories.
  - `README.md`: updated feature descriptions and removed storm/ruins/gale screenshot rows.
- **Removed unused assets**: deleted `public/assets/sfx/weather/storm.mp3`, `public/assets/sfx/thunder-{1,2}.mp3`, `public/assets/sfx/step-storm-{1,2}.mp3`, `public/assets/sfx/amb/{storm,ruins,gale}-*.mp3`, `public/assets/effects/lightning.svg`, and `docs/screenshots/{storm-night,ruins-dawn,gale-sunset}.png`. (Kept `public/assets/canvas-icons/cloud-lightning.svg` because `fxAndIcons.js` still uses it for the `angry` emotion icon.)

### Verification

- `node --check` passed on all 18 modified JS files.
- Integrity audit confirmed **11 biomes × 3 times = 33 track mappings**, **4 weather modes**, and **0 missing audio/ambient/SFX/prop/i18n entries**.
- `rg` verified zero remaining storm mode references in `src/`, `index.html`, and `README.md`.
- Production build (`npm run build`): succeeded in `5.06s` (`dist/index.html`, `dist/bundle/index-C7qQSC9k.css`, `dist/bundle/index-DScRZBH9.js`).
- Browser QA (`http://localhost:4173/?biome=snow&time=night&weather=clear&lang=vi`):
  - Biome panel badge and button count: **11** (no `Đèo Giông Bão`, `Lối Mưa Lặng`, `Vách Ngược Gió`, zero `.storm-dot`, zero `.dock-storm-legend`).
  - Weather panel and Audio soundscape chips: **4** (`Quang`, `Mưa nhẹ`, `Gió lá`, `Sương mù`; no `Giông bão`).
  - Replaced track titles verified live: `Núi tuyết · Đêm trăng → Winter Chimes`, `Rừng thu · Đêm trăng → Clear Air`, `Sa mạc · Hoàng hôn → Slow Heat`.
  - Fallback URL `?biome=storm&weather=storm&lang=vi` loaded cleanly with HTTP `200`, zero errors, and fell back to valid non-storm biome/weather.
  - Direct `curl` checks against `http://localhost:4173/` returned HTTP `200` for all bundled audio/image assets checked (`land.mp3`, `step-autumn-1.mp3`, `palm.png`, `desert-night.mp3`, `desert-sunset.mp3`). (The browser sandbox briefly logged transient HTTP `403` entries during rapid biome switching while `curl` confirmed `200 OK`.)
