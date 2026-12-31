(() => {
  'use strict';

  const CW = window.CalmWorld;
  const {
    WORLD_WIDTH,
    WALK_SPEED,
    JOG_SPEED,
    AUTO_WALK_SPEED,
    AUTO_BIOME_INTERVAL,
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
    LANG_STORAGE_KEY,
    I18N,
    detectInitialLang,
    PROP_ASSETS,
    BIOME_PROP_ASSETS,
    BIOME_GROUND_ASSETS,
    mod,
    getBlockHeightAt,
    getSlopeAngleDeg,
    findSupportSurface,
    checkAutoJumpAhead,
    createAudioEngine,
    createBubbleManager,
    createEmotionController,
    createSceneController,
    createWorldEntities,
    createUiPanels,
  } = CW;

  let currentLang = detectInitialLang();

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  /* ---------- DOM References ---------- */
  const htmlEl = document.documentElement;
  const bubblesLayer = document.getElementById('bubbles-layer');

  const playerWrap = document.getElementById('player-wrap');
  const playerFlip = document.getElementById('player-flip');
  const playerSpriteWrap = document.getElementById('player-sprite-wrap');
  const playerShadow = document.getElementById('player-shadow');

  const signBanner = document.getElementById('sign-banner');
  const signBannerText = document.getElementById('sign-banner-text');
  const keyHint = document.getElementById('key-hint');
  const biomeVeil = document.getElementById('biome-veil');

  const btnAutowalk = document.getElementById('btn-autowalk');
  const moodIconEl = document.getElementById('mood-icon');
  const moodLabelEl = document.getElementById('mood-label');
  const moodReasonEl = document.getElementById('mood-reason');
  const moodButtons = document.querySelectorAll('[data-mood-btn]');
  const btnLang = document.getElementById('btn-lang');
  const langLabel = document.getElementById('lang-label');
  const btnMute = document.getElementById('btn-mute');
  const sceneToast = document.getElementById('scene-toast');
  let sceneToastTimer = null;

  function showSceneToast(text) {
    if (!sceneToast || !text) return;
    sceneToast.textContent = text;
    sceneToast.hidden = false;
    sceneToast.style.animation = 'none';
    void sceneToast.offsetWidth;
    sceneToast.style.animation = '';
    clearTimeout(sceneToastTimer);
    sceneToastTimer = setTimeout(() => {
      sceneToast.hidden = true;
    }, 1700);
  }

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchJump = document.getElementById('touch-jump');
  const touchRest = document.getElementById('touch-rest');

  const panelStory = document.getElementById('panel-story');
  const panelRelease = document.getElementById('panel-release');
  const panelBiome = document.getElementById('panel-biome');
  const panelWeather = document.getElementById('panel-weather');

  const audioSceneLabelEl = document.getElementById('audio-scene-label');
  const audioTrackTitleEl = document.getElementById('audio-track-title');
  const audioTrackMetaEl = document.getElementById('audio-track-meta');

  /* ---------- Viewport & Safe-Area Metrics ---------- */
  function getSafeAreaInsets() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
    document.body.appendChild(probe);
    const cs = getComputedStyle(probe);
    const insets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
    probe.remove();
    return insets;
  }

  let cachedSafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

  function getGroundOffsetPx() {
    const h = state.viewportH || window.innerHeight;
    const w = state.viewportW || window.innerWidth;
    if (h <= 360) return 58;
    if (h <= 520) return 68;
    return w <= 760 ? 92 : 112;
  }

  /* ---------- Initial Random Scene & Weather ---------- */
  function pickRandomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  const initialBiome = pickRandomItem(BIOME_KEYS);
  const initialTime = pickRandomItem(TIME_KEYS);
  const initialWeather = pickRandomItem(WEATHER_KEYS);

  /* ---------- Game State ---------- */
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
    textBoxesEnabled: true,
    ambientWhisperTimer: 22,
    whisperTurn: 0,
    elapsed: 0,
    activeBiome: initialBiome,
    activeWeather: initialWeather,
    manualMood: null,
    currentEmotion: 'calm',
    currentMoodReason: 'sceneCalm',
    emotionOverride: null,
    lastAppliedEmotion: null,
    lastAppliedMoodReason: null,
    lastAppliedManualMood: undefined,
    activeSignIdx: -1,
    hasInteracted: false,
    viewportW: window.innerWidth,
    playerAnchorX: Math.round(window.innerWidth * 0.34),
  };

  document.body.dataset.biome = initialBiome;
  htmlEl.setAttribute('data-time', initialTime);
  htmlEl.setAttribute('data-weather', initialWeather);

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  const worldCanvasEl = document.getElementById('world-canvas');
  let canvasRenderer = null;

  function updateViewportMetrics() {
    cachedSafeInsets = getSafeAreaInsets();
    const stageRect = worldCanvasEl && worldCanvasEl.parentElement
      ? worldCanvasEl.parentElement.getBoundingClientRect()
      : null;
    const w = Math.max(
      Math.round(stageRect ? stageRect.width : 0),
      window.innerWidth || 0,
      document.documentElement.clientWidth || 0
    );
    const h = Math.max(
      Math.round(stageRect ? stageRect.height : 0),
      window.innerHeight || 0,
      document.documentElement.clientHeight || 0
    );
    state.viewportW = Math.max(1, w);
    state.viewportH = Math.max(1, h);
    state.playerAnchorX = Math.round(
      Math.max(72 + (cachedSafeInsets.left || 0), Math.min(state.viewportW * 0.34, 460))
    );
    state.playerWidth = playerWrap.offsetWidth || 104;
    if (canvasRenderer) {
      canvasRenderer.resize(state.viewportW, state.viewportH);
    }
  }
  updateViewportMetrics();
  window.addEventListener('resize', updateViewportMetrics);
  window.addEventListener('orientationchange', () => {
    setTimeout(updateViewportMetrics, 60);
    setTimeout(updateViewportMetrics, 260);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateViewportMetrics);
  }

  /* ---------- Player Actions ---------- */
  function markInteracted() {
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      keyHint.classList.add('is-hidden');
    }
  }

  function setSprite(name) {
    if (state.currentSprite !== name) {
      state.currentSprite = name;
      playerSpriteWrap.dataset.pose = name;
    }
  }

  /* ---------- Wire Subsystems & Controllers ---------- */
  let bubbleManager;
  let emotionController;
  let sceneController;
  let worldEntities;
  let uiPanels;

  const audioEngine = createAudioEngine({
    getBiome: () => state.activeBiome,
    getWeather: () => state.activeWeather,
    getTime: () => sceneController.getActiveTime(),
    isAutoWalk: () => state.autoWalk,
    getBiomeLabel: (b) => sceneController.getBiomeLabel(b),
    getTimeLabel: (tm) => sceneController.getTimeLabel(tm),
    onAutoTrackEnded: () => sceneController.handleAutoTrackEnded(),
    sceneLabelEl: audioSceneLabelEl,
    trackTitleEl: audioTrackTitleEl,
    trackMetaEl: audioTrackMetaEl,
  });

  const {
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
    maybePlayWildlifeCue,
    syncWeatherAudio,
    applyAudioVolume,
    syncAudioTrack,
    ensureAudio,
    updateAudioMeta,
    saveAudioVolumes,
    syncMusicLoopMode,
  } = audioEngine;

  if (typeof window.createWorldCanvasRenderer === 'function' && worldCanvasEl) {
    canvasRenderer = window.createWorldCanvasRenderer(worldCanvasEl, {
      worldWidth: WORLD_WIDTH,
      groundOffsetFn: getGroundOffsetPx,
      getBlockHeightAt,
      getSlopeAngleDeg,
      biomePropAssets: BIOME_PROP_ASSETS,
      biomeGroundAssets: BIOME_GROUND_ASSETS,
      critterAssets: CRITTER_FRAMES,
      playerAssets: {
        idle: 'assets/world/player-idle.png',
        'walk-1': 'assets/world/player-walk-1.png',
        'walk-2': 'assets/world/player-walk-2.png',
        jump: 'assets/world/player-jump.png',
        rest: 'assets/world/player-rest.png',
      },
      starAsset: 'assets/world/prop-star.png',
      signAsset: PROP_ASSETS.sign,
      onLightning: () => playThunderSfx(),
    });
    if (canvasRenderer) {
      canvasRenderer.resize(state.viewportW, state.viewportH);
      htmlEl.classList.add('use-canvas');
    }
  }

  bubbleManager = createBubbleManager({
    bubblesLayer,
    state,
    getCurrentLang: () => currentLang,
    getActiveTime: () => sceneController.getActiveTime(),
    getGroundOffsetPx,
    getSafeInsets: () => cachedSafeInsets,
    playVoiceSfx,
  });

  emotionController = createEmotionController({
    state,
    t,
    getCurrentLang: () => currentLang,
    getActiveTime: () => sceneController.getActiveTime(),
    playerWrap,
    playerSpriteWrap,
    moodIconEl,
    moodLabelEl,
    moodReasonEl,
    moodButtons,
  });

  worldEntities = createWorldEntities({
    state,
    getCurrentLang: () => currentLang,
    getGroundOffsetPx,
    getCanvasRenderer: () => canvasRenderer,
    panelRelease,
    signBannerText,
    playThornSfx,
    playChimeSfx,
    setEmotionOverride: (...args) => emotionController.setEmotionOverride(...args),
    triggerNpcHappyEmotion: () => emotionController.triggerNpcHappyEmotion(),
    showSpeechBubble: (opts) => bubbleManager.showSpeechBubble(opts),
  });

  sceneController = createSceneController({
    state,
    keys,
    t,
    getCurrentLang: () => currentLang,
    htmlEl,
    biomeVeil,
    btnAutowalk,
    touchRest,
    signBannerText,
    panelStory,
    panelBiome,
    panelWeather,
    audio,
    getCanvasRenderer: () => canvasRenderer,
    markInteracted,
    ensureAudio,
    syncMusicLoopMode,
    syncAudioTrack,
    syncWeatherAudio,
    playTransitionBreezeSfx,
    rebuildLevel: (b) => worldEntities.rebuildLevel(b),
    clearAllBubbles: () => bubbleManager.clearAllBubbles(),
    clearSpeakerCooldowns: () => bubbleManager.clearSpeakerCooldowns(),
    showContextualWhisper: (mode, force) => bubbleManager.showContextualWhisper(mode, force),
    setEmotionOverride: (...args) => emotionController.setEmotionOverride(...args),
    syncEmotionState: (force) => emotionController.syncEmotionState(force),
    closeAllPanels: () => uiPanels.closeAllPanels(),
    showSceneToast,
  });

  uiPanels = createUiPanels({
    state,
    t,
    htmlEl,
    signBanner,
    panelStory,
    panelRelease,
    panelBiome,
    panelWeather,
    btnMute,
    audio,
    ensureAudio,
    saveAudioVolumes,
    applyAudioVolume,
    playChimeSfx,
    renderCurrentStory: (opts) => sceneController.renderCurrentStory(opts),
    syncEmotionState: (force) => emotionController.syncEmotionState(force),
    setEmotionOverride: (...args) => emotionController.setEmotionOverride(...args),
    clearAllBubbles: () => bubbleManager.clearAllBubbles(),
    spawnReleaseMotes: () => worldEntities.spawnReleaseMotes(),
  });

  worldEntities.rebuildLevel(state.activeBiome);
  state.playerY = getBlockHeightAt(state.worldX, state.activeBiome);

  emotionController.bindEvents();
  sceneController.bindEvents();
  uiPanels.bindEvents();

  function triggerJump() {
    markInteracted();
    if (!state.grounded) return;
    state.resting = false;
    touchRest.setAttribute('aria-pressed', 'false');
    state.grounded = false;
    state.vy = JUMP_VELOCITY;
    setSprite('jump');
    playJumpSfx();
  }

  function toggleRest(forceState) {
    markInteracted();
    if (!state.grounded) return;
    const next = typeof forceState === 'boolean' ? forceState : !state.resting;
    state.resting = next;
    touchRest.setAttribute('aria-pressed', String(next));
    if (next) {
      state.vx = 0;
      setSprite('rest');
      playRestChimeSfx();
    }
  }

  /* ---------- Main Animation Loop ---------- */
  let lastTime = performance.now();
  let rafId = null;

  function tick(now) {
    rafId = null;
    if (document.hidden) return;
    const dt = Math.min(MAX_DT, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    state.elapsed += dt;

    // 1. Horizontal input
    let moveDir = 0;
    if (keys.left && !keys.right) moveDir = -1;
    else if (keys.right && !keys.left) moveDir = 1;
    else if (state.autoWalk && !state.resting) moveDir = 1;

    if (moveDir !== 0 && state.resting) {
      state.resting = false;
      touchRest.setAttribute('aria-pressed', 'false');
    }

    const isAutoOnly = moveDir === 1 && !keys.right && state.autoWalk;
    const targetSpeed =
      moveDir === 0
        ? 0
        : isAutoOnly
          ? AUTO_WALK_SPEED
          : moveDir * (keys.shift ? JOG_SPEED : WALK_SPEED);

    const damping = moveDir === 0 ? 10 : 8.5;
    state.vx += (targetSpeed - state.vx) * Math.min(1, damping * dt);
    if (Math.abs(state.vx) < 2 && moveDir === 0) state.vx = 0;

    if (Math.abs(state.vx) > 6) {
      state.facing = state.vx >= 0 ? 1 : -1;
    }

    // 1a. Gentle auto-jump over steps and thorns while Auto-Walk is active
    if (isAutoOnly && state.grounded && !state.resting) {
      if (checkAutoJumpAhead(state.worldX, state.playerY, 1, state.activeBiome)) {
        triggerJump();
      }
    }

    // 1b. Horizontal movement along smooth curved mountain path
    const prevX = state.worldX;
    state.worldX = mod(prevX + state.vx * dt, WORLD_WIDTH);

    // Gently keep grounded player attached to the curving slope when walking up or down
    const slopeAtNewX = getBlockHeightAt(state.worldX, state.activeBiome);
    if (state.grounded && state.playerY <= getBlockHeightAt(prevX, state.activeBiome) + 2) {
      state.playerY = slopeAtNewX;
    }

    // 1c. Auto-walk waits for the current music track to finish before switching biome, time, and weather
    if (state.autoWalk && !state.resting && !keys.left && !keys.right) {
      if (state.autoTrackEnded || (audio.activeDeck && audio.activeDeck.ended)) {
        sceneController.advanceAutoScene();
      } else if (sceneController.isAutoMusicActive()) {
        state.autoBiomeTimer = 0;
      } else {
        state.autoBiomeTimer += dt;
        if (state.autoBiomeTimer >= AUTO_BIOME_INTERVAL) {
          sceneController.advanceAutoScene();
        }
      }
      sceneController.updateAutoProgress();
    }

    // 2. Vertical jump & ledge/terrace landing physics
    const prevY = state.playerY;
    if (!state.grounded) {
      state.vy -= GRAVITY * dt;
      state.playerY += state.vy * dt;
    }

    const supportY = findSupportSurface(state.worldX, prevY, state.vy, state.activeBiome);
    if (state.playerY <= supportY && state.vy <= 0) {
      const wasAirborne = !state.grounded;
      state.playerY = supportY;
      state.vy = 0;
      state.grounded = true;
      if (wasAirborne) {
        state.squashTimer = 0.14;
        playLandSfx();
      }
    } else if (state.grounded && state.playerY > supportY + 2) {
      // Gently stepped off a terrace or ledge
      state.grounded = false;
    }

    if (state.squashTimer > 0) {
      state.squashTimer = Math.max(0, state.squashTimer - dt);
    }
    if (state.stumbleTimer > 0) {
      state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    }
    if (state.thornCooldown > 0) {
      state.thornCooldown = Math.max(0, state.thornCooldown - dt);
    }
    emotionController.stepEmotionOverride(dt);

    // 3. Player sprite selection
    if (!state.grounded) {
      setSprite('jump');
    } else if (state.resting) {
      setSprite('rest');
    } else if (Math.abs(state.vx) > 18) {
      // Advance each alternating foot pose in proportion to world speed so the
      // feet cover roughly the same ground distance at walking and jogging pace.
      const cyclePeriod = Math.max(0.085, Math.min(0.24, 34 / Math.abs(state.vx)));
      state.walkTimer += dt;
      if (state.walkTimer >= cyclePeriod) {
        state.walkTimer = 0;
        state.walkFrame = state.walkFrame === 0 ? 1 : 0;
        playStepSfx(Math.abs(state.vx) > 250);
      }
      setSprite(state.walkFrame === 0 ? 'walk-1' : 'walk-2');
    } else {
      state.walkTimer = 0;
      setSprite('idle');
    }

    // 4-7b. Multi-Layer Parallax & Props (DOM fallback only when Canvas is inactive)
    const camX = state.worldX;
    if (!canvasRenderer) {
      worldEntities.renderDomFallbackWorld(camX, state.elapsed);
    }

    // 7c-10. Thorns, NPCs, Signposts, Critters & Floating Stars
    worldEntities.updateWorldEntities(dt, now, camX);

    // 10b. Occasional calm contextual whisper (weather × time × biome) while wandering
    maybePlayWildlifeCue(dt);
    state.ambientWhisperTimer -= dt;
    if (state.ambientWhisperTimer <= 0) {
      if (!bubbleManager.hasActiveBubbles()) {
        bubbleManager.showContextualWhisper();
      }
      state.ambientWhisperTimer =
        AMBIENT_WHISPER_MIN + Math.random() * (AMBIENT_WHISPER_MAX - AMBIENT_WHISPER_MIN);
    }

    // 10c. Update positions & expiry of active in-world speech bubbles
    bubbleManager.updateBubbles(now, camX);

    // 11. Render Player + Dynamic AO Contact Shadow
    const playerWidth = state.playerWidth || 104;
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
    const heightAboveShadow = Math.max(0, state.playerY - shadowBaseY);
    const shadowScale = Math.max(0.38, 1 - heightAboveShadow / 180);
    const shadowAlpha = Math.max(0.14, 0.96 - heightAboveShadow / 160);

    if (canvasRenderer) {
      const collections = worldEntities.getCanvasCollections();
      canvasRenderer.render({
        dt,
        elapsed: state.elapsed,
        biome: state.activeBiome,
        time: sceneController.getActiveTime(),
        weather: state.activeWeather,
        softComfort: htmlEl.dataset.soft === 'true',
        reducedMotion: REDUCED_MOTION,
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
    } else {
      playerWrap.style.transform = `translate3d(${state.playerAnchorX - playerWidth * 0.5}px, ${-state.playerY}px, 0) rotate(${playerSlopeDeg.toFixed(1)}deg) scale(${scaleX}, ${scaleY})`;
      playerFlip.style.transform = `scaleX(${state.facing})`;
      playerWrap.classList.toggle('is-resting', state.resting);
      playerWrap.classList.toggle('is-stumbling', state.stumbleTimer > 0);
      playerShadow.style.transform = `translate3d(${state.playerAnchorX - 32}px, ${-shadowBaseY}px, 0) rotate(${shadowSlopeDeg.toFixed(1)}deg) scaleX(${shadowScale})`;
      playerShadow.style.opacity = String(shadowAlpha);
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    document.documentElement.classList.toggle('is-tab-hidden', hidden);
    if (hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      worldEntities.resetRenderCaches();
      startLoop();
    }
  });

  startLoop();

  /* ---------- Keyboard Controls ---------- */
  function isTypingInField(target) {
    return target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      uiPanels.closeAllPanels();
      return;
    }
    if (isTypingInField(e.target)) return;

    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      keys.left = true;
      markInteracted();
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      keys.right = true;
      markInteracted();
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      keys.shift = true;
    } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      e.preventDefault();
      triggerJump();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      if (!e.repeat) toggleRest();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
  });

  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
    keys.shift = false;
  });

  /* ---------- Touch Controls ---------- */
  function bindHoldButton(btn, keyName) {
    const start = (e) => {
      e.preventDefault();
      keys[keyName] = true;
      btn.classList.add('is-pressed');
      markInteracted();
    };
    const end = (e) => {
      e.preventDefault();
      keys[keyName] = false;
      btn.classList.remove('is-pressed');
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', end);
  }

  bindHoldButton(touchLeft, 'left');
  bindHoldButton(touchRight, 'right');

  touchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    touchJump.classList.add('is-pressed');
    triggerJump();
  });
  touchJump.addEventListener('pointerup', () => touchJump.classList.remove('is-pressed'));
  touchJump.addEventListener('pointercancel', () => touchJump.classList.remove('is-pressed'));

  touchRest.addEventListener('click', () => toggleRest());

  /* ---------- Apply Language & Switcher ---------- */
  function applyLanguage(lang, persist = false) {
    currentLang = lang === 'vi' ? 'vi' : 'en';
    htmlEl.lang = currentLang;
    document.title = t('pageTitle');
    langLabel.textContent = currentLang.toUpperCase();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      el.setAttribute('alt', t(el.dataset.i18nAlt));
    });

    btnMute.textContent = audio.muted ? t('unmute') : t('mute');
    updateAudioMeta();
    uiPanels.updateBreathPatternDesc();
    uiPanels.syncBreathLanguage();

    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[state.activeBiome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }

    bubbleManager.refreshActiveBubbleLanguage();
    uiPanels.syncTextBoxesToggle();
    sceneController.renderCurrentStory();
    sceneController.syncDockTriggers();
    emotionController.syncEmotionState(true);

    if (persist) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (_) {
        // Private browsing or blocked storage — ignore silently
      }
    }
  }

  btnLang.addEventListener('click', () => {
    const nextLang = currentLang === 'vi' ? 'en' : 'vi';
    applyLanguage(nextLang, true);
  });

  applyLanguage(currentLang, false);
})();
