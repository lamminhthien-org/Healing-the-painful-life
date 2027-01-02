/* ---------- Gentle Web Audio API Chime Synthesizer ---------- */
// Provides soft, offline-ready alternate firefly chime tones without harsh metallic transients.

let sharedCtx = null;
let sharedBus = null;

function buildWarmthBus(ctx) {
  const input = ctx.createGain();
  input.gain.setValueAtTime(1, ctx.currentTime);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(2400, ctx.currentTime);
  lowpass.Q.setValueAtTime(0.7, ctx.currentTime);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-18, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(3, ctx.currentTime);
  compressor.attack.setValueAtTime(0.01, ctx.currentTime);
  compressor.release.setValueAtTime(0.25, ctx.currentTime);

  // Subtle wet delay/feedback tail so chimes bloom gently instead of cutting off dry
  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.26, ctx.currentTime);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.28, ctx.currentTime);

  const wetGain = ctx.createGain();
  wetGain.gain.setValueAtTime(0.18, ctx.currentTime);

  input.connect(lowpass);
  lowpass.connect(compressor);
  lowpass.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wetGain);
  wetGain.connect(compressor);
  compressor.connect(ctx.destination);

  return { input, lowpass, compressor, delay, feedback, wetGain };
}

function getAudioContextAndBus() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (sharedCtx && sharedCtx.state === 'closed') {
    sharedCtx = null;
    sharedBus = null;
  }

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
    sharedBus = buildWarmthBus(sharedCtx);
  } else if (!sharedBus) {
    sharedBus = buildWarmthBus(sharedCtx);
  }

  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
    return null;
  }

  return { ctx: sharedCtx, bus: sharedBus };
}

function playWindChime(ctx, masterGain, now) {
  // Airy pentatonic wind-chime shimmer (C6, D6, E6, G6, A6)
  const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0];
  const count = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i += 1) {
    const start = now + i * (0.07 + Math.random() * 0.045);
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.002, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, start);

    const peak = (0.13 / count) * (0.9 + Math.random() * 0.2);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.12, start);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + 1.3);
    overtone.stop(start + 1.3);
  }
}

function playHarpPluck(ctx, masterGain, now) {
  // Warm, gentle ascending pentatonic arpeggio (F4, A4, C5, E5)
  const chords = [
    [349.23, 440.0, 523.25],
    [392.0, 493.88, 587.33],
    [329.63, 440.0, 659.25],
  ];
  const notes = chords[Math.floor(Math.random() * chords.length)];
  notes.forEach((freq, i) => {
    const start = now + i * 0.075;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, start);

    harmGain.gain.setValueAtTime(0.18, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, start);
    filter.frequency.exponentialRampToValueAtTime(650, start + 0.85);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.12 - i * 0.015, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.12);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + 1.2);
    harmonic.stop(start + 1.2);
  });
}

function playWaterDrop(ctx, masterGain, now) {
  // Soft resonant droplet + delicate echo ripple
  const drops = [
    { delay: 0, startFreq: 420 + Math.random() * 80, endFreq: 900 + Math.random() * 140, amp: 0.16, dur: 0.19 },
    { delay: 0.13, startFreq: 560 + Math.random() * 60, endFreq: 1080 + Math.random() * 120, amp: 0.07, dur: 0.15 },
  ];
  drops.forEach(({ delay, startFreq, endFreq, amp, dur }) => {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur * 0.65);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(amp, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  });
}

export function playSynthChime(style, volume = 0.5) {
  if (volume <= 0) return false;
  const ready = getAudioContextAndBus();
  if (!ready) return false;
  const { ctx, bus } = ready;
  try {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.0001, Math.min(0.85, volume)), now);
    masterGain.connect(bus.input);

    if (style === 'windchime') {
      playWindChime(ctx, masterGain, now);
      return true;
    }
    if (style === 'harp') {
      playHarpPluck(ctx, masterGain, now);
      return true;
    }
    if (style === 'water') {
      playWaterDrop(ctx, masterGain, now);
      return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}
