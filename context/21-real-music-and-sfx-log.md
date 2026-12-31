# 21 — Real Music & Per-Biome / Per-Time SFX Log

**Timestamp:** 2026-12-31 13:04 (+07:00)

## Motivation

Replaced all procedurally generated Web Audio (`createNoiseBuffer`, oscillators, synthetic chimes) with **real, free, openly licensed audio files** downloaded from the internet. Every `(biome, time)` scene (4 landscapes × 3 times of day = **12 scenes**) now has its own unique background music track and ambient wind/nature loop, plus per-biome footsteps and per-time-of-day voice/chime/jump sound effects.

---

## 1. Background Music — 12 Unique Tracks (`assets/audio/`)

Source: **Incompetech** (`https://incompetech.com/music/royalty-free/`), by **Kevin MacLeod**.
License: **Creative Commons Attribution 4.0 (CC BY 4.0)**.
Optimization: Transcoded via `ffmpeg` to 90s stereo MP3 (`64 kbps`, `44.1 kHz`) with `2s` fade-in and `3s` fade-out for smooth looping and lazy per-scene loading. Total: **8.62 MB** (703.7 KB each, `snow-night.mp3` is 1089.9 KB).

| Scene (`biome-time`) | Track Title | Original Filename | Output Size |
| :--- | :--- | :--- | :--- |
| `meadow-dawn` | Morning | `Morning.mp3` | 703.7 KB |
| `meadow-sunset` | Almost Bliss | `Almost Bliss.mp3` | 703.7 KB |
| `meadow-night` | At Rest | `At Rest.mp3` | 703.7 KB |
| `desert-dawn` | Equatorial Complex | `Equatorial Complex.mp3` | 703.7 KB |
| `desert-sunset` | Eastern Thought | `Eastern Thought.mp3` | 703.7 KB |
| `desert-night` | Thunderbird | `Thunderbird.mp3` | 703.7 KB |
| `snow-dawn` | Canon in D for Two Harps | `Canon in D for Two Harps.mp3` | 703.7 KB |
| `snow-sunset` | Floating Cities | `Floating Cities.mp3` | 703.7 KB |
| `snow-night` | Night Vigil | `Night Vigil.mp3` | 1089.9 KB |
| `autumn-dawn` | Autumn Day | `Autumn Day.mp3` | 703.7 KB |
| `autumn-sunset` | Evening | `Evening.mp3` | 703.7 KB |
| `autumn-night` | Gymnopedie No. 1 | `Gymnopedie No 1.mp3` | 703.7 KB |

---

## 2. Ambient Wind/Nature & Sound Effects (`assets/sfx/`)

All source files downloaded directly from **OpenGameArt.org**:

- **Fantozzi's Footsteps (Grass/Sand/Stone)** — `qubodup` — **CC0** (`fantozzis-footsteps-grasssand-stone`)
- **42 Snow and Gravel Footsteps** — `Corsica_S` — **CC0** (`42-snow-and-gravel-footsteps`)
- **Different Steps on Wood, Stone, Leaves, Gravel, Mud** — `kdd` — **CC0** (`different-steps-on-wood-stone-leaves-gravel-and-mud`)
- **Jump / Landing Sound** — `MentalSanityOff` / `qubodup` — **CC0** (`jump-landing-sound`)
- **wind1 / wind2 / wind3** — `Luke.RUSTLTD` — **CC0** (`wind1`)
- **Mild Wind Background Noise** — `Bashar3A` — **CC0** (`mild-wind-background-noise`)
- **Ambient Bird Sounds** — `isaiah658` — **CC0** (`ambient-bird-sounds`)
- **Ambient Bird, Cricket and Frog** — `Blender Foundation` — **CC-BY 3.0** (`ambient-bird-cricket-and-frog`)
- **20 Rustles (Dry Leaves)** — `qubodup` — **CC0** (`20-rustles-dry-leaves`)
- **Female RPG Voice Starter Pack** — OpenGameArt contributor — **CC0** (`female-rpg-voice-starter-pack`)
- **Bell Ding / Chimes** — OpenGameArt contributor — **CC0** (`bell-dingschimes`)

### Output Inventory
- **12 ambient loops (`assets/sfx/amb/<biome>-<time>.mp3`)**: `24s` mono `40 kbps` MP3 with smooth fade-in/out (`117.6 KB` each, **1.38 MB** total). Mixed exclusively from the real wind, bird, cricket, frog, and dry-leaf recordings above.
- **8 biome footsteps (`step-<biome>-1/2.mp3`)**: meadow (soft mud/grass), desert (sand), snow (crunching snow gravel), autumn (dry leaves).
- **Jump / Land (`jump-1.mp3`, `jump-2.mp3`, `land.mp3`)**: subtle jump cue + ground contact layered with active biome surface.
- **Voice cues (`voice-dawn/sunset/night.mp3`, `thorn.mp3`)**: soft gentle voice cue when companion/signpost speech bubbles appear; whisper-level thorn cue.
- **Star / Release bell chimes (`chime-dawn/sunset/night.mp3`)**: real bell tones varying by time of day.
- Total one-shot SFX: **18 files, 0.08 MB**.

---

## 3. Code & UI Changes

- **`app.js`**: Removed all procedural Web Audio synthesis (`AudioContext`, `createNoiseBuffer`, oscillators, synthetic chimes). Implemented dual-deck HTML5 `<audio>` crossfade player for both scene music and scene ambience (`AUDIO_FADE_MS = 1400`), lazy per-scene loading, autoplay unlock on first pointer/key gesture, and pooled one-shot SFX playback with per-time-of-day `TIME_SFX_PROFILE` rate/volume tuning.
- **`index.html` & `styles.css`**: Replaced the 4 procedural noise sliders with a **Now Playing** scene/track card, independent **Music volume** (`#vol-music`) and **Wind & SFX** (`#vol-sfx`) sliders, mute toggle, and CC BY 4.0 / CC0 attribution links.
- Cache-busting versions bumped (`styles.css?v=20261231d`, `app.js?v=20261231f`, audio/SFX `?v=20261231a`).

## 4. Verification

- `node --check app.js` — passed (`app.js syntax OK`).
- `ffprobe` verified all **42 MP3 files** (12 music, 12 ambient loops, 18 one-shot SFX) exist with valid non-zero durations (`90.00s` music, `24.00s` ambient loops, `0.26s–2.00s` SFX).
- Total new audio footprint: **10.08 MB** (`8.62 MB` music + `1.46 MB` SFX & ambient), with only the active scene's files fetched on load.
