import { REDUCED_MOTION } from '../data/constants.js';
import { t as i18nT } from '../data/i18n.js';
import { useGameStore } from '../store/useGameStore.js';
import {
  stopAndClearDeck,
  createVolumeRamper,
  createCrossfadeLane,
  createSleepTimer,
  buildShuffledQueue as shuffleKeys,
  createAudioDeck,
  createMediaSessionBridge,
  createOneShotPlayer,
} from './audioFade.js';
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
    return shuffleKeys(PLAYLIST_KEYS, avoidFirstKey);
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
    backgroundRecoveryBound: false,
    endedHandledDeck: null,
    endWatchdog: null,
    lastMediaRecoveryAt: 0,
    lastAppliedMuted: false,
    breathDuckActive: false,
    breathDuckMult: 1,
    sleepMasterMult: 1,
    wildlifeTimer: 16,
    stepIdx: 0,
    lastStepMs: 0,
    lastVoiceMs: 0,
    lastJumpMs: 0,
    lastChimeMs: 0,
  };

  const ramper = createVolumeRamper();
  const playPooledSfx = createOneShotPlayer();
  const musicLane = createCrossfadeLane(ramper);
  const ambLane = createCrossfadeLane(ramper);
  const weatherLane = createCrossfadeLane(ramper);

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
    playPooledSfx(src, baseVol * audio.sfxVolume, rate);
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
    const now = performance.now();
    if (now - audio.lastChimeMs < 500) return;
    audio.lastChimeMs = now;
    const time = getTime();
    const prof = getTimeProfile();
    const style = audio.sfxOptions.chimeStyle || 'auto';
    if (style === 'windchime' || style === 'harp' || style === 'water') {
      const gentleVol = Math.min(0.85, audio.sfxVolume * prof.chimeVol * 1.4);
      playSynthChime(style, gentleVol);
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

  const mediaSession = createMediaSessionBridge({
    isPlaying: () => Boolean(audio.unlocked && !audio.muted && audio.activeDeck && !audio.activeDeck.paused),
    onPrev: () => prevTrack(),
    onNext: () => nextTrack(),
    onPlay: () => {
      audio.muted = false;
      ensureAudio();
      applyAudioVolume();
      syncMediaSessionPlaybackState();
    },
    onPause: () => {
      audio.muted = true;
      applyAudioVolume();
      syncMediaSessionPlaybackState();
    },
  });

  function syncMediaSessionPlaybackState() {
    mediaSession.syncState();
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
    mediaSession.setMetadata({ title: track.title, artist: track.artist });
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
    musicLane.cancel();
  }

  function flushAudioFade() {
    musicLane.flush();
  }

  function targetMusicVolume() {
    if (audio.muted) return 0;
    return Math.max(0, Math.min(1, audio.volume * audio.breathDuckMult * audio.sleepMasterMult));
  }

  function targetAmbVolume() {
    if (audio.muted) return 0;
    const prof = getTimeProfile();
    return Math.max(0, Math.min(1, prof.ambVol * audio.ambVolume * audio.sleepMasterMult));
  }

  function targetWeatherVolume() {
    if (audio.muted) return 0;
    const w = getWeather();
    const base = w === 'rain' ? 0.56 : w === 'windy' ? 0.48 : w === 'mist' ? 0.34 : 0;
    return Math.max(0, Math.min(1, base * audio.ambVolume * audio.sleepMasterMult));
  }

  function syncWeatherAudio() {
    const w = getWeather();
    const src = WEATHER_AUDIO_FILES[w] || null;
    const nextKey = src ? w : null;
    if (audio.currentWeatherKey === nextKey) {
      if (audio.activeWeatherDeck) {
        ramper.ramp(audio.activeWeatherDeck, targetWeatherVolume(), REDUCED_MOTION ? 0 : 80);
        if (audio.unlocked && !audio.muted && audio.activeWeatherDeck.paused) {
          audio.activeWeatherDeck.play().catch(() => {});
        }
      }
      return;
    }

    const oldDeck = audio.activeWeatherDeck;
    audio.currentWeatherKey = nextKey;
    const newDeck = src ? createAudioDeck(src, { loop: true }) : null;
    audio.activeWeatherDeck = newDeck;

    if (!audio.unlocked) {
      weatherLane.cancel();
      stopAndClearDeck(oldDeck);
      return;
    }
    if (newDeck && !audio.muted) newDeck.play().catch(() => {});
    weatherLane.run({
      oldDeck,
      newDeck,
      durationMs: AUDIO_FADE_MS,
      getTargetVol: targetWeatherVolume,
      immediate: REDUCED_MOTION,
    });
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
    if (!audio.unlocked || audio.muted || audio.sfxVolume <= 0) return;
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
    playOneShot(src, phaseKey === 'breathExhale' ? 0.16 : 0.18, rate);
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

    if (!audio.unlocked) {
      ambLane.cancel();
      stopAndClearDeck(oldAmb);
      return;
    }
    if (!audio.muted) newAmb.play().catch(() => {});
    ambLane.run({
      oldDeck: oldAmb,
      newDeck: newAmb,
      durationMs: AUDIO_FADE_MS,
      getTargetVol: targetAmbVolume,
      immediate: REDUCED_MOTION,
    });
  }

  function applyAudioVolume({ durationMs } = {}) {
    const muteChanged = audio.muted !== audio.lastAppliedMuted;
    audio.lastAppliedMuted = audio.muted;
    const ms = REDUCED_MOTION ? 0 : (durationMs ?? (muteChanged ? 220 : 60));

    musicLane.cancel();
    ambLane.cancel();
    weatherLane.cancel();

    ramper.ramp(audio.activeDeck, targetMusicVolume(), ms);
    ramper.ramp(audio.activeAmbDeck, targetAmbVolume(), ms);
    ramper.ramp(audio.activeWeatherDeck, targetWeatherVolume(), ms);
  }

  function setBreathDuck(active) {
    audio.breathDuckActive = Boolean(active);
    audio.breathDuckMult = audio.breathDuckActive ? 0.82 : 1;
    if (audio.activeDeck) {
      ramper.ramp(audio.activeDeck, targetMusicVolume(), REDUCED_MOTION ? 0 : 420);
    }
  }

  const sleepTimer = createSleepTimer({
    onTick: (mins, remaining) => {
      if (remaining > 0 && remaining <= 60) {
        audio.sleepMasterMult = remaining / 60;
        const rampMs = REDUCED_MOTION ? 0 : 900;
        ramper.ramp(audio.activeDeck, targetMusicVolume(), rampMs);
        ramper.ramp(audio.activeAmbDeck, targetAmbVolume(), rampMs);
        ramper.ramp(audio.activeWeatherDeck, targetWeatherVolume(), rampMs);
      } else {
        audio.sleepMasterMult = 1;
      }
      useGameStore.getState().setStatePatch({ sleepTimerMins: mins, sleepTimerRemaining: remaining });
    },
    onCancel: () => {
      audio.sleepMasterMult = 1;
      useGameStore.getState().setStatePatch({ sleepTimerMins: 0, sleepTimerRemaining: 0 });
      if (!audio.muted) applyAudioVolume({ durationMs: 260 });
    },
    onFinish: () => {
      audio.muted = true;
      audio.lastAppliedMuted = true;
      audio.sleepMasterMult = 1;
      ramper.cancelAll();
      musicLane.cancel();
      ambLane.cancel();
      weatherLane.cancel();
      [audio.activeDeck, audio.activeAmbDeck, audio.activeWeatherDeck].forEach((d) => {
        if (!d) return;
        try { d.volume = 0; d.pause(); } catch (_) { /* ignore */ }
      });
      syncMediaSessionPlaybackState();
      const st = useGameStore.getState();
      st.setStatePatch({
        sleepTimerMins: 0,
        sleepTimerRemaining: 0,
        muted: true,
        toastText: i18nT(st.lang, 'sleepTimerDone', 'Audio faded gently. Rest softly.'),
        toastVisible: true,
      });
    },
    onToastClear: () => useGameStore.getState().setStatePatch({ toastVisible: false }),
  });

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

    if (!audio.unlocked) {
      musicLane.cancel();
      stopAndClearDeck(oldDeck);
      return;
    }
    if (!audio.muted) newDeck.play().catch(() => {});
    musicLane.run({
      oldDeck,
      newDeck,
      durationMs: AUDIO_FADE_MS,
      getTargetVol: targetMusicVolume,
      immediate: REDUCED_MOTION || forceImmediate,
      onFinish: syncMediaSessionPlaybackState,
    });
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
    setBreathDuck,
    setSleepTimer: sleepTimer.set,
    getSleepTimer: sleepTimer.get,
  };
}
