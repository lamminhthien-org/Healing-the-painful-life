import { BREATH_PATTERNS } from '../data/constants.js';
import { I18N } from '../data/i18n.js';

export function createBreathController({
  htmlEl,
  useGameStore,
  audioEngine,
  onCalmStart,
  markInteracted,
  resetHudIdle,
}) {
  let tickTimer = null;
  let breathPhaseIdx = 0;
  let breathCycles = 0;
  let phaseEndsAt = 0;
  let lastShownRemain = 0;

  function t(key) {
    const lang = useGameStore.getState().lang;
    const dict = I18N[lang] || I18N.vi || I18N.en || {};
    return dict[key] !== undefined ? dict[key] : (I18N.en?.[key] ?? key);
  }

  function clearTimers() {
    if (tickTimer !== null) {
      clearTimeout(tickTimer);
      tickTimer = null;
    }
  }

  function syncBreathClasses(running, phaseKey) {
    if (!htmlEl) return;
    htmlEl.classList.toggle('is-breathing', Boolean(running));
    if (running && phaseKey) {
      htmlEl.dataset.breathPhase = phaseKey;
    } else {
      delete htmlEl.dataset.breathPhase;
    }
  }

  function stopBreath() {
    clearTimers();
    syncBreathClasses(false, null);
    audioEngine.setBreathDuck?.(false);
    const affirmation = breathCycles >= 1 ? t('breathPauseWarm') : '';
    useGameStore.getState().setStatePatch({
      breathRunning: false,
      breathPhaseKey: 'breathReady',
      breathPhaseSecs: 0.5,
      breathCount: '',
      breathScale: 1,
      breathAffirmation: affirmation,
    });
  }

  function scheduleNextTick() {
    clearTimers();
    const storeState = useGameStore.getState();
    if (!storeState.breathRunning) return;

    const now = performance.now();
    const msLeft = phaseEndsAt - now;

    if (msLeft <= 12) {
      const steps = BREATH_PATTERNS[storeState.breathPattern] || BREATH_PATTERNS['4-4-6'];
      const nextIdx = (breathPhaseIdx + 1) % steps.length;
      if (nextIdx === 0) {
        breathCycles += 1;
        useGameStore.getState().setStatePatch({ breathCycles });
      }
      breathPhaseIdx = nextIdx;
      runBreathPhase();
      return;
    }

    const remainSecs = Math.max(1, Math.ceil(msLeft / 1000));
    if (remainSecs !== lastShownRemain) {
      lastShownRemain = remainSecs;
      useGameStore.getState().setStatePatch({ breathCount: String(remainSecs) });
    }

    const msToNextSecond = msLeft - (remainSecs - 1) * 1000;
    const wait = Math.max(16, Math.min(msLeft, msToNextSecond + 4));
    tickTimer = setTimeout(scheduleNextTick, wait);
  }

  function runBreathPhase() {
    clearTimers();
    const storeState = useGameStore.getState();
    const patternKey = storeState.breathPattern;
    const steps = BREATH_PATTERNS[patternKey] || BREATH_PATTERNS['4-4-6'];
    const safeIdx = breathPhaseIdx % steps.length;
    breathPhaseIdx = safeIdx;
    const phase = steps[safeIdx];
    const reduced = Boolean(storeState.reducedMotion);

    phaseEndsAt = performance.now() + phase.secs * 1000;
    lastShownRemain = Math.max(1, Math.ceil(phase.secs));

    syncBreathClasses(true, phase.key);
    useGameStore.getState().setStatePatch({
      breathPhaseKey: phase.key,
      breathPhaseSecs: phase.secs,
      breathCount: String(lastShownRemain),
      breathScale: reduced ? 1 : phase.scale,
      breathCycles,
    });

    if (storeState.breathSoundEnabled) {
      audioEngine.playBreathCueSfx?.(phase.key);
    }

    scheduleNextTick();
  }

  function setBreathPattern(pattern) {
    if (!BREATH_PATTERNS[pattern]) return;
    useGameStore.getState().setStatePatch({ breathPattern: pattern });
    if (useGameStore.getState().breathRunning) {
      clearTimers();
      breathPhaseIdx = 0;
      runBreathPhase();
    }
    resetHudIdle?.();
  }

  function toggleBreath() {
    markInteracted?.();
    if (useGameStore.getState().breathRunning) {
      stopBreath();
    } else {
      audioEngine.ensureAudio?.();
      audioEngine.setBreathDuck?.(true);
      breathPhaseIdx = 0;
      useGameStore.getState().setStatePatch({
        breathRunning: true,
        breathAffirmation: '',
      });
      onCalmStart?.();
      runBreathPhase();
    }
    resetHudIdle?.();
  }

  function toggleBreathSound() {
    const next = !useGameStore.getState().breathSoundEnabled;
    if (next) audioEngine.ensureAudio?.();
    useGameStore.getState().setStatePatch({ breathSoundEnabled: next });
    resetHudIdle?.();
  }

  function resetBreathCycles() {
    breathCycles = 0;
    useGameStore.getState().setStatePatch({
      breathCycles: 0,
      breathAffirmation: '',
    });
  }

  function destroy() {
    clearTimers();
    audioEngine.setBreathDuck?.(false);
    syncBreathClasses(false, null);
  }

  return {
    stopBreath,
    setBreathPattern,
    toggleBreath,
    toggleBreathSound,
    resetBreathCycles,
    destroy,
  };
}
