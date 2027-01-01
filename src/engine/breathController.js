import { BREATH_PATTERNS } from '../data/constants.js';

export function createBreathController({
  htmlEl,
  useGameStore,
  audioEngine,
  onCalmStart,
  markInteracted,
  resetHudIdle,
}) {
  let breathTimer = null;
  let breathTickTimer = null;
  let breathPhaseIdx = 0;
  let breathRemain = 0;
  let breathCycles = 0;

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
    clearTimeout(breathTimer);
    clearInterval(breathTickTimer);
    breathTimer = null;
    breathTickTimer = null;
    syncBreathClasses(false, null);
    useGameStore.getState().setStatePatch({
      breathRunning: false,
      breathPhaseKey: 'breathReady',
      breathPhaseSecs: 0.5,
      breathCount: '',
      breathScale: 1,
    });
  }

  function runBreathPhase() {
    const storeState = useGameStore.getState();
    const patternKey = storeState.breathPattern;
    const steps = BREATH_PATTERNS[patternKey] || BREATH_PATTERNS['4-4-6'];
    const safeIdx = breathPhaseIdx % steps.length;
    const phase = steps[safeIdx];
    breathRemain = phase.secs;

    syncBreathClasses(true, phase.key);
    useGameStore.getState().setStatePatch({
      breathPhaseKey: phase.key,
      breathPhaseSecs: phase.secs,
      breathCount: String(breathRemain),
      breathScale: phase.scale,
      breathCycles,
    });

    if (storeState.breathSoundEnabled) {
      audioEngine.playBreathCueSfx?.(phase.key);
    }

    clearInterval(breathTickTimer);
    breathTickTimer = setInterval(() => {
      breathRemain -= 1;
      if (breathRemain > 0) {
        useGameStore.getState().setStatePatch({ breathCount: String(breathRemain) });
      }
    }, 1000);

    clearTimeout(breathTimer);
    breathTimer = setTimeout(() => {
      const nextIdx = (safeIdx + 1) % steps.length;
      if (nextIdx === 0) {
        breathCycles += 1;
        useGameStore.getState().setStatePatch({ breathCycles });
      }
      breathPhaseIdx = nextIdx;
      if (useGameStore.getState().breathRunning) {
        runBreathPhase();
      }
    }, phase.secs * 1000);
  }

  function setBreathPattern(pattern) {
    if (!BREATH_PATTERNS[pattern]) return;
    useGameStore.getState().setStatePatch({ breathPattern: pattern });
    if (useGameStore.getState().breathRunning) {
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
      breathPhaseIdx = 0;
      useGameStore.getState().setStatePatch({ breathRunning: true });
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
    useGameStore.getState().setStatePatch({ breathCycles: 0 });
  }

  function destroy() {
    clearTimeout(breathTimer);
    clearInterval(breathTickTimer);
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
