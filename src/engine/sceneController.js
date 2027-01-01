import {
  AUTO_BIOME_INTERVAL,
  AUTO_BIOME_FADE_IN_MS,
  AUTO_BIOME_HOLD_MS,
  TIME_CROSSFADE_MS,
  AMBIENT_WHISPER_MIN,
  REDUCED_MOTION,
  BIOME_KEYS,
  STORM_BIOMES,
  BIOME_SIGNATURE_WEATHER,
  TIME_KEYS,
  WEATHER_KEYS,
  EMOTION_KEYS,
} from '../data/constants.js';
import { I18N } from '../data/i18n.js';
import { getBlockHeightAt } from './terrainMath.js';

/* ---------- Scene, Biome, Weather, Time & Auto-Walk Controller ---------- */
export function createSceneController(deps) {
  const {
    state,
    keys,
    t,
    getCurrentLang,
    htmlEl,
    biomeVeil = document.getElementById('biome-veil'),
    btnAutowalk = document.getElementById('btn-autowalk'),
    touchRest = document.getElementById('touch-rest'),
    signBannerText = document.getElementById('sign-banner-text'),
    panelStory = document.getElementById('panel-story'),
    panelBiome = document.getElementById('panel-biome'),
    panelWeather = document.getElementById('panel-weather'),
    audio,
    getCanvasRenderer,
    markInteracted,
    ensureAudio,
    syncMusicLoopMode,
    syncAudioTrack,
    syncWeatherAudio,
    playTransitionBreezeSfx,
    rebuildLevel,
    clearAllBubbles,
    clearSpeakerCooldowns,
    showContextualWhisper,
    setEmotionOverride,
    syncEmotionState,
    closeAllPanels,
    showSceneToast,
    onBiomeApplied,
  } = deps;

  const biomeButtons = deps.biomeButtons || document.querySelectorAll('[data-biome-btn]');
  const weatherButtons = deps.weatherButtons || document.querySelectorAll('[data-weather-btn]');
  const timeButtons = deps.timeButtons || document.querySelectorAll('[data-time-btn]');
  const biomeCountBadge = deps.biomeCountBadge || document.getElementById('biome-count-badge');
  const weatherCountBadge = deps.weatherCountBadge || document.getElementById('weather-count-badge');
  const dockBiomeIcon = deps.dockBiomeIcon || document.getElementById('dock-biome-icon');
  const dockBiomeLabel = deps.dockBiomeLabel || document.getElementById('dock-biome-label');
  const dockWeatherIcon = deps.dockWeatherIcon || document.getElementById('dock-weather-icon');
  const dockWeatherLabel = deps.dockWeatherLabel || document.getElementById('dock-weather-label');
  const dockBiomeDot = deps.dockBiomeDot || document.getElementById('dock-biome-dot');
  const dockWeatherDot = deps.dockWeatherDot || document.getElementById('dock-weather-dot');
  const dockBiomeBtn = deps.dockBiomeBtn || document.getElementById('btn-biome');
  const dockWeatherBtn = deps.dockWeatherBtn || document.getElementById('btn-weather');
  const storyContextPill = deps.storyContextPill || document.getElementById('story-context-pill');
  const storyHeadingEl = deps.storyHeadingEl || document.getElementById('story-heading');
  const storyBodyEl = deps.storyBodyEl || document.getElementById('story-body');
  const storySourceEl = deps.storySourceEl || document.getElementById('story-source');
  const btnStoryNext = deps.btnStoryNext || document.getElementById('btn-story-next');
  let biomeTransitionTimer = null;
  let biomeHoldTimer = null;
  let storyIndex = 0;
  let screenWakeLock = null;
  let wakeLockRequestPending = false;

  async function requestScreenWakeLock() {
    if (!state.autoWalk || document.hidden || !('wakeLock' in navigator) || wakeLockRequestPending) return;
    if (screenWakeLock && !screenWakeLock.released) return;
    wakeLockRequestPending = true;
    try {
      screenWakeLock = await navigator.wakeLock.request('screen');
      if (!state.autoWalk || document.hidden) {
        releaseScreenWakeLock();
        return;
      }
      screenWakeLock.addEventListener('release', () => {
        screenWakeLock = null;
        if (state.autoWalk && !document.hidden) requestScreenWakeLock();
      }, { once: true });
    } catch {
      // Wake Lock is optional and may be unavailable or denied by the browser.
      screenWakeLock = null;
    } finally {
      wakeLockRequestPending = false;
    }
  }

  function releaseScreenWakeLock() {
    const lock = screenWakeLock;
    screenWakeLock = null;
    if (lock && !lock.released) lock.release().catch(() => {});
  }

  function syncScreenWakeLock() {
    if (document.hidden) releaseScreenWakeLock();
    else if (state.autoWalk) requestScreenWakeLock();
  }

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
      requestScreenWakeLock();
    } else {
      clearBiomeTransition();
      releaseScreenWakeLock();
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
      halong: 'biomeHalong',
      hoian: 'biomeHoian',
      hanoi: 'biomeHanoi',
      sapa: 'biomeSapa',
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
    if (dockBiomeDot) dockBiomeDot.hidden = !isStormBiome;
    if (dockWeatherDot) dockWeatherDot.hidden = !isStormWeather;
    if (dockBiomeBtn) dockBiomeBtn.classList.toggle('is-storm-active', isStormBiome);
    if (dockWeatherBtn) dockWeatherBtn.classList.toggle('is-storm-active', isStormWeather);
  }

  function getContextualStories() {
    const stories = I18N[getCurrentLang()].stories;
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

  function applyBiome(biome) {
    state.activeBiome = biome;
    document.body.dataset.biome = biome;
    rebuildLevel(biome);
    clearAllBubbles();
    clearSpeakerCooldowns();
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
      const signMap = I18N[getCurrentLang()].signposts;
      const messages = signMap[biome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }
    syncAudioTrack();
    playTransitionBreezeSfx();
    const sigWeather = BIOME_SIGNATURE_WEATHER[biome];
    if (sigWeather) {
      setActiveWeather(sigWeather, { announce: false });
      const canvasRenderer = getCanvasRenderer();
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
      onBiomeApplied?.();
    };

    if (withTransition) {
      runAutoTransition(applyNext);
    } else {
      applyNext();
    }
  }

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

  function setActiveTime(time) {
    if (!TIME_KEYS.includes(time)) return;
    state.autoBiomeTimer = 0;
    state.autoTrackEnded = false;
    updateAutoProgress();
    clearBiomeTransition();
    applyTime(time, { animate: true });
  }

  function bindEvents() {
    if (biomeCountBadge) biomeCountBadge.textContent = String(biomeButtons.length);
    if (weatherCountBadge) weatherCountBadge.textContent = String(weatherButtons.length);

    syncSceneSelectionButtons();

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

    biomeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const biome = btn.dataset.biomeBtn;
        setActiveBiome(biome);
        if (panelBiome && !panelBiome.hidden) closeAllPanels();
        showSceneToast(`${getBiomeLabel(biome)} · ${getWeatherLabel(state.activeWeather)}`);
      });
    });

    timeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const time = btn.dataset.timeBtn;
        setActiveTime(time);
        showSceneToast(`${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(time)}`);
      });
    });

    btnAutowalk.addEventListener('click', toggleAutoWalk);
  }

  function destroy() {
    releaseScreenWakeLock();
  }

  return {
    isAutoMusicActive,
    advanceAutoScene,
    handleAutoTrackEnded,
    updateAutoProgress,
    clearBiomeTransition,
    toggleAutoWalk,
    getBiomeLabel,
    getTimeLabel,
    getWeatherLabel,
    syncDockTriggers,
    renderCurrentStory,
    setActiveWeather,
    setActiveBiome,
    getActiveTime,
    applyTime,
    syncSceneSelectionButtons,
    setActiveTime,
    bindEvents,
    destroy,
    syncScreenWakeLock,
  };
}
