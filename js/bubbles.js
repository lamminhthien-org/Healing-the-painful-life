(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const {
    BUBBLE_DURATION_MS,
    GLOBAL_BUBBLE_COOLDOWN_MS,
    GLOBAL_BUBBLE_MIN_DIST,
    I18N,
    wrappedDelta,
  } = CW;

  /* ---------- Contextual Bilingual Speech Bubbles ---------- */
  function createBubbleManager({
    bubblesLayer,
    state,
    getCurrentLang,
    getActiveTime,
    getGroundOffsetPx,
    getSafeInsets,
    playVoiceSfx,
  }) {
    const speakerCooldowns = new Map();
    const speakerLineCounters = new Map();
    const activeBubbles = [];
    let lastBubbleAt = 0;
    let lastBubbleWorldX = null;

    function pickDialogueLine(category) {
      const dict = I18N[getCurrentLang()].dialogue;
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

    function clearSpeakerCooldowns() {
      speakerCooldowns.clear();
    }

    function hasActiveBubbles() {
      return activeBubbles.length > 0;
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
        for (let i = activeBubbles.length - 1; i >= 0; i--) {
          const existing = activeBubbles[i];
          const exX = existing.followPlayer ? state.worldX : existing.worldX;
          if (Math.abs(wrappedDelta(refX, exX)) < minWorldGap || activeBubbles.length >= maxBubbles) {
            removeBubbleAt(i);
          }
        }
      }

      const currentLang = getCurrentLang();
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
      const cachedSafeInsets = getSafeInsets();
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
      const currentLang = getCurrentLang();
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

    function showContextualWhisper(preferredMode = null, force = false) {
      const currentLang = getCurrentLang();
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

    return {
      activeBubbles,
      speakerCooldowns,
      hasActiveBubbles,
      clearAllBubbles,
      clearSpeakerCooldowns,
      showSpeechBubble,
      updateBubbles,
      refreshActiveBubbleLanguage,
      showContextualWhisper,
    };
  }

  CW.createBubbleManager = createBubbleManager;
})();
