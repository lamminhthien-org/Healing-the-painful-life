# 35 — Storm Biomes & Weather Audio Assets Log

Generated compact, realistic, warm, loopable local stereo MP3 sound effects for the 3 life-storm biomes (`storm`, `ruins`, `gale`) and the `storm` weather layer in **Peaceful Walk**.

- **Format**: 44.1 kHz, 2-channel stereo MP3 (`libmp3lame`), metadata stripped (`-map_metadata -1`)
- **Synthesis Method**: Pure Python stdlib DSP (`pink_noise`, `brown_noise`, one-pole LP/HP filters, RBJ biquad bandpass & modulated bandpass filters, stereo echo taps, droplet impulse synthesis, DC removal, soft knee limiter, RMS normalization, 2.0s equal-power circular crossfade for seamless loops) + `ffmpeg` encoding
- **Generator Script**: Scratch script `generate_storm_audio.py` (in agent scratch directory; no extra dependencies added to repo)
- **Overwrite Check**: Verified with `git status --short assets/sfx/` — zero existing files modified or overwritten
- **Total Size (14 files)**: `1,164,823 bytes` (~1.11 MB)

## Reference Loudness Benchmarks (Existing Assets)

Measured with `ffprobe` and `ffmpeg -af volumedetect` before synthesis:

| Reference File | Sample Rate | Ch | Duration | Bitrate | Mean Vol | Max Vol |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `assets/sfx/weather/rain.mp3` | 32000 Hz | 2 | 22.05 s | 48.2 kbps | -28.8 dB | -15.6 dB |
| `assets/sfx/weather/wind.mp3` | 32000 Hz | 2 | 24.00 s | 48.2 kbps | -30.3 dB | -12.9 dB |
| `assets/sfx/amb/forest-dawn.mp3` | 32000 Hz | 2 | 24.00 s | 40.2 kbps | -31.3 dB | -13.9 dB |
| `assets/sfx/amb/coast-night.mp3` | 32000 Hz | 2 | 24.00 s | 40.2 kbps | -33.6 dB | -17.7 dB |
| `assets/sfx/step-coast-1.mp3` | 32000 Hz | 1 | 0.33 s | 63.3 kbps | -35.2 dB | -11.8 dB |

## Full Inventory & Verified Metrics

All metrics measured post-encode via `ffprobe` and `ffmpeg -af volumedetect`:

| File | Type | Duration | Sample Rate | Ch | Bitrate | Size (B) | Mean Vol | Max Vol |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `assets/sfx/weather/storm.mp3` | Loop | 14.00 s | 44100 Hz | 2 | 64.3 kbps | 112,474 | -26.9 dB | -10.5 dB |
| `assets/sfx/thunder-1.mp3` | One-shot | 4.50 s | 44100 Hz | 2 | 81.3 kbps | 45,758 | -23.0 dB | -14.0 dB |
| `assets/sfx/thunder-2.mp3` | One-shot | 5.50 s | 44100 Hz | 2 | 81.0 kbps | 55,685 | -24.1 dB | -16.5 dB |
| `assets/sfx/step-storm-1.mp3` | One-shot | 0.35 s | 44100 Hz | 2 | 115.6 kbps\* | 5,059 | -32.9 dB | -13.6 dB |
| `assets/sfx/step-storm-2.mp3` | One-shot | 0.35 s | 44100 Hz | 2 | 115.6 kbps\* | 5,059 | -33.0 dB | -13.6 dB |
| `assets/sfx/amb/storm-dawn.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -31.4 dB | -17.6 dB |
| `assets/sfx/amb/storm-sunset.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -31.9 dB | -18.0 dB |
| `assets/sfx/amb/storm-night.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -32.4 dB | -20.1 dB |
| `assets/sfx/amb/ruins-dawn.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -32.5 dB | -19.5 dB |
| `assets/sfx/amb/ruins-sunset.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -33.0 dB | -20.8 dB |
| `assets/sfx/amb/ruins-night.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -33.5 dB | -21.8 dB |
| `assets/sfx/amb/gale-dawn.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -30.9 dB | -18.3 dB |
| `assets/sfx/amb/gale-sunset.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -31.5 dB | -17.1 dB |
| `assets/sfx/amb/gale-night.mp3` | Loop | 13.00 s | 44100 Hz | 2 | 64.3 kbps | 104,532 | -32.0 dB | -19.3 dB |

\*Encoded at `-b:a 96k`; `ffprobe` container bitrate reports 115.6 kbps due to MP3 frame padding/overhead on a 0.35 s clip (5 KB file size).

## Synthesis Recipes

### 1. Weather Layer
- **`assets/sfx/weather/storm.mp3`** (14 s seamless loop, 2.0 s equal-power crossfade):
  - Heavy stereo rain curtain: uncorrelated pink noise band-shaped `260–4800 Hz` (L) / `270–4600 Hz` (R).
  - Drizzle shimmer layer: `1800–7500 Hz` pink noise for airy rain detail.
  - Low howling storm wind: modulated biquad bandpass (`Q=3.2`) sweeping slowly around `210–400 Hz` with stereo phase offset.
  - Distant rumble undertone: brown noise (`leak=0.996`) low-passed at `115 Hz`.
  - Scattered droplet impacts: 28 drops/s across `900–3200 Hz` with randomized stereo pan and slight pitch rise.
  - Periodic LFO swells locked to 14 s / 7 s / 3.5 s for smooth loop wrapping.

### 2. Thunder One-Shots
- **`assets/sfx/thunder-1.mp3`** (4.5 s):
  - Crisp distant lightning crack (`280–4200 Hz` pink noise bursts at `0.08 s` and `0.24 s`), cascading mid-low cracks (`190 Hz` bandpass, `Q=0.9`), and rolling sub-bass decay (`<95 Hz` brown noise).
  - Stereo canyon echo taps at `0.19 s`, `0.41 s`, and `0.73 s` with cross-channel reflections and clean `0.35 s` tail fade.
- **`assets/sfx/thunder-2.mp3`** (5.5 s):
  - Deeper mountain-valley roll built on undulating sub-bass (`<88 Hz` brown noise) and warm low-mid body (`118–125 Hz` bandpass, `Q=0.75`) with gentle upper air (`240–1600 Hz`).
  - Five overlapping valley swell envelopes across `0.12–3.45 s` with subtle stereo phase wobble and wider echo taps (`0.28 s`, `0.61 s`, `1.04 s`).

### 3. Storm Footsteps
- **`assets/sfx/step-storm-1.mp3` & `step-storm-2.mp3`** (0.35 s each):
  - Soft wet heel thud (`<240 Hz` brown noise), granular wet gravel crunch (`1350–1600 Hz` bandpass, `Q=1.3`), and splashy water spray (`2200–6800 Hz`).
  - Slight stereo pan alternation (`0.44` vs `0.56`), distinct splash decay (`75 ms` vs `88 ms`), and subtle trailing water droplets (`1100–3400 Hz`).

### 4. Ambient Biome Beds (13 s seamless loops, 2.0 s crossfade)
- **`storm-{dawn,sunset,night}.mp3`**:
  - Brooding storm wind (`Q=3.0` sweeping bandpass) + rain-drenched cliff air + brown-noise sub floor + sparse cliff rain droplets.
  - Dawn: brighter air (`240–4400 Hz`, 12 drops/s, lighter sub).
  - Sunset: warmer mid focus (`190–3500 Hz`, 9 drops/s, balanced sub).
  - Night: heavier/deeper (`140–2700 Hz`, 9 drops/s, deeper `0.62` sub weight).
- **`ruins-{dawn,sunset,night}.mp3`**:
  - Hollow overcast drizzle (`320–3800/3100/2400 Hz`) + dual resonant stone-archway modes (`Q=6.5` / `Q=7.5` bandpass) + stone puddle drips (`5.5 drops/s`, `750–2100 Hz`) + stereo stone echo taps (`0.14 s`, `0.29 s`).
- **`gale-{dawn,sunset,night}.mp3`**:
  - High-altitude mountain air rush + dual narrow whistling ridge harmonics (`Q=8.0` and `Q=10.5` sweeping modulated bandpass filters) + slow sweeping stereo gust panning (`13 s` period) + warm brown-noise ridge floor.
  - Dawn: highest whistle center (`480 / 860 Hz`, air up to `4600 Hz`).
  - Sunset: mid-altitude sweep (`410 / 740 Hz`, air up to `3800 Hz`).
  - Night: lower brooding ridge howl (`330 / 610 Hz`, air up to `3100 Hz`).

## Notes for Integration
- All ambient loops and `weather/storm.mp3` are designed to loop seamlessly with no leading/trailing silence clicks (equal-power 2.0 s crossfade).
- Loudness is intentionally gentle and warm (no harsh clipping, generous headroom) to match the existing Peaceful Walk mix and remain comfortable during extended sessions.
