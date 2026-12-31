(() => {
  'use strict';

  /* ---------- Constants & World Data ---------- */
  const WORLD_WIDTH = 3600;
  const WALK_SPEED = 195;
  const JOG_SPEED = 320;
  const AUTO_WALK_SPEED = 118;
  const JUMP_VELOCITY = 510;
  const GRAVITY = 1350;
  const SIGN_TRIGGER_DIST = 148;
  const STAR_RESPAWN_MS = 12000;
  const MAX_DT = 0.05;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PLAYER_FRAMES = {
    idle: 'assets/world/player-idle.png',
    walk1: 'assets/world/player-walk-1.png',
    walk2: 'assets/world/player-walk-2.png',
    jump: 'assets/world/player-jump.png',
    rest: 'assets/world/player-rest.png',
  };

  const CRITTER_FRAMES = {
    snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
    bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
    frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
  };

  // Preload player & critter sprites to prevent frame flicker
  [
    ...Object.values(PLAYER_FRAMES),
    ...CRITTER_FRAMES.snail,
    ...CRITTER_FRAMES.bee,
    ...CRITTER_FRAMES.frog,
  ].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const SIGNPOSTS = [
    { x: 340, message: 'Bạn không cần phải ổn ngay lúc này.' },
    { x: 780, message: 'Có những ngày chỉ cần thở qua được cũng đã là rất nhiều rồi.' },
    { x: 1240, message: 'Cứ đi chậm thôi, chẳng ai giục bạn đâu.' },
    { x: 1690, message: 'Mệt thì ngồi nghỉ một chút dưới tán cây nhé.' },
    { x: 2140, message: 'Không cần phải mạnh mẽ suốt cả ngày.' },
    { x: 2590, message: 'Chỉ cần đi qua hôm nay thôi là đủ rồi.' },
    { x: 3030, message: 'Bạn không nợ ai một nụ cười gượng gạo cả.' },
    { x: 3430, message: 'Cứ để mọi thứ trôi qua nhẹ nhàng như mây nhé.' },
  ];

  // Background far trees (0.64x parallax)
  const FAR_TREES = [
    { x: 120, w: 68, h: 148 },
    { x: 540, w: 62, h: 134 },
    { x: 960, w: 72, h: 156 },
    { x: 1420, w: 64, h: 138 },
    { x: 1860, w: 74, h: 160 },
    { x: 2300, w: 60, h: 130 },
    { x: 2740, w: 70, h: 152 },
    { x: 3200, w: 66, h: 144 },
  ];

  // Ground props sitting flush on the grass top edge (with AO shadow width)
  const MID_PROPS = [
    { type: 'tree', x: 220, w: 94, h: 204, ao: 66 },
    { type: 'bush', x: 460, w: 108, h: 108, ao: 88 },
    { type: 'flower', x: 560, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 900, w: 86, h: 186, ao: 60 },
    { type: 'bush', x: 1080, w: 96, h: 96, ao: 78 },
    { type: 'flower', x: 1155, w: 44, h: 44, ao: 30 },
    { type: 'tree', x: 1520, w: 94, h: 204, ao: 66 },
    { type: 'bush', x: 1790, w: 116, h: 116, ao: 92 },
    { type: 'flower', x: 1900, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 2270, w: 88, h: 191, ao: 62 },
    { type: 'bush', x: 2430, w: 104, h: 104, ao: 84 },
    { type: 'flower', x: 2515, w: 46, h: 46, ao: 32 },
    { type: 'tree', x: 2820, w: 96, h: 208, ao: 68 },
    { type: 'bush', x: 3120, w: 112, h: 112, ao: 90 },
    { type: 'flower', x: 3230, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 3530, w: 84, h: 182, ao: 58 },
  ];

  const PROP_ASSETS = {
    tree: 'assets/world/prop-tree.png',
    bush: 'assets/world/prop-bush.png',
    flower: 'assets/world/prop-flower.png',
    sign: 'assets/world/prop-sign.png',
  };

  // Peaceful background critters (zero collision, pure living world)
  const SNAILS_DATA = [
    { baseX: 480, range: 130, speed: 15, phase: 0.3, dir: 1, size: 42 },
    { baseX: 1380, range: 150, speed: 13, phase: 1.7, dir: -1, size: 40 },
    { baseX: 2340, range: 140, speed: 16, phase: 2.9, dir: 1, size: 44 },
    { baseX: 3260, range: 120, speed: 14, phase: 4.1, dir: -1, size: 42 },
  ];

  const BEES_DATA = [
    { baseX: 560, baseY: 78, rangeX: 90, bobAmp: 16, speed: 34, phase: 0.4, size: 32 },
    { baseX: 1155, baseY: 88, rangeX: 110, bobAmp: 20, speed: 40, phase: 1.8, size: 30 },
    { baseX: 1900, baseY: 74, rangeX: 100, bobAmp: 18, speed: 36, phase: 3.1, size: 34 },
    { baseX: 2515, baseY: 84, rangeX: 105, bobAmp: 16, speed: 38, phase: 4.5, size: 30 },
    { baseX: 3230, baseY: 80, rangeX: 95, bobAmp: 18, speed: 32, phase: 5.4, size: 32 },
  ];

  const FROGS_DATA = [
    { x: 960, phase: 0.5, hopInterval: 4.8, size: 42 },
    { x: 1850, phase: 2.1, hopInterval: 5.6, size: 44 },
    { x: 2940, phase: 3.7, hopInterval: 5.2, size: 40 },
  ];

  // Floating stars (zero score, pure joy + gentle chime)
  const STARS_DATA = [
    { x: 430, y: 58, phase: 0.2 },
    { x: 680, y: 122, phase: 1.4 },
    { x: 1020, y: 54, phase: 2.3 },
    { x: 1380, y: 128, phase: 0.8 },
    { x: 1760, y: 60, phase: 3.1 },
    { x: 2040, y: 120, phase: 4.0 },
    { x: 2380, y: 56, phase: 2.7 },
    { x: 2710, y: 126, phase: 1.9 },
    { x: 3160, y: 58, phase: 5.1 },
    { x: 3340, y: 116, phase: 3.8 },
  ];

  const CLOUDS_DATA = [
    { src: 'assets/world/prop-cloud-1.png', x: 100, y: 104, w: 146, drift: 9 },
    { src: 'assets/world/prop-cloud-2.png', x: 460, y: 144, w: 132, drift: 7 },
    { src: 'assets/world/prop-cloud-1.png', x: 860, y: 88, w: 164, drift: 11 },
    { src: 'assets/world/prop-cloud-2.png', x: 1240, y: 154, w: 118, drift: 6 },
    { src: 'assets/world/prop-cloud-1.png', x: 1620, y: 112, w: 140, drift: 8 },
    { src: 'assets/world/prop-cloud-2.png', x: 2020, y: 94, w: 154, drift: 10 },
  ];

  /* ---------- DOM References ---------- */
  const htmlEl = document.documentElement;
  const cloudsLayer = document.getElementById('clouds-layer');
  const bgCloudRidge = document.getElementById('bg-cloud-ridge');
  const bgMountains = document.getElementById('bg-mountains');
  const bgHillsLarge = document.getElementById('bg-hills-large');
  const bgForest = document.getElementById('bg-forest');
  const hillsLayer = document.getElementById('hills-layer');
  const farPropsLayer = document.getElementById('far-props-layer');
  const midPropsLayer = document.getElementById('mid-props-layer');
  const crittersLayer = document.getElementById('critters-layer');
  const starsLayer = document.getElementById('stars-layer');
  const ambientMotesLayer = document.getElementById('ambient-motes');
  const effectsLayer = document.getElementById('effects-layer');
  const groundGrass = document.getElementById('ground-grass');
  const groundDirt = document.getElementById('ground-dirt');

  const playerWrap = document.getElementById('player-wrap');
  const playerFlip = document.getElementById('player-flip');
  const playerSprite = document.getElementById('player-sprite');
  const playerShadow = document.getElementById('player-shadow');

  const signBanner = document.getElementById('sign-banner');
  const signBannerText = document.getElementById('sign-banner-text');
  const keyHint = document.getElementById('key-hint');

  const btnAutowalk = document.getElementById('btn-autowalk');
  const btnSoft = document.getElementById('btn-soft');
  const btnAudio = document.getElementById('btn-audio');
  const btnBreath = document.getElementById('btn-breath');
  const btnRelease = document.getElementById('btn-release');
  const btnSupport = document.getElementById('btn-support');
  const btnMute = document.getElementById('btn-mute');

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchJump = document.getElementById('touch-jump');
  const touchRest = document.getElementById('touch-rest');

  const panelAudio = document.getElementById('panel-audio');
  const panelBreath = document.getElementById('panel-breath');
  const panelRelease = document.getElementById('panel-release');
  const panelSupport = document.getElementById('panel-support');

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

  const farTreeEls = FAR_TREES.map((t) => {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${t.w}px`;
    wrap.style.height = `${t.h}px`;

    const img = document.createElement('img');
    img.src = PROP_ASSETS.tree;
    img.className = 'world-prop world-prop--tree-far';
    img.alt = '';
    img.draggable = false;
    wrap.appendChild(img);
    farPropsLayer.appendChild(wrap);
    return { ...t, el: wrap };
  });

  function createGroundedProp(src, className, x, w, h, aoWidth) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    const img = document.createElement('img');
    img.src = src;
    img.className = `world-prop ${className}`;
    img.alt = '';
    img.draggable = false;
    wrap.appendChild(img);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, el: wrap };
  }

  const midPropEls = MID_PROPS.map((p) =>
    createGroundedProp(PROP_ASSETS[p.type], `world-prop--${p.type}`, p.x, p.w, p.h, p.ao)
  );

  const signEls = SIGNPOSTS.map((s) => ({
    ...s,
    ...createGroundedProp(PROP_ASSETS.sign, 'world-prop--sign', s.x, 78, 78, 44),
  }));

  // Build moving critters
  function createCritterEl(type, size, hasAo) {
    const wrap = document.createElement('div');
    wrap.className = 'critter-wrap';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;

    let ao = null;
    if (hasAo) {
      ao = document.createElement('div');
      ao.className = 'critter-ao';
      ao.style.width = `${Math.round(size * 0.72)}px`;
      wrap.appendChild(ao);
    }

    const flip = document.createElement('div');
    flip.className = 'critter-flip';

    const img = document.createElement('img');
    img.src = CRITTER_FRAMES[type][0];
    img.className = 'critter-sprite';
    img.alt = '';
    img.draggable = false;

    flip.appendChild(img);
    wrap.appendChild(flip);
    crittersLayer.appendChild(wrap);
    return { wrap, flip, img, ao, frameIdx: 0 };
  }

  const snailEls = SNAILS_DATA.map((s) => ({
    ...s,
    x: s.baseX,
    animTimer: s.phase,
    ...createCritterEl('snail', s.size, true),
  }));

  const beeEls = BEES_DATA.map((b) => ({
    ...b,
    x: b.baseX,
    dir: 1,
    animTimer: b.phase,
    ...createCritterEl('bee', b.size, false),
  }));

  const frogEls = FROGS_DATA.map((f) => ({
    ...f,
    y: 0,
    vy: 0,
    hopTimer: f.phase,
    ...createCritterEl('frog', f.size, true),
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

  // Build floating atmospheric dust motes / sunlit pollen / night fireflies
  const MOTES_COUNT = 18;
  for (let i = 0; i < MOTES_COUNT; i++) {
    const mote = document.createElement('div');
    mote.className = 'ambient-mote';
    const leftPct = 4 + Math.random() * 92;
    const topPct = 24 + Math.random() * 58;
    const dur = 9 + Math.random() * 10;
    const delay = -Math.random() * 12;
    const dx = (Math.random() - 0.5) * 90;
    const dy = -28 - Math.random() * 56;
    const alpha = 0.42 + Math.random() * 0.45;
    mote.style.left = `${leftPct.toFixed(1)}%`;
    mote.style.top = `${topPct.toFixed(1)}%`;
    mote.style.setProperty('--dur', `${dur.toFixed(1)}s`);
    mote.style.setProperty('--delay', `${delay.toFixed(1)}s`);
    mote.style.setProperty('--dx', `${dx.toFixed(0)}px`);
    mote.style.setProperty('--dy', `${dy.toFixed(0)}px`);
    mote.style.setProperty('--alpha', alpha.toFixed(2));
    ambientMotesLayer.appendChild(mote);
  }

  /* ---------- Utilities ---------- */
  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, refX, span = WORLD_WIDTH) {
    let d = worldX - refX;
    if (d > span * 0.5) d -= span;
    if (d < -span * 0.5) d += span;
    return d;
  }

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
    walkTimer: 0,
    walkFrame: 0,
    currentSprite: 'idle',
    squashTimer: 0,
    elapsed: 0,
    activeSignIdx: -1,
    hasInteracted: false,
    viewportW: window.innerWidth,
    playerAnchorX: Math.round(window.innerWidth * 0.34),
  };

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  function updateViewportMetrics() {
    state.viewportW = window.innerWidth;
    state.playerAnchorX = Math.round(
      Math.max(72, Math.min(state.viewportW * 0.34, 460))
    );
  }
  updateViewportMetrics();
  window.addEventListener('resize', updateViewportMetrics);

  function markInteracted() {
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      keyHint.classList.add('is-hidden');
    }
  }

  function setSprite(name) {
    if (state.currentSprite !== name) {
      state.currentSprite = name;
      playerSprite.src = PLAYER_FRAMES[name];
    }
  }

  function triggerJump() {
    markInteracted();
    if (!state.grounded) return;
    state.resting = false;
    touchRest.setAttribute('aria-pressed', 'false');
    state.grounded = false;
    state.vy = JUMP_VELOCITY;
    setSprite('jump');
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
    }
  }

  function toggleAutoWalk() {
    markInteracted();
    state.autoWalk = !state.autoWalk;
    btnAutowalk.setAttribute('aria-pressed', String(state.autoWalk));
    if (state.autoWalk && state.resting) {
      state.resting = false;
      touchRest.setAttribute('aria-pressed', 'false');
    }
  }

  /* ---------- Web Audio Engine (Lazy Init on Gesture) ---------- */
  const audio = {
    ctx: null,
    master: null,
    muted: false,
    ready: false,
    gains: {
      wind: null,
      rain: null,
      waves: null,
      pad: null,
    },
    levels: {
      wind: 0.3,
      rain: 0,
      waves: 0.2,
      pad: 0.22,
    },
    chimeNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
  };

  function createNoiseBuffer(ctx, durationSec = 4, type = 'pink') {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * durationSec;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  function ensureAudio() {
    if (audio.ready) {
      if (audio.ctx.state === 'suspended') {
        audio.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audio.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = audio.muted ? 0 : 0.72;
    master.connect(ctx.destination);
    audio.master = master;

    // 1. Gió nhẹ
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = createNoiseBuffer(ctx, 5, 'pink');
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 420;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.14;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 180;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    const windGain = ctx.createGain();
    windGain.gain.value = audio.levels.wind * 0.42;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSrc.start();
    windLfo.start();
    audio.gains.wind = windGain;

    // 2. Mưa khẽ
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createNoiseBuffer(ctx, 4, 'pink');
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1850;
    rainFilter.Q.value = 0.55;
    const rainGain = ctx.createGain();
    rainGain.gain.value = audio.levels.rain * 0.36;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();
    audio.gains.rain = rainGain;

    // 3. Sóng xa
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = createNoiseBuffer(ctx, 6, 'brown');
    waveSrc.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 260;
    const waveGain = ctx.createGain();
    waveGain.gain.value = audio.levels.waves * 0.35;
    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.09;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 130;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveFilter.frequency);
    waveSrc.connect(waveFilter);
    waveFilter.connect(waveGain);
    waveGain.connect(master);
    waveSrc.start();
    waveLfo.start();
    audio.gains.waves = waveGain;

    // 4. Nền ấm
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 540;
    const padGain = ctx.createGain();
    padGain.gain.value = audio.levels.pad * 0.11;
    padFilter.connect(padGain);
    padGain.connect(master);

    [130.81, 196.0, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (i - 1) * 3;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.45 : 0.65;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    });
    audio.gains.pad = padGain;

    audio.ready = true;
  }

  function applyAudioLevel(name) {
    if (!audio.ready || !audio.gains[name]) return;
    const scale = name === 'pad' ? 0.11 : name === 'wind' ? 0.42 : name === 'rain' ? 0.36 : 0.35;
    audio.gains[name].gain.setTargetAtTime(audio.levels[name] * scale, audio.ctx.currentTime, 0.12);
  }

  function playChime(volume = 0.08) {
    if (audio.muted || !audio.ready) return;
    const ctx = audio.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const freq = audio.chimeNotes[Math.floor(Math.random() * audio.chimeNotes.length)];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(volume * 0.28, now + 0.02);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(audio.master);
    overGain.connect(audio.master);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.3);
    overtone.stop(now + 1.3);
  }

  /* ---------- Visual Effects ---------- */
  function spawnStarBurst(screenX, bottomY) {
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

  function tick(now) {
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

    state.worldX = mod(state.worldX + state.vx * dt, WORLD_WIDTH);

    // 2. Vertical jump physics
    if (!state.grounded) {
      state.vy -= GRAVITY * dt;
      state.playerY += state.vy * dt;
      if (state.playerY <= 0) {
        state.playerY = 0;
        state.vy = 0;
        state.grounded = true;
        state.squashTimer = 0.14;
      }
    }

    if (state.squashTimer > 0) {
      state.squashTimer = Math.max(0, state.squashTimer - dt);
    }

    // 3. Player sprite selection
    if (!state.grounded) {
      setSprite('jump');
    } else if (state.resting) {
      setSprite('rest');
    } else if (Math.abs(state.vx) > 18) {
      const cyclePeriod = Math.abs(state.vx) > 250 ? 0.12 : 0.19;
      state.walkTimer += dt;
      if (state.walkTimer >= cyclePeriod) {
        state.walkTimer = 0;
        state.walkFrame = state.walkFrame === 0 ? 1 : 0;
      }
      setSprite(state.walkFrame === 0 ? 'walk1' : 'walk2');
    } else {
      state.walkTimer = 0;
      setSprite('idle');
    }

    // 4. Multi-Layer Parallax Backgrounds
    const camX = state.worldX;
    const ridgeDrift = REDUCED_MOTION ? 0 : state.elapsed * 3.2;
    bgCloudRidge.style.backgroundPositionX = `${-(camX * 0.06 + ridgeDrift)}px`;
    bgMountains.style.backgroundPositionX = `${-camX * 0.12}px`;
    bgHillsLarge.style.backgroundPositionX = `${-camX * 0.22}px`;
    bgForest.style.backgroundPositionX = `${-camX * 0.29}px`;
    hillsLayer.style.backgroundPositionX = `${-camX * 0.36}px`;
    groundGrass.style.backgroundPositionX = `${-camX}px`;
    groundDirt.style.backgroundPositionX = `${-camX}px`;

    // 5. Drifting Fluffy Clouds
    const cloudSpan = Math.max(state.viewportW + 420, 1800);
    for (let i = 0; i < cloudEls.length; i++) {
      const c = cloudEls[i];
      const driftOffset = REDUCED_MOTION ? 0 : state.elapsed * c.drift;
      const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
      c.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 6. Far Trees (0.64x depth parallax)
    const farCam = mod(camX * 0.64, WORLD_WIDTH);
    for (let i = 0; i < farTreeEls.length; i++) {
      const t = farTreeEls[i];
      const dx = wrappedDelta(t.x, farCam);
      const sx = state.playerAnchorX + dx - t.w * 0.5;
      t.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 7. Ground Props (trees, bushes, mushrooms)
    for (let i = 0; i < midPropEls.length; i++) {
      const p = midPropEls[i];
      const dx = wrappedDelta(p.x, camX);
      const sx = state.playerAnchorX + dx - p.w * 0.5;
      p.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 8. Signposts + proximity message
    let closestIdx = -1;
    let closestAbs = Infinity;
    for (let i = 0; i < signEls.length; i++) {
      const s = signEls[i];
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - 39;
      s.el.style.transform = `translate3d(${sx}px, 0, 0)`;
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
        signBannerText.textContent = SIGNPOSTS[closestIdx].message;
        signBanner.classList.add('is-visible');
      } else {
        signBanner.classList.remove('is-visible');
      }
    }

    // 9. Peaceful Moving Critters
    // 9a. Snails gliding slowly across grass (sprite naturally faces left)
    for (let i = 0; i < snailEls.length; i++) {
      const s = snailEls[i];
      if (!REDUCED_MOTION) {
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
          s.img.src = CRITTER_FRAMES.snail[s.frameIdx];
        }
      }
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - s.size * 0.5;
      s.wrap.style.transform = `translate3d(${sx}px, 0, 0)`;
      s.flip.style.transform = `scaleX(${s.dir === 1 ? -1 : 1})`;
    }

    // 9b. Bees fluttering gently near mushrooms/bushes (sprite naturally faces left)
    for (let i = 0; i < beeEls.length; i++) {
      const b = beeEls[i];
      let by = b.baseY;
      if (!REDUCED_MOTION) {
        const wave = Math.sin(state.elapsed * (b.speed / 100) + b.phase);
        const prevX = b.x;
        b.x = b.baseX + wave * b.rangeX;
        b.dir = b.x >= prevX ? 1 : -1;
        by = b.baseY + Math.sin(state.elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
        b.animTimer += dt;
        if (b.animTimer >= 0.11) {
          b.animTimer = 0;
          b.frameIdx = b.frameIdx === 0 ? 1 : 0;
          b.img.src = CRITTER_FRAMES.bee[b.frameIdx];
        }
      }
      const dx = wrappedDelta(b.x, camX);
      const sx = state.playerAnchorX + dx - b.size * 0.5;
      b.wrap.style.transform = `translate3d(${sx}px, ${-by}px, 0)`;
      b.flip.style.transform = `scaleX(${b.dir === 1 ? -1 : 1})`;
    }

    // 9c. Calm frogs resting with occasional cute tiny hop
    for (let i = 0; i < frogEls.length; i++) {
      const f = frogEls[i];
      if (!REDUCED_MOTION) {
        if (f.y === 0 && f.vy === 0) {
          f.hopTimer -= dt;
          if (f.hopTimer <= 0) {
            f.vy = 210;
            f.hopTimer = f.hopInterval + Math.random() * 1.6;
            f.img.src = CRITTER_FRAMES.frog[1];
          }
        } else {
          f.vy -= 920 * dt;
          f.y += f.vy * dt;
          if (f.y <= 0) {
            f.y = 0;
            f.vy = 0;
            f.img.src = CRITTER_FRAMES.frog[0];
          }
        }
      }
      const dx = wrappedDelta(f.x, camX);
      const sx = state.playerAnchorX + dx - f.size * 0.5;
      f.wrap.style.transform = `translate3d(${sx}px, ${-f.y}px, 0)`;
      if (f.ao) {
        const aoScale = Math.max(0.45, 1 - f.y / 90);
        f.ao.style.transform = `translate3d(-50%, ${f.y}px, 0) scaleX(${aoScale})`;
        f.ao.style.opacity = String(Math.max(0.18, 0.9 - f.y / 65));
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
      const sy = st.y + bob;
      const sx = state.playerAnchorX + dx;
      st.el.style.transform = `translate3d(${sx - 24}px, ${-sy}px, 0)`;

      if (!st.collected) {
        const verticalDist = Math.abs(playerCenterY - sy);
        if (Math.abs(dx) < 42 && verticalDist < 54) {
          st.collected = true;
          st.respawnAt = now + STAR_RESPAWN_MS;
          st.el.classList.add('is-collected');
          spawnStarBurst(sx, sy);
          playChime(0.085);
        }
      }
    }

    // 11. Render Player + Dynamic AO Contact Shadow
    const playerWidth = playerWrap.offsetWidth || 104;
    let scaleX = 1;
    let scaleY = 1;
    if (state.squashTimer > 0 && !REDUCED_MOTION) {
      const p = state.squashTimer / 0.14;
      scaleX = 1 + 0.12 * p;
      scaleY = 1 - 0.1 * p;
    }

    playerWrap.style.transform = `translate3d(${state.playerAnchorX - playerWidth * 0.5}px, ${-state.playerY}px, 0) scale(${scaleX}, ${scaleY})`;
    playerFlip.style.transform = `scaleX(${state.facing})`;
    playerWrap.classList.toggle('is-resting', state.resting);

    const shadowScale = Math.max(0.38, 1 - state.playerY / 180);
    const shadowAlpha = Math.max(0.14, 0.96 - state.playerY / 160);
    playerShadow.style.transform = `translate3d(${state.playerAnchorX - 32}px, 0, 0) scaleX(${shadowScale})`;
    playerShadow.style.opacity = String(shadowAlpha);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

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

  /* ---------- Time of Day & Top HUD Controls ---------- */
  const timeButtons = document.querySelectorAll('[data-time-btn]');
  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const time = btn.dataset.timeBtn;
      htmlEl.setAttribute('data-time', time);
      timeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  btnAutowalk.addEventListener('click', toggleAutoWalk);

  btnSoft.addEventListener('click', () => {
    const isSoft = htmlEl.getAttribute('data-soft') === 'true';
    const next = !isSoft;
    htmlEl.setAttribute('data-soft', String(next));
    btnSoft.setAttribute('aria-pressed', String(next));
  });

  /* ---------- Popover / Panel Manager ---------- */
  const panels = [
    { btn: btnAudio, panel: panelAudio },
    { btn: btnBreath, panel: panelBreath },
    { btn: btnRelease, panel: panelRelease },
    { btn: btnSupport, panel: panelSupport },
  ];

  function closeAllPanels() {
    panels.forEach(({ btn, panel }) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    stopBreath();
  }

  function togglePanel(targetBtn, targetPanel) {
    const willOpen = targetPanel.hidden;
    closeAllPanels();
    if (willOpen) {
      targetPanel.hidden = false;
      targetBtn.setAttribute('aria-expanded', 'true');
      if (targetPanel === panelAudio) ensureAudio();
      if (targetPanel === panelRelease) {
        setTimeout(() => document.getElementById('release-input').focus(), 40);
      }
    }
  }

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
    if (!e.target.closest('.hud-panel') && !e.target.closest('.hud-top')) {
      closeAllPanels();
    }
  });

  /* ---------- Audio UI Bindings ---------- */
  const sliderMap = [
    { id: 'vol-wind', out: 'val-wind', key: 'wind' },
    { id: 'vol-rain', out: 'val-rain', key: 'rain' },
    { id: 'vol-waves', out: 'val-waves', key: 'waves' },
    { id: 'vol-pad', out: 'val-pad', key: 'pad' },
  ];

  sliderMap.forEach(({ id, out, key }) => {
    const input = document.getElementById(id);
    const output = document.getElementById(out);
    input.addEventListener('input', () => {
      ensureAudio();
      const val = Number(input.value);
      output.textContent = `${val}%`;
      audio.levels[key] = val / 100;
      applyAudioLevel(key);
    });
  });

  btnMute.addEventListener('click', () => {
    ensureAudio();
    audio.muted = !audio.muted;
    btnMute.setAttribute('aria-pressed', String(audio.muted));
    btnMute.textContent = audio.muted ? 'Bật tiếng' : 'Tắt tiếng';
    if (audio.master) {
      audio.master.gain.setTargetAtTime(audio.muted ? 0 : 0.72, audio.ctx.currentTime, 0.08);
    }
  });

  window.addEventListener('pointerdown', () => {
    if (!audio.ready) ensureAudio();
  }, { once: true });

  /* ---------- Breathing Orb ---------- */
  const breathOrb = document.getElementById('breath-orb');
  const breathPhaseEl = document.getElementById('breath-phase');
  const breathCountEl = document.getElementById('breath-count');
  const btnBreathToggle = document.getElementById('btn-breath-toggle');
  const patternBtns = document.querySelectorAll('.pattern-btn');

  const BREATH_PATTERNS = {
    '4-4-6': [
      { label: 'Hít vào', secs: 4, scale: 1.56 },
      { label: 'Giữ nhẹ', secs: 4, scale: 1.56 },
      { label: 'Thở ra', secs: 6, scale: 1.0 },
    ],
    '4-6': [
      { label: 'Hít vào', secs: 4, scale: 1.56 },
      { label: 'Thở ra', secs: 6, scale: 1.0 },
    ],
  };

  let breathPatternKey = '4-4-6';
  let breathRunning = false;
  let breathTimer = null;
  let breathStep = 0;
  let breathRemaining = 0;

  function runBreathStep() {
    const steps = BREATH_PATTERNS[breathPatternKey];
    const current = steps[breathStep];
    breathPhaseEl.textContent = current.label;
    breathCountEl.textContent = String(breathRemaining);
    if (!REDUCED_MOTION) {
      breathOrb.style.transitionDuration = `${breathRemaining === current.secs ? current.secs : 0.8}s`;
      breathOrb.style.transform = `scale(${current.scale})`;
    }
  }

  function startBreath() {
    breathRunning = true;
    btnBreathToggle.textContent = 'Tạm dừng';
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
    btnBreathToggle.textContent = 'Bắt đầu';
    breathPhaseEl.textContent = 'Sẵn sàng';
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
      if (breathRunning) {
        stopBreath();
        startBreath();
      }
    });
  });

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
    playChime(0.06);
    releaseInput.value = '';
    releaseStatus.textContent = 'Đã gửi đi nhẹ nhàng.';

    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
      releaseStatus.textContent = '';
    }, 3400);
  });
})();
