# 90 — Remove Leftover Storm-Mode Track (`Evening`)

## 2027-01-02 20:56 (+07:00)

### User Request

The user noticed there was still leftover music from the removed storm/hardship ("sóng gió") mode in the playlist and asked to remove it.

### Audit Findings

Cross-referencing the 6 contemplative minor-key tracks originally mapped to the removed `storm`, `ruins`, and `gale` biomes (`context/34-life-storms-and-hardship-biomes-plan.md`, `context/36-life-storms-verification-log.md`) against `src/data/audioConfig.js` and commit `59eb256` (`context/65-remove-storm-and-uplifting-music-log.md`):

- *Thunderbird* (`storm-dawn`, `gale-sunset`) — already replaced by **Silver Blue Light** (`desert-night.mp3`)
- *Night Vigil* (`storm-night`, `gale-night`) — already replaced by **Winter Chimes** (`snow-night.mp3`)
- *Gymnopedie No. 1* (`ruins-dawn`) — already replaced by **Clear Air** (`autumn-night.mp3`)
- *Eastern Thought* (`ruins-sunset`) — already replaced by **Slow Heat** (`desert-sunset.mp3`)
- *At Rest* (`ruins-night`) — already replaced by **Midsummer Sky** (`meadow-night.mp3`)
- ***Evening*** (`storm-sunset`, `gale-dawn`, `autumn-sunset`) — **still present** in `AUDIO_TRACKS`, `PLAYLIST_KEYS`, and `public/assets/audio/autumn-sunset.mp3`

### Changes Made

- **`public/assets/audio/autumn-sunset.mp3`**: Deleted (`1,490,485 B`).
- **`src/data/audioConfig.js`**: Pointed `'autumn-sunset'` to `Clear Air` (`assets/audio/autumn-night.mp3?v=${AUDIO_VER}`).
- **Follow-up removal (user request)**:
  - Deleted `public/assets/audio/desert-dawn.mp3` (**Equatorial Complex**) and `public/assets/audio/asia-sunset.mp3` (**Ishikari Lore**).
  - Deleted `public/assets/audio/desert-sunset.mp3` (**Slow Heat**).
  - Remapped `'desert-dawn'` and `'desert-sunset'` → `Silver Blue Light` (`assets/audio/desert-night.mp3`), and `'asia-sunset'` / `'hoian-sunset'` → `Ripples` (`assets/audio/asia-night.mp3`).
- Because `PLAYLIST_KEYS` deduplicates by `track.src`, the playlist drops from **21 → 17** unique tracks while keeping all 33 scene mappings and `AMB_TRACK_ALIASES` intact.

### Verification

- `node --check src/data/audioConfig.js` — passed.
- Audio config integrity check — `Total AUDIO_TRACKS: 33`, `Total PLAYLIST_KEYS: 17`, `Missing files: []`.
- `npm run build` — passed.
