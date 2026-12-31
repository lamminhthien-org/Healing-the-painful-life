# 31 — Audio, Weather & New Biomes SFX Log

**Date:** 2026-12-31  
**Role:** Audio & Weather SFX Engineer  
**Scope:** Strictly `assets/sfx/` (23 new MP3 files) + this provenance & verification log. No changes made to `app.js`, `canvas-renderer.js`, `index.html`, or `styles.css`.

---

## Summary

Created **23 lightweight, clean, valid MP3 assets** (`1,574,860` bytes / **1.50 MB** total — well below the 3 MB budget) using `ffmpeg 9.0.2` derived solely from:
1. Existing offline CC0 ambient/SFX beds already committed in `assets/sfx/`
2. Clean, warm, filtered noise and harmonic synthesis (`anoisesrc`, `sine`, `aevalsrc`)

All loops feature smooth fade-in and fade-out envelopes so playback and crossfades never click. All files were probed with `ffprobe` (valid `mp3` stream, exact duration, sample rate, channel count, bitrate, file size) and loudness-calibrated with `volumedetect` + `alimiter=limit=0.89:level=disabled` safeguard.

> **Note on bitrate quantization:** For 32 kHz MPEG audio in LAME, `-b:a 44k` quantizes cleanly to the nearest standard MP3 frame step of `40 kbps` CBR (`120,500` bytes for 24.00 s stereo), keeping every biome ambient loop compact and consistent with the existing `assets/sfx/amb/*.mp3` files (`120,464` bytes, 24.00 s, 32 kHz).

---

## Asset Provenance & Synthesis Recipes

### 1. Weather Loops (`assets/sfx/weather/`)
| File | Source & Processing |
| --- | --- |
| `weather/rain.mp3` | 22 s stereo loop. Two decorrelated pink-noise channels (`highpass=240`, `lowpass=2400/2300`, slow `tremolo`) layered over a soft brown-noise body (`70–480 Hz`) and subtle modulated droplet shimmer (`bandpass=1150 Hz`), gentle `aecho`, 1.2 s fade-in/out. Calibrated `+10 dB`. |
| `weather/wind.mp3` | 24 s stereo loop. Blends existing CC0 `amb/snow-night.mp3` (+18 dB, `90–950 Hz`) and `amb/desert-sunset.mp3` (+16 dB, `110–1100 Hz`) with slow asynchronous `aeval` amplitude swells (`0.09 Hz` L, `0.125 Hz` R) and a soft brown-noise low bed (`85–420 Hz`), gentle `aecho`, 1.5 s fade-in/out. Calibrated `+10 dB`. |
| `weather/mist.mp3` | 22 s stereo loop. Hush distant atmosphere derived from `amb/meadow-night.mp3` (`60–680 Hz`) and `amb/snow-dawn.mp3` (+15 dB, `70–620 Hz`, slow `0.06 Hz` swell), spacious stereo `aecho`, 1.5 s fade-in/out. Calibrated `+13 dB`. |

### 2. New Biome Ambient Loops (`assets/sfx/amb/`)
All 24.00 s stereo, 32 kHz, 1.2 s fade-in/out, calibrated into a tight `-31.3` to `-33.6 dB` mean loudness band:

| File | Source & Processing |
| --- | --- |
| `amb/forest-dawn.mp3` | `meadow-dawn.mp3` (`lp 4500 Hz`, `+1.5 dB @ 280 Hz`) + `autumn-dawn.mp3` (`lp 3800 Hz`) stereo pair with soft `aecho`. |
| `amb/forest-sunset.mp3` | `autumn-sunset.mp3` (`lp 3600 Hz`, `+2 dB @ 320 Hz`) + `meadow-sunset.mp3` (`lp 3400 Hz`) stereo pair with soft `aecho`. |
| `amb/forest-night.mp3` | `meadow-night.mp3` (`lp 2400 Hz`) + `autumn-night.mp3` (`lp 2200 Hz`) stereo pair with calm canopy `aecho`. |
| `amb/coast-dawn.mp3` | Softened `meadow-dawn.mp3` sky bed blended with stereo pink-noise ocean wave swells (`80–950 Hz`, ~6 s cycle `0.166 Hz`, phase offset R). |
| `amb/coast-sunset.mp3` | `desert-sunset.mp3` + `autumn-sunset.mp3` warm sky bed blended with slower stereo ocean wave swells (`75–850 Hz`, ~8 s cycle `0.125 Hz`, phase offset R). |
| `amb/coast-night.mp3` | `snow-night.mp3` + `meadow-night.mp3` night wind blended with deep calm tide swells (`65–680 Hz`, ~8 s cycle `0.125 Hz`, phase offset R). |
| `amb/asia-dawn.mp3` | `meadow-dawn.mp3` (`lp 4000 Hz`, `-2 dB @ 1400 Hz`) + `snow-dawn.mp3` (`lp 3200 Hz`) with spacious zen-garden `aecho`. |
| `amb/asia-sunset.mp3` | `autumn-sunset.mp3` (`lp 3400 Hz`, `+1.5 dB @ 400 Hz`) + `desert-sunset.mp3` (`lp 2800 Hz`) with warm lantern `aecho`. |
| `amb/asia-night.mp3` | `meadow-night.mp3` (`lp 2000 Hz`) + `snow-night.mp3` (`lp 1800 Hz`) with serene bamboo-night `aecho`. |

### 3. New Biome Footsteps (`assets/sfx/`)
Mono 32 kHz, matched left/right loudness pairs:

| File | Source & Processing |
| --- | --- |
| `step-forest-1.mp3`, `step-forest-2.mp3` | Blended `step-meadow-{1,2}.mp3` + `step-autumn-{1,2}.mp3`, `lp 2000/1900 Hz`, `+2.5 dB @ 240 Hz`. Matched levels (`-35.1` / `-34.4 dB` mean). |
| `step-coast-1.mp3`, `step-coast-2.mp3` | Derived from `step-desert-{1,2}.mp3`, pitched down (`0.96×`, `0.91×`), `120–1900/1750 Hz`, softened `-7 dB`. |
| `step-asia-1.mp3`, `step-asia-2.mp3` | Soft stone/bamboo tap (`sine` 380 Hz / 435 Hz with `exp(-42t)` decay) + subtle filtered pink-noise gravel hush (`220–1400 Hz`). |

### 4. Subtle Living-World & Interaction One-Shots (`assets/sfx/`)
| File | Source & Processing |
| --- | --- |
| `transition-breeze.mp3` | 1.40 s stereo. Filtered pink noise + excerpt of `desert-sunset.mp3`, half-sine rise/fall envelope, soft `aecho`. |
| `rest-chime.mp3` | 1.83 s stereo. Derived from `chime-sunset.mp3`, pitched down (`0.86×`) for warmth, `lp 3600 Hz`, spacious `aecho` tail. |
| `wildlife-owl.mp3` | 2.20 s mono. Soft distant two-note owl hoot (385 Hz & 362 Hz Gaussian-enveloped tones) with subtle `390 Hz` breath noise and distant `aecho`. |
| `wildlife-bamboo.mp3` | 0.95 s mono. Peaceful *shishi-odoshi* hollow bamboo clack (620/1080/1690 Hz percussive modes + soft secondary knock at 0.17 s). |
| `wildlife-wave.mp3` | 4.50 s stereo. Distant shoreline wave wash (decorrelated pink noise `90–1200 Hz`, `sin^1.6` rise/fall swell envelope, gentle `aecho`). |

---

## Verification Table (`ffprobe` + `volumedetect`)

| File | Duration (s) | Ch | Sample Rate | Bitrate (kbps) | Size (bytes) | Mean Vol | Max Vol |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `weather/rain.mp3` | 22.05 | 2 | 32000 | 48 | 132,884 | -28.8 dB | -15.6 dB |
| `weather/wind.mp3` | 24.00 | 2 | 32000 | 48 | 144,548 | -30.3 dB | -12.9 dB |
| `weather/mist.mp3` | 22.00 | 2 | 32000 | 48 | 132,668 | -34.6 dB | -16.9 dB |
| `amb/forest-dawn.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -31.3 dB | -13.9 dB |
| `amb/forest-sunset.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -32.2 dB | -12.0 dB |
| `amb/forest-night.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -33.3 dB | -15.5 dB |
| `amb/coast-dawn.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -32.0 dB | -15.3 dB |
| `amb/coast-sunset.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -32.7 dB | -15.0 dB |
| `amb/coast-night.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -33.6 dB | -17.7 dB |
| `amb/asia-dawn.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -31.8 dB | -12.6 dB |
| `amb/asia-sunset.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -32.9 dB | -15.0 dB |
| `amb/asia-night.mp3` | 24.00 | 2 | 32000 | 40 | 120,500 | -33.1 dB | -15.1 dB |
| `step-forest-1.mp3` | 0.34 | 1 | 32000 | 62 | 2,636 | -35.1 dB | -15.1 dB |
| `step-forest-2.mp3` | 0.34 | 1 | 32000 | 62 | 2,636 | -34.4 dB | -14.5 dB |
| `step-coast-1.mp3` | 0.33 | 1 | 32000 | 63 | 2,636 | -35.2 dB | -11.8 dB |
| `step-coast-2.mp3` | 0.34 | 1 | 32000 | 62 | 2,636 | -36.1 dB | -12.0 dB |
| `step-asia-1.mp3` | 0.24 | 1 | 32000 | 66 | 1,988 | -36.9 dB | -20.3 dB |
| `step-asia-2.mp3` | 0.24 | 1 | 32000 | 66 | 1,988 | -36.5 dB | -21.1 dB |
| `transition-breeze.mp3` | 1.40 | 2 | 32000 | 50 | 8,900 | -33.0 dB | -18.9 dB |
| `rest-chime.mp3` | 1.83 | 2 | 32000 | 50 | 11,492 | -32.9 dB | -9.8 dB |
| `wildlife-owl.mp3` | 2.20 | 1 | 32000 | 42 | 11,564 | -30.2 dB | -16.0 dB |
| `wildlife-bamboo.mp3` | 0.95 | 1 | 32000 | 53 | 6,308 | -32.4 dB | -12.2 dB |
| `wildlife-wave.mp3` | 4.50 | 2 | 32000 | 48 | 27,476 | -31.6 dB | -16.5 dB |

**Total:** 23 files | **1,574,860 bytes (1,537.9 KB / 1.50 MB)**

---

## Status
- All 23 files verified valid via `ffprobe` (non-zero duration, valid MP3 stream).
- Zero clipping across all assets (highest peak `-9.8 dB`).
- No external downloads used; 100% offline-safe and CC0-clean.
- Ready for integration in `app.js` by the parent/integration agent.
