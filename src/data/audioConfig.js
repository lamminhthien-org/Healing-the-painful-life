/* ---------- Scene Audio Player Config (Real Free Tracks & SFX) ---------- */
import { getBuildId } from '../lib/cacheReset.js';

export const AUDIO_VER = getBuildId();
export const AUDIO_FADE_MS = 1400;
export const AUDIO_TRACKS = {
  'meadow-dawn': { title: 'Morning', artist: 'Kevin MacLeod', src: `assets/audio/meadow-dawn.mp3?v=${AUDIO_VER}` },
  'meadow-sunset': { title: 'Almost Bliss', artist: 'Kevin MacLeod', src: `assets/audio/meadow-sunset.mp3?v=${AUDIO_VER}` },
  'meadow-night': { title: 'Midsummer Sky', artist: 'Kevin MacLeod', src: `assets/audio/meadow-night.mp3?v=${AUDIO_VER}` },
  'desert-dawn': { title: 'Equatorial Complex', artist: 'Kevin MacLeod', src: `assets/audio/desert-dawn.mp3?v=${AUDIO_VER}` },
  'desert-sunset': { title: 'Slow Heat', artist: 'Kevin MacLeod', src: `assets/audio/desert-sunset.mp3?v=${AUDIO_VER}` },
  'desert-night': { title: 'Silver Blue Light', artist: 'Kevin MacLeod', src: `assets/audio/desert-night.mp3?v=${AUDIO_VER}` },
  'snow-dawn': { title: 'Canon in D for Two Harps', artist: 'Kevin MacLeod', src: `assets/audio/snow-dawn.mp3?v=${AUDIO_VER}` },
  'snow-sunset': { title: 'Frozen Star', artist: 'Kevin MacLeod', src: `assets/audio/snow-sunset.mp3?v=${AUDIO_VER}` },
  'snow-night': { title: 'Winter Chimes', artist: 'Kevin MacLeod', src: `assets/audio/snow-night.mp3?v=${AUDIO_VER}` },
  'autumn-dawn': { title: 'Autumn Day', artist: 'Kevin MacLeod', src: `assets/audio/autumn-dawn.mp3?v=${AUDIO_VER}` },
  'autumn-sunset': { title: 'Evening', artist: 'Kevin MacLeod', src: `assets/audio/autumn-sunset.mp3?v=${AUDIO_VER}` },
  'autumn-night': { title: 'Clear Air', artist: 'Kevin MacLeod', src: `assets/audio/autumn-night.mp3?v=${AUDIO_VER}` },
  'forest-dawn': { title: 'Enchanted Journey', artist: 'Kevin MacLeod', src: `assets/audio/forest-dawn.mp3?v=${AUDIO_VER}` },
  'forest-sunset': { title: 'Ascending the Vale', artist: 'Kevin MacLeod', src: `assets/audio/forest-sunset.mp3?v=${AUDIO_VER}` },
  'forest-night': { title: 'Bathed in the Light', artist: 'Kevin MacLeod', src: `assets/audio/forest-night.mp3?v=${AUDIO_VER}` },
  'coast-dawn': { title: 'Water Droplets on the River', artist: 'Kevin MacLeod', src: `assets/audio/coast-dawn.mp3?v=${AUDIO_VER}` },
  'coast-sunset': { title: 'Water Lily', artist: 'Kevin MacLeod', src: `assets/audio/coast-sunset.mp3?v=${AUDIO_VER}` },
  'coast-night': { title: 'Sapphire Isle', artist: 'Kevin MacLeod', src: `assets/audio/coast-night.mp3?v=${AUDIO_VER}` },
  'asia-dawn': { title: 'Finding Movement', artist: 'Kevin MacLeod', src: `assets/audio/asia-dawn.mp3?v=${AUDIO_VER}` },
  'asia-sunset': { title: 'Ishikari Lore', artist: 'Kevin MacLeod', src: `assets/audio/asia-sunset.mp3?v=${AUDIO_VER}` },
  'asia-night': { title: 'Ripples', artist: 'Kevin MacLeod', src: `assets/audio/asia-night.mp3?v=${AUDIO_VER}` },
  'halong-dawn': { title: 'Water Droplets on the River', artist: 'Kevin MacLeod', src: `assets/audio/coast-dawn.mp3?v=${AUDIO_VER}` },
  'halong-sunset': { title: 'Water Lily', artist: 'Kevin MacLeod', src: `assets/audio/coast-sunset.mp3?v=${AUDIO_VER}` },
  'halong-night': { title: 'Sapphire Isle', artist: 'Kevin MacLeod', src: `assets/audio/coast-night.mp3?v=${AUDIO_VER}` },
  'hoian-dawn': { title: 'Finding Movement', artist: 'Kevin MacLeod', src: `assets/audio/asia-dawn.mp3?v=${AUDIO_VER}` },
  'hoian-sunset': { title: 'Ishikari Lore', artist: 'Kevin MacLeod', src: `assets/audio/asia-sunset.mp3?v=${AUDIO_VER}` },
  'hoian-night': { title: 'Ripples', artist: 'Kevin MacLeod', src: `assets/audio/asia-night.mp3?v=${AUDIO_VER}` },
  'hanoi-dawn': { title: 'Morning', artist: 'Kevin MacLeod', src: `assets/audio/meadow-dawn.mp3?v=${AUDIO_VER}` },
  'hanoi-sunset': { title: 'Autumn Day', artist: 'Kevin MacLeod', src: `assets/audio/autumn-dawn.mp3?v=${AUDIO_VER}` },
  'hanoi-night': { title: 'Clear Air', artist: 'Kevin MacLeod', src: `assets/audio/autumn-night.mp3?v=${AUDIO_VER}` },
  'sapa-dawn': { title: 'Enchanted Journey', artist: 'Kevin MacLeod', src: `assets/audio/forest-dawn.mp3?v=${AUDIO_VER}` },
  'sapa-sunset': { title: 'Ascending the Vale', artist: 'Kevin MacLeod', src: `assets/audio/forest-sunset.mp3?v=${AUDIO_VER}` },
  'sapa-night': { title: 'Bathed in the Light', artist: 'Kevin MacLeod', src: `assets/audio/forest-night.mp3?v=${AUDIO_VER}` },
};

export const PLAYLIST_KEYS = (() => {
  const seenSrc = new Set();
  const keys = [];
  for (const [key, track] of Object.entries(AUDIO_TRACKS)) {
    if (!track || seenSrc.has(track.src)) continue;
    seenSrc.add(track.src);
    keys.push(key);
  }
  return keys;
})();

export const AMB_TRACK_ALIASES = {
  'halong-dawn': 'coast-dawn',
  'halong-sunset': 'coast-sunset',
  'halong-night': 'coast-night',
  'hoian-dawn': 'asia-dawn',
  'hoian-sunset': 'asia-sunset',
  'hoian-night': 'asia-night',
  'hanoi-dawn': 'meadow-dawn',
  'hanoi-sunset': 'autumn-sunset',
  'hanoi-night': 'autumn-night',
  'sapa-dawn': 'forest-dawn',
  'sapa-sunset': 'forest-sunset',
  'sapa-night': 'forest-night',
};

export const AUDIO_VOLUME_STORAGE_KEY = 'peacefulWalkAudioVolumes';

export function readSavedAudioVolumes() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(AUDIO_VOLUME_STORAGE_KEY) || 'null');
    const normalize = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) / 100 : fallback;
    return {
      music: normalize(saved?.music, 0.45),
      amb: normalize(saved?.amb, 0.70),
      sfx: normalize(saved?.sfx, 0.50),
    };
  } catch (_) {
    return { music: 0.45, amb: 0.70, sfx: 0.50 };
  }
}

export function saveAudioVolumes(musicVolume, sfxVolume, ambVolume = 0.70) {
  try {
    window.localStorage.setItem(AUDIO_VOLUME_STORAGE_KEY, JSON.stringify({
      music: Math.round(musicVolume * 100),
      amb: Math.round(ambVolume * 100),
      sfx: Math.round(sfxVolume * 100),
    }));
  } catch (_) {
    // Audio controls remain usable when storage is unavailable.
  }
}

export const SFX_OPTIONS_STORAGE_KEY = 'peacefulWalkSfxOptions';
export const CHIME_STYLES = ['auto', 'soft', 'windchime', 'harp', 'water', 'dawn', 'sunset', 'night'];
export const DEFAULT_SFX_OPTIONS = {
  chime: true,
  steps: true,
  voice: true,
  thorn: true,
  breeze: true,
  wildlife: true,
  chimeStyle: 'auto',
};

export function readSavedSfxOptions() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SFX_OPTIONS_STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return { ...DEFAULT_SFX_OPTIONS };
    const chimeStyle = CHIME_STYLES.includes(saved.chimeStyle) ? saved.chimeStyle : DEFAULT_SFX_OPTIONS.chimeStyle;
    return {
      chime: typeof saved.chime === 'boolean' ? saved.chime : DEFAULT_SFX_OPTIONS.chime,
      steps: typeof saved.steps === 'boolean' ? saved.steps : DEFAULT_SFX_OPTIONS.steps,
      voice: typeof saved.voice === 'boolean' ? saved.voice : DEFAULT_SFX_OPTIONS.voice,
      thorn: typeof saved.thorn === 'boolean' ? saved.thorn : DEFAULT_SFX_OPTIONS.thorn,
      breeze: typeof saved.breeze === 'boolean' ? saved.breeze : DEFAULT_SFX_OPTIONS.breeze,
      wildlife: typeof saved.wildlife === 'boolean' ? saved.wildlife : DEFAULT_SFX_OPTIONS.wildlife,
      chimeStyle,
    };
  } catch (_) {
    return { ...DEFAULT_SFX_OPTIONS };
  }
}

export function saveSfxOptions(options) {
  try {
    const normalized = {
      chime: Boolean(options?.chime),
      steps: Boolean(options?.steps),
      voice: Boolean(options?.voice),
      thorn: Boolean(options?.thorn),
      breeze: Boolean(options?.breeze),
      wildlife: Boolean(options?.wildlife),
      chimeStyle: CHIME_STYLES.includes(options?.chimeStyle) ? options.chimeStyle : DEFAULT_SFX_OPTIONS.chimeStyle,
    };
    window.localStorage.setItem(SFX_OPTIONS_STORAGE_KEY, JSON.stringify(normalized));
  } catch (_) {
    // Audio options remain usable when storage is unavailable.
  }
}

export const SFX_VER = getBuildId();
export const TIME_SFX_PROFILE = {
  dawn: { rate: 1.04, ambVol: 0.38, stepVol: 0.30, voiceVol: 0.24, chimeVol: 0.28 },
  sunset: { rate: 0.98, ambVol: 0.44, stepVol: 0.28, voiceVol: 0.22, chimeVol: 0.25 },
  night: { rate: 0.92, ambVol: 0.34, stepVol: 0.20, voiceVol: 0.18, chimeVol: 0.22 },
};
export const BIOME_STEP_FILES = {
  meadow: [`assets/sfx/step-meadow-1.mp3?v=${SFX_VER}`, `assets/sfx/step-meadow-2.mp3?v=${SFX_VER}`],
  desert: [`assets/sfx/step-desert-1.mp3?v=${SFX_VER}`, `assets/sfx/step-desert-2.mp3?v=${SFX_VER}`],
  snow: [`assets/sfx/step-snow-1.mp3?v=${SFX_VER}`, `assets/sfx/step-snow-2.mp3?v=${SFX_VER}`],
  autumn: [`assets/sfx/step-autumn-1.mp3?v=${SFX_VER}`, `assets/sfx/step-autumn-2.mp3?v=${SFX_VER}`],
  forest: [`assets/sfx/step-forest-1.mp3?v=${SFX_VER}`, `assets/sfx/step-forest-2.mp3?v=${SFX_VER}`],
  coast: [`assets/sfx/step-coast-1.mp3?v=${SFX_VER}`, `assets/sfx/step-coast-2.mp3?v=${SFX_VER}`],
  asia: [`assets/sfx/step-asia-1.mp3?v=${SFX_VER}`, `assets/sfx/step-asia-2.mp3?v=${SFX_VER}`],
  halong: [`assets/sfx/step-coast-1.mp3?v=${SFX_VER}`, `assets/sfx/step-coast-2.mp3?v=${SFX_VER}`],
  hoian: [`assets/sfx/step-asia-1.mp3?v=${SFX_VER}`, `assets/sfx/step-asia-2.mp3?v=${SFX_VER}`],
  hanoi: [`assets/sfx/step-meadow-1.mp3?v=${SFX_VER}`, `assets/sfx/step-meadow-2.mp3?v=${SFX_VER}`],
  sapa: [`assets/sfx/step-forest-1.mp3?v=${SFX_VER}`, `assets/sfx/step-forest-2.mp3?v=${SFX_VER}`],
};
export const WEATHER_AUDIO_FILES = {
  rain: `assets/sfx/weather/rain.mp3?v=${SFX_VER}`,
  windy: `assets/sfx/weather/wind.mp3?v=${SFX_VER}`,
  mist: `assets/sfx/weather/mist.mp3?v=${SFX_VER}`,
};
export const TRANSITION_BREEZE_FILE = `assets/sfx/transition-breeze.mp3?v=${SFX_VER}`;
export const REST_CHIME_FILE = `assets/sfx/rest-chime.mp3?v=${SFX_VER}`;
export const WILDLIFE_FILES = {
  owl: `assets/sfx/wildlife-owl.mp3?v=${SFX_VER}`,
  bamboo: `assets/sfx/wildlife-bamboo.mp3?v=${SFX_VER}`,
  wave: `assets/sfx/wildlife-wave.mp3?v=${SFX_VER}`,
};
export const JUMP_FILES = [
  `assets/sfx/jump-1.mp3?v=${SFX_VER}`,
  `assets/sfx/jump-2.mp3?v=${SFX_VER}`,
];
export const LAND_FILE = `assets/sfx/land.mp3?v=${SFX_VER}`;
export const THORN_FILE = `assets/sfx/thorn.mp3?v=${SFX_VER}`;
export const VOICE_BY_TIME = {
  dawn: `assets/sfx/voice-dawn.mp3?v=${SFX_VER}`,
  sunset: `assets/sfx/voice-sunset.mp3?v=${SFX_VER}`,
  night: `assets/sfx/voice-night.mp3?v=${SFX_VER}`,
};
export const CHIME_BY_TIME = {
  dawn: `assets/sfx/chime-dawn.mp3?v=${SFX_VER}`,
  sunset: `assets/sfx/chime-sunset.mp3?v=${SFX_VER}`,
  night: `assets/sfx/chime-night.mp3?v=${SFX_VER}`,
};
