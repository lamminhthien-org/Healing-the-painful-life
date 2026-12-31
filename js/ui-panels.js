(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const { REDUCED_MOTION, BREATH_PATTERNS } = CW;

  /* ---------- UI Panels, HUD Auto-Hide, Breathing Orb, Audio UI & Release Form ---------- */
  function createUiPanels(deps) {
    const {
      state,
      t,
      htmlEl,
      signBanner = document.getElementById('sign-banner'),
      btnMute = document.getElementById('btn-mute'),
      audio,
      ensureAudio,
      saveAudioVolumes,
      applyAudioVolume,
      playChimeSfx,
      renderCurrentStory,
      syncEmotionState,
      setEmotionOverride,
      clearAllBubbles,
      spawnReleaseMotes,
    } = deps;

    const btnSoft = deps.btnSoft || document.getElementById('btn-soft');
    const btnTextBoxes = deps.btnTextBoxes || document.getElementById('btn-text-boxes');
    const textBoxesStateEl = deps.textBoxesStateEl || document.getElementById('text-boxes-state');
    const btnAudio = deps.btnAudio || document.getElementById('btn-audio');
    const panelAudio = deps.panelAudio || document.getElementById('panel-audio');
    const btnMenu = deps.btnMenu || document.getElementById('btn-menu');
    const panelMenu = deps.panelMenu || document.getElementById('panel-menu');
    const btnBreath = deps.btnBreath || document.getElementById('btn-breath');
    const panelBreath = deps.panelBreath || document.getElementById('panel-breath');
    const btnStory = deps.btnStory || document.getElementById('btn-story');
    const panelStory = deps.panelStory || document.getElementById('panel-story');
    const btnMood = deps.btnMood || document.getElementById('btn-mood');
    const panelMood = deps.panelMood || document.getElementById('panel-mood');
    const btnRelease = deps.btnRelease || document.getElementById('btn-release');
    const panelRelease = deps.panelRelease || document.getElementById('panel-release');
    const btnSupport = deps.btnSupport || document.getElementById('btn-support');
    const panelSupport = deps.panelSupport || document.getElementById('panel-support');
    const btnBiome = deps.btnBiome || document.getElementById('btn-biome');
    const panelBiome = deps.panelBiome || document.getElementById('panel-biome');
    const btnWeather = deps.btnWeather || document.getElementById('btn-weather');
    const panelWeather = deps.panelWeather || document.getElementById('panel-weather');
    const breathOrb = deps.breathOrb || document.getElementById('breath-orb');
    const breathPhaseEl = deps.breathPhaseEl || document.getElementById('breath-phase');
    const breathCountEl = deps.breathCountEl || document.getElementById('breath-count');
    const breathPatternDescEl = deps.breathPatternDescEl || document.getElementById('breath-pattern-desc');
    const btnBreathToggle = deps.btnBreathToggle || document.getElementById('btn-breath-toggle');
    const patternBtns = deps.patternBtns || document.querySelectorAll('.pattern-btn');
    const releaseForm = deps.releaseForm || document.getElementById('release-form');
    const releaseInput = deps.releaseInput || document.getElementById('release-input');
    const releaseStatus = deps.releaseStatus || document.getElementById('release-status');
    const volMusicInput = deps.volMusicInput || document.getElementById('vol-music');
    const valMusicOutput = deps.valMusicOutput || document.getElementById('val-music');
    const volSfxInput = deps.volSfxInput || document.getElementById('vol-sfx');
    const valSfxOutput = deps.valSfxOutput || document.getElementById('val-sfx');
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

    /* ---------- Breathing Orb ---------- */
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

    function syncBreathLanguage() {
      if (breathRunning) {
        btnBreathToggle.textContent = t('breathPause');
        const steps = BREATH_PATTERNS[breathPatternKey];
        breathPhaseEl.textContent = t(steps[breathStep].key);
      } else {
        btnBreathToggle.textContent = t('breathStart');
        breathPhaseEl.textContent = t('breathReady');
      }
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
          setTimeout(() => {
            const inputEl = releaseInput || document.getElementById('release-input');
            if (inputEl) inputEl.focus();
          }, 40);
        }
      }
    }

    function syncTextBoxesToggle() {
      if (!btnTextBoxes) return;
      btnTextBoxes.setAttribute('aria-pressed', String(state.textBoxesEnabled));
      if (textBoxesStateEl) {
        textBoxesStateEl.textContent = t(state.textBoxesEnabled ? 'textBoxesOn' : 'textBoxesOff');
      }
    }

    let statusTimeout = null;

    function bindEvents() {
      btnSoft.addEventListener('click', () => {
        const isSoft = htmlEl.getAttribute('data-soft') === 'true';
        const next = !isSoft;
        htmlEl.setAttribute('data-soft', String(next));
        btnSoft.setAttribute('aria-pressed', String(next));
      });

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

      /* ---------- Release / Let-Go Form (Zero Storage) ---------- */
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
    }

    return {
      closeAllPanels,
      togglePanel,
      scheduleHudIdle,
      wakeHud,
      syncTextBoxesToggle,
      updateBreathPatternDesc,
      syncBreathLanguage,
      stopBreath,
      bindEvents,
    };
  }

  CW.createUiPanels = createUiPanels;
})();
