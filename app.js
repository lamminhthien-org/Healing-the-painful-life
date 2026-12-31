(() => {
  'use strict';

  const CW = window.CalmWorld;
  const {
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
    I18N,
    detectInitialLang,
    SIGNPOSTS,
    FAR_TREES,
    MID_PROPS,
    PROP_ASSETS,
    BIOME_PROP_ASSETS,
    SNAILS_DATA,
    BEES_DATA,
    FROGS_DATA,
    STARS_DATA,
    CLOUDS_DATA,
    BIOME_GROUND_ASSETS,
    BIOME_LEVELS,
    mod,
    wrappedDelta,
    getBlockHeightAt,
    getSlopeAngleDeg,
    findSupportSurface,
    checkAutoJumpAhead,
    appendBiomePropImages,
    createBiomeGroundedProp,
    createGroundedProp,
    createCritterEl,
    createTerrainLedgeEl,
    createThornEl,
    createNpcEl,
    buildAmbientMotes,
    buildWeatherDomLayers,
    createAudioEngine,
  } = CW;

  let currentLang = detectInitialLang();

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  /* ---------- DOM References ---------- */
  const htmlEl = document.documentElement;
  const cloudsLayer = document.getElementById('clouds-layer');
  const bgCloudRidge = document.getElementById('bg-cloud-ridge');
  const bgBiomeFar = document.getElementById('bg-biome-far');
  const bgMountains = document.getElementById('bg-mountains');
  const bgHillsLarge = document.getElementById('bg-hills-large');
  const bgForest = document.getElementById('bg-forest');
  const hillsLayer = document.getElementById('hills-layer');
  const farPropsLayer = document.getElementById('far-props-layer');
  const midPropsLayer = document.getElementById('mid-props-layer');
  const terrainLayer = document.getElementById('terrain-layer');
  const npcsLayer = document.getElementById('npcs-layer');
  const bubblesLayer = document.getElementById('bubbles-layer');
  const crittersLayer = document.getElementById('critters-layer');
  const starsLayer = document.getElementById('stars-layer');
  const ambientMotesLayer = document.getElementById('ambient-motes');
  const weatherRainLayer = document.getElementById('weather-rain');
  const weatherWindLayer = document.getElementById('weather-wind');
  const weatherMistLayer = document.getElementById('weather-mist');
  const rainRipplesLayer = document.getElementById('rain-ripples-layer');
  const skyBirdsLayer = document.getElementById('sky-birds-layer');
  const effectsLayer = document.getElementById('effects-layer');
  const groundFillPath = document.getElementById('ground-fill-path');
  const groundAoPath = document.getElementById('ground-ao-path');
  const groundCapShadowPath = document.getElementById('ground-cap-shadow-path');
  const groundCapPath = document.getElementById('ground-cap-path');
  const groundRimPath = document.getElementById('ground-rim-path');
  const patGroundFill = document.getElementById('pat-ground-fill');
  const patGroundFillImg = document.getElementById('pat-ground-fill-img');

  const playerWrap = document.getElementById('player-wrap');
  const playerFlip = document.getElementById('player-flip');
  const playerSpriteWrap = document.getElementById('player-sprite-wrap');
  const playerShadow = document.getElementById('player-shadow');

  const signBanner = document.getElementById('sign-banner');
  const signBannerText = document.getElementById('sign-banner-text');
  const keyHint = document.getElementById('key-hint');
  const biomeVeil = document.getElementById('biome-veil');

  const btnAutowalk = document.getElementById('btn-autowalk');
  const btnSoft = document.getElementById('btn-soft');
  const btnTextBoxes = document.getElementById('btn-text-boxes');
  const textBoxesStateEl = document.getElementById('text-boxes-state');
  const btnAudio = document.getElementById('btn-audio');
  const btnBreath = document.getElementById('btn-breath');
  const btnStory = document.getElementById('btn-story');
  const btnMood = document.getElementById('btn-mood');
  const moodIconEl = document.getElementById('mood-icon');
  const moodLabelEl = document.getElementById('mood-label');
  const moodReasonEl = document.getElementById('mood-reason');
  const moodButtons = document.querySelectorAll('[data-mood-btn]');
  const btnRelease = document.getElementById('btn-release');
  const btnSupport = document.getElementById('btn-support');
  const btnMenu = document.getElementById('btn-menu');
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

  const panelAudio = document.getElementById('panel-audio');
  const panelMenu = document.getElementById('panel-menu');
  const panelBreath = document.getElementById('panel-breath');
  const panelStory = document.getElementById('panel-story');
  const panelMood = document.getElementById('panel-mood');
  const panelRelease = document.getElementById('panel-release');
  const panelSupport = document.getElementById('panel-support');
  const btnBiome = document.getElementById('btn-biome');
  const btnWeather = document.getElementById('btn-weather');
  const panelBiome = document.getElementById('panel-biome');
  const panelWeather = document.getElementById('panel-weather');
  const dockBiomeIcon = document.getElementById('dock-biome-icon');
  const dockBiomeLabel = document.getElementById('dock-biome-label');
  const dockWeatherIcon = document.getElementById('dock-weather-icon');
  const dockWeatherLabel = document.getElementById('dock-weather-label');
  const biomeCountBadge = document.getElementById('biome-count-badge');
  const weatherCountBadge = document.getElementById('weather-count-badge');


  const audioSceneLabelEl = document.getElementById('audio-scene-label');
  const audioTrackTitleEl = document.getElementById('audio-track-title');
  const audioTrackMetaEl = document.getElementById('audio-track-meta');
  const volMusicInput = document.getElementById('vol-music');
  const valMusicOutput = document.getElementById('val-music');
  const volSfxInput = document.getElementById('vol-sfx');
  const valSfxOutput = document.getElementById('val-sfx');

  /* ---------- Build World Elements ---------- */
  const cloudEls = CLOUDS_DATA.map((c) => {
    const img = document.createElement('img');
    img.src = c.src;
    img.className = 'cloud-img';
    img.alt = '';
    img.width = c.w;
    img.style.width = `${c.w}px`;
    img.style.top = `${c.y}px`;
    img.draggable = false;
    cloudsLayer.appendChild(img);
    return { ...c, el: img };
  });

  const farTreeEls = FAR_TREES.map((t, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap world-prop-wrap--far';
    wrap.style.width = `${t.w}px`;
    wrap.style.height = `${t.h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao prop-ao--landmark';
    ao.style.width = `${Math.round(t.w * 2.1)}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, 'farTree', 'world-prop--tree-far', idx);
    farPropsLayer.appendChild(wrap);
    return { ...t, kind: 'farTree', el: wrap };
  });

  const midPropEls = MID_PROPS.map((p, idx) =>
    createBiomeGroundedProp(midPropsLayer, p.type, `world-prop--${p.type}`, p.x, p.w, p.h, p.ao, idx + 3)
  );

  const signEls = SIGNPOSTS.map((s) => {
    const prop = createGroundedProp(midPropsLayer, PROP_ASSETS.sign, 'world-prop--sign', s.x, 78, 78, 44);
    prop.el.classList.add('world-prop-wrap--sign');
    return {
      ...s,
      ...prop,
    };
  });

  const snailEls = SNAILS_DATA.map((s) => ({
    ...s,
    x: s.baseX,
    animTimer: s.phase,
    ...createCritterEl(crittersLayer, 'snail', s.size, true),
  }));

  const beeEls = BEES_DATA.map((b) => ({
    ...b,
    x: b.baseX,
    dir: 1,
    animTimer: b.phase,
    ...createCritterEl(crittersLayer, 'bee', b.size, false),
  }));

  const frogEls = FROGS_DATA.map((f) => ({
    ...f,
    y: 0,
    vy: 0,
    hopTimer: f.phase,
    ...createCritterEl(crittersLayer, 'frog', f.size, true),
  }));

  const starEls = STARS_DATA.map((st) => {
    const img = document.createElement('img');
    img.src = 'assets/world/prop-star.png';
    img.className = 'world-star';
    img.alt = '';
    img.draggable = false;
    starsLayer.appendChild(img);
    return { ...st, el: img, collected: false, respawnAt: 0 };
  });

  buildAmbientMotes(ambientMotesLayer);
  buildWeatherDomLayers({
    weatherRainLayer,
    rainRipplesLayer,
    weatherWindLayer,
    weatherMistLayer,
    skyBirdsLayer,
  });

  /* ---------- Curving Mountain / Hill Ground & Contextual NPCs ---------- */
  let levelBlocks = [];
  let levelLedges = [];
  let levelThorns = [];
  let levelNpcs = [];
  const speakerCooldowns = new Map();
  const speakerLineCounters = new Map();
  const activeBubbles = [];
  let lastBubbleAt = 0;
  let lastBubbleWorldX = null;


  let lastGroundKey = '';
  function renderCurvedGround(camX) {
    const vw = state.viewportW;
    const vh = state.viewportH || window.innerHeight;
    const biome = state.activeBiome;
    const key = `${Math.round(camX * 2)}|${biome}|${vw}|${vh}`;
    if (key === lastGroundKey) return;
    lastGroundKey = key;

    const baseGroundY = vh - getGroundOffsetPx();
    const step = 32;
    const count = Math.ceil((vw + step * 3) / step) + 1;

    let lineD = '';
    let aoD = '';
    let capShadowD = '';
    let capD = '';
    let lastX = 0;

    for (let i = 0; i < count; i++) {
      const sx = -step + i * step;
      const wx = camX + (sx - state.playerAnchorX);
      const sy = baseGroundY - getBlockHeightAt(wx, biome);
      const sxStr = sx.toFixed(1);
      const syStr = sy.toFixed(1);
      if (i === 0) {
        lineD = `M ${sxStr} ${syStr}`;
        aoD = `M ${sxStr} ${syStr}`;
        capShadowD = `M ${sxStr} ${syStr}`;
        capD = `M ${sxStr} ${syStr}`;
      } else {
        lineD += ` L ${sxStr} ${syStr}`;
        aoD += ` L ${sxStr} ${(sy + 18).toFixed(1)}`;
        capShadowD += ` L ${sxStr} ${(sy + 10).toFixed(1)}`;
        capD += ` L ${sxStr} ${(sy + 7).toFixed(1)}`;
      }
      lastX = sx;
    }

    const fillD = `${lineD} L ${lastX.toFixed(1)} ${vh + 40} L ${(-step).toFixed(1)} ${vh + 40} Z`;
    groundFillPath.setAttribute('d', fillD);
    groundAoPath.setAttribute('d', aoD);
    groundCapShadowPath.setAttribute('d', capShadowD);
    groundCapPath.setAttribute('d', capD);
    groundRimPath.setAttribute('d', lineD);

    const tileShiftX = -mod(camX - state.playerAnchorX, 96);
    patGroundFill.setAttribute('patternTransform', `translate(${tileShiftX.toFixed(1)}, 0)`);
  }

  function rebuildLevel(biome) {
    const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;
    terrainLayer.innerHTML = '';
    npcsLayer.innerHTML = '';
    levelBlocks = [];
    levelLedges = level.ledges.map((l) => createTerrainLedgeEl(terrainLayer, l, biome));
    levelThorns = level.thorns.map((th) => createThornEl(terrainLayer, th, biome));
    levelNpcs = level.npcs.map((npc) => createNpcEl(npcsLayer, npc, biome));
    if (patGroundFillImg && BIOME_GROUND_ASSETS[biome]) {
      patGroundFillImg.setAttribute('href', BIOME_GROUND_ASSETS[biome]);
    }
  }

  /* ---------- Contextual Bilingual Speech Bubbles ---------- */
  function pickDialogueLine(category) {
    const dict = I18N[currentLang].dialogue;
    const list = dict && dict[category];
    if (!Array.isArray(list) || !list.length) return '';
    const count = speakerLineCounters.get(category) || 0;
    speakerLineCounters.set(category, count + 1);
    return list[count % list.length];
  }

  function isCompactLandscape() {
    const h = state.viewportH || window.innerHeight;
    return h <= 520;
  }

  function isCompactBubbleViewport() {
    const w = state.viewportW || window.innerWidth;
    const h = state.viewportH || window.innerHeight;
    return w <= 900 || h <= 520;
  }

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

  function removeBubbleAt(idx) {
    const item = activeBubbles[idx];
    if (!item) return;
    if (item.sourceEl) item.sourceEl.classList.remove('is-speaking');
    item.el.classList.remove('is-visible');
    const elRef = item.el;
    setTimeout(() => elRef.remove(), 420);
    activeBubbles.splice(idx, 1);
  }

  function clearAllBubbles() {
    while (activeBubbles.length) {
      removeBubbleAt(0);
    }
  }

  function showSpeechBubble({
    id,
    speakerKey,
    category,
    fixedText,
    signIndex,
    contextPool = null,
    contextKey = null,
    contextIndex = 0,
    worldX,
    worldY = 120,
    variant = 'default',
    durationMs = BUBBLE_DURATION_MS,
    cooldownMs = 15000,
    followPlayer = false,
    sourceEl = null,
    force = false,
  }) {
    if (!state.textBoxesEnabled) return false;

    const now = performance.now();
    if (!force && id) {
      const until = speakerCooldowns.get(id) || 0;
      if (now < until) return false;
    }

    if (!force && now - lastBubbleAt < GLOBAL_BUBBLE_COOLDOWN_MS) {
      return false;
    }

    const refX = followPlayer ? state.worldX : worldX;
    if (
      !force &&
      variant !== 'ambient' &&
      lastBubbleWorldX !== null &&
      typeof refX === 'number' &&
      Math.abs(wrappedDelta(refX, lastBubbleWorldX)) < GLOBAL_BUBBLE_MIN_DIST
    ) {
      return false;
    }

    // Keep text sparse: show at most 1 gentle bubble at a time across viewports
    const maxBubbles = 1;
    const minWorldGap = isCompactBubbleViewport() ? 560 : 520;
    if (!force && activeBubbles.length >= maxBubbles) {
      return false;
    }
    if (!force && activeBubbles.length > 0) {
      for (let i = 0; i < activeBubbles.length; i++) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < minWorldGap) {
          return false;
        }
      }
    }
    if (force && activeBubbles.length > 0) {
      const refX = followPlayer ? state.worldX : worldX;
      for (let i = activeBubbles.length - 1; i >= 0; i--) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < minWorldGap || activeBubbles.length >= maxBubbles) {
          removeBubbleAt(i);
        }
      }
    }

    const speakers = I18N[currentLang].dialogue.speakers;
    const speakerLabel = speakers[speakerKey] || '';
    let lineIndex = 0;
    let text = fixedText || '';
    if (!text && category) {
      const pool = I18N[currentLang].dialogue[category];
      lineIndex = Array.isArray(pool) && pool.length
        ? (speakerLineCounters.get(category) || 0) % pool.length
        : 0;
      text = pickDialogueLine(category);
    }
    if (!text) return false;

    const el = document.createElement('div');
    el.className = 'speech-bubble';
    if (variant === 'ambient') el.classList.add('is-ambient');
    if (variant === 'thorn') el.classList.add('is-thorn');

    const speakerEl = document.createElement('span');
    speakerEl.className = 'speech-bubble__speaker';
    speakerEl.textContent = speakerLabel;
    el.appendChild(speakerEl);

    const textEl = document.createElement('span');
    textEl.className = 'speech-bubble__text';
    textEl.textContent = text;
    el.appendChild(textEl);

    bubblesLayer.appendChild(el);

    if (sourceEl) sourceEl.classList.add('is-speaking');
    if (id) speakerCooldowns.set(id, now + cooldownMs);
    lastBubbleAt = now;
    if (typeof refX === 'number') {
      lastBubbleWorldX = refX;
    }

    const entry = {
      id,
      speakerKey,
      category,
      contextKey,
      contextPool,
      contextIndex,
      lineIndex,
      signIndex,
      worldX,
      worldY,
      followPlayer,
      sourceEl,
      el,
      speakerEl,
      textEl,
      expiresAt: now + durationMs,
    };
    activeBubbles.push(entry);

    requestAnimationFrame(() => {
      el.classList.add('is-visible');
    });
    if (variant !== 'thorn' && variant !== 'ambient') {
      playVoiceSfx();
    }
    return true;
  }

  function updateBubbles(now, camX) {
    const groundPx = getGroundOffsetPx();
    const vh = state.viewportH || window.innerHeight;
    const vw = state.viewportW || window.innerWidth;
    const compactLand = isCompactLandscape();
    const safeLeft = cachedSafeInsets.left || 0;
    const safeRight = cachedSafeInsets.right || 0;
    const safeTop = cachedSafeInsets.top || 0;
    const topHudReserve = (compactLand ? 54 : (vw <= 760 ? 64 : 78)) + safeTop;

    for (let i = activeBubbles.length - 1; i >= 0; i--) {
      const b = activeBubbles[i];
      if (now >= b.expiresAt) {
        removeBubbleAt(i);
        continue;
      }

      let targetX;
      let bottomPx;
      if (b.followPlayer) {
        targetX = state.playerAnchorX;
        const playerBubbleOffset = compactLand ? (vh <= 360 ? 116 : 132) : (vw <= 760 ? 158 : 194);
        bottomPx = groundPx + state.playerY + playerBubbleOffset;
      } else {
        const dx = wrappedDelta(b.worldX, camX);
        targetX = state.playerAnchorX + dx;
        const rawWorldY = compactLand ? Math.min(b.worldY, vh <= 360 ? 118 : 136) : b.worldY;
        bottomPx = groundPx + rawWorldY;
      }

      const halfW = (b.el.offsetWidth || (compactLand ? 240 : 260)) * 0.5;
      const bubbleH = b.el.offsetHeight || 58;
      const minX = safeLeft + halfW + 12;
      const maxX = Math.max(minX, vw - safeRight - halfW - 12);
      const clampedX = Math.max(minX, Math.min(maxX, targetX));
      const maxBottom = Math.max(groundPx + 48, vh - topHudReserve - bubbleH);
      const clampedBottom = Math.min(bottomPx, maxBottom);
      const tailOffsetPct = Math.max(16, Math.min(84, 50 + ((targetX - clampedX) / Math.max(1, halfW * 2)) * 100));
      b.el.style.left = `${clampedX}px`;
      b.el.style.bottom = `${clampedBottom}px`;
      b.el.style.setProperty('--tail-x', `${tailOffsetPct}%`);
    }
  }

  function refreshActiveBubbleLanguage() {
    const dict = I18N[currentLang].dialogue;
    for (let i = 0; i < activeBubbles.length; i++) {
      const b = activeBubbles[i];
      b.speakerEl.textContent = dict.speakers[b.speakerKey] || '';
      if (typeof b.signIndex === 'number') {
        const signMap = I18N[currentLang].signposts;
        const msgs = signMap[state.activeBiome] || signMap.meadow;
        b.textEl.textContent = msgs[b.signIndex % msgs.length];
      } else if (b.contextPool && b.contextKey) {
        const list = I18N[currentLang][b.contextPool]?.[b.contextKey];
        if (Array.isArray(list) && list.length) {
          b.textEl.textContent = list[b.contextIndex % list.length];
        }
      } else if (b.category && Array.isArray(dict[b.category])) {
        const list = dict[b.category];
        b.textEl.textContent = list[b.lineIndex % list.length];
      }
    }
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

  rebuildLevel(state.activeBiome);
  state.playerY = getBlockHeightAt(state.worldX, state.activeBiome);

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

  /* ---------- Emotion Engine ---------- */
  function getEmotionLabel(emotion) {
    const keyMap = {
      calm: 'moodCalm',
      happy: 'moodHappy',
      sad: 'moodSad',
      angry: 'moodAngry',
      crying: 'moodCrying',
    };
    return t(keyMap[emotion] || 'moodCalm');
  }

  function getMoodReasonText(reasonKey) {
    const dict = I18N[currentLang].moodReason;
    if (dict && dict[reasonKey]) return dict[reasonKey];
    const fallback = I18N.en.moodReason;
    return (fallback && fallback[reasonKey]) || '';
  }

  function getSceneBaseEmotion() {
    const time = getActiveTime();
    const weather = state.activeWeather;
    const biome = state.activeBiome;
    if (weather === 'storm') {
      return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneThunder' };
    }
    if (biome === 'storm') {
      return { emotion: time === 'dawn' ? 'sad' : 'crying', reason: 'sceneStorm' };
    }
    if (biome === 'ruins') {
      return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneRuins' };
    }
    if (biome === 'gale') {
      return { emotion: time === 'sunset' ? 'angry' : 'sad', reason: 'sceneGale' };
    }
    if (weather === 'rain' && time === 'night') {
      return { emotion: 'crying', reason: 'sceneRainNight' };
    }
    if (weather === 'rain') {
      return { emotion: 'sad', reason: 'sceneRain' };
    }
    if (weather === 'mist' && (biome === 'snow' || time === 'night')) {
      return { emotion: 'sad', reason: 'sceneMist' };
    }
    if (weather === 'windy' && biome === 'desert') {
      return { emotion: 'angry', reason: 'sceneWindyDesert' };
    }
    if (weather === 'clear' && time === 'dawn' && (biome === 'meadow' || biome === 'autumn' || biome === 'coast' || biome === 'asia')) {
      return { emotion: 'happy', reason: 'sceneDawnHappy' };
    }
    if (weather === 'clear' && time === 'sunset' && (biome === 'meadow' || biome === 'coast')) {
      return { emotion: 'happy', reason: 'sceneSunsetHappy' };
    }
    return { emotion: 'calm', reason: 'sceneCalm' };
  }

  function setEmotionOverride(emotion, reasonKey, durationSec, queue = [], priority = 2) {
    if (!EMOTION_KEYS.includes(emotion)) return;
    if (state.manualMood) return;
    const current = state.emotionOverride;
    if (current && current.priority > priority) return;
    state.emotionOverride = {
      emotion,
      reason: reasonKey,
      remaining: Math.max(0.2, durationSec),
      priority,
      queue: Array.isArray(queue) ? queue.slice() : [],
    };
    syncEmotionState();
  }

  function triggerNpcHappyEmotion() {
    if (state.manualMood) return;
    const current = state.emotionOverride;
    if (
      current &&
      (current.emotion === 'angry' || current.emotion === 'crying' || current.reason === 'story')
    ) {
      return;
    }
    setEmotionOverride('happy', 'npc', 2.8, [], 1);
  }

  function computeActiveEmotion() {
    if (state.manualMood && EMOTION_KEYS.includes(state.manualMood)) {
      return { emotion: state.manualMood, reason: 'manual' };
    }
    if (state.emotionOverride) {
      return {
        emotion: state.emotionOverride.emotion,
        reason: state.emotionOverride.reason,
      };
    }
    if (state.resting) {
      return { emotion: 'calm', reason: 'rest' };
    }
    return getSceneBaseEmotion();
  }

  function updateMoodHud(emotion, reasonKey, force = false) {
    const activeChoice = state.manualMood || 'auto';
    if (
      !force &&
      state.lastAppliedEmotion === emotion &&
      state.lastAppliedMoodReason === reasonKey &&
      state.lastAppliedManualMood === activeChoice
    ) {
      return;
    }
    state.lastAppliedEmotion = emotion;
    state.lastAppliedMoodReason = reasonKey;
    state.lastAppliedManualMood = activeChoice;

    if (playerWrap) playerWrap.dataset.emotion = emotion;
    if (playerSpriteWrap) playerSpriteWrap.dataset.emotion = emotion;
    if (moodIconEl) moodIconEl.textContent = EMOTION_ICONS[emotion] || EMOTION_ICONS.calm;
    if (moodLabelEl) moodLabelEl.textContent = getEmotionLabel(emotion);
    if (moodReasonEl) moodReasonEl.textContent = getMoodReasonText(reasonKey);
    if (moodButtons && moodButtons.length) {
      moodButtons.forEach((btn) => {
        const isActive = btn.dataset.moodBtn === activeChoice;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }
  }

  function syncEmotionState(force = false) {
    const next = computeActiveEmotion();
    state.currentEmotion = next.emotion;
    state.currentMoodReason = next.reason;
    updateMoodHud(next.emotion, next.reason, force);
  }

  function stepEmotionOverride(dt) {
    const ov = state.emotionOverride;
    if (ov && !state.manualMood) {
      ov.remaining -= dt;
      if (ov.remaining <= 0) {
        if (ov.queue && ov.queue.length > 0) {
          const nextStep = ov.queue.shift();
          state.emotionOverride = {
            emotion: nextStep.emotion,
            reason: nextStep.reason,
            remaining: Math.max(0.2, nextStep.duration),
            priority: typeof nextStep.priority === 'number' ? nextStep.priority : ov.priority,
            queue: ov.queue,
          };
        } else {
          state.emotionOverride = null;
        }
      }
    }
    syncEmotionState();
  }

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

  let biomeTransitionTimer = null;
  let biomeHoldTimer = null;

  function isAutoMusicActive() {
    const deck = audio.activeDeck;
    return Boolean(
      audio.unlocked &&
      !audio.muted &&
      audio.volume > 0 &&
      deck &&
      !deck.error &&
      (!deck.paused || deck.ended)
    );
  }


  /* ---------- Scene Audio Engine ---------- */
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
  } = createAudioEngine({
    getBiome: () => state.activeBiome,
    getWeather: () => state.activeWeather,
    getTime: () => getActiveTime(),
    isAutoWalk: () => state.autoWalk,
    getBiomeLabel: (b) => getBiomeLabel(b),
    getTimeLabel: (tm) => getTimeLabel(tm),
    onAutoTrackEnded: () => handleAutoTrackEnded(),
    sceneLabelEl: audioSceneLabelEl,
    trackTitleEl: audioTrackTitleEl,
    trackMetaEl: audioTrackMetaEl,
  });

  function advanceAutoScene() {
    state.autoBiomeTimer = 0;
    state.autoTrackEnded = false;
    const currentTimeIdx = TIME_KEYS.indexOf(getActiveTime());
    const nextTimeIdx = (currentTimeIdx + 1) % TIME_KEYS.length;
    const nextBiomeIdx = (BIOME_KEYS.indexOf(state.activeBiome) + 1) % BIOME_KEYS.length;
    const nextWeather = pickRandomWeather();
    setActiveBiome(BIOME_KEYS[nextBiomeIdx], {
      withTransition: true,
      nextTime: TIME_KEYS[nextTimeIdx],
      nextWeather,
    });
  }

  function handleAutoTrackEnded() {
    if (!state.autoWalk) return;
    if (state.resting || keys.left || keys.right) {
      state.autoTrackEnded = true;
      return;
    }
    advanceAutoScene();
  }

  function updateAutoProgress() {
    let ratio = 0;
    if (state.autoWalk) {
      const deck = audio.activeDeck;
      if (isAutoMusicActive() && deck && Number.isFinite(deck.duration) && deck.duration > 0) {
        ratio = deck.currentTime / deck.duration;
      } else if (!isAutoMusicActive()) {
        ratio = state.autoBiomeTimer / AUTO_BIOME_INTERVAL;
      }
      ratio = Math.max(0, Math.min(1, ratio));
    }
    btnAutowalk.style.setProperty('--auto-progress', ratio.toFixed(3));
  }

  function clearBiomeTransition() {
    if (biomeTransitionTimer !== null) {
      clearTimeout(biomeTransitionTimer);
      biomeTransitionTimer = null;
    }
    if (biomeHoldTimer !== null) {
      clearTimeout(biomeHoldTimer);
      biomeHoldTimer = null;
    }
    if (biomeVeil) biomeVeil.classList.remove('is-active');
  }

  function toggleAutoWalk() {
    markInteracted();
    state.autoWalk = !state.autoWalk;
    state.autoBiomeTimer = 0;
    state.autoTrackEnded = false;
    btnAutowalk.setAttribute('aria-pressed', String(state.autoWalk));
    if (state.autoWalk) {
      if (state.resting) {
        state.resting = false;
        touchRest.setAttribute('aria-pressed', 'false');
      }
      ensureAudio();
    } else {
      clearBiomeTransition();
    }
    syncMusicLoopMode();
    updateAutoProgress();
  }

  function getBiomeLabel(biome) {
    const keyMap = {
      meadow: 'biomeMeadow',
      desert: 'biomeDesert',
      snow: 'biomeSnow',
      autumn: 'biomeAutumn',
      forest: 'biomeForest',
      coast: 'biomeCoast',
      asia: 'biomeAsia',
      storm: 'biomeStorm',
      ruins: 'biomeRuins',
      gale: 'biomeGale',
    };
    return t(keyMap[biome] || 'biomeMeadow');
  }

  function getTimeLabel(time) {
    const keyMap = {
      dawn: 'timeDawn',
      sunset: 'timeSunset',
      night: 'timeNight',
    };
    return t(keyMap[time] || 'timeDawn');
  }

  function getWeatherLabel(weather = state.activeWeather) {
    const keyMap = {
      clear: 'weatherClear',
      rain: 'weatherRain',
      windy: 'weatherWindy',
      mist: 'weatherMist',
      storm: 'weatherStorm',
    };
    return t(keyMap[weather] || 'weatherClear');
  }

  /* ---------- Contextual Quote & Short Story Helpers ---------- */
  function showContextualWhisper(preferredMode = null, force = false) {
    const modes = ['weather', 'time', 'biome', 'ambient'];
    const mode = preferredMode || modes[state.whisperTurn % modes.length];
    state.whisperTurn += 1;

    if (mode === 'weather') {
      const w = state.activeWeather;
      const list = I18N[currentLang].weatherQuotes?.[w] || [];
      if (list.length) {
        const cKey = `weather-${w}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-weather-${w}`,
          speakerKey: 'weather',
          fixedText: list[idx % list.length],
          contextPool: 'weatherQuotes',
          contextKey: w,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    if (mode === 'time') {
      const tm = getActiveTime();
      const list = I18N[currentLang].timeQuotes?.[tm] || [];
      if (list.length) {
        const cKey = `time-${tm}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-time-${tm}`,
          speakerKey: 'time',
          fixedText: list[idx % list.length],
          contextPool: 'timeQuotes',
          contextKey: tm,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    if (mode === 'biome') {
      const b = state.activeBiome;
      const list = I18N[currentLang].signposts?.[b] || [];
      if (list.length) {
        const cKey = `biome-${b}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-biome-${b}`,
          speakerKey: 'biome',
          fixedText: list[idx % list.length],
          contextPool: 'signposts',
          contextKey: b,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    return showSpeechBubble({
      id: 'ambient-whisper',
      speakerKey: 'ambient',
      category: 'ambient',
      variant: 'ambient',
      followPlayer: true,
      durationMs: 5200,
      cooldownMs: 8000,
      force,
    });
  }

  /* ---------- Visual Effects ---------- */
  function spawnStarBurst(screenX, bottomY) {
    if (canvasRenderer) {
      const sy = (state.viewportH || window.innerHeight) - getGroundOffsetPx() - bottomY;
      canvasRenderer.spawnStarBurst(screenX, sy);
      return;
    }
    const burst = document.createElement('div');
    burst.className = 'star-burst';
    burst.style.left = `${screenX}px`;
    burst.style.bottom = `calc(var(--ground-height) + ${bottomY}px)`;
    effectsLayer.appendChild(burst);
    setTimeout(() => burst.remove(), 700);
  }

  function spawnReleaseMotes() {
    const rect = panelRelease.getBoundingClientRect();
    const originX = rect.left + rect.width * 0.5;
    const originY = rect.top + rect.height * 0.45;
    const count = REDUCED_MOTION ? 6 : 18;
    if (canvasRenderer) {
      canvasRenderer.spawnReleaseMotes(originX, originY, count);
      return;
    }

    for (let i = 0; i < count; i++) {
      const mote = document.createElement('div');
      mote.className = 'release-mote';
      const spreadX = (Math.random() - 0.5) * 140;
      const spreadY = (Math.random() - 0.5) * 40;
      mote.style.left = `${originX + spreadX}px`;
      mote.style.top = `${originY + spreadY}px`;
      mote.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      mote.style.setProperty('--dy', `${-220 - Math.random() * 200}px`);
      mote.style.setProperty('--dur', `${2.6 + Math.random() * 1.8}s`);
      mote.style.animationDelay = `${Math.random() * 0.35}s`;
      effectsLayer.appendChild(mote);
      setTimeout(() => mote.remove(), 5000);
    }
  }

  /* ---------- Main Animation Loop ---------- */
  let lastTime = performance.now();
  let rafId = null;
  let lastParallaxCamX = -Infinity;
  let lastCloudRidgeX = -Infinity;

  function setEntityTransform(item, sx, width, transformStr) {
    const pad = 160;
    const isOff = sx + width < -pad || sx > state.viewportW + pad;
    if (isOff) {
      if (!item._offscreen) {
        item._offscreen = true;
        item.el.style.transform = transformStr;
      }
      return false;
    }
    item._offscreen = false;
    item.el.style.transform = transformStr;
    return true;
  }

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
        advanceAutoScene();
      } else if (isAutoMusicActive()) {
        state.autoBiomeTimer = 0;
      } else {
        state.autoBiomeTimer += dt;
        if (state.autoBiomeTimer >= AUTO_BIOME_INTERVAL) {
          advanceAutoScene();
        }
      }
      updateAutoProgress();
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
    stepEmotionOverride(dt);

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

    // 4. Multi-Layer Parallax Backgrounds (DOM fallback only when Canvas is inactive)
    const camX = state.worldX;
    if (!canvasRenderer) {
      const ridgeDrift = REDUCED_MOTION ? 0 : state.elapsed * 3.2;
      const ridgeX = -(camX * 0.06 + ridgeDrift);
      if (Math.abs(ridgeX - lastCloudRidgeX) >= 0.4) {
        lastCloudRidgeX = ridgeX;
        bgCloudRidge.style.backgroundPositionX = `${ridgeX.toFixed(1)}px`;
      }
      if (Math.abs(camX - lastParallaxCamX) >= 0.25) {
        lastParallaxCamX = camX;
        bgBiomeFar.style.backgroundPositionX = `${(-camX * 0.14).toFixed(1)}px`;
        bgMountains.style.backgroundPositionX = `${(-camX * 0.12).toFixed(1)}px`;
        bgHillsLarge.style.backgroundPositionX = `${(-camX * 0.22).toFixed(1)}px`;
        bgForest.style.backgroundPositionX = `${(-camX * 0.29).toFixed(1)}px`;
        hillsLayer.style.backgroundPositionX = `${(-camX * 0.36).toFixed(1)}px`;
      }
      renderCurvedGround(camX);

      // 5. Drifting Fluffy Clouds (speed reacts gently to weather)
      const cloudSpeedMult =
        state.activeWeather === 'windy'
          ? 1.95
          : state.activeWeather === 'rain'
            ? 1.25
            : state.activeWeather === 'mist'
              ? 0.55
              : 1.0;
      const cloudSpan = Math.max(state.viewportW + 420, 1800);
      for (let i = 0; i < cloudEls.length; i++) {
        const c = cloudEls[i];
        const driftOffset = REDUCED_MOTION ? 0 : state.elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        c.el.style.transform = `translate3d(${sx}px, 0, 0)`;
      }

      // 6. Far Trees (0.64x depth parallax, culled off-screen)
      const farCam = mod(camX * 0.64, WORLD_WIDTH);
      for (let i = 0; i < farTreeEls.length; i++) {
        const t = farTreeEls[i];
        const dx = wrappedDelta(t.x, farCam);
        const sx = state.playerAnchorX + dx - t.w * 0.5;
        setEntityTransform(t, sx, t.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      // 7. Ground Props (trees, bushes, flowers) seated flush on terrain terraces
      for (let i = 0; i < midPropEls.length; i++) {
        const p = midPropEls[i];
        const dx = wrappedDelta(p.x, camX);
        const sx = state.playerAnchorX + dx - p.w * 0.5;
        if (sx + p.w < -160 || sx > state.viewportW + 160) {
          if (!p._offscreen) {
            p._offscreen = true;
            const py = getBlockHeightAt(p.x, state.activeBiome);
            p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
          }
          continue;
        }
        p._offscreen = false;
        const py = getBlockHeightAt(p.x, state.activeBiome);
        p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
      }

      // 7b. Elevated Terrain Blocks & One-Way Ledges
      for (let i = 0; i < levelBlocks.length; i++) {
        const b = levelBlocks[i];
        const dx = wrappedDelta(b.x + b.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - b.w * 0.5;
        setEntityTransform(b, sx, b.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      for (let i = 0; i < levelLedges.length; i++) {
        const l = levelLedges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - l.w * 0.5;
        setEntityTransform(l, sx, l.w, `translate3d(${sx.toFixed(1)}px, ${-(l.y - 28)}px, 0)`);
      }
    }

    for (let i = 0; i < levelThorns.length; i++) {
      const th = levelThorns[i];
      const thCenter = th.x + th.w * 0.5;
      const dx = wrappedDelta(thCenter, camX);
      const sx = state.playerAnchorX + dx - th.w * 0.5;
      const thAngle = getSlopeAngleDeg(thCenter, state.activeBiome);
      const tf = `translate3d(${sx}px, ${-(th.baseY - 4)}px, 0) rotate(${thAngle.toFixed(1)}deg)`;
      th.el.style.transform = tf;
      th.el.style.setProperty('--thorn-tf', tf);

      // Gentle non-punishing thorn brush (tighter hitbox, soft forward hop + comforting bubble)
      if (state.thornCooldown <= 0 && !state.resting) {
        const horizHit = Math.abs(dx) < Math.max(10, th.w * 0.34);
        const vertHit = state.playerY >= th.baseY - 4 && state.playerY < th.baseY + 14;
        if (horizHit && vertHit) {
          state.thornCooldown = 2.8;
          state.stumbleTimer = 0.45;
          state.grounded = false;
          state.vy = 250;
          state.vx = (state.facing || 1) * 90;
          th.el.classList.remove('is-brushed');
          void th.el.offsetWidth;
          th.el.classList.add('is-brushed');
          playThornSfx();
          setEmotionOverride(
            'angry',
            'thornAngry',
            1.5,
            [{ emotion: 'crying', reason: 'thornCry', duration: 2.4, priority: 3 }],
            3
          );
          showSpeechBubble({
            id: `thorn-${state.activeBiome}-${i}`,
            speakerKey: 'thorn',
            category: 'thorn',
            variant: 'thorn',
            followPlayer: true,
            durationMs: 4200,
            cooldownMs: 12000,
            force: true,
          });
        }
      }
    }

    // 7c. Contextual Companion Traveler NPCs
    for (let i = 0; i < levelNpcs.length; i++) {
      const npc = levelNpcs[i];
      const dx = wrappedDelta(npc.x, camX);
      const sx = state.playerAnchorX + dx - 48;
      npc.el.style.transform = `translate3d(${sx}px, ${-npc.baseY}px, 0)`;

      const absDx = Math.abs(dx);
      if (absDx < NPC_TRIGGER_DIST && Math.abs(state.playerY - npc.baseY) < 130) {
        const showedNpc = showSpeechBubble({
          id: `npc-${npc.id}`,
          speakerKey: npc.type,
          category: npc.type,
          worldX: npc.x,
          worldY: npc.baseY + (npc.type === 'rest' ? 124 : 186),
          durationMs: 5200,
          cooldownMs: 42000,
          sourceEl: npc.el,
        });
        if (showedNpc) triggerNpcHappyEmotion();
      }
    }

    // 8. Signposts + in-world floating speech bubble
    let closestIdx = -1;
    let closestAbs = Infinity;
    for (let i = 0; i < signEls.length; i++) {
      const s = signEls[i];
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - 39;
      const sy = getBlockHeightAt(s.x, state.activeBiome);
      s.el.style.transform = `translate3d(${sx}px, ${-sy}px, 0)`;
      const absDx = Math.abs(dx);
      if (absDx < SIGN_TRIGGER_DIST && absDx < closestAbs) {
        closestAbs = absDx;
        closestIdx = i;
      }
      s.el.classList.toggle('is-near', absDx < SIGN_TRIGGER_DIST);
    }

    if (closestIdx !== state.activeSignIdx) {
      state.activeSignIdx = closestIdx;
      if (closestIdx >= 0) {
        const signMap = I18N[currentLang].signposts;
        const messages = signMap[state.activeBiome] || signMap.meadow;
        const msg = messages[closestIdx % messages.length];
        signBannerText.textContent = msg;
        const signX = signEls[closestIdx].x;
        const signBaseY = getBlockHeightAt(signX, state.activeBiome);
        showSpeechBubble({
          id: `sign-${state.activeBiome}-${closestIdx}`,
          speakerKey: 'sign',
          fixedText: msg,
          signIndex: closestIdx,
          worldX: signX,
          worldY: signBaseY + 190,
          durationMs: 5000,
          cooldownMs: 36000,
          sourceEl: signEls[closestIdx].el,
        });
      }
    }

    // 9. Peaceful Moving Critters (visible in meadow & autumn)
    const crittersVisible = state.activeBiome === 'meadow' || state.activeBiome === 'autumn';

    // 9a. Snails gliding slowly across grass (sprite naturally faces left)
    for (let i = 0; i < snailEls.length; i++) {
      const s = snailEls[i];
      {
        s.x += s.dir * s.speed * dt;
        if (s.x > s.baseX + s.range) {
          s.x = s.baseX + s.range;
          s.dir = -1;
        } else if (s.x < s.baseX - s.range) {
          s.x = s.baseX - s.range;
          s.dir = 1;
        }
        s.animTimer += dt;
        if (s.animTimer >= 0.42) {
          s.animTimer = 0;
          s.frameIdx = s.frameIdx === 0 ? 1 : 0;
          s.flip.dataset.frame = String(s.frameIdx);
        }
      }
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - s.size * 0.5;
      const baseY = getBlockHeightAt(s.x, state.activeBiome);
      const sAngle = getSlopeAngleDeg(s.x, state.activeBiome);
      s.wrap.style.transform = `translate3d(${sx}px, ${-baseY}px, 0) rotate(${sAngle.toFixed(1)}deg)`;
      s.flip.style.transform = `scaleX(${s.dir === 1 ? -1 : 1})`;

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        const showedSnail = showSpeechBubble({
          id: `snail-${i}`,
          speakerKey: 'snail',
          category: 'snail',
          worldX: s.x,
          worldY: baseY + 56,
          durationMs: 4600,
          cooldownMs: 45000,
          sourceEl: s.wrap,
        });
        if (showedSnail) triggerNpcHappyEmotion();
      }
    }

    // 9b. Bees fluttering gently near mushrooms/bushes (sprite naturally faces left)
    for (let i = 0; i < beeEls.length; i++) {
      const b = beeEls[i];
      let by = b.baseY;
      {
        const wave = Math.sin(state.elapsed * (b.speed / 100) + b.phase);
        const prevX = b.x;
        b.x = b.baseX + wave * b.rangeX;
        b.dir = b.x >= prevX ? 1 : -1;
        by = b.baseY + Math.sin(state.elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
        b.animTimer += dt;
        if (b.animTimer >= 0.11) {
          b.animTimer = 0;
          b.frameIdx = b.frameIdx === 0 ? 1 : 0;
          b.flip.dataset.frame = String(b.frameIdx);
        }
      }
      const dx = wrappedDelta(b.x, camX);
      const sx = state.playerAnchorX + dx - b.size * 0.5;
      const groundAtBee = getBlockHeightAt(b.x, state.activeBiome);
      const totalY = groundAtBee + by;
      b.wrap.style.transform = `translate3d(${sx}px, ${-totalY}px, 0)`;
      b.flip.style.transform = `scaleX(${b.dir === 1 ? -1 : 1})`;

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        const showedBee = showSpeechBubble({
          id: `bee-${i}`,
          speakerKey: 'bee',
          category: 'bee',
          worldX: b.x,
          worldY: totalY + 42,
          durationMs: 4400,
          cooldownMs: 45000,
          sourceEl: b.wrap,
        });
        if (showedBee) triggerNpcHappyEmotion();
      }
    }

    // 9c. Calm frogs resting with occasional cute tiny hop
    for (let i = 0; i < frogEls.length; i++) {
      const f = frogEls[i];
      {
        if (f.y === 0 && f.vy === 0) {
          f.hopTimer -= dt;
          if (f.hopTimer <= 0) {
            f.vy = 210;
            f.hopTimer = f.hopInterval + Math.random() * 1.6;
            if (f.frameIdx !== 1) {
              f.frameIdx = 1;
              f.flip.dataset.frame = '1';
            }
          }
        } else {
          f.vy -= 920 * dt;
          f.y += f.vy * dt;
          if (f.y <= 0) {
            f.y = 0;
            f.vy = 0;
            if (f.frameIdx !== 0) {
              f.frameIdx = 0;
              f.flip.dataset.frame = '0';
            }
          }
        }
      }
      const dx = wrappedDelta(f.x, camX);
      const sx = state.playerAnchorX + dx - f.size * 0.5;
      const baseY = getBlockHeightAt(f.x, state.activeBiome);
      f.wrap.style.transform = `translate3d(${sx}px, ${-(baseY + f.y)}px, 0)`;
      if (f.ao) {
        const aoScale = Math.max(0.45, 1 - f.y / 90);
        f.ao.style.transform = `translate3d(-50%, ${f.y}px, 0) scaleX(${aoScale})`;
        f.ao.style.opacity = String(Math.max(0.18, 0.9 - f.y / 65));
      }

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        const showedFrog = showSpeechBubble({
          id: `frog-${i}`,
          speakerKey: 'frog',
          category: 'frog',
          worldX: f.x,
          worldY: baseY + f.y + 56,
          durationMs: 4600,
          cooldownMs: 45000,
          sourceEl: f.wrap,
        });
        if (showedFrog) triggerNpcHappyEmotion();
      }
    }

    // 10. Floating Stars (bobbing + touch chime + soft respawn)
    const playerCenterY = state.playerY + 54;
    for (let i = 0; i < starEls.length; i++) {
      const st = starEls[i];
      if (st.collected && now >= st.respawnAt) {
        st.collected = false;
        st.el.classList.remove('is-collected');
      }

      const dx = wrappedDelta(st.x, camX);
      const bob = REDUCED_MOTION ? 0 : Math.sin(state.elapsed * 2.4 + st.phase) * 8;
      const groundAtStar = getBlockHeightAt(st.x, state.activeBiome);
      const sy = Math.max(st.y, groundAtStar + 52) + bob;
      const sx = state.playerAnchorX + dx;
      st.el.style.transform = `translate3d(${sx - 24}px, ${-sy}px, 0)`;

      if (!st.collected) {
        const verticalDist = Math.abs(playerCenterY - sy);
        if (Math.abs(dx) < 42 && verticalDist < 54) {
          st.collected = true;
          st.respawnAt = now + STAR_RESPAWN_MS;
          st.el.classList.add('is-collected');
          spawnStarBurst(sx, sy);
          playChimeSfx();
          setEmotionOverride('happy', 'star', 4.0, [], 2);
        }
      }
    }

    // 10b. Occasional calm contextual whisper (weather × time × biome) while wandering
    maybePlayWildlifeCue(dt);
    state.ambientWhisperTimer -= dt;
    if (state.ambientWhisperTimer <= 0) {
      if (activeBubbles.length === 0) {
        showContextualWhisper();
      }
      state.ambientWhisperTimer =
        AMBIENT_WHISPER_MIN + Math.random() * (AMBIENT_WHISPER_MAX - AMBIENT_WHISPER_MIN);
    }

    // 10c. Update positions & expiry of active in-world speech bubbles
    updateBubbles(now, camX);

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
      canvasRenderer.render({
        dt,
        elapsed: state.elapsed,
        biome: state.activeBiome,
        time: getActiveTime(),
        weather: state.activeWeather,
        softComfort: htmlEl.dataset.soft === 'true',
        reducedMotion: REDUCED_MOTION,
        camX,
        anchorX: state.playerAnchorX,
        clouds: cloudEls,
        farTrees: farTreeEls,
        midProps: midPropEls,
        ledges: levelLedges,
        thorns: levelThorns,
        npcs: levelNpcs,
        signposts: signEls,
        snails: snailEls,
        bees: beeEls,
        frogs: frogEls,
        stars: starEls,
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
      lastGroundKey = '';
      lastParallaxCamX = -Infinity;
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
      closeAllPanels();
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

  /* ---------- Biome Switcher ---------- */
  const biomeButtons = document.querySelectorAll('[data-biome-btn]');
  const weatherButtons = document.querySelectorAll('[data-weather-btn]');
  if (biomeCountBadge) biomeCountBadge.textContent = String(biomeButtons.length);
  if (weatherCountBadge) weatherCountBadge.textContent = String(weatherButtons.length);

  function syncDockTriggerIcon(targetEl, activeBtn) {
    if (!targetEl || !activeBtn) return;
    const svg = activeBtn.querySelector('svg');
    if (svg) {
      targetEl.innerHTML = svg.outerHTML;
    }
  }

  function syncDockTriggers() {
    const activeBiomeBtn = Array.from(biomeButtons).find((b) => b.dataset.biomeBtn === state.activeBiome);
    const activeWeatherBtn = Array.from(weatherButtons).find((b) => b.dataset.weatherBtn === state.activeWeather);
    syncDockTriggerIcon(dockBiomeIcon, activeBiomeBtn);
    syncDockTriggerIcon(dockWeatherIcon, activeWeatherBtn);
    if (dockBiomeLabel) dockBiomeLabel.textContent = getBiomeLabel(state.activeBiome);
    if (dockWeatherLabel) dockWeatherLabel.textContent = getWeatherLabel(state.activeWeather);
    const isStormBiome = STORM_BIOMES.has(state.activeBiome);
    const isStormWeather = state.activeWeather === 'storm';
    const dockBiomeDot = document.getElementById('dock-biome-dot');
    const dockWeatherDot = document.getElementById('dock-weather-dot');
    const dockBiomeBtn = document.getElementById('btn-biome');
    const dockWeatherBtn = document.getElementById('btn-weather');
    if (dockBiomeDot) dockBiomeDot.hidden = !isStormBiome;
    if (dockWeatherDot) dockWeatherDot.hidden = !isStormWeather;
    if (dockBiomeBtn) dockBiomeBtn.classList.toggle('is-storm-active', isStormBiome);
    if (dockWeatherBtn) dockWeatherBtn.classList.toggle('is-storm-active', isStormWeather);
  }
  const storyContextPill = document.getElementById('story-context-pill');
  const storyHeadingEl = document.getElementById('story-heading');
  const storyBodyEl = document.getElementById('story-body');
  const storySourceEl = document.getElementById('story-source');
  const btnStoryNext = document.getElementById('btn-story-next');
  let storyIndex = 0;

  function getContextualStories() {
    const stories = I18N[currentLang].stories;
    const pool = [];
    (stories.weather?.[state.activeWeather] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagWeather' });
    });
    (stories.time?.[getActiveTime()] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagTime' });
    });
    (stories.biome?.[state.activeBiome] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagBiome' });
    });
    return pool;
  }

  function renderCurrentStory({ applyEmotion = false } = {}) {
    const pool = getContextualStories();
    if (!pool.length) return;
    const item = pool[storyIndex % pool.length];
    if (storyContextPill) {
      storyContextPill.textContent = `${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(getActiveTime())} · ${getWeatherLabel(state.activeWeather)}`;
    }
    if (storyHeadingEl) storyHeadingEl.textContent = item.title;
    if (storyBodyEl) storyBodyEl.textContent = item.body;
    if (storySourceEl) storySourceEl.textContent = t(item.tagKey);
    if (applyEmotion && item.emotion && EMOTION_KEYS.includes(item.emotion)) {
      setEmotionOverride(item.emotion, 'story', 9.0, [], 2);
    }
  }

  function pickRandomWeather() {
    const candidates = WEATHER_KEYS.filter((w) => w !== state.activeWeather);
    const pool = candidates.length ? candidates : WEATHER_KEYS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function setActiveWeather(weather, { announce = true } = {}) {
    if (!WEATHER_KEYS.includes(weather)) return;
    state.activeWeather = weather;
    htmlEl.setAttribute('data-weather', weather);
    weatherButtons.forEach((b) => {
      const active = b.dataset.weatherBtn === weather;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    syncDockTriggers();
    storyIndex = 0;
    if (panelStory && !panelStory.hidden) renderCurrentStory();
    syncWeatherAudio();
    if (announce) {
      state.ambientWhisperTimer = AMBIENT_WHISPER_MIN;
      showContextualWhisper('weather', true);
    }
  }

  weatherButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const weather = btn.dataset.weatherBtn;
      setActiveWeather(weather, { announce: true });
      if (panelWeather && !panelWeather.hidden) closeAllPanels();
      showSceneToast(`${getBiomeLabel(state.activeBiome)} · ${getWeatherLabel(weather)}`);
    });
  });

  if (btnStoryNext) {
    btnStoryNext.addEventListener('click', () => {
      storyIndex += 1;
      renderCurrentStory({ applyEmotion: true });
    });
  }

  function applyBiome(biome) {
    state.activeBiome = biome;
    document.body.dataset.biome = biome;
    rebuildLevel(biome);
    clearAllBubbles();
    speakerCooldowns.clear();
    storyIndex = 0;
    if (panelStory && !panelStory.hidden) renderCurrentStory();
    const blockUnderPlayer = getBlockHeightAt(state.worldX, biome);
    if (state.playerY < blockUnderPlayer) {
      state.playerY = blockUnderPlayer;
      state.vy = 0;
      state.grounded = true;
    }
    biomeButtons.forEach((b) => {
      const active = b.dataset.biomeBtn === biome;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    syncDockTriggers();
    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[biome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }
    syncAudioTrack();
    playTransitionBreezeSfx();
    const sigWeather = BIOME_SIGNATURE_WEATHER[biome];
    if (sigWeather) {
      setActiveWeather(sigWeather, { announce: false });
      if (sigWeather === 'storm' && canvasRenderer && typeof canvasRenderer.triggerLightning === 'function') {
        window.setTimeout(() => {
          if (state.activeWeather === 'storm') {
            canvasRenderer.triggerLightning(state.viewportW, Math.round(state.viewportH * 0.78), false);
          }
        }, 700);
      }
    }
    if (typeof syncEmotionState === 'function') syncEmotionState();
  }

  const GRADIENT_CROSSFADE_SELECTORS = [
    '.sky-layer',
    '.mist-band--far',
    '.mist-band--mid',
    '.mist-band--near',
    '.vignette-layer',
  ];
  const gradientLayers = GRADIENT_CROSSFADE_SELECTORS
    .map((sel) => document.querySelector(sel))
    .filter(Boolean);
  const activeGradientAnims = new Map();

  function captureGradientSnapshots() {
    if (REDUCED_MOTION) return [];
    const snapshots = [];
    gradientLayers.forEach((layer) => {
      const bgImage = window.getComputedStyle(layer).backgroundImage;
      if (!bgImage || bgImage === 'none') return;
      snapshots.push({ layer, bgImage });
    });
    return snapshots;
  }

  function playGradientCrossfade(snapshots) {
    if (REDUCED_MOTION || !snapshots || !snapshots.length) return;
    snapshots.forEach(({ layer, bgImage }) => {
      const prev = activeGradientAnims.get(layer);
      if (prev) {
        prev.anim.cancel();
        prev.el.remove();
        activeGradientAnims.delete(layer);
      }
      const overlay = document.createElement('div');
      overlay.className = 'crossfade-snapshot';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.backgroundImage = bgImage;
      layer.appendChild(overlay);

      const anim = overlay.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        {
          duration: TIME_CROSSFADE_MS,
          easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
          fill: 'forwards',
        }
      );

      activeGradientAnims.set(layer, { el: overlay, anim });
      anim.onfinish = () => {
        if (activeGradientAnims.get(layer)?.anim === anim) {
          activeGradientAnims.delete(layer);
        }
        overlay.remove();
      };
    });
  }

  function runAutoTransition(applyNext) {
    if (biomeVeil && !REDUCED_MOTION) {
      biomeVeil.dataset.veilTime = getActiveTime();
      biomeVeil.classList.add('is-active');
      biomeTransitionTimer = setTimeout(() => {
        applyNext();
        biomeHoldTimer = setTimeout(() => {
          biomeVeil.classList.remove('is-active');
          biomeHoldTimer = null;
        }, AUTO_BIOME_HOLD_MS);
        biomeTransitionTimer = null;
      }, AUTO_BIOME_FADE_IN_MS);
    } else {
      applyNext();
    }
  }

  function setActiveBiome(biome, { withTransition = true, nextTime = null, nextWeather = null } = {}) {
    if (!BIOME_KEYS.includes(biome)) return;
    if (
      biome === state.activeBiome &&
      (!nextTime || nextTime === getActiveTime()) &&
      (!nextWeather || nextWeather === state.activeWeather)
    ) {
      state.autoBiomeTimer = 0;
      state.autoTrackEnded = false;
      updateAutoProgress();
      return;
    }
    state.autoBiomeTimer = 0;
    state.autoTrackEnded = false;
    updateAutoProgress();
    clearBiomeTransition();

    const applyNext = () => {
      applyBiome(biome);
      if (nextTime) applyTime(nextTime, { animate: false });
      if (nextWeather) setActiveWeather(nextWeather, { announce: false });
    };

    if (withTransition) {
      runAutoTransition(applyNext);
    } else {
      applyNext();
    }
  }

  biomeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const biome = btn.dataset.biomeBtn;
      setActiveBiome(biome);
      if (panelBiome && !panelBiome.hidden) closeAllPanels();
      showSceneToast(`${getBiomeLabel(biome)} · ${getWeatherLabel(state.activeWeather)}`);
    });
  });

  /* ---------- Time of Day & Top HUD Controls ---------- */
  const timeButtons = document.querySelectorAll('[data-time-btn]');

  function getActiveTime() {
    const current = htmlEl.getAttribute('data-time');
    return TIME_KEYS.includes(current) ? current : TIME_KEYS[0];
  }

  function applyTime(time, { animate = true } = {}) {
    if (!TIME_KEYS.includes(time)) return;
    const prevTime = getActiveTime();
    const shouldCrossfade = animate && prevTime !== time && !REDUCED_MOTION;
    const snapshots = shouldCrossfade ? captureGradientSnapshots() : [];
    htmlEl.setAttribute('data-time', time);
    if (shouldCrossfade) {
      playGradientCrossfade(snapshots);
    }
    timeButtons.forEach((b) => {
      const active = b.dataset.timeBtn === time;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (panelStory && !panelStory.hidden) renderCurrentStory();
    syncAudioTrack();
  }

  function syncSceneSelectionButtons() {
    const activeTime = getActiveTime();
    biomeButtons.forEach((b) => {
      const active = b.dataset.biomeBtn === state.activeBiome;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    weatherButtons.forEach((b) => {
      const active = b.dataset.weatherBtn === state.activeWeather;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    timeButtons.forEach((b) => {
      const active = b.dataset.timeBtn === activeTime;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }
  syncSceneSelectionButtons();

  function setActiveTime(time) {
    if (!TIME_KEYS.includes(time)) return;
    state.autoBiomeTimer = 0;
    state.autoTrackEnded = false;
    updateAutoProgress();
    clearBiomeTransition();
    applyTime(time, { animate: true });
  }

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const time = btn.dataset.timeBtn;
      setActiveTime(time);
      showSceneToast(`${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(time)}`);
    });
  });

  btnAutowalk.addEventListener('click', toggleAutoWalk);

  btnSoft.addEventListener('click', () => {
    const isSoft = htmlEl.getAttribute('data-soft') === 'true';
    const next = !isSoft;
    htmlEl.setAttribute('data-soft', String(next));
    btnSoft.setAttribute('aria-pressed', String(next));
  });

  function syncTextBoxesToggle() {
    if (!btnTextBoxes) return;
    btnTextBoxes.setAttribute('aria-pressed', String(state.textBoxesEnabled));
    if (textBoxesStateEl) {
      textBoxesStateEl.textContent = t(state.textBoxesEnabled ? 'textBoxesOn' : 'textBoxesOff');
    }
  }

  if (btnTextBoxes) {
    btnTextBoxes.addEventListener('click', () => {
      state.textBoxesEnabled = !state.textBoxesEnabled;
      syncTextBoxesToggle();
      if (!state.textBoxesEnabled) {
        clearAllBubbles();
        signBanner.hidden = true;
        signBanner.classList.remove('is-visible');
      } else {
        state.ambientWhisperTimer = 14;
      }
    });
  }

  /* ---------- Popover / Panel Manager ---------- */
  const panels = [
    { btn: btnAudio, panel: panelAudio },
    { btn: btnMenu, panel: panelMenu },
    { btn: btnBreath, panel: panelBreath },
    { btn: btnStory, panel: panelStory },
    { btn: btnMood, panel: panelMood },
    { btn: btnRelease, panel: panelRelease },
    { btn: btnSupport, panel: panelSupport },
    { btn: btnBiome, panel: panelBiome },
    { btn: btnWeather, panel: panelWeather },
  ].filter((item) => item.btn && item.panel);

  function closeAllPanels() {
    panels.forEach(({ btn, panel }) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    stopBreath();
    scheduleHudIdle();
  }

  function togglePanel(targetBtn, targetPanel) {
    const willOpen = targetPanel.hidden;
    closeAllPanels();
    if (willOpen) {
      targetPanel.hidden = false;
      targetBtn.setAttribute('aria-expanded', 'true');
      wakeHud();
      if (targetPanel === panelAudio) ensureAudio();
      if (targetPanel === panelStory) renderCurrentStory({ applyEmotion: true });
      if (targetPanel === panelMood) syncEmotionState(true);
      if (targetPanel === panelRelease) {
        setTimeout(() => document.getElementById('release-input').focus(), 40);
      }
    }
  }

  /* ---------- Auto-Hide Navigation Controls After 2s Idle ---------- */
  const HUD_IDLE_MS = 2000;
  let hudIdleTimer = null;
  let activePointersCount = 0;

  function isAnyPanelOpen() {
    return panels.some(({ panel }) => !panel.hidden);
  }

  function scheduleHudIdle() {
    clearTimeout(hudIdleTimer);
    if (isAnyPanelOpen() || activePointersCount > 0) return;
    hudIdleTimer = setTimeout(() => {
      if (!isAnyPanelOpen() && activePointersCount === 0) {
        htmlEl.classList.add('is-hud-idle');
      }
    }, HUD_IDLE_MS);
  }

  function wakeHud() {
    htmlEl.classList.remove('is-hud-idle');
    scheduleHudIdle();
  }

  window.addEventListener('pointerdown', () => {
    activePointersCount += 1;
    wakeHud();
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    activePointersCount = Math.max(0, activePointersCount - 1);
    scheduleHudIdle();
  }, { passive: true });

  window.addEventListener('pointercancel', () => {
    activePointersCount = 0;
    scheduleHudIdle();
  }, { passive: true });

  window.addEventListener('blur', () => {
    activePointersCount = 0;
    scheduleHudIdle();
  });

  window.addEventListener('touchstart', wakeHud, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      wakeHud();
    }
  }, { passive: true });
  window.addEventListener('keydown', wakeHud);
  document.addEventListener('focusin', (e) => {
    if (e.target.closest && (e.target.closest('.hud-top') || e.target.closest('.dock-stack') || e.target.closest('.touch-controls') || e.target.closest('.hud-panel'))) {
      wakeHud();
    }
  });

  scheduleHudIdle();

  panels.forEach(({ btn, panel }) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel(btn, panel);
    });
    panel.addEventListener('click', (e) => e.stopPropagation());
  });

  document.querySelectorAll('[data-close-panel]').forEach((btn) => {
    btn.addEventListener('click', closeAllPanels);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hud-panel') && !e.target.closest('.hud-top') && !e.target.closest('.dock-stack')) {
      closeAllPanels();
    }
  });

  /* ---------- Audio UI Bindings ---------- */
  if (volMusicInput && valMusicOutput) {
    volMusicInput.value = String(Math.round(audio.volume * 100));
    valMusicOutput.textContent = `${volMusicInput.value}%`;
  }
  if (volSfxInput && valSfxOutput) {
    volSfxInput.value = String(Math.round(audio.sfxVolume * 100));
    valSfxOutput.textContent = `${volSfxInput.value}%`;
  }

  if (volMusicInput && valMusicOutput) {
    volMusicInput.addEventListener('input', () => {
      ensureAudio();
      const val = Number(volMusicInput.value);
      valMusicOutput.textContent = `${val}%`;
      audio.volume = val / 100;
      saveAudioVolumes();
      if (val > 0 && audio.muted) {
        audio.muted = false;
        btnMute.setAttribute('aria-pressed', 'false');
        btnMute.textContent = t('mute');
      }
      applyAudioVolume();
      if (audio.activeDeck && audio.activeDeck.paused && !audio.muted && val > 0) {
        audio.activeDeck.play().catch(() => {});
      }
    });
  }

  if (volSfxInput && valSfxOutput) {
    volSfxInput.addEventListener('input', () => {
      ensureAudio();
      const val = Number(volSfxInput.value);
      valSfxOutput.textContent = `${val}%`;
      audio.sfxVolume = val / 100;
      saveAudioVolumes();
      if (val > 0 && audio.muted) {
        audio.muted = false;
        btnMute.setAttribute('aria-pressed', 'false');
        btnMute.textContent = t('mute');
      }
      applyAudioVolume();
      if (audio.activeAmbDeck && audio.activeAmbDeck.paused && !audio.muted && val > 0) {
        audio.activeAmbDeck.play().catch(() => {});
      }
    });
  }

  btnMute.addEventListener('click', () => {
    ensureAudio();
    audio.muted = !audio.muted;
    btnMute.setAttribute('aria-pressed', String(audio.muted));
    btnMute.textContent = audio.muted ? t('unmute') : t('mute');
    applyAudioVolume();
    if (!audio.muted) {
      if (audio.activeDeck && audio.activeDeck.paused) audio.activeDeck.play().catch(() => {});
      if (audio.activeAmbDeck && audio.activeAmbDeck.paused) audio.activeAmbDeck.play().catch(() => {});
    }
  });

  window.addEventListener('pointerdown', () => {
    if (!audio.unlocked) ensureAudio();
  }, { once: true });

  window.addEventListener('keydown', () => {
    if (!audio.unlocked) ensureAudio();
  }, { once: true });

  /* ---------- Breathing Orb ---------- */
  const breathOrb = document.getElementById('breath-orb');
  const breathPhaseEl = document.getElementById('breath-phase');
  const breathCountEl = document.getElementById('breath-count');
  const breathPatternDescEl = document.getElementById('breath-pattern-desc');
  const btnBreathToggle = document.getElementById('btn-breath-toggle');
  const patternBtns = document.querySelectorAll('.pattern-btn');

  let breathPatternKey = '4-4-6';
  let breathRunning = false;
  let breathTimer = null;
  let breathStep = 0;
  let breathRemaining = 0;

  function updateBreathPatternDesc() {
    breathPatternDescEl.textContent = breathPatternKey === '4-4-6'
      ? t('breathDesc446')
      : t('breathDesc46');
  }

  function runBreathStep() {
    const steps = BREATH_PATTERNS[breathPatternKey];
    const current = steps[breathStep];
    breathPhaseEl.textContent = t(current.key);
    breathCountEl.textContent = String(breathRemaining);
    if (!REDUCED_MOTION) {
      breathOrb.style.transitionDuration = `${breathRemaining === current.secs ? current.secs : 0.8}s`;
      breathOrb.style.transform = `scale(${current.scale})`;
    }
  }

  function startBreath() {
    breathRunning = true;
    btnBreathToggle.textContent = t('breathPause');
    breathStep = 0;
    breathRemaining = BREATH_PATTERNS[breathPatternKey][0].secs;
    runBreathStep();

    breathTimer = setInterval(() => {
      breathRemaining -= 1;
      if (breathRemaining <= 0) {
        const steps = BREATH_PATTERNS[breathPatternKey];
        breathStep = (breathStep + 1) % steps.length;
        breathRemaining = steps[breathStep].secs;
      }
      runBreathStep();
    }, 1000);
  }

  function stopBreath() {
    if (breathTimer) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    breathRunning = false;
    btnBreathToggle.textContent = t('breathStart');
    breathPhaseEl.textContent = t('breathReady');
    breathCountEl.textContent = '';
    breathOrb.style.transitionDuration = '0.5s';
    breathOrb.style.transform = 'scale(1)';
  }

  btnBreathToggle.addEventListener('click', () => {
    if (breathRunning) stopBreath();
    else startBreath();
  });

  patternBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      breathPatternKey = btn.dataset.pattern;
      patternBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateBreathPatternDesc();
      if (breathRunning) {
        stopBreath();
        startBreath();
      }
    });
  });

  if (moodButtons && moodButtons.length) {
    moodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.moodBtn;
        if (chosen === 'auto') {
          state.manualMood = null;
        } else if (EMOTION_KEYS.includes(chosen)) {
          state.manualMood = chosen;
          state.emotionOverride = null;
        }
        syncEmotionState(true);
      });
    });
  }

  /* ---------- Release / Let-Go Form (Zero Storage) ---------- */
  const releaseForm = document.getElementById('release-form');
  const releaseInput = document.getElementById('release-input');
  const releaseStatus = document.getElementById('release-status');
  let statusTimeout = null;

  releaseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = releaseInput.value.trim();
    if (!text) return;

    ensureAudio();
    spawnReleaseMotes();
    playChimeSfx();
    setEmotionOverride(
      'crying',
      'releaseCry',
      1.8,
      [
        { emotion: 'calm', reason: 'releaseCalm', duration: 2.5, priority: 3 },
        { emotion: 'happy', reason: 'releaseHappy', duration: 3.2, priority: 3 },
      ],
      3
    );
    releaseInput.value = '';
    releaseStatus.textContent = t('releaseSent');

    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
      releaseStatus.textContent = '';
    }, 3400);
  });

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
    updateBreathPatternDesc();
    if (breathRunning) {
      btnBreathToggle.textContent = t('breathPause');
      const steps = BREATH_PATTERNS[breathPatternKey];
      breathPhaseEl.textContent = t(steps[breathStep].key);
    } else {
      btnBreathToggle.textContent = t('breathStart');
      breathPhaseEl.textContent = t('breathReady');
    }

    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[state.activeBiome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }

    refreshActiveBubbleLanguage();
    syncTextBoxesToggle();
    renderCurrentStory();
    syncDockTriggers();
    syncEmotionState(true);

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

