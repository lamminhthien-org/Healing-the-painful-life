/* ---------- Equal-Power Audio Fade, Lane Crossfader & Deck Cleanup Helpers ---------- */

function clampUnit(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function equalPowerPair(progress) {
  const p = clampUnit(progress);
  const angle = p * Math.PI * 0.5;
  return {
    outGain: Math.cos(angle),
    inGain: Math.sin(angle),
  };
}

export function stopAndClearDeck(deck) {
  if (!deck) return;
  try {
    deck.pause();
  } catch (_) {
    // Ignore pause errors on detached or discarded media elements
  }
  try {
    deck.volume = 0;
  } catch (_) {
    // Ignore read-only volume errors
  }
  try {
    if (typeof deck.removeAttribute === 'function') {
      deck.removeAttribute('src');
    }
    deck.src = '';
  } catch (_) {
    // Ignore src reset errors
  }
}

export function createVolumeRamper() {
  const active = new Map();

  function cancel(deck) {
    if (!deck) return;
    const rafId = active.get(deck);
    if (rafId !== undefined) {
      cancelAnimationFrame(rafId);
      active.delete(deck);
    }
  }

  function cancelAll() {
    for (const rafId of active.values()) {
      cancelAnimationFrame(rafId);
    }
    active.clear();
  }

  function ramp(deck, targetVol, durationMs = 60, onDone) {
    if (!deck) return;
    cancel(deck);
    const target = clampUnit(targetVol);
    const startVol = clampUnit(deck.volume);

    if (
      durationMs <= 0 ||
      Math.abs(target - startVol) < 0.002 ||
      (typeof document !== 'undefined' && document.hidden) ||
      typeof requestAnimationFrame !== 'function'
    ) {
      try {
        deck.volume = target;
      } catch (_) {
        // Ignore volume assignment errors
      }
      if (typeof onDone === 'function') onDone();
      return;
    }

    const startTs = performance.now();
    const step = (now) => {
      const p = clampUnit((now - startTs) / durationMs);
      try {
        deck.volume = clampUnit(startVol + (target - startVol) * p);
      } catch (_) {
        active.delete(deck);
        return;
      }
      if (p < 1) {
        active.set(deck, requestAnimationFrame(step));
      } else {
        active.delete(deck);
        if (typeof onDone === 'function') onDone();
      }
    };

    active.set(deck, requestAnimationFrame(step));
  }

  return { ramp, cancel, cancelAll };
}

export function createCrossfadeLane(ramper) {
  let rafId = null;
  let fadingDeck = null;
  let flushFn = null;

  function cancel() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (fadingDeck) {
      stopAndClearDeck(fadingDeck);
      fadingDeck = null;
    }
    flushFn = null;
  }

  function flush() {
    if (typeof flushFn === 'function') {
      const fn = flushFn;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      flushFn = null;
      fn();
    }
  }

  function run({ oldDeck, newDeck, durationMs, getTargetVol, immediate = false, onFinish }) {
    cancel();
    if (oldDeck) ramper.cancel(oldDeck);
    if (newDeck) ramper.cancel(newDeck);

    const finish = () => {
      if (oldDeck) stopAndClearDeck(oldDeck);
      if (fadingDeck === oldDeck) fadingDeck = null;
      if (newDeck) newDeck.volume = clampUnit(getTargetVol());
      if (typeof onFinish === 'function') onFinish();
    };

    if (immediate || !oldDeck || (typeof document !== 'undefined' && document.hidden)) {
      if (newDeck) newDeck.volume = clampUnit(getTargetVol());
      finish();
      return;
    }

    const startOld = clampUnit(oldDeck.volume);
    fadingDeck = oldDeck;
    flushFn = finish;
    const startTs = performance.now();

    const step = (now) => {
      const p = clampUnit((now - startTs) / durationMs);
      const { outGain, inGain } = equalPowerPair(p);
      if (newDeck) newDeck.volume = clampUnit(getTargetVol() * inGain);
      oldDeck.volume = clampUnit(startOld * outGain);
      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
        flushFn = null;
        finish();
      }
    };

    rafId = requestAnimationFrame(step);
  }

  return { run, cancel, flush };
}

export function createSleepTimer({ onTick, onFinish, onCancel, onToastClear }) {
  let mins = 0;
  let remaining = 0;
  let intervalId = null;
  let toastTimeoutId = null;

  function clearIntervalSafe() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function clearToastTimeout() {
    if (toastTimeoutId !== null) {
      clearTimeout(toastTimeoutId);
      toastTimeoutId = null;
    }
  }

  function set(nextMins = 0) {
    clearIntervalSafe();
    const numeric = Number(nextMins) || 0;
    if (numeric <= 0) {
      mins = 0;
      remaining = 0;
      if (typeof onCancel === 'function') onCancel();
      return;
    }
    mins = numeric;
    remaining = Math.round(numeric * 60);
    if (typeof onTick === 'function') onTick(mins, remaining);
    intervalId = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) {
        clearIntervalSafe();
        mins = 0;
        if (typeof onFinish === 'function') onFinish();
        clearToastTimeout();
        toastTimeoutId = setTimeout(() => {
          toastTimeoutId = null;
          if (typeof onToastClear === 'function') onToastClear();
        }, 4200);
        return;
      }
      if (typeof onTick === 'function') onTick(mins, remaining);
    }, 1000);
  }

  function get() {
    return { mins, remaining, active: remaining > 0 };
  }

  return { set, get };
}

export function buildShuffledQueue(keys, avoidFirstKey = null) {
  const arr = [...keys];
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

export function createAudioDeck(src, { loop = false } = {}) {
  const el = new Audio(src);
  el.loop = loop;
  el.preload = 'auto';
  el.volume = 0;
  return el;
}

export function createMediaSessionBridge({ isPlaying, onPrev, onNext, onPlay, onPause }) {
  let bound = false;

  function syncState() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying() ? 'playing' : 'paused';
    } catch (_) {
      // Ignore unsupported Media Session playbackState errors
    }
  }

  function bind() {
    if (bound || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    bound = true;
    const setHandler = (action, handler) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) { /* ignore */ }
    };
    setHandler('previoustrack', onPrev);
    setHandler('nexttrack', onNext);
    setHandler('play', onPlay);
    setHandler('pause', onPause);
  }

  function setMetadata({ title, artist, album = 'Peaceful Walk' }) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    bind();
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist, album });
    } catch (_) {
      // Ignore MediaMetadata errors on older browsers
    }
  }

  return { syncState, setMetadata };
}

export function createOneShotPlayer() {
  const cache = new Map();
  return function play(src, volume = 0.25, rate = 1.0) {
    let pool = cache.get(src);
    if (!pool) {
      pool = [new Audio(src), new Audio(src)];
      pool.forEach((a) => { a.preload = 'auto'; });
      cache.set(src, pool);
    }
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.currentTime = 0;
      el.playbackRate = rate;
      el.volume = clampUnit(volume);
      el.play().catch(() => {});
    } catch (_) {
      // Ignore autoplay / rapid retrigger issues silently
    }
  };
}
