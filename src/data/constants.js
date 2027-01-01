/* ---------- Simulation & UI Constants ---------- */
export const WORLD_WIDTH = 3600;
export const WALK_SPEED = 195;
export const JOG_SPEED = 320;
export const AUTO_WALK_SPEED = 118;
export const AUTO_BIOME_INTERVAL = 45;
export const AUTO_BIOME_FADE_IN_MS = 900;
export const AUTO_BIOME_HOLD_MS = 180;
export const TIME_CROSSFADE_MS = 2200;
export const JUMP_VELOCITY = 545;
export const GRAVITY = 1350;
export const SIGN_TRIGGER_DIST = 148;
export const NPC_TRIGGER_DIST = 156;
export const CRITTER_TRIGGER_DIST = 128;
export const STAR_RESPAWN_MS = 12000;
export const MAX_DT = 0.05;
export const PLAYER_HALF_W = 18;
export const BUBBLE_DURATION_MS = 4600;
export const GLOBAL_BUBBLE_COOLDOWN_MS = 14000;
export const GLOBAL_BUBBLE_MIN_DIST = 560;
export const AMBIENT_WHISPER_MIN = 38;
export const AMBIENT_WHISPER_MAX = 55;

export const REDUCED_MOTION = Boolean(
  typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
);

export const CRITTER_FRAMES = {
  snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
  bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
  frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
};

export const BIOME_KEYS = ['meadow', 'desert', 'snow', 'autumn', 'forest', 'coast', 'asia', 'halong', 'hoian', 'hanoi', 'sapa', 'storm', 'ruins', 'gale'];
export const STORM_BIOMES = new Set(['storm', 'ruins', 'gale']);
export const BIOME_SIGNATURE_WEATHER = {
  storm: 'storm',
  ruins: 'rain',
  gale: 'storm',
};
export const TIME_KEYS = ['dawn', 'sunset', 'night'];
export const WEATHER_KEYS = ['clear', 'rain', 'windy', 'mist', 'storm'];
export const EMOTION_KEYS = ['calm', 'happy', 'sad', 'angry', 'crying'];
export const EMOTION_ICONS = {
  calm: '😌',
  happy: '😊',
  sad: '😔',
  angry: '😠',
  crying: '😢',
};

export const LANG_STORAGE_KEY = 'calm_world_lang';

export const BREATH_PATTERNS = {
  '4-7-8': [
    { key: 'breathInhale', secs: 4, scale: 1.56 },
    { key: 'breathHold', secs: 7, scale: 1.56 },
    { key: 'breathExhale', secs: 8, scale: 1.0 },
  ],
  '4-4-6': [
    { key: 'breathInhale', secs: 4, scale: 1.56 },
    { key: 'breathHold', secs: 4, scale: 1.56 },
    { key: 'breathExhale', secs: 6, scale: 1.0 },
  ],
  '4-6': [
    { key: 'breathInhale', secs: 4, scale: 1.56 },
    { key: 'breathExhale', secs: 6, scale: 1.0 },
  ],
};
