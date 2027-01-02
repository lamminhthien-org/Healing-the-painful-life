# 73 — Full-Length Music Tracks & Watchdog Fix Log

## 2027-01-02 07:00

### User Request

The user reported that each music playback segment felt too short and asked that each song play all the way through before switching to the next track, then push the changes once finished.

### Root Cause

1. **All 21 bundled MP3 tracks were truncated to 90 seconds**: Previous downloads from Incompetech were trimmed to `90.00s` with `ffmpeg` and a 3s fade-out, cutting off longer pieces such as *Almost Bliss* (`5:16`), *Silver Blue Light* (`5:50`), *Canon in D for Two Harps* (`5:39`), *Enchanted Journey* (`4:29`), *Ascending the Vale* (`4:07`), and *Equatorial Complex* (`4:00`) mid-song.
2. **Premature end-watchdog skipping in `src/engine/audioEngine.js`**: `scheduleEndWatchdog()` scheduled a raw `setTimeout` from `loadedmetadata`/`durationchange` without clearing on `pause`, rescheduling on `play`/`seeked`, or canceling on track change. When the timer fired, it called `handleMusicDeckEnd(deck)` unconditionally even if the audio was paused, stalled, or hadn't actually reached the end.

### Changes Made

- **Replaced all 21 MP3 files in `public/assets/audio/` with full-length originals** from [Incompetech](https://incompetech.com/music/royalty-free/) by **Kevin MacLeod** (**CC BY 4.0**), encoded at `64 kbps` stereo `44.1 kHz` with metadata/cover art stripped (`-vn -map_metadata -1`) and `alimiter=limit=0.92:level=disabled`. Preserved existing level matching (`meadow-night` `+9.0 dB`, `snow-sunset` `+13.0 dB`, `desert-sunset` `-1.5 dB`).
  - Total: **21 tracks**, **70.3 min** (up from 31.5 min), **32.20 MB** (lazy-loaded per active scene).
  - Range: `1:44` (*Water Droplets on the River*) to `5:50` (*Silver Blue Light*).
- **`src/data/audioConfig.js`**: Bumped `AUDIO_VER` from `20270101a` to `20270102a` so browsers fetch the new full-length tracks instead of cached 90s clips.
- **`src/engine/audioEngine.js`**:
  - Added `clearEndWatchdog()` and called it on track change (`crossfadeToTrack`), `pause`, and track end.
  - Guarded `scheduleEndWatchdog(deck)` so it only runs while the deck is active, unpaused, and unmuted.
  - Rescheduled watchdog on `play` and `seeked`.
  - When the watchdog fires, verified `deck.ended || deck.currentTime >= deck.duration - 0.5` before advancing; otherwise rescheduled for the remaining playback duration.

### Track Durations & Sizes

| File | Track (Kevin MacLeod · CC BY 4.0) | Duration | Size | Gain |
| :--- | :--- | ---: | ---: | ---: |
| `meadow-dawn.mp3` | Morning | 153.3s (2:33) | 1,226,962 B | 0.0 dB |
| `meadow-sunset.mp3` | Almost Bliss | 316.6s (5:16) | 2,533,084 B | 0.0 dB |
| `meadow-night.mp3` | Midsummer Sky | 114.1s (1:54) | 912,865 B | +9.0 dB |
| `desert-dawn.mp3` | Equatorial Complex | 240.1s (4:00) | 1,920,983 B | 0.0 dB |
| `desert-sunset.mp3` | Slow Heat | 222.5s (3:42) | 1,780,340 B | -1.5 dB |
| `desert-night.mp3` | Silver Blue Light | 350.1s (5:50) | 2,800,996 B | 0.0 dB |
| `snow-dawn.mp3` | Canon in D for Two Harps | 339.6s (5:39) | 2,717,404 B | 0.0 dB |
| `snow-sunset.mp3` | Frozen Star | 221.3s (3:41) | 1,770,936 B | +13.0 dB |
| `snow-night.mp3` | Winter Chimes | 158.1s (2:38) | 1,265,205 B | 0.0 dB |
| `autumn-dawn.mp3` | Autumn Day | 184.8s (3:04) | 1,479,200 B | 0.0 dB |
| `autumn-sunset.mp3` | Evening | 186.3s (3:06) | 1,490,485 B | 0.0 dB |
| `autumn-night.mp3` | Clear Air | 183.8s (3:03) | 1,470,841 B | 0.0 dB |
| `forest-dawn.mp3` | Enchanted Journey | 269.6s (4:29) | 2,156,921 B | 0.0 dB |
| `forest-sunset.mp3` | Ascending the Vale | 247.6s (4:07) | 1,981,587 B | 0.0 dB |
| `forest-night.mp3` | Bathed in the Light | 166.1s (2:46) | 1,328,944 B | 0.0 dB |
| `coast-dawn.mp3` | Water Droplets on the River | 104.8s (1:44) | 839,096 B | 0.0 dB |
| `coast-sunset.mp3` | Water Lily | 144.1s (2:24) | 1,152,983 B | 0.0 dB |
| `coast-night.mp3` | Sapphire Isle | 131.5s (2:11) | 1,052,673 B | 0.0 dB |
| `asia-dawn.mp3` | Finding Movement | 116.1s (1:56) | 929,166 B | 0.0 dB |
| `asia-sunset.mp3` | Ishikari Lore | 164.1s (2:44) | 1,313,061 B | 0.0 dB |
| `asia-night.mp3` | Ripples | 205.5s (3:25) | 1,644,085 B | 0.0 dB |

### Verification

- `ffprobe` verified all 21 MP3 files match their full Incompetech durations (**70.3 min total**, `32.20 MB`).
- `node --check src/engine/audioEngine.js` and `node --check src/data/audioConfig.js` passed.
- `npm run build` passed.
