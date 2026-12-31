# 34 — Unique Biome Soundtracks Log (`forest`, `coast`, `asia`)

**Timestamp:** 2026-12-31 15:15 (+07:00)

## Audit Findings

In [app.js](../app.js), the 3 newer biomes (`forest`, `coast`, `asia` — 9 scenes total) were reusing audio files from the original 4 biomes:

| Scene | Previously Reused File | Previous Track |
| :--- | :--- | :--- |
| `forest-dawn` | `meadow-dawn.mp3` | Morning |
| `forest-sunset` | `autumn-sunset.mp3` | Evening |
| `forest-night` | `meadow-night.mp3` | At Rest |
| `coast-dawn` | `meadow-sunset.mp3` | Almost Bliss |
| `coast-sunset` | `snow-sunset.mp3` | Floating Cities |
| `coast-night` | `snow-night.mp3` | Night Vigil |
| `asia-dawn` | `snow-dawn.mp3` | Canon in D for Two Harps |
| `asia-sunset` | `desert-sunset.mp3` | Eastern Thought |
| `asia-night` | `autumn-night.mp3` | Gymnopedie No. 1 |

## New Assets Downloaded

Source: **Incompetech** (`https://incompetech.com/music/royalty-free/pieces.json`), by **Kevin MacLeod**.  
License: **Creative Commons Attribution 4.0 (CC BY 4.0)**.  
Encoding: `ffmpeg` → 90.00s stereo MP3, `64 kbps`, `44.1 kHz`, `2s` fade-in, `3s` fade-out, `alimiter=limit=0.92:level=disabled`, metadata and embedded cover art stripped (`-vn -map_metadata -1`).

| Scene (`biome-time`) | Track Title | Original File | Feel / Instruments | Output File | Size | Mean / Max Vol |
| :--- | :--- | :--- | :--- | :--- | ---: | :--- |
| `forest-dawn` | Enchanted Journey | `Enchanted Journey.mp3` | Bright, Calming, Mystical, Uplifting · Harp | `assets/audio/forest-dawn.mp3` | 720,604 B | -22.6 / -1.2 dB |
| `forest-sunset` | Ascending the Vale | `Ascending the Vale.mp3` | Relaxed, Calming, Mystical · Harp, Choir, Flute, Percussion, Anyafil Horn | `assets/audio/forest-sunset.mp3` | 720,604 B | -21.6 / -4.7 dB |
| `forest-night` | Willow and the Light | `Willow and the Light.mp3` | Mysterious, Mystical · Percussion, Harp, Flute, Voice | `assets/audio/forest-night.mp3` | 720,604 B | -14.9 / -0.7 dB |
| `coast-dawn` | Water Droplets on the River | `Water Droplets on the River.mp3` | Bright, Calming, Uplifting · Piano | `assets/audio/coast-dawn.mp3` | 720,604 B | -18.4 / -1.1 dB |
| `coast-sunset` | Water Lily | `Water Lily.mp3` | Relaxed, Calming · Piano, Basses, Cellos | `assets/audio/coast-sunset.mp3` | 720,604 B | -29.5 / -12.2 dB |
| `coast-night` | With the Sea | `With the Sea.mp3` | Relaxed, Somber · Piano | `assets/audio/coast-night.mp3` | 720,604 B | -27.6 / -2.1 dB |
| `asia-dawn` | Finding Movement | `Finding Movement.mp3` | Calming, Uplifting · Koto, String Ensemble | `assets/audio/asia-dawn.mp3` | 720,604 B | -19.3 / -1.0 dB |
| `asia-sunset` | Ishikari Lore | `Ishikari Lore.mp3` | Calming, Mystical, Relaxed · Koto, Flute, Percussion | `assets/audio/asia-sunset.mp3` | 720,604 B | -25.3 / -1.0 dB |
| `asia-night` | Ripples | `Ripples.mp3` | Calming, Mystical, Relaxed · Koto | `assets/audio/asia-night.mp3` | 720,604 B | -22.3 / -1.5 dB |

## Reasoning

- Chose tracks matching both the biome's instrumentation (`Harp/Flute` for Forest, `Piano/Water` for Coast, `Koto/Flute` for Asia) and time-of-day mood (bright/uplifting dawn → warm/relaxed sunset → quiet/mystical night).
- Kept the exact same artist/license (`Kevin MacLeod · CC BY 4.0`) so existing UI attribution in `index.html` and `app.js` remains accurate without adding new license obligations.
- Avoided 20–58 min ambient marathon files on Incompetech to keep download/build clean and fast while preserving full musical phrasing in the 90s loops.
- Stripped embedded PNG cover art discovered in 4 downloaded files (`forest-night`, `coast-dawn`, `coast-night`, `asia-sunset`), saving ~730 KB and matching the exact `720,604 B` footprint of existing tracks.

## Code Changes

- [app.js](../app.js): Updated `AUDIO_TRACKS` entries for `forest-*`, `coast-*`, and `asia-*` to point to their own unique MP3s and bumped `AUDIO_VER` (`20261231a` → `20261231b`).
- [index.html](../index.html): Bumped `app.js?v=20261231s`.

## Verification

- `node --check app.js` — passed (`app.js syntax OK`).
- Python uniqueness audit across `AUDIO_TRACKS`: **21 entries, 21 unique MP3 files, 21 unique titles, 0 duplicates, 0 missing files**.
- `ffprobe` + `volumedetect`: all 9 new files are pure `mp3,audio`, `90.000000s`, `720,604 B`, zero clipping (`max_volume` `-0.7 dB` to `-12.2 dB`).
- Total `assets/audio/` size: **14.81 MB** (lazy-loaded per active scene).
