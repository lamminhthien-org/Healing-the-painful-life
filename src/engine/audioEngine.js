import { REDUCED_MOTION } from '../data/constants.js';
import {
  AUDIO_FADE_MS,
  AUDIO_TRACKS,
  AMB_TRACK_ALIASES,
  SFX_VER,
  TIME_SFX_PROFILE,
  BIOME_STEP_FILES,
  WEATHER_AUDIO_FILES,
  THUNDER_FILES,
  TRANSITION_BREEZE_FILE,
  REST_CHIME_FILE,
  WILDLIFE_FILES,
  JUMP_FILES,
  LAND_FILE,
  THORN_FILE,
  VOICE_BY_TIME,
  CHIME_BY_TIME,
  readSavedAudioVolumes,
  saveAudioVolumes as persistAudioVolumes,
} from '../data/audioConfig.js';

export function createAudioEngine({
  getBiome,
  getWeather,
  getTime,
  isAutoWalk,
  getBiomeLabel,
  getTimeLabel,
  onAutoTrackEnded,
  sceneLabelEl,
  trackTitleEl,
  trackMetaEl,
}) {
  const savedAudioVolumes = readSavedAudioVolumes();

  const audio = {
    unlocked: false,
    muted: false,
    volume: savedAudioVolumes.music,
    ambVolume: savedAudioVolumes.amb,
    sfxVolume: savedAudioVolumes.sfx,
    currentKey: null,
    currentWeatherKey: null,
    activeDeck: null,
    activeAmbDeck: null,
    activeWeatherDeck: null,
    fadeRaf: null,
    wildlifeTimer: 16,
    stepIdx: 0,
    lastStepMs: 0,
    lastVoiceMs: 0,
    lastJumpMs: 0,
    sfxCache: new Map(),
  };

  function saveAudioVolumes() {
    persistAudioVolumes(audio.volume, audio.sfxVolume, audio.ambVolume);
  }

  function getTimeProfile() {
    return TIME_SFX_PROFILE[getTime()] || TIME_SFX_PROFILE.dawn;
  }

  function getAmbSrc(key) {
    const resolved = AMB_TRACK_ALIASES[key] || key;
    return `assets/sfx/amb/${resolved}.mp3?v=${SFX_VER}`;
  }

  function playOneShot(src, baseVol = 0.25, rate = 1.0) {
    if (!audio.unlocked || audio.muted || audio.sfxVolume <= 0) return;
    let pool = audio.sfxCache.get(src);
    if (!pool) {
      pool = [new Audio(src), new Audio(src)];
      pool.forEach((a) => { a.preload = 'auto'; });
      audio.sfxCache.set(src, pool);
    }
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.currentTime = 0;
      el.playbackRate = rate;
      el.volume = Math.max(0, Math.min(1, baseVol * audio.sfxVolume));
      el.play().catch(() => {});
    } catch (_) {
      // Ignore autoplay / rapid retrigger issues silently
    }
  }

  function playStepSfx(isJog = false) {
    const now = performance.now();
    const minGap = isJog ? 190 : 280;
    if (now - audio.lastStepMs < minGap) return;
    audio.lastStepMs = now;
    const files = BIOME_STEP_FILES[getBiome()] || BIOME_STEP_FILES.meadow;
    const src = files[audio.stepIdx % files.length];
    audio.stepIdx += 1;
    const prof = getTimeProfile();
    const jitter = 0.96 + Math.random() * 0.08;
    playOneShot(src, prof.stepVol * (isJog ? 1.15 : 0.95), prof.rate * jitter);
  }

  function playJumpSfx() {
    const now = performance.now();
    if (now - audio.lastJumpMs < 220) return;
    audio.lastJumpMs = now;
    const src = JUMP_FILES[Math.floor(Math.random() * JUMP_FILES.length)];
    const prof = getTimeProfile();
    playOneShot(src, 0.24, prof.rate);
  }

  function playLandSfx() {
    const prof = getTimeProfile();
    playOneShot(LAND_FILE, 0.22, prof.rate);
    const files = BIOME_STEP_FILES[getBiome()] || BIOME_STEP_FILES.meadow;
    playOneShot(files[0], prof.stepVol * 0.85, prof.rate * 0.94);
  }

  function playVoiceSfx() {
    const now = performance.now();
    if (now - audio.lastVoiceMs < 900) return;
    audio.lastVoiceMs = now;
    const time = getTime();
    const prof = getTimeProfile();
    playOneShot(VOICE_BY_TIME[time] || VOICE_BY_TIME.dawn, prof.voiceVol, prof.rate);
  }

  function playThornSfx() {
    const prof = getTimeProfile();
    playOneShot(THORN_FILE, 0.26, prof.rate);
  }

  function playChimeSfx() {
    const time = getTime();
    const prof = getTimeProfile();
    playOneShot(CHIME_BY_TIME[time] || CHIME_BY_TIME.dawn, prof.chimeVol, prof.rate);
  }

  let thunderIdx = 0;
  function playThunderSfx() {
    const src = THUNDER_FILES[thunderIdx % THUNDER_FILES.length];
    thunderIdx += 1;
    const rate = 0.94 + Math.random() * 0.12;
    playOneShot(src, 0.56, rate);
  }

  function getSceneTrackKey(biome = getBiome(), time = getTime()) {
    const candidate = `${biome}-${time}`;
    return AUDIO_TRACKS[candidate] ? candidate : 'meadow-dawn';
  }

  function updateAudioMeta(key = getSceneTrackKey()) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    if (sceneLabelEl) {
      sceneLabelEl.textContent = `${getBiomeLabel(getBiome())} · ${getTimeLabel(getTime())}`;
    }
    if (trackTitleEl) {
      trackTitleEl.textContent = track.title;
    }
    if (trackMetaEl) {
      trackMetaEl.textContent = `${track.artist} · CC BY 4.0`;
    }
  }

  function createAudioDeck(src, { loop = true } = {}) {
    const el = new Audio(src);
    el.loop = loop;
    el.preload = 'auto';
    el.volume = 0;
    return el;
  }

  function attachMusicDeckEndHandler(deck) {
    deck.addEventListener('ended', () => {
      if (deck !== audio.activeDeck) return;
      onAutoTrackEnded();
    });
  }

  function cancelAudioFade() {
    if (audio.fadeRaf !== null) {
      cancelAnimationFrame(audio.fadeRaf);
      audio.fadeRaf = null;
    }
  }

  function targetMusicVolume() {
    return audio.muted ? 0 : Math.max(0, Math.min(1, audio.volume));
  }

  function targetAmbVolume() {
    if (audio.muted) return 0;
    const prof = getTimeProfile();
    return Math.max(0, Math.min(1, prof.ambVol * audio.ambVolume));
  }

  function targetWeatherVolume() {
    if (audio.muted) return 0;
    const w = getWeather();
    const base = w === 'storm' ? 0.68 : w === 'rain' ? 0.56 : w === 'windy' ? 0.48 : w === 'mist' ? 0.34 : 0;
    return Math.max(0, Math.min(1, base * audio.ambVolume));
  }

  function syncWeatherAudio() {
    const w = getWeather();
    const src = WEATHER_AUDIO_FILES[w] || null;
    if (audio.currentWeatherKey === (src ? w : null)) {
      if (audio.activeWeatherDeck) {
        audio.activeWeatherDeck.volume = targetWeatherVolume();
        if (audio.unlocked && !audio.muted && audio.activeWeatherDeck.paused) {
          audio.activeWeatherDeck.play().catch(() => {});
        }
      }
      return;
    }
    if (audio.activeWeatherDeck) {
      audio.activeWeatherDeck.pause();
      audio.activeWeatherDeck.src = '';
      audio.activeWeatherDeck = null;
    }
    audio.currentWeatherKey = src ? w : null;
    if (!src) return;
    const deck = createAudioDeck(src);
    deck.volume = targetWeatherVolume();
    audio.activeWeatherDeck = deck;
    if (audio.unlocked && !audio.muted) {
      deck.play().catch(() => {});
    }
  }

  function playTransitionBreezeSfx() {
    playOneShot(TRANSITION_BREEZE_FILE, 0.24, 1.0);
  }

  function playRestChimeSfx() {
    playOneShot(REST_CHIME_FILE, 0.22, getTimeProfile().rate);
  }

  function playBreathCueSfx(phaseKey) {
    if (!audio.unlocked || audio.muted) return;
    const cueBase = Math.max(0.18, audio.sfxVolume);
    const prof = getTimeProfile();
    const src =
      phaseKey === 'breathInhale'
        ? CHIME_BY_TIME[getTime()] || CHIME_BY_TIME.dawn
        : phaseKey === 'breathHold'
          ? REST_CHIME_FILE
          : TRANSITION_BREEZE_FILE;
    const rate =
      phaseKey === 'breathInhale'
        ? Math.min(1.06, prof.rate * 1.02)
        : phaseKey === 'breathHold'
          ? 0.94
          : 0.9;
    const vol = phaseKey === 'breathExhale' ? 0.16 * cueBase : 0.18 * cueBase;
    let pool = audio.sfxCache.get(src);
    if (!pool) {
      pool = [new Audio(src), new Audio(src)];
      pool.forEach((a) => { a.preload = 'auto'; });
      audio.sfxCache.set(src, pool);
    }
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.currentTime = 0;
      el.playbackRate = rate;
      el.volume = Math.max(0, Math.min(1, vol));
      el.play().catch(() => {});
    } catch (_) {
      // Ignore autoplay issues silently
    }
  }

  function maybePlayWildlifeCue(dt) {
    if (!audio.unlocked || audio.muted || audio.ambVolume <= 0) return;
    audio.wildlifeTimer -= dt;
    if (audio.wildlifeTimer > 0) return;
    audio.wildlifeTimer = 18 + Math.random() * 14;
    const biome = getBiome();
    const time = getTime();
    if (biome === 'coast' || biome === 'halong') {
      playOneShot(WILDLIFE_FILES.wave, 0.26, 0.96 + Math.random() * 0.08);
    } else if (biome === 'asia' || biome === 'hoian') {
      playOneShot(WILDLIFE_FILES.bamboo, 0.22, 0.97 + Math.random() * 0.06);
    } else if (time === 'night' && (biome === 'forest' || biome === 'snow' || biome === 'autumn' || biome === 'sapa')) {
      playOneShot(WILDLIFE_FILES.owl, 0.20, 0.96 + Math.random() * 0.08);
    }
  }

  function applyAudioVolume() {
    cancelAudioFade();
    if (audio.activeDeck) {
      audio.activeDeck.volume = targetMusicVolume();
    }
    if (audio.activeAmbDeck) {
      audio.activeAmbDeck.volume = targetAmbVolume();
    }
    if (audio.activeWeatherDeck) {
      audio.activeWeatherDeck.volume = targetWeatherVolume();
    }
  }

  function crossfadeToTrack(key) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    updateAudioMeta(key);

    if (audio.currentKey === key && audio.activeDeck) {
      if (audio.unlocked && !audio.muted) {
        if (audio.activeDeck.paused) audio.activeDeck.play().catch(() => {});
        if (audio.activeAmbDeck && audio.activeAmbDeck.paused) audio.activeAmbDeck.play().catch(() => {});
      }
      return;
    }

    const oldDeck = audio.activeDeck;
    const oldAmb = audio.activeAmbDeck;
    const newDeck = createAudioDeck(track.src, { loop: !isAutoWalk() });
    attachMusicDeckEndHandler(newDeck);
    const newAmb = createAudioDeck(getAmbSrc(key));
    audio.currentKey = key;
    audio.activeDeck = newDeck;
    audio.activeAmbDeck = newAmb;

    if (!audio.unlocked) return;

    const goal = targetMusicVolume();
    const ambGoal = targetAmbVolume();
    const startOldVol = oldDeck ? oldDeck.volume : 0;
    const startOldAmb = oldAmb ? oldAmb.volume : 0;

    if (!audio.muted) {
      newDeck.play().catch(() => {});
      newAmb.play().catch(() => {});
    }

    if (REDUCED_MOTION || (!oldDeck && !oldAmb)) {
      newDeck.volume = goal;
      newAmb.volume = ambGoal;
      if (oldDeck) { oldDeck.pause(); oldDeck.src = ''; }
      if (oldAmb) { oldAmb.pause(); oldAmb.src = ''; }
      return;
    }

    cancelAudioFade();
    const startTs = performance.now();
    const step = (now) => {
      const p = Math.max(0, Math.min(1, (now - startTs) / AUDIO_FADE_MS));
      const currentGoal = targetMusicVolume();
      const currentAmbGoal = targetAmbVolume();
      newDeck.volume = Math.max(0, Math.min(1, currentGoal * p));
      newAmb.volume = Math.max(0, Math.min(1, currentAmbGoal * p));
      if (oldDeck) oldDeck.volume = Math.max(0, Math.min(1, startOldVol * (1 - p)));
      if (oldAmb) oldAmb.volume = Math.max(0, Math.min(1, startOldAmb * (1 - p)));
      if (p < 1) {
        audio.fadeRaf = requestAnimationFrame(step);
      } else {
        audio.fadeRaf = null;
        if (oldDeck) { oldDeck.pause(); oldDeck.src = ''; }
        if (oldAmb) { oldAmb.pause(); oldAmb.src = ''; }
        newDeck.volume = currentGoal;
        newAmb.volume = currentAmbGoal;
      }
    };
    audio.fadeRaf = requestAnimationFrame(step);
  }

  function syncAudioTrack() {
    crossfadeToTrack(getSceneTrackKey());
  }

  function syncMusicLoopMode() {
    if (audio.activeDeck) {
      audio.activeDeck.loop = !isAutoWalk();
    }
  }

  function ensureAudio() {
    if (!audio.unlocked) {
      audio.unlocked = true;
    }
    const key = getSceneTrackKey();
    updateAudioMeta(key);
    if (!audio.activeDeck || audio.currentKey !== key) {
      crossfadeToTrack(key);
      return;
    }
    if (!audio.muted) {
      audio.activeDeck.volume = targetMusicVolume();
      if (audio.activeDeck.paused) {
        audio.activeDeck.play().catch(() => {});
      }
      if (audio.activeAmbDeck) {
        audio.activeAmbDeck.volume = targetAmbVolume();
        if (audio.activeAmbDeck.paused) {
          audio.activeAmbDeck.play().catch(() => {});
        }
      }
      syncWeatherAudio();
    }
  }

  return {
    audio,
    playStepSfx,
    playJumpSfx,
    playLandSfx,
    playVoiceSfx,
    playThornSfx,
    playChimeSfx,
    playThunderSfx,
    playTransitionBreezeSfx,
    playRestChimeSfx,
    playBreathCueSfx,
    maybePlayWildlifeCue,
    syncWeatherAudio,
    applyAudioVolume,
    syncAudioTrack,
    ensureAudio,
    updateAudioMeta,
    saveAudioVolumes,
    syncMusicLoopMode,
  };
}
