(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});

  /* ---------- Simulation & UI Constants ---------- */
  const WORLD_WIDTH = 3600;
  const WALK_SPEED = 195;
  const JOG_SPEED = 320;
  const AUTO_WALK_SPEED = 118;
  const AUTO_BIOME_INTERVAL = 45;
  const AUTO_BIOME_FADE_IN_MS = 900;
  const AUTO_BIOME_HOLD_MS = 180;
  const TIME_CROSSFADE_MS = 2200;
  const JUMP_VELOCITY = 545;
  const GRAVITY = 1350;
  const SIGN_TRIGGER_DIST = 148;
  const NPC_TRIGGER_DIST = 156;
  const CRITTER_TRIGGER_DIST = 128;
  const STAR_RESPAWN_MS = 12000;
  const MAX_DT = 0.05;
  const PLAYER_HALF_W = 18;
  const BUBBLE_DURATION_MS = 4600;
  const GLOBAL_BUBBLE_COOLDOWN_MS = 14000;
  const GLOBAL_BUBBLE_MIN_DIST = 560;
  const AMBIENT_WHISPER_MIN = 38;
  const AMBIENT_WHISPER_MAX = 55;

  const REDUCED_MOTION = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const CRITTER_FRAMES = {
    snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
    bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
    frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
  };

  const BIOME_KEYS = ['meadow', 'desert', 'snow', 'autumn', 'forest', 'coast', 'asia', 'storm', 'ruins', 'gale'];
  const STORM_BIOMES = new Set(['storm', 'ruins', 'gale']);
  const BIOME_SIGNATURE_WEATHER = {
    storm: 'storm',
    ruins: 'rain',
    gale: 'storm',
  };
  const TIME_KEYS = ['dawn', 'sunset', 'night'];
  const WEATHER_KEYS = ['clear', 'rain', 'windy', 'mist', 'storm'];
  const EMOTION_KEYS = ['calm', 'happy', 'sad', 'angry', 'crying'];
  const EMOTION_ICONS = {
    calm: '😌',
    happy: '😊',
    sad: '😔',
    angry: '😠',
    crying: '😢',
  };

  const LANG_STORAGE_KEY = 'calm_world_lang';

  const BREATH_PATTERNS = {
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

  Object.assign(CW, {
    WORLD_WIDTH,
    WALK_SPEED,
    JOG_SPEED,
    AUTO_WALK_SPEED,
    AUTO_BIOME_INTERVAL,
    AUTO_BIOME_FADE_IN_MS,
    AUTO_BIOME_HOLD_MS,
    TIME_CROSSFADE_MS,
    JUMP_VELOCITY,
    GRAVITY,
    SIGN_TRIGGER_DIST,
    NPC_TRIGGER_DIST,
    CRITTER_TRIGGER_DIST,
    STAR_RESPAWN_MS,
    MAX_DT,
    PLAYER_HALF_W,
    BUBBLE_DURATION_MS,
    GLOBAL_BUBBLE_COOLDOWN_MS,
    GLOBAL_BUBBLE_MIN_DIST,
    AMBIENT_WHISPER_MIN,
    AMBIENT_WHISPER_MAX,
    REDUCED_MOTION,
    CRITTER_FRAMES,
    BIOME_KEYS,
    STORM_BIOMES,
    BIOME_SIGNATURE_WEATHER,
    TIME_KEYS,
    WEATHER_KEYS,
    EMOTION_KEYS,
    EMOTION_ICONS,
    LANG_STORAGE_KEY,
    BREATH_PATTERNS,
  });
})();
