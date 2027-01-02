/* ---------- Echoes of the Path: Audio (Music, Ambience, Real SFX & Warm WebAudio) ---------- */

const STEP_BIOME_ALIAS = {
  halong: 'coast',
  hoian: 'asia',
  hanoi: 'meadow',
  sapa: 'forest',
};

function clamp01(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function pitchJitter(freqOrRate, pct = 0.10) {
  return freqOrRate * (1 + (Math.random() * 2 - 1) * pct);
}

function inferAssetPrefix(src) {
  if (typeof src !== 'string') return 'assets/';
  const idx = src.indexOf('assets/');
  if (idx >= 0) return src.slice(0, idx + 'assets/'.length);
  return 'assets/';
}

function normalizeAudioUrl(src) {
  if (!src || typeof src !== 'string') return '';
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('./') ||
    src.startsWith('../') ||
    src.startsWith('/')
  ) {
    return src;
  }
  return `./${src}`;
}

export function createRpgAudio() {
  let muted = false;
  let musicVolume = 0.42;
  let sfxVolume = 0.56;
  let assetPrefix = './assets/';

  // Web Audio graph (soft lowpass + gentle compressor to prevent clipping)
  let ctx = null;
  let masterGain = null;
  let softFilter = null;
  let compressor = null;
  let unlocked = false;

  // Streaming HTMLAudio lanes for real Peaceful Walk MP3 tracks
  let musicAudio = null;
  let musicSrc = '';
  let ambAudio = null;
  let ambSrc = '';
  let weatherAudio = null;
  let weatherSrc = '';
  const fadeIntervals = new Set();

  // Simple SFX element cache
  const sfxCache = new Map();
  let lastStepAt = 0;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 24;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;

      softFilter = ctx.createBiquadFilter();
      softFilter.type = 'lowpass';
      softFilter.frequency.value = 5400;
      softFilter.Q.value = 0.6;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : sfxVolume;

      softFilter.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch (_) {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    unlocked = true;
    // Retry starting active music/ambience if blocked before first gesture
    if (!muted) {
      if (musicAudio && musicAudio.paused && musicSrc) musicAudio.play().catch(() => {});
      if (ambAudio && ambAudio.paused && ambSrc) ambAudio.play().catch(() => {});
      if (weatherAudio && weatherAudio.paused && weatherSrc) weatherAudio.play().catch(() => {});
    }
  }

  function fadeAudio(audio, targetVol, durationMs = 1400, stopAfter = false) {
    if (!audio) return;
    const startVol = audio.volume;
    const delta = targetVol - startVol;
    if (Math.abs(delta) < 0.004 || durationMs <= 0) {
      audio.volume = clamp01(targetVol);
      if (stopAfter && targetVol <= 0.001) {
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }

    const startTime = performance.now();
    const id = setInterval(() => {
      const t = Math.min(1, (performance.now() - startTime) / durationMs);
      // Smooth sine easing
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
      audio.volume = clamp01(startVol + delta * eased);
      if (t >= 1) {
        clearInterval(id);
        fadeIntervals.delete(id);
        if (stopAfter && targetVol <= 0.001) {
          audio.pause();
        }
      }
    }, 33);
    fadeIntervals.add(id);
  }

  function swapLoop(currentAudio, currentSrc, nextSrc, targetVol, fadeMs = 1900) {
    if (nextSrc === currentSrc && currentAudio) {
      fadeAudio(currentAudio, muted ? 0 : targetVol, 700, false);
      if (!muted && unlocked && currentAudio.paused) {
        currentAudio.play().catch(() => {});
      }
      return { audio: currentAudio, src: currentSrc };
    }

    if (currentAudio) {
      const old = currentAudio;
      fadeAudio(old, 0, Math.min(1200, fadeMs * 0.7), true);
    }

    if (!nextSrc || typeof Audio === 'undefined') {
      return { audio: null, src: '' };
    }

    const resolved = normalizeAudioUrl(nextSrc);
    const next = new Audio(resolved);
    next.loop = true;
    next.preload = 'auto';
    next.volume = 0;
    if (!muted && unlocked) {
      next.play().catch(() => {});
    }
    fadeAudio(next, muted ? 0 : targetVol, fadeMs, false);
    return { audio: next, src: nextSrc };
  }

  function setMusicTrack(nextSrc, fadeMs = 1500, loop = true) {
    const m = swapLoop(musicAudio, musicSrc, nextSrc || '', musicVolume, fadeMs);
    musicAudio = m.audio;
    musicSrc = m.src;
    if (musicAudio) musicAudio.loop = Boolean(loop);
  }

  function playStageAudio(stage) {
    if (!stage) return;
    const probe = stage.musicSrc || stage.ambienceSrc || stage.weatherSrc;
    if (probe) assetPrefix = inferAssetPrefix(probe);

    const m = swapLoop(musicAudio, musicSrc, 'assets/rpg/audio/rpg-explore.mp3', musicVolume, 1800);
    musicAudio = m.audio;
    musicSrc = m.src;

    const a = swapLoop(ambAudio, ambSrc, stage.ambienceSrc || '', musicVolume * 0.42, 2200);
    ambAudio = a.audio;
    ambSrc = a.src;

    const w = swapLoop(weatherAudio, weatherSrc, stage.weatherSrc || '', musicVolume * 0.34, 2200);
    weatherAudio = w.audio;
    weatherSrc = w.src;
  }

  function playFileSfx(relPath, volScale = 0.65, rate = 1.0) {
    if (muted || sfxVolume <= 0.01 || typeof Audio === 'undefined') return;
    const url = relPath.startsWith('http') || relPath.startsWith('../') || relPath.startsWith('/')
      ? relPath
      : `${assetPrefix}${relPath}`;
    try {
      let base = sfxCache.get(url);
      if (!base) {
        base = new Audio(url);
        base.preload = 'auto';
        sfxCache.set(url, base);
      }
      const inst = base.cloneNode();
      inst.volume = clamp01(sfxVolume * volScale);
      inst.playbackRate = rate;
      inst.play().catch(() => {});
    } catch (_) {
      // Non-fatal if browser blocks or asset unavailable
    }
  }

  function updateVolumes() {
    if (masterGain && ctx) {
      const target = muted ? 0 : sfxVolume;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.03);
    }
    if (musicAudio) fadeAudio(musicAudio, muted ? 0 : musicVolume, 280, false);
    if (ambAudio) fadeAudio(ambAudio, muted ? 0 : musicVolume * 0.52, 280, false);
    if (weatherAudio) fadeAudio(weatherAudio, muted ? 0 : musicVolume * 0.42, 280, false);
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (!muted && unlocked) {
      if (musicAudio && musicAudio.paused && musicSrc) musicAudio.play().catch(() => {});
      if (ambAudio && ambAudio.paused && ambSrc) ambAudio.play().catch(() => {});
      if (weatherAudio && weatherAudio.paused && weatherSrc) weatherAudio.play().catch(() => {});
    }
    updateVolumes();
  }

  function setMusicVolume(v) {
    musicVolume = clamp01(v);
    updateVolumes();
  }

  function setSfxVolume(v) {
    sfxVolume = clamp01(v);
    updateVolumes();
  }

  // ---------- Warm Web Audio synthesis helpers ----------
  function playTone(freq, {
    type = 'sine',
    duration = 0.28,
    volume = 0.16,
    delay = 0,
    attack = 0.012,
    endFreq = null,
    filterHz = null,
  } = {}) {
    if (muted || sfxVolume <= 0.01) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;

    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq != null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (filterHz) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filterHz;
      osc.connect(f);
      f.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(softFilter);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playNoiseBurst({
    duration = 0.16,
    volume = 0.14,
    startHz = 1200,
    endHz = 420,
    q = 1.4,
    delay = 0,
  } = {}) {
    if (muted || sfxVolume <= 0.01) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;

    const sampleCount = Math.max(128, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    const now = c.currentTime + delay;
    filter.frequency.setValueAtTime(startHz, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(100, endHz), now + duration);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(softFilter);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // ---------- Real MP3 Foley Helpers ----------
  function playStep(biome = 'meadow') {
    const now = performance.now();
    if (now - lastStepAt < 220) return;
    lastStepAt = now;
    const key = STEP_BIOME_ALIAS[biome] || biome || 'meadow';
    const idx = Math.random() < 0.5 ? 1 : 2;
    playFileSfx(`sfx/step-${key}-${idx}.mp3`, 0.32, pitchJitter(1.0, 0.10));
  }

  function playJump() {
    const idx = Math.random() < 0.5 ? 1 : 2;
    playFileSfx(`sfx/jump-${idx}.mp3`, 0.44, pitchJitter(1.0, 0.08));
  }

  function playLand() {
    playFileSfx('sfx/land.mp3', 0.5, pitchJitter(1.0, 0.10));
  }

  function playHurt() {
    playFileSfx('sfx/thorn.mp3', 0.62, pitchJitter(0.92, 0.08));
    playTone(pitchJitter(170, 0.10), { type: 'triangle', duration: 0.2, volume: 0.16, endFreq: pitchJitter(95, 0.10) });
  }

  function playRestChime() {
    playFileSfx('sfx/rest-chime.mp3', 0.62, 1.0);
  }

  function playTransitionBreeze() {
    playFileSfx('sfx/transition-breeze.mp3', 0.52, 1.0);
  }

  // ---------- Warm Combat & UI SFX ----------
  function playCharge(element = 'magic') {
    const profile = {
      fire: { start: 340, end: 1180, tone: 293.66, endTone: 587.33 },
      ice: { start: 680, end: 2450, tone: 587.33, endTone: 1174.66 },
      gold: { start: 460, end: 1850, tone: 440, endTone: 880 },
      shadow: { start: 260, end: 940, tone: 220, endTone: 415.3 },
      jade: { start: 520, end: 1920, tone: 392, endTone: 783.99 },
      magic: { start: 420, end: 1980, tone: 392, endTone: 880 },
    }[element] || { start: 420, end: 1980, tone: 392, endTone: 880 };
    playNoiseBurst({
      duration: 0.20,
      volume: 0.11,
      startHz: pitchJitter(profile.start, 0.10),
      endHz: pitchJitter(profile.end, 0.10),
      q: 2.0,
    });
    playTone(pitchJitter(profile.tone, 0.10), {
      type: 'sine',
      duration: 0.22,
      volume: 0.085,
      attack: 0.035,
      endFreq: pitchJitter(profile.endTone, 0.10),
    });
    playTone(pitchJitter(profile.tone * 1.5, 0.10), {
      type: 'triangle',
      duration: 0.18,
      volume: 0.05,
      delay: 0.025,
      attack: 0.03,
      endFreq: pitchJitter(profile.endTone * 1.5, 0.10),
      filterHz: 2600,
    });
  }

  function playExplosion(intensity = 1) {
    const k = Math.max(0.4, Math.min(2.2, Number(intensity) || 1));
    // Sub-bass punch (sine 95 -> 32Hz)
    playTone(pitchJitter(95, 0.10), {
      type: 'sine',
      duration: 0.28 + k * 0.12,
      volume: Math.min(0.28, 0.20 * Math.sqrt(k)),
      attack: 0.006,
      endFreq: pitchJitter(32, 0.10),
    });
    // Low body thump
    playTone(pitchJitter(145, 0.10), {
      type: 'triangle',
      duration: 0.18 + k * 0.06,
      volume: Math.min(0.2, 0.12 * Math.sqrt(k)),
      attack: 0.005,
      endFreq: pitchJitter(46, 0.10),
      filterHz: 420,
    });
    // Mid crackle noise burst
    playNoiseBurst({
      duration: 0.22 + k * 0.08,
      volume: Math.min(0.26, 0.18 * Math.sqrt(k)),
      startHz: pitchJitter(1150, 0.10),
      endHz: pitchJitter(220, 0.10),
      q: 1.1,
    });
    // Subtle debris sizzle tail
    playNoiseBurst({
      duration: 0.34 + k * 0.14,
      volume: Math.min(0.14, 0.085 * Math.sqrt(k)),
      startHz: pitchJitter(3200, 0.10),
      endHz: pitchJitter(720, 0.10),
      q: 1.6,
      delay: 0.06,
    });
  }

  function playAlert() {
    playTone(pitchJitter(880, 0.08), { type: 'triangle', duration: 0.075, volume: 0.12, attack: 0.004, endFreq: pitchJitter(1320, 0.08), filterHz: 3200 });
    playTone(pitchJitter(1318.51, 0.08), { type: 'sine', duration: 0.11, volume: 0.095, delay: 0.04, attack: 0.004 });
  }

  function playBossTeleport() {
    playNoiseBurst({ duration: 0.15, volume: 0.14, startHz: pitchJitter(2100, 0.10), endHz: pitchJitter(380, 0.10), q: 1.8 });
    playTone(pitchJitter(560, 0.10), { type: 'sine', duration: 0.14, volume: 0.1, endFreq: pitchJitter(160, 0.10) });
    playNoiseBurst({ duration: 0.18, volume: 0.13, startHz: pitchJitter(340, 0.10), endHz: pitchJitter(1950, 0.10), q: 1.7, delay: 0.12 });
    playTone(pitchJitter(190, 0.10), { type: 'sine', duration: 0.16, volume: 0.09, delay: 0.12, endFreq: pitchJitter(620, 0.10) });
  }

  function playBossPhase2() {
    // Deep seismic bass swell
    playTone(pitchJitter(68, 0.08), { type: 'sine', duration: 1.25, volume: 0.24, attack: 0.14, endFreq: 38 });
    playTone(pitchJitter(98, 0.08), { type: 'sawtooth', duration: 1.15, volume: 0.13, attack: 0.18, endFreq: 62, filterHz: 360 });
    // Resonant ceremonial gong
    playTone(pitchJitter(146.83, 0.05), { type: 'triangle', duration: 1.4, volume: 0.16, delay: 0.12, attack: 0.01, filterHz: 1100 });
    playTone(pitchJitter(220, 0.05), { type: 'sine', duration: 1.2, volume: 0.11, delay: 0.12, attack: 0.01 });
    playTone(pitchJitter(440, 0.05), { type: 'sine', duration: 0.9, volume: 0.075, delay: 0.15, attack: 0.02 });
    // Rising aura roar
    playNoiseBurst({ duration: 0.92, volume: 0.17, startHz: 260, endHz: 1450, q: 1.2, delay: 0.08 });
    playNoiseBurst({ duration: 0.55, volume: 0.13, startHz: 1450, endHz: 280, q: 1.0, delay: 0.62 });
  }

  function playSlash(comboStep = 0) {
    const step = Math.max(0, Math.min(2, comboStep));
    const startHz = pitchJitter(step === 2 ? 2200 : step === 1 ? 1850 : 1550, 0.10);
    const endHz = pitchJitter(step === 2 ? 320 : 480, 0.10);
    playNoiseBurst({
      duration: step === 2 ? 0.24 : 0.15,
      volume: step === 2 ? 0.24 : 0.16,
      startHz,
      endHz,
      q: 1.3,
    });
    // Subtle singing harmonic edge
    playTone(pitchJitter(step === 2 ? 440 : 520 + step * 70, 0.10), {
      type: 'triangle',
      duration: step === 2 ? 0.22 : 0.12,
      volume: 0.09,
      endFreq: pitchJitter(step === 2 ? 210 : 310, 0.10),
      filterHz: 1800,
    });
  }

  function playHit(isCrit = false) {
    // Layered sub-bass thump with ±10% pitch jitter
    playTone(pitchJitter(isCrit ? 195 : 145, 0.10), {
      type: 'sine',
      duration: isCrit ? 0.18 : 0.11,
      volume: isCrit ? 0.24 : 0.15,
      attack: 0.004,
      endFreq: pitchJitter(isCrit ? 48 : 56, 0.10),
    });
    // Crisp crackle transient
    playNoiseBurst({
      duration: isCrit ? 0.09 : 0.06,
      volume: isCrit ? 0.18 : 0.10,
      startHz: pitchJitter(isCrit ? 1350 : 950, 0.10),
      endHz: pitchJitter(260, 0.10),
      q: 1.8,
    });
    // Shimmering crit chime
    if (isCrit) {
      playTone(pitchJitter(880, 0.10), { type: 'sine', duration: 0.28, volume: 0.115, delay: 0.01 });
      playTone(pitchJitter(1174.66, 0.10), { type: 'sine', duration: 0.34, volume: 0.095, delay: 0.04 });
      playTone(pitchJitter(1567.98, 0.10), { type: 'sine', duration: 0.26, volume: 0.065, delay: 0.065 });
    }
  }

  function playBolt() {
    playTone(pitchJitter(660, 0.10), { type: 'sine', duration: 0.18, volume: 0.11, endFreq: pitchJitter(1020, 0.10) });
    playTone(pitchJitter(990, 0.10), { type: 'triangle', duration: 0.22, volume: 0.08, delay: 0.03, endFreq: pitchJitter(1320, 0.10), filterHz: 3200 });
    playNoiseBurst({ duration: 0.12, volume: 0.07, startHz: pitchJitter(2600, 0.10), endHz: pitchJitter(1200, 0.10), q: 2.2 });
  }

  function playTempest() {
    playNoiseBurst({ duration: 0.48, volume: 0.19, startHz: 480, endHz: 1750, q: 1.5 });
    playNoiseBurst({ duration: 0.42, volume: 0.14, startHz: 1750, endHz: 420, q: 1.4, delay: 0.22 });
    playTone(392, { type: 'sine', duration: 0.42, volume: 0.08, endFreq: 523.25 });
    playTone(587.33, { type: 'sine', duration: 0.45, volume: 0.06, delay: 0.12, endFreq: 783.99 });
  }

  function playHeal() {
    playFileSfx('sfx/rest-chime.mp3', 0.42, 1.06);
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((n, i) => {
      playTone(n, { type: 'sine', duration: 0.62, volume: 0.095, delay: i * 0.07, attack: 0.02 });
    });
  }

  function playJudgment() {
    // Deep ceremonial bell + radiant chord shimmer
    playTone(130.81, { type: 'sine', duration: 1.35, volume: 0.22, endFreq: 128 });
    playTone(261.63, { type: 'triangle', duration: 1.15, volume: 0.14, filterHz: 1400 });
    playTone(392.0, { type: 'sine', duration: 1.1, volume: 0.11, delay: 0.06 });
    playTone(523.25, { type: 'sine', duration: 1.0, volume: 0.1, delay: 0.14 });
    playTone(783.99, { type: 'sine', duration: 0.95, volume: 0.085, delay: 0.24 });
    playNoiseBurst({ duration: 0.35, volume: 0.12, startHz: 1600, endHz: 520, q: 1.0, delay: 0.08 });
  }

  function playDash() {
    playNoiseBurst({ duration: 0.18, volume: 0.15, startHz: 1400, endHz: 460, q: 1.2 });
    playTone(320, { type: 'sine', duration: 0.12, volume: 0.06, endFreq: 540 });
  }

  function playBossRoar() {
    // Warm dramatic taiko-like resonance swell
    playTone(98, { type: 'sawtooth', duration: 0.78, volume: 0.18, endFreq: 56, filterHz: 420 });
    playTone(146.83, { type: 'triangle', duration: 0.72, volume: 0.15, endFreq: 82, filterHz: 560, delay: 0.04 });
    playNoiseBurst({ duration: 0.65, volume: 0.18, startHz: 520, endHz: 180, q: 1.1 });
  }

  function playLevelUp() {
    playFileSfx('sfx/chime-dawn.mp3', 0.48, 1.08);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, { type: 'sine', duration: 0.48, volume: 0.12, delay: i * 0.085 });
    });
  }

  function playPortal() {
    playFileSfx('sfx/transition-breeze.mp3', 0.5, 1.04);
    playTone(392, { type: 'sine', duration: 0.55, volume: 0.09, endFreq: 784 });
    playTone(587.33, { type: 'sine', duration: 0.65, volume: 0.075, delay: 0.08, endFreq: 1174.66 });
  }

  function playVictory() {
    playFileSfx('sfx/chime-sunset.mp3', 0.46, 1.05);
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    chord.forEach((n, i) => {
      playTone(n, { type: 'sine', duration: 0.95, volume: 0.1, delay: i * 0.095 });
    });
  }

  function playDefeat() {
    playFileSfx('sfx/chime-night.mp3', 0.42, 0.92);
    const notes = [392, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      playTone(n, { type: 'sine', duration: 0.65, volume: 0.095, delay: i * 0.14 });
    });
  }

  function playPickup(kind = 'gold') {
    if (kind === 'hp') {
      playTone(587.33, { type: 'sine', duration: 0.22, volume: 0.09 });
      playTone(783.99, { type: 'sine', duration: 0.26, volume: 0.08, delay: 0.05 });
    } else if (kind === 'mp') {
      playTone(698.46, { type: 'sine', duration: 0.22, volume: 0.085 });
      playTone(1046.5, { type: 'sine', duration: 0.26, volume: 0.07, delay: 0.05 });
    } else if (kind === 'xp') {
      playTone(783.99, { type: 'sine', duration: 0.16, volume: 0.065, endFreq: 987.77 });
    } else {
      playTone(987.77, { type: 'sine', duration: 0.14, volume: 0.08 });
      playTone(1318.51, { type: 'sine', duration: 0.2, volume: 0.07, delay: 0.045 });
    }
  }

  function playUiClick() {
    playTone(540, { type: 'sine', duration: 0.065, volume: 0.065, endFreq: 420 });
  }

  function destroy() {
    for (const id of fadeIntervals) clearInterval(id);
    fadeIntervals.clear();
    for (const a of [musicAudio, ambAudio, weatherAudio]) {
      if (a) {
        a.pause();
        a.src = '';
      }
    }
    musicAudio = ambAudio = weatherAudio = null;
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
  }

  return {
    unlock,
    setMuted,
    isMuted: () => muted,
    setMusicVolume,
    setSfxVolume,
    getVolumes: () => ({ music: musicVolume, sfx: sfxVolume }),
    setMusicTrack,
    playStageAudio,
    playStep,
    playJump,
    playLand,
    playHurt,
    playRestChime,
    playTransitionBreeze,
    playCharge,
    playExplosion,
    playAlert,
    playBossTeleport,
    playBossPhase2,
    playSlash,
    playHit,
    playBolt,
    playTempest,
    playHeal,
    playJudgment,
    playDash,
    playBossRoar,
    playLevelUp,
    playPortal,
    playVictory,
    playDefeat,
    playPickup,
    playUiClick,
    destroy,
  };
}
