import { REDUCED_MOTION } from '../data/constants.js';
import { playSynthChime } from './chimeSynth.js';
import {
  AUDIO_FADE_MS,
  AUDIO_TRACKS,
  PLAYLIST_KEYS,
  AMB_TRACK_ALIASES,
  SFX_VER,
  TIME_SFX_PROFILE,
  BIOME_STEP_FILES,
  WEATHER_AUDIO_FILES,
  TRANSITION_BREEZE_FILE,
  REST_CHIME_FILE,
  WILDLIFE_FILES,
  JUMP_FILES,
  LAND_FILE,
  THORN_FILE,
  VOICE_BY_TIME,
  CHIME_BY_TIME,
  CHIME_STYLES,
  readSavedAudioVolumes,
  saveAudioVolumes as persistAudioVolumes,
  readSavedSfxOptions,
  saveSfxOptions as persistSfxOptions,
} from '../data/audioConfig.js';

export function createAudioEngine({
  getBiome,
  getWeather,
  getTime,
  isAutoWalk,
  getBiomeLabel,
  getTimeLabel,
  onAutoTrackEnded,
  onTrackMetaChange,
  sceneLabelEl,
  trackTitleEl,
  trackMetaEl,
}) {
  const savedAudioVolumes = readSavedAudioVolumes();
  const savedSfxOptions = readSavedSfxOptions();

  function buildShuffledQueue(avoidFirstKey = null) {
    const arr = [...PLAYLIST_KEYS];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (avoidFirstKey && arr.length > 1 && arr[0] === avoidFirstKey) {
      const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
      [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
    }
    return arr;
  }

  const initialQueue = buildShuffledQueue();

  const audio = {
    unlocked: false,
    muted: false,
    volume: savedAudioVolumes.music,
    ambVolume: savedAudioVolumes.amb,
    sfxVolume: savedAudioVolumes.sfx,
    sfxOptions: savedSfxOptions,
    currentKey: initialQueue[0] || PLAYLIST_KEYS[0] || 'meadow-dawn',
    currentAmbKey: null,
    currentWeatherKey: null,
    shuffleQueue: initialQueue,
    queuePos: 0,
    activeDeck: null,
    activeAmbDeck: null,
    activeWeatherDeck: null,
    fadeRaf: null,
    fadeFlush: null,
    ambFadeRaf: null,
    mediaSessionBound: false,
    backgroundRecoveryBound: false,
    endedHandledDeck: null,
    endWatchdog: null,
    lastMediaRecoveryAt: 0,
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

  function saveSfxOptions() {
    persistSfxOptions(audio.sfxOptions);
  }

  function setSfxOption(key, value) {
    if (key === 'chimeStyle') {
      if (!CHIME_STYLES.includes(value)) return;
      audio.sfxOptions.chimeStyle = value;
    } else if (key in audio.sfxOptions) {
      audio.sfxOptions[key] = Boolean(value);
    } else {
      return;
    }
    saveSfxOptions();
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
    if (!audio.sfxOptions.steps) return;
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
    if (!audio.sfxOptions.steps) return;
    const now = performance.now();
    if (now - audio.lastJumpMs < 220) return;
    audio.lastJumpMs = now;
    const src = JUMP_FILES[Math.floor(Math.random() * JUMP_FILES.length)];
    const prof = getTimeProfile();
    playOneShot(src, 0.24, prof.rate);
  }

  function playLandSfx() {
    if (!audio.sfxOptions.steps) return;
    const prof = getTimeProfile();
    playOneShot(LAND_FILE, 0.22, prof.rate);
    const files = BIOME_STEP_FILES[getBiome()] || BIOME_STEP_FILES.meadow;
    playOneShot(files[0], prof.stepVol * 0.85, prof.rate * 0.94);
  }

  function playVoiceSfx() {
    if (!audio.sfxOptions.voice) return;
    const now = performance.now();
    if (now - audio.lastVoiceMs < 900) return;
    audio.lastVoiceMs = now;
    const time = getTime();
    const prof = getTimeProfile();
    playOneShot(VOICE_BY_TIME[time] || VOICE_BY_TIME.dawn, prof.voiceVol, prof.rate);
  }

  function playThornSfx() {
    if (!audio.sfxOptions.thorn) return;
    const prof = getTimeProfile();
    playOneShot(THORN_FILE, 0.26, prof.rate);
  }

  function playChimeSfx() {
    if (!audio.sfxOptions.chime || !audio.unlocked || audio.muted || audio.sfxVolume <= 0) return;
    const time = getTime();
    const prof = getTimeProfile();
    const style = audio.sfxOptions.chimeStyle || 'auto';
    if (style === 'windchime' || style === 'harp' || style === 'water') {
      playSynthChime(style, audio.sfxVolume * prof.chimeVol * 3.1);
      return;
    }
    if (style === 'soft') {
      playOneShot(REST_CHIME_FILE, prof.chimeVol * 0.65, Math.min(0.95, prof.rate * 0.92));
      return;
    }
    const targetTime = style === 'auto' ? time : style;
    playOneShot(CHIME_BY_TIME[targetTime] || CHIME_BY_TIME.dawn, prof.chimeVol, prof.rate);
  }

  function getSceneTrackKey(biome = getBiome(), time = getTime()) {
    const candidate = `${biome}-${time}`;
    return AUDIO_TRACKS[candidate] ? candidate : 'meadow-dawn';
  }

  function getActiveTrackKey() {
    if (audio.currentKey && AUDIO_TRACKS[audio.currentKey]) {
      return audio.currentKey;
    }
    const fallback = audio.shuffleQueue[audio.queuePos] || PLAYLIST_KEYS[0] || 'meadow-dawn';
    return AUDIO_TRACKS[fallback] ? fallback : 'meadow-dawn';
  }

  function getPlaylistIndex(key = getActiveTrackKey()) {
    const track = AUDIO_TRACKS[key];
    if (!track) return 0;
    const idx = PLAYLIST_KEYS.findIndex((k) => AUDIO_TRACKS[k]?.src === track.src);
    return idx >= 0 ? idx : 0;
  }

  function syncMediaSessionPlaybackState() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState =
        audio.unlocked && !audio.muted && audio.activeDeck && !audio.activeDeck.paused
          ? 'playing'
          : 'paused';
    } catch (_) {
      // Ignore unsupported Media Session playbackState errors
    }
  }

  function bindMediaSessionHandlers() {
    if (audio.mediaSessionBound || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    audio.mediaSessionBound = true;
    const setHandler = (action, handler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (_) {
        // Ignore unsupported Media Session actions
      }
    };
    setHandler('previoustrack', () => prevTrack());
    setHandler('nexttrack', () => nextTrack());
    setHandler('play', () => {
      audio.muted = false;
      ensureAudio();
      applyAudioVolume();
      syncMediaSessionPlaybackState();
    });
    setHandler('pause', () => {
      audio.muted = true;
      applyAudioVolume();
      syncMediaSessionPlaybackState();
    });
  }

  function bindBackgroundRecovery() {
    if (audio.backgroundRecoveryBound) return;
    audio.backgroundRecoveryBound = true;

    const recover = () => {
      if (!document.hidden) recoverBackgroundPlayback();
    };
    const unlockFromGesture = () => {
      if (audio.muted) return;
      ensureAudio();
    };
    document.addEventListener('visibilitychange', recover);
    document.addEventListener('resume', recover);
    document.addEventListener('freeze', () => {
      if (audio.activeDeck) audio.activeDeck.pause();
    });
    window.addEventListener('pageshow', recover);
    window.addEventListener('focus', recover);
    window.addEventListener('pointerdown', unlockFromGesture, { passive: true });
    window.addEventListener('touchend', unlockFromGesture, { passive: true });
    window.addEventListener('keydown', unlockFromGesture);
  }

  function recoverBackgroundPlayback() {
    const deck = audio.activeDeck;
    if (!deck || !audio.unlocked || audio.muted) return;

    if (deck.ended || (Number.isFinite(deck.duration) && deck.duration > 0 &&
      deck.currentTime >= deck.duration - 0.25)) {
      handleMusicDeckEnd(deck);
      return;
    }

    if (deck.error || deck.readyState === 0 || !deck.src) {
      const key = audio.currentKey || getActiveTrackKey();
      const track = AUDIO_TRACKS[key];
      const now = Date.now();
      if (track && now - audio.lastMediaRecoveryAt > 2000) {
        audio.lastMediaRecoveryAt = now;
        try {
          deck.src = track.src;
          deck.load();
        } catch (_) {
          // Ignore media reload errors until the next first gesture.
        }
      }
    }

    if (deck.paused) {
      try {
        if (!deck.src || deck.readyState === 0) {
          deck.src = AUDIO_TRACKS[audio.currentKey]?.src || AUDIO_TRACKS[getActiveTrackKey()]?.src;
          deck.load();
        }
        deck.play().catch(() => {});
      } catch (_) {
        // Safari may discard an autoplay-only deck after suspension.
      }
    }
    if (audio.activeAmbDeck?.paused) {
      try {
        if (!audio.activeAmbDeck.src) {
          audio.activeAmbDeck.src = getAmbSrc(audio.currentAmbKey || getSceneTrackKey());
          audio.activeAmbDeck.load();
        }
        audio.activeAmbDeck.play().catch(() => {});
      } catch (_) {
        // Ignore unsupported resume behavior.
      }
    }
    if (audio.activeWeatherDeck?.paused) {
      try {
        if (!audio.activeWeatherDeck.src) {
          const w = getWeather();
          audio.activeWeatherDeck.src = WEATHER_AUDIO_FILES[w] || '';
          if (audio.activeWeatherDeck.src) audio.activeWeatherDeck.load();
        }
        if (audio.activeWeatherDeck.src) audio.activeWeatherDeck.play().catch(() => {});
      } catch (_) {
        // Ignore unsupported resume behavior.
      }
    }
    syncMediaSessionPlaybackState();
  }

  function updateAudioMeta(key = getActiveTrackKey()) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    bindBackgroundRecovery();
    const meta = `${track.artist} · CC BY 4.0`;
    const index = getPlaylistIndex(key);
    const total = PLAYLIST_KEYS.length;
    if (sceneLabelEl) {
      sceneLabelEl.textContent = `${getBiomeLabel(getBiome())} · ${getTimeLabel(getTime())}`;
    }
    if (trackTitleEl) {
      trackTitleEl.textContent = track.title;
    }
    if (trackMetaEl) {
      trackMetaEl.textContent = meta;
    }
    if (typeof onTrackMetaChange === 'function') {
      onTrackMetaChange({
        key,
        title: track.title,
        artist: track.artist,
        meta,
        index,
        total,
      });
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      bindMediaSessionHandlers();
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: 'Peaceful Walk',
        });
      } catch (_) {
        // Ignore MediaMetadata errors on older browsers
      }
    }
  }

  function createAudioDeck(src, { loop = false } = {}) {
    const el = new Audio(src);
    el.loop = loop;
    el.preload = 'auto';
    el.volume = 0;
    return el;
  }

  function clearEndWatchdog() {
    if (audio.endWatchdog !== null) {
      clearTimeout(audio.endWatchdog);
      audio.endWatchdog = null;
    }
  }

  function handleMusicDeckEnd(deck) {
    if (deck !== audio.activeDeck || audio.endedHandledDeck === deck) return;
    audio.endedHandledDeck = deck;
    clearEndWatchdog();
    stepTrack(1, { preserveUnlock: true });
  }

  function scheduleEndWatchdog(deck) {
    clearEndWatchdog();
    if (deck !== audio.activeDeck || deck.paused || audio.muted) return;
    if (!Number.isFinite(deck.duration) || deck.duration <= 0) return;
    const remainingMs = Math.max(250, (deck.duration - deck.currentTime + 0.5) * 1000);
    audio.endWatchdog = setTimeout(() => {
      audio.endWatchdog = null;
      if (deck !== audio.activeDeck) return;
      if (deck.ended || (Number.isFinite(deck.duration) && deck.duration > 0 &&
        deck.currentTime >= deck.duration - 0.5)) {
        handleMusicDeckEnd(deck);
      } else if (!deck.paused && !audio.muted) {
        scheduleEndWatchdog(deck);
      }
    }, remainingMs);
  }

  function attachMusicDeckEndHandler(deck) {
    audio.endedHandledDeck = null;
    deck.addEventListener('ended', () => handleMusicDeckEnd(deck));
    deck.addEventListener('loadedmetadata', () => scheduleEndWatchdog(deck));
    deck.addEventListener('durationchange', () => scheduleEndWatchdog(deck));
    deck.addEventListener('seeked', () => scheduleEndWatchdog(deck));
    deck.addEventListener('timeupdate', () => {
      if (deck !== audio.activeDeck) return;
      if (Number.isFinite(deck.duration) && deck.duration > 0 &&
        deck.currentTime >= deck.duration - 0.25) {
        handleMusicDeckEnd(deck);
      }
    });
    deck.addEventListener('error', () => {
      if (deck === audio.activeDeck && !document.hidden) recoverBackgroundPlayback();
    });
    deck.addEventListener('stalled', () => {
      if (deck === audio.activeDeck && !document.hidden && !audio.muted) {
        deck.play().catch(() => {});
      }
    });
    deck.addEventListener('play', () => {
      if (deck === audio.activeDeck) {
        scheduleEndWatchdog(deck);
        syncMediaSessionPlaybackState();
      }
    });
    deck.addEventListener('pause', () => {
      if (deck === audio.activeDeck) {
        clearEndWatchdog();
        syncMediaSessionPlaybackState();
      }
    });
  }

  function cancelAudioFade() {
    if (audio.fadeRaf !== null) {
      cancelAnimationFrame(audio.fadeRaf);
      audio.fadeRaf = null;
    }
    audio.fadeFlush = null;
  }

  function flushAudioFade() {
    if (typeof audio.fadeFlush === 'function') {
      const fn = audio.fadeFlush;
      cancelAudioFade();
      fn();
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
    const base = w === 'rain' ? 0.56 : w === 'windy' ? 0.48 : w === 'mist' ? 0.34 : 0;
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
    if (!audio.sfxOptions.breeze) return;
    playOneShot(TRANSITION_BREEZE_FILE, 0.24, 1.0);
  }

  function playRestChimeSfx() {
    if (!audio.sfxOptions.breeze) return;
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
    if (!audio.unlocked || audio.muted || audio.ambVolume <= 0 || !audio.sfxOptions.wildlife) return;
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

  function cancelAmbFade() {
    if (audio.ambFadeRaf !== null) {
      cancelAnimationFrame(audio.ambFadeRaf);
      audio.ambFadeRaf = null;
    }
  }

  function syncAmbience(ambKey = getSceneTrackKey()) {
    if (audio.currentAmbKey === ambKey && audio.activeAmbDeck) {
      if (audio.unlocked && !audio.muted && audio.activeAmbDeck.paused) {
        if (!audio.activeAmbDeck.src) {
          audio.activeAmbDeck.src = getAmbSrc(ambKey);
          audio.activeAmbDeck.load();
        }
        audio.activeAmbDeck.play().catch(() => {});
      }
      return;
    }

    const oldAmb = audio.activeAmbDeck;
    const newAmb = createAudioDeck(getAmbSrc(ambKey), { loop: true });
    audio.currentAmbKey = ambKey;
    audio.activeAmbDeck = newAmb;

    if (!audio.unlocked) return;

    const ambGoal = targetAmbVolume();
    const startOldAmb = oldAmb ? oldAmb.volume : 0;

    if (!audio.muted) {
      newAmb.play().catch(() => {});
    }

    const finishAmb = () => {
      if (oldAmb) { oldAmb.pause(); oldAmb.src = ''; }
      newAmb.volume = targetAmbVolume();
    };

    if (REDUCED_MOTION || document.hidden || !oldAmb) {
      cancelAmbFade();
      newAmb.volume = ambGoal;
      finishAmb();
      return;
    }

    cancelAmbFade();
    const startTs = performance.now();
    const step = (now) => {
      const p = Math.max(0, Math.min(1, (now - startTs) / AUDIO_FADE_MS));
      const currentAmbGoal = targetAmbVolume();
      newAmb.volume = Math.max(0, Math.min(1, currentAmbGoal * p));
      oldAmb.volume = Math.max(0, Math.min(1, startOldAmb * (1 - p)));
      if (p < 1) {
        audio.ambFadeRaf = requestAnimationFrame(step);
      } else {
        audio.ambFadeRaf = null;
        finishAmb();
      }
    };
    audio.ambFadeRaf = requestAnimationFrame(step);
  }

  function applyAudioVolume() {
    cancelAudioFade();
    cancelAmbFade();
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

  function crossfadeToTrack(key, { forceImmediate = false } = {}) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    audio.currentKey = key;
    updateAudioMeta(key);

    if (audio.activeDeck && audio.activeDeck.dataset?.trackKey === key) {
      if (audio.unlocked && !audio.muted && audio.activeDeck.paused) {
        if (!audio.activeDeck.src) {
          audio.activeDeck.src = track.src;
          audio.activeDeck.load();
        }
        audio.activeDeck.play().catch(() => {});
      }
      return;
    }

    clearEndWatchdog();
    const oldDeck = audio.activeDeck;
    const newDeck = createAudioDeck(track.src, { loop: false });
    newDeck.dataset.trackKey = key;
    attachMusicDeckEndHandler(newDeck);
    audio.activeDeck = newDeck;

    if (!audio.unlocked) return;

    const goal = targetMusicVolume();
    const startOldVol = oldDeck ? oldDeck.volume : 0;

    if (!audio.muted) {
      newDeck.play().catch(() => {});
    }

    const finishFade = () => {
      if (oldDeck) { oldDeck.pause(); oldDeck.src = ''; }
      newDeck.volume = targetMusicVolume();
      syncMediaSessionPlaybackState();
    };

    if (REDUCED_MOTION || forceImmediate || document.hidden || !oldDeck) {
      cancelAudioFade();
      newDeck.volume = goal;
      finishFade();
      return;
    }

    cancelAudioFade();
    audio.fadeFlush = finishFade;
    const startTs = performance.now();
    const step = (now) => {
      const p = Math.max(0, Math.min(1, (now - startTs) / AUDIO_FADE_MS));
      const currentGoal = targetMusicVolume();
      newDeck.volume = Math.max(0, Math.min(1, currentGoal * p));
      oldDeck.volume = Math.max(0, Math.min(1, startOldVol * (1 - p)));
      if (p < 1) {
        audio.fadeRaf = requestAnimationFrame(step);
      } else {
        audio.fadeRaf = null;
        audio.fadeFlush = null;
        finishFade();
      }
    };
    audio.fadeRaf = requestAnimationFrame(step);
  }

  function stepTrack(delta, { preserveUnlock = false } = {}) {
    if (!PLAYLIST_KEYS.length) return null;
    if (!preserveUnlock) {
      audio.unlocked = true;
    }
    const currentKey = getActiveTrackKey();
    if (!audio.shuffleQueue.length) {
      audio.shuffleQueue = buildShuffledQueue(currentKey);
      audio.queuePos = 0;
    }

    let nextPos = audio.queuePos + delta;
    if (nextPos >= audio.shuffleQueue.length) {
      audio.shuffleQueue = buildShuffledQueue(currentKey);
      nextPos = 0;
    } else if (nextPos < 0) {
      audio.shuffleQueue = buildShuffledQueue(currentKey);
      nextPos = audio.shuffleQueue.length - 1;
    }

    audio.queuePos = nextPos;
    const nextKey = audio.shuffleQueue[nextPos];
    crossfadeToTrack(nextKey);
    return AUDIO_TRACKS[nextKey] || null;
  }

  function selectTrack(key) {
    if (!AUDIO_TRACKS[key]) return null;
    audio.unlocked = true;
    const qIdx = audio.shuffleQueue.indexOf(key);
    if (qIdx >= 0) {
      audio.queuePos = qIdx;
    } else {
      audio.shuffleQueue = buildShuffledQueue(key);
      audio.shuffleQueue = [key, ...audio.shuffleQueue.filter((k) => k !== key)];
      audio.queuePos = 0;
    }
    crossfadeToTrack(key);
    syncAmbience();
    syncWeatherAudio();
    return AUDIO_TRACKS[key];
  }

  function shuffleNow() {
    if (!PLAYLIST_KEYS.length) return null;
    audio.unlocked = true;
    const currentKey = getActiveTrackKey();
    audio.shuffleQueue = buildShuffledQueue(currentKey);
    audio.queuePos = 0;
    const nextKey = audio.shuffleQueue[0];
    crossfadeToTrack(nextKey);
    syncAmbience();
    syncWeatherAudio();
    return AUDIO_TRACKS[nextKey] || null;
  }

  function prevTrack() {
    return stepTrack(-1);
  }

  function nextTrack() {
    return stepTrack(1);
  }

  function syncAudioTrack() {
    // Music is intentionally decoupled from scene/weather changes; keep ambience in sync.
    syncAmbience();
  }

  function syncMusicLoopMode() {
    if (audio.activeDeck) {
      audio.activeDeck.loop = false;
    }
  }

  function ensureAudio() {
    if (!audio.unlocked) {
      audio.unlocked = true;
    }
    const key = getActiveTrackKey();
    updateAudioMeta(key);
    if (!audio.activeDeck || audio.activeDeck.dataset?.trackKey !== key) {
      crossfadeToTrack(key);
    } else if (!audio.muted) {
      audio.activeDeck.volume = targetMusicVolume();
      if (audio.activeDeck.paused) {
        if (!audio.activeDeck.src) {
          audio.activeDeck.src = AUDIO_TRACKS[key]?.src || '';
          audio.activeDeck.load();
        }
        audio.activeDeck.play().catch(() => {});
      }
    }
    if (!audio.muted) {
      syncAmbience();
      syncWeatherAudio();
    }
    syncMediaSessionPlaybackState();
  }

  return {
    audio,
    playStepSfx,
    playJumpSfx,
    playLandSfx,
    playVoiceSfx,
    playThornSfx,
    playChimeSfx,
    playTransitionBreezeSfx,
    playRestChimeSfx,
    playBreathCueSfx,
    maybePlayWildlifeCue,
    syncAmbience,
    syncWeatherAudio,
    applyAudioVolume,
    syncAudioTrack,
    ensureAudio,
    updateAudioMeta,
    saveAudioVolumes,
    saveSfxOptions,
    setSfxOption,
    syncMusicLoopMode,
    flushAudioFade,
    recoverBackgroundPlayback,
    prevTrack,
    nextTrack,
    selectTrack,
    shuffleNow,
  };
}
