import {
  WORLD_WIDTH,
  WALK_SPEED,
  JOG_SPEED,
  AUTO_WALK_SPEED,
  JUMP_VELOCITY,
  GRAVITY,
  MAX_DT,
  AMBIENT_WHISPER_MIN,
  AMBIENT_WHISPER_MAX,
  REDUCED_MOTION,
  CRITTER_FRAMES,
  BIOME_KEYS,
  TIME_KEYS,
  WEATHER_KEYS,
} from '../data/constants.js';
import { I18N, detectInitialLang } from '../data/i18n.js';
import {
  PROP_ASSETS,
  BIOME_PROP_ASSETS,
  BIOME_GROUND_ASSETS,
} from '../data/worldData.js';
import {
  mod,
  getBlockHeightAt,
  getSlopeAngleDeg,
  findSupportSurface,
  checkAutoJumpAhead,
} from './terrainMath.js';
import { createCanvasRenderer } from './canvas/renderer.js';
import { createAudioEngine } from './audioEngine.js';
import { createBreathController } from './breathController.js';
import { createBubbleManager } from './bubbles.js';
import { createEmotionController } from './emotions.js';
import { createSceneController } from './sceneController.js';
import { createWorldEntities } from './worldEntities.js';
import {
  PLAYER_ASSETS,
  pickRandomItem,
  getSafeAreaInsets,
  nullEl,
} from './gameLoopHelpers.js';
import { useGameStore } from '../store/useGameStore.js';

export function startGameLoop({ canvas, bubblesLayer, effectsLayer }) {
  const htmlEl = document.documentElement;
  const params = new URLSearchParams(window.location.search);

  let currentLang =
    params.get('lang') === 'en' || params.get('lang') === 'vi'
      ? params.get('lang')
      : detectInitialLang();
  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;

  const qBiome = params.get('biome');
  const qTime = params.get('time');
  const qWeather = params.get('weather');
  const initialBiome = BIOME_KEYS.includes(qBiome) ? qBiome : pickRandomItem(BIOME_KEYS);
  const initialTime = TIME_KEYS.includes(qTime) ? qTime : pickRandomItem(TIME_KEYS);
  const initialWeather = WEATHER_KEYS.includes(qWeather) ? qWeather : pickRandomItem(WEATHER_KEYS);

  let cachedSafeInsets = getSafeAreaInsets();
  let toastTimer = null;
  let hudIdleTimer = null;
  let releaseSeq = 0;
  const releaseTimers = new Set();
  let rafId = null;
  let resizeRafId = null;
  let lastFrame = performance.now();
  let destroyed = false;

  const state = {
    worldX: 160,
    playerY: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    resting: false,
    autoWalk: false,
    autoBiomeTimer: 0,
    autoTrackEnded: false,
    walkTimer: 0,
    walkFrame: 0,
    currentSprite: 'idle',
    squashTimer: 0,
    stumbleTimer: 0,
    thornCooldown: 0,
    textBoxesEnabled: params.has('textBoxes')
      ? params.get('textBoxes') === 'true'
      : useGameStore.getState().textBoxes,
    ambientWhisperTimer: 22,
    whisperTurn: 0,
    elapsed: 0,
    activeBiome: initialBiome,
    activeWeather: initialWeather,
    manualMood: null,
    currentEmotion: 'calm',
    currentMoodReason: 'sceneCalm',
    emotionOverride: null,
    emotionOverrideTimer: 0,
    viewportW: window.innerWidth,
    viewportH: window.innerHeight,
    playerAnchorX: Math.round(window.innerWidth * 0.42),
    playerWidth: 104,
    activeSignIdx: -1,
    activeNpcIdx: -1,
    storyIdx: 0,
    stepTimer: 0,
    ambientSfxTimer: 8,
    wildlifeTimer: 16,
    interacted: false,
    reducedMotion: REDUCED_MOTION,
  };

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  function getGroundOffsetPx() {
    const h = state.viewportH || window.innerHeight;
    const w = state.viewportW || window.innerWidth;
    if (h <= 360) return 54;
    if (h <= 520) return 62;
    return w <= 760 ? 72 : 78;
  }

  function showSceneToast(text) {
    if (!text) return;
    useGameStore.getState().setStatePatch({ toastText: text, toastVisible: true });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      useGameStore.getState().setStatePatch({ toastVisible: false });
    }, 1700);
  }

  function markInteracted() {
    if (!state.interacted) {
      state.interacted = true;
      useGameStore.getState().setStatePatch({ keyHintHidden: true });
    }
  }

  function resetHudIdle() {
    htmlEl.classList.remove('is-hud-idle');
    clearTimeout(hudIdleTimer);
    hudIdleTimer = setTimeout(() => {
      if (!useGameStore.getState().activePanel) {
        htmlEl.classList.add('is-hud-idle');
      }
    }, 2800);
  }

  // Proxy DOM nodes so legacy engine modules safely write metadata we mirror into Zustand
  const trackTitleProxy = {
    _val: 'Morning',
    get textContent() { return this._val; },
    set textContent(v) {
      this._val = v;
      useGameStore.getState().setStatePatch({ trackTitle: String(v || '') });
    },
  };
  const trackMetaProxy = {
    _val: 'Kevin MacLeod · CC BY 4.0',
    get textContent() { return this._val; },
    set textContent(v) {
      this._val = v;
      useGameStore.getState().setStatePatch({ trackMeta: String(v || '') });
    },
  };
  const signBannerTextProxy = {
    _val: '',
    get textContent() { return this._val; },
    set textContent(v) {
      this._val = v;
      useGameStore.getState().setStatePatch({ signBannerText: String(v || '') });
    },
  };

  let scene = null;

  // Audio Engine
  const audioEngine = createAudioEngine({
    getBiome: () => state.activeBiome,
    getWeather: () => state.activeWeather,
    getTime: () => (scene ? scene.getActiveTime() : htmlEl.dataset.time || initialTime),
    isAutoWalk: () => state.autoWalk,
    getBiomeLabel: () => {
      const b = state.activeBiome;
      return t(`biome${b[0].toUpperCase()}${b.slice(1)}`);
    },
    getTimeLabel: () => {
      const tm = scene ? scene.getActiveTime() : htmlEl.dataset.time || initialTime;
      return t(`time${tm[0].toUpperCase()}${tm.slice(1)}`);
    },
    onAutoTrackEnded: () => scene?.handleAutoTrackEnded?.(),
    onTrackMetaChange: ({ key, title, meta, index, total }) => {
      useGameStore.getState().setStatePatch({
        trackKey: String(key || ''),
        trackTitle: String(title || ''),
        trackMeta: String(meta || ''),
        trackIndex: index,
        trackTotal: total,
      });
    },
    sceneLabelEl: nullEl(),
    trackTitleEl: trackTitleProxy,
    trackMetaEl: trackMetaProxy,
  });

  // Emotions
  const emotions = createEmotionController({
    state,
    t,
    getCurrentLang: () => currentLang,
    getActiveTime: () => (scene ? scene.getActiveTime() : htmlEl.dataset.time || initialTime),
    playerWrap: nullEl(),
    playerSpriteWrap: nullEl(),
    moodIconEl: nullEl(),
    moodLabelEl: nullEl(),
    moodReasonEl: nullEl(),
    moodButtons: [],
  });

  function syncEmotionToStore(force = false) {
    emotions.syncEmotionState(force);
    useGameStore.getState().setStatePatch({
      moodMode: state.manualMood || 'auto',
      currentEmotion: state.currentEmotion,
      moodReason: state.currentMoodReason,
    });
  }

  // Bubbles
  const bubbles = createBubbleManager({
    bubblesLayer,
    state,
    getCurrentLang: () => currentLang,
    getActiveTime: () => (scene ? scene.getActiveTime() : htmlEl.dataset.time || initialTime),
    getGroundOffsetPx,
    getSafeInsets: () => cachedSafeInsets,
    playVoiceSfx: (tm) => audioEngine.playVoiceSfx?.(tm),
  });

  // Canvas Renderer
  let canvasRenderer = null;
  try {
    canvasRenderer = createCanvasRenderer(canvas, {
      worldWidth: WORLD_WIDTH,
      initialBiome,
      groundOffsetFn: getGroundOffsetPx,
      getBlockHeightAt,
      getSlopeAngleDeg,
      biomePropAssets: BIOME_PROP_ASSETS,
      biomeGroundAssets: BIOME_GROUND_ASSETS,
      critterAssets: CRITTER_FRAMES,
      playerAssets: PLAYER_ASSETS,
      starAsset: PROP_ASSETS.star,
      signAsset: PROP_ASSETS.sign,
    });
  } catch (err) {
    console.warn('Canvas 2D renderer unavailable:', err);
  }

  if (canvasRenderer) {
    htmlEl.classList.add('use-canvas');
  } else {
    htmlEl.classList.remove('use-canvas');
  }

  // World Entities (manages props, NPCs, critters, stars, thorns, ledges arrays for canvasRenderer)
  const worldEntities = createWorldEntities({
    state,
    getCurrentLang: () => currentLang,
    getGroundOffsetPx,
    getCanvasRenderer: () => canvasRenderer,
    signBannerText: signBannerTextProxy,
    panelRelease: nullEl(),
    playThornSfx: () => audioEngine.playThornSfx?.(),
    playChimeSfx: () => audioEngine.playChimeSfx?.(scene ? scene.getActiveTime() : initialTime),
    setEmotionOverride: (...args) => {
      emotions.setEmotionOverride(...args);
      syncEmotionToStore();
    },
    triggerNpcHappyEmotion: () => {
      emotions.triggerNpcHappyEmotion();
      syncEmotionToStore();
    },
    showSpeechBubble: (...args) => bubbles.showSpeechBubble(...args),
    cloudsLayer: nullEl(),
    bgCloudRidge: nullEl(),
    bgBiomeFar: nullEl(),
    bgMountains: nullEl(),
    bgHillsLarge: nullEl(),
    bgForest: nullEl(),
    hillsLayer: nullEl(),
    farPropsLayer: nullEl(),
    midPropsLayer: nullEl(),
    terrainLayer: nullEl(),
    npcsLayer: nullEl(),
    crittersLayer: nullEl(),
    starsLayer: nullEl(),
    ambientMotesLayer: nullEl(),
    weatherRainLayer: nullEl(),
    weatherWindLayer: nullEl(),
    weatherMistLayer: nullEl(),
    rainRipplesLayer: nullEl(),
    skyBirdsLayer: nullEl(),
    effectsLayer,
    groundFillPath: nullEl(),
    groundAoPath: nullEl(),
    groundCapShadowPath: nullEl(),
    groundCapPath: nullEl(),
    groundRimPath: nullEl(),
    patGroundFill: nullEl(),
    patGroundFillImg: nullEl(),
  });

  function updateStoryInStore(idx) {
    const dict = I18N[currentLang] || I18N.vi;
    const activeTime = scene ? scene.getActiveTime() : htmlEl.dataset.time || initialTime;
    const stories = dict.stories || {};
    const pool = [
      ...(stories.weather?.[state.activeWeather] || []).map((item) => ({ ...item, tagKey: 'storyTagWeather' })),
      ...(stories.time?.[activeTime] || []).map((item) => ({ ...item, tagKey: 'storyTagTime' })),
      ...(stories.biome?.[state.activeBiome] || []).map((item) => ({ ...item, tagKey: 'storyTagBiome' })),
    ];
    if (!pool.length) return;
    const safeIdx = ((idx % pool.length) + pool.length) % pool.length;
    state.storyIdx = safeIdx;
    const item = pool[safeIdx];
    useGameStore.getState().setStatePatch({
      storyIndex: safeIdx,
      storyHeading: item.title || '',
      storyBody: item.body || '',
      storySource: t(item.tagKey),
    });
  }

  // Scene Controller
  scene = createSceneController({
    state,
    keys,
    t,
    getCurrentLang: () => currentLang,
    htmlEl,
    biomeVeil: nullEl(),
    btnAutowalk: nullEl(),
    touchRest: nullEl(),
    signBannerText: signBannerTextProxy,
    panelStory: nullEl(),
    panelBiome: nullEl(),
    panelWeather: nullEl(),
    audio: audioEngine.audio,
    getCanvasRenderer: () => canvasRenderer,
    markInteracted,
    ensureAudio: () => audioEngine.ensureAudio(),
    syncMusicLoopMode: () => audioEngine.syncMusicLoopMode(),
    syncAmbience: () => audioEngine.syncAmbience(),
    syncWeatherAudio: () => audioEngine.syncWeatherAudio(),
    playTransitionBreezeSfx: () => audioEngine.playTransitionBreezeSfx(),
    rebuildLevel: (biome) => {
      worldEntities.rebuildLevel(biome || state.activeBiome);
      updateStoryInStore(state.storyIdx);
    },
    clearAllBubbles: () => bubbles.clearAllBubbles(),
    clearSpeakerCooldowns: () => bubbles.clearSpeakerCooldowns(),
    showContextualWhisper: (opts) => bubbles.showContextualWhisper(opts),
    setEmotionOverride: (...args) => {
      emotions.setEmotionOverride(...args);
      syncEmotionToStore();
    },
    syncEmotionState: (force) => syncEmotionToStore(force),
    closeAllPanels: () => useGameStore.getState().closePanel(),
    showSceneToast,
    onBiomeApplied: () => {
      updateStoryInStore(0);
      syncStoreState();
    },
    biomeButtons: [],
    weatherButtons: [],
    timeButtons: [],
    biomeCountBadge: nullEl(),
    weatherCountBadge: nullEl(),
    dockBiomeIcon: nullEl(),
    dockBiomeLabel: nullEl(),
    dockWeatherIcon: nullEl(),
    dockWeatherLabel: nullEl(),
    dockBiomeDot: nullEl(),
    dockWeatherDot: nullEl(),
    dockBiomeBtn: nullEl(),
    dockWeatherBtn: nullEl(),
    storyContextPill: nullEl(),
    storyHeadingEl: nullEl(),
    storyBodyEl: nullEl(),
    storySourceEl: nullEl(),
  });

  function syncStoreState() {
    useGameStore.getState().setStatePatch({
      lang: currentLang,
      biome: state.activeBiome,
      time: scene.getActiveTime(),
      weather: state.activeWeather,
      soft: htmlEl.dataset.soft === 'true',
      textBoxes: state.textBoxesEnabled,
      autoWalk: state.autoWalk,
      muted: Boolean(audioEngine.audio.muted),
      musicVol: Math.round((audioEngine.audio.volume ?? 0.45) * 100),
      ambVol: Math.round((audioEngine.audio.ambVolume ?? 0.7) * 100),
      sfxVol: Math.round((audioEngine.audio.sfxVolume ?? 0.5) * 100),
      sfxOptions: { ...audioEngine.audio.sfxOptions },
      moodMode: state.manualMood || 'auto',
      currentEmotion: state.currentEmotion,
      moodReason: state.currentMoodReason,
    });
  }

  const breathController = createBreathController({
    htmlEl,
    useGameStore,
    audioEngine,
    onCalmStart: () => {
      emotions.setEmotionOverride('calm', 'rest', 14.0, [], 2);
      syncEmotionToStore();
    },
    markInteracted,
    resetHudIdle,
  });

  function triggerJump() {
    audioEngine.ensureAudio();
    markInteracted();
    if (state.grounded) {
      state.resting = false;
      state.vy = JUMP_VELOCITY;
      state.grounded = false;
      audioEngine.playJumpSfx?.();
    }
  }

  function toggleRest() {
    audioEngine.ensureAudio();
    markInteracted();
    state.resting = !state.resting;
    if (state.resting && state.autoWalk) {
      scene.toggleAutoWalk();
    }
    syncEmotionToStore();
    syncStoreState();
  }

  // Register React UI actions
  useGameStore.getState().registerActions({
    setTime: (time) => {
      audioEngine.ensureAudio();
      scene.setActiveTime(time);
      updateStoryInStore(0);
      syncStoreState();
      resetHudIdle();
    },
    setBiome: (biome) => {
      audioEngine.ensureAudio();
      scene.setActiveBiome(biome);
      updateStoryInStore(0);
      syncStoreState();
      resetHudIdle();
    },
    setWeather: (weather) => {
      audioEngine.ensureAudio();
      scene.setActiveWeather(weather);
      updateStoryInStore(0);
      syncStoreState();
      resetHudIdle();
    },
    calmNow: () => {
      audioEngine.ensureAudio();
      markInteracted();
      htmlEl.dataset.soft = 'true';
      if (state.activeWeather === 'windy') {
        scene.setActiveWeather('mist', { announce: false });
      }
      if (!state.resting) {
        state.resting = true;
        if (state.autoWalk) scene.toggleAutoWalk();
      }
      emotions.setEmotionOverride('calm', 'rest', 24.0, [], 2);
      audioEngine.playRestChimeSfx?.();
      syncEmotionToStore();
      syncStoreState();
      useGameStore.getState().setStatePatch({ activePanel: 'breath' });
      const curStore = useGameStore.getState();
      if (!curStore.breathRunning) {
        breathController.setBreathPattern('4-6');
        breathController.toggleBreath();
      }
      showSceneToast(t('calmNowToast'));
      resetHudIdle();
    },
    setSleepTimer: (mins) => {
      audioEngine.ensureAudio();
      audioEngine.setSleepTimer?.(mins);
      resetHudIdle();
    },
    softenScene: () => {
      audioEngine.ensureAudio();
      markInteracted();
      htmlEl.dataset.soft = 'true';
      if (state.activeWeather === 'windy') {
        scene.setActiveWeather('rain', { announce: false });
      }
      if (!state.resting) {
        state.resting = true;
        if (state.autoWalk) scene.toggleAutoWalk();
      }
      emotions.setEmotionOverride('calm', 'rest', 16.0, [], 2);
      audioEngine.playRestChimeSfx?.();
      syncEmotionToStore();
      syncStoreState();
      showSceneToast(t('calmSoftenedToast'));
      resetHudIdle();
    },
    toggleAutoWalk: () => {
      scene.toggleAutoWalk();
      syncStoreState();
      resetHudIdle();
    },
    setMoodMode: (mode) => {
      state.manualMood = mode === 'auto' ? null : mode;
      state.emotionOverride = null;
      syncEmotionToStore(true);
      syncStoreState();
      resetHudIdle();
    },
    toggleSoft: () => {
      const next = htmlEl.dataset.soft !== 'true';
      htmlEl.dataset.soft = String(next);
      useGameStore.getState().setStatePatch({ soft: next });
      resetHudIdle();
    },
    toggleTextBoxes: () => {
      state.textBoxesEnabled = !state.textBoxesEnabled;
      if (!state.textBoxesEnabled) bubbles.clearAllBubbles();
      useGameStore.getState().setTextBoxes(state.textBoxesEnabled);
      resetHudIdle();
    },
    toggleLang: () => {
      currentLang = currentLang === 'vi' ? 'en' : 'vi';
      htmlEl.lang = currentLang;
      document.title = t('pageTitle');
      useGameStore.getState().setLang(currentLang);
      audioEngine.updateAudioMeta?.();
      bubbles.refreshActiveBubbleLanguage?.();
      updateStoryInStore(state.storyIdx);
      syncEmotionToStore(true);
      resetHudIdle();
    },
    toggleMute: () => {
      audioEngine.ensureAudio();
      audioEngine.audio.muted = !audioEngine.audio.muted;
      audioEngine.applyAudioVolume();
      audioEngine.saveAudioVolumes();
      useGameStore.getState().setStatePatch({ muted: audioEngine.audio.muted });
      resetHudIdle();
    },
    setMusicVol: (val) => {
      audioEngine.ensureAudio();
      audioEngine.audio.volume = Math.max(0, Math.min(1, val / 100));
      audioEngine.applyAudioVolume();
      audioEngine.saveAudioVolumes();
      useGameStore.getState().setStatePatch({ musicVol: val });
    },
    setAmbVol: (val) => {
      audioEngine.ensureAudio();
      audioEngine.audio.ambVolume = Math.max(0, Math.min(1, val / 100));
      audioEngine.applyAudioVolume();
      audioEngine.saveAudioVolumes();
      useGameStore.getState().setStatePatch({ ambVol: val });
    },
    setSfxVol: (val) => {
      audioEngine.ensureAudio();
      audioEngine.audio.sfxVolume = Math.max(0, Math.min(1, val / 100));
      audioEngine.applyAudioVolume();
      audioEngine.saveAudioVolumes();
      useGameStore.getState().setStatePatch({ sfxVol: val });
    },
    toggleSfxOption: (key) => {
      audioEngine.ensureAudio();
      const next = !audioEngine.audio.sfxOptions[key];
      audioEngine.setSfxOption(key, next);
      useGameStore.getState().setStatePatch({ sfxOptions: { ...audioEngine.audio.sfxOptions } });
      if (key === 'chime' && next) {
        audioEngine.playChimeSfx?.();
      }
      resetHudIdle();
    },
    setChimeStyle: (style) => {
      audioEngine.ensureAudio();
      audioEngine.setSfxOption('chimeStyle', style);
      useGameStore.getState().setStatePatch({ sfxOptions: { ...audioEngine.audio.sfxOptions } });
      audioEngine.playChimeSfx?.();
      resetHudIdle();
    },
    prevTrack: () => {
      markInteracted();
      audioEngine.prevTrack?.();
      resetHudIdle();
    },
    nextTrack: () => {
      markInteracted();
      audioEngine.nextTrack?.();
      resetHudIdle();
    },
    selectTrack: (key) => {
      markInteracted();
      audioEngine.selectTrack?.(key);
      resetHudIdle();
    },
    shuffleTracks: () => {
      markInteracted();
      audioEngine.shuffleNow?.();
      resetHudIdle();
    },
    setBreathPattern: breathController.setBreathPattern,
    toggleBreath: breathController.toggleBreath,
    toggleBreathSound: breathController.toggleBreathSound,
    nextStory: () => {
      updateStoryInStore(state.storyIdx + 1);
      resetHudIdle();
    },
    submitRelease: (text) => {
      if (!text) return;
      audioEngine.ensureAudio();
      audioEngine.playRestChimeSfx?.();
      worldEntities.spawnReleaseMotes?.(text);
      emotions.setEmotionOverride('calm', 'releaseCalm', 9.0, [], 2);
      syncEmotionToStore();
      const id = ++releaseSeq;
      useGameStore.setState((prev) => ({
        releaseOrbs: [...prev.releaseOrbs.slice(-4), { id, text }],
      }));
      const timer = setTimeout(() => {
        releaseTimers.delete(timer);
        useGameStore.setState((prev) => ({
          releaseOrbs: prev.releaseOrbs.filter((orb) => orb.id !== id),
        }));
      }, 4400);
      releaseTimers.add(timer);
      resetHudIdle();
    },
    setTouch: (key, pressed) => {
      markInteracted();
      resetHudIdle();
      if (key === 'left') keys.left = pressed;
      if (key === 'right') keys.right = pressed;
      if (key === 'jump' && pressed) triggerJump();
      if (key === 'rest' && pressed) toggleRest();
    },
  });

  // Initial state apply
  htmlEl.lang = currentLang;
  htmlEl.dataset.time = initialTime;
  htmlEl.dataset.weather = initialWeather;
  htmlEl.dataset.soft = 'false';
  document.body.dataset.biome = initialBiome;
  document.title = t('pageTitle');

  scene.applyTime(initialTime, false);
  worldEntities.rebuildLevel(state.activeBiome);
  updateStoryInStore(0);
  audioEngine.updateAudioMeta?.();
  syncEmotionToStore(true);
  syncStoreState();

  function handleResize() {
    state.viewportW = window.innerWidth;
    state.viewportH = window.innerHeight;
    state.playerAnchorX = Math.round(state.viewportW * (state.viewportW <= 760 ? 0.36 : 0.42));
    cachedSafeInsets = getSafeAreaInsets();
    if (canvasRenderer) canvasRenderer.resize(state.viewportW, state.viewportH);
    useGameStore.getState().setStatePatch({ isMobile: state.viewportW <= 900 });
  }

  function scheduleResize() {
    if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = null;
      handleResize();
    });
  }
  handleResize();

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      useGameStore.getState().closePanel();
      return;
    }
    if (e.target instanceof Element) {
      if (e.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"]')) return;
      if (e.target.closest('button, a') && (e.code === 'Space' || e.target.matches(':focus-visible'))) return;
    }
    resetHudIdle();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
      markInteracted();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
      markInteracted();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      keys.shift = true;
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      triggerJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      if (!e.repeat) toggleRest();
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.shift = false;
  }

  function onBlur() {
    keys.left = false;
    keys.right = false;
    keys.shift = false;
  }

  function onPointerMove() {
    resetHudIdle();
  }

  function onPointerDown(e) {
    resetHudIdle();
    const activePanel = useGameStore.getState().activePanel;
    if (!activePanel) return;
    const target = e.target;
    if (
      target instanceof Element &&
      target.closest('.hud-panel, [aria-controls^="panel-"], .music-bar-step')
    ) {
      return;
    }
    useGameStore.getState().closePanel();
  }

  function onTouchStart() {
    resetHudIdle();
  }

  function onVisibilityChange() {
    const hidden = document.hidden;
    htmlEl.classList.toggle('is-tab-hidden', hidden);
    scene.syncScreenWakeLock();
    if (hidden) {
      audioEngine.flushAudioFade?.();
      onBlur();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      worldEntities.resetRenderCaches?.();
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
      audioEngine.recoverBackgroundPlayback?.();
    }
  }

  window.addEventListener('resize', scheduleResize);
  window.addEventListener('orientationchange', scheduleResize);
  window.visualViewport?.addEventListener('resize', scheduleResize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  function tick(now) {
    if (destroyed) return;
    const dt = Math.min(MAX_DT, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    state.elapsed += dt;

    // Input direction
    let dir = 0;
    if (keys.left) dir -= 1;
    if (keys.right) dir += 1;

    if (dir !== 0) {
      state.resting = false;
      if (state.autoWalk) {
        scene.toggleAutoWalk();
        syncStoreState();
      }
      state.facing = dir;
      state.vx = dir * (keys.shift ? JOG_SPEED : WALK_SPEED);
    } else if (state.autoWalk && !state.resting) {
      state.facing = 1;
      state.vx = AUTO_WALK_SPEED;
      scene.updateAutoProgress(dt);
    } else {
      state.vx *= Math.max(0, 1 - dt * 10);
      if (Math.abs(state.vx) < 2) state.vx = 0;
    }

    // Horizontal motion
    state.worldX = mod(state.worldX + state.vx * dt, WORLD_WIDTH);

    // Terrain & Jump physics
    const support = findSupportSurface(state.worldX, state.playerY, state.vx, state.activeBiome);
    if (state.autoWalk && state.grounded && checkAutoJumpAhead(state.worldX, state.facing, state.playerY, state.activeBiome)) {
      state.vy = JUMP_VELOCITY * 0.92;
      state.grounded = false;
    }

    if (!state.grounded || state.playerY > support + 1) {
      state.vy -= GRAVITY * dt;
      state.playerY += state.vy * dt;
      if (state.playerY <= support) {
        state.playerY = support;
        if (state.vy < -180) {
          state.squashTimer = 0.14;
          audioEngine.playLandSfx?.();
        }
        state.vy = 0;
        state.grounded = true;
      }
    } else {
      state.playerY = support;
      state.vy = 0;
      state.grounded = true;
    }

    // Sprite frame
    if (Math.abs(state.vx) > 20 && state.grounded) {
      const isJog = Math.abs(state.vx) > 250;
      state.walkTimer += dt * (isJog ? 10 : 6.5);
      state.walkFrame = Math.floor(state.walkTimer) % 2;
      state.currentSprite = state.walkFrame === 0 ? 'walk-1' : 'walk-2';
      state.stepTimer -= dt;
      if (state.stepTimer <= 0) {
        state.stepTimer = isJog ? 0.28 : 0.42;
        audioEngine.playStepSfx?.(isJog);
      }
    } else if (!state.grounded) {
      state.currentSprite = 'jump';
    } else if (state.resting) {
      state.currentSprite = 'rest';
    } else {
      state.currentSprite = 'idle';
    }

    if (state.squashTimer > 0) state.squashTimer = Math.max(0, state.squashTimer - dt);
    if (state.stumbleTimer > 0) state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    if (state.thornCooldown > 0) state.thornCooldown = Math.max(0, state.thornCooldown - dt);

    const camX = state.worldX;

    // Update entities & bubbles
    worldEntities.updateWorldEntities(dt, now, camX);

    if (state.textBoxesEnabled) {
      state.ambientWhisperTimer -= dt;
      if (state.ambientWhisperTimer <= 0) {
        state.ambientWhisperTimer =
          AMBIENT_WHISPER_MIN + Math.random() * (AMBIENT_WHISPER_MAX - AMBIENT_WHISPER_MIN);
        bubbles.showContextualWhisper();
      }
    }
    bubbles.updateBubbles(now, camX);

    if (emotions.stepEmotionOverride(dt)) {
      syncEmotionToStore();
    }

    // Gentle biome wildlife audio cues (ocean waves, bamboo clack, night owl)
    audioEngine.maybePlayWildlifeCue?.(dt);

    // Squash & Shadow
    let scaleX = 1;
    let scaleY = 1;
    if (state.squashTimer > 0 && !REDUCED_MOTION) {
      const p = state.squashTimer / 0.14;
      scaleX = 1 + 0.12 * p;
      scaleY = 1 - 0.1 * p;
    }
    const playerSlopeDeg = state.grounded ? getSlopeAngleDeg(state.worldX, state.activeBiome) * 0.55 : 0;
    const shadowBaseY = findSupportSurface(state.worldX, state.playerY + 4, -1, state.activeBiome);
    const shadowSlopeDeg = getSlopeAngleDeg(state.worldX, state.activeBiome);

    if (canvasRenderer) {
      const collections = worldEntities.getCanvasCollections();
      const storeSnap = useGameStore.getState();
      const liveReducedMotion = storeSnap.reducedMotion || REDUCED_MOTION;
      canvasRenderer.render({
        dt,
        elapsed: state.elapsed,
        biome: state.activeBiome,
        time: scene.getActiveTime(),
        weather: state.activeWeather,
        softComfort: htmlEl.dataset.soft === 'true',
        reducedMotion: liveReducedMotion,
        breathRunning: Boolean(storeSnap.breathRunning),
        breathScale: typeof storeSnap.breathScale === 'number' ? storeSnap.breathScale : 1,
        breathPhaseKey: storeSnap.breathPhaseKey || 'breathReady',
        camX,
        anchorX: state.playerAnchorX,
        ...collections,
        player: {
          y: state.playerY,
          facing: state.facing,
          sprite: state.currentSprite || 'idle',
          emotion: state.currentEmotion || 'calm',
          resting: state.resting,
          slopeDeg: playerSlopeDeg,
          scaleX,
          scaleY,
          shadowBaseY,
          shadowSlopeDeg,
        },
        activeSignIdx: state.activeSignIdx,
      });
    }

    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);

  return () => {
    destroyed = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
    scene.destroy();
    breathController.destroy();
    clearTimeout(toastTimer);
    clearTimeout(hudIdleTimer);
    releaseTimers.forEach((timer) => clearTimeout(timer));
    releaseTimers.clear();
    window.removeEventListener('resize', scheduleResize);
    window.removeEventListener('orientationchange', scheduleResize);
    window.visualViewport?.removeEventListener('resize', scheduleResize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('touchstart', onTouchStart);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
