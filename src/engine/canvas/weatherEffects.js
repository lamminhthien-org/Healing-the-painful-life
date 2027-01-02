import { mod, wrappedDelta } from './fxAndIcons.js';

/* =========================================================================
 * Weather Reactivity Engine
 * Single source of truth for per-weather visual profiles, material tinting,
 * multi-depth rain curtains, wet ground puddles, canopy/eave drips, wind
 * gusts, mist banks, and ocean/bay/river/lake ripples.
 *
 * Healing guardrails:
 * - Zero harsh flashes or rapid chaotic flicker.
 * - Cached offscreen soft gradients (zero per-frame createRadialGradient).
 * - Batched Canvas stroke calls for crisp 60fps mobile performance.
 * - Honors `reducedMotion` across sway, rain speed, drips, and water waves.
 * ========================================================================= */

const FAR_RAIN_DROPS = Array.from({ length: 88 }, (_, i) => ({
  x: ((i * 61.7 + 13) % 100) / 100,
  y: ((i * 37.3 + 29) % 100) / 100,
  len: 10 + (i % 4) * 4.5,
  speed: 0.62 + (i % 5) * 0.09,
  bucket: i % 2,
}));

const MID_RAIN_DROPS = Array.from({ length: 64 }, (_, i) => ({
  x: ((i * 73.9 + 7) % 100) / 100,
  y: ((i * 43.1 + 19) % 100) / 100,
  len: 15 + (i % 4) * 5.5,
  speed: 0.92 + (i % 5) * 0.11,
  bucket: i % 2,
}));

const PUDDLE_SLOTS = [
  { x: 180, rx: 46, ry: 5.5, yOff: 9 },
  { x: 520, rx: 58, ry: 6.2, yOff: 12 },
  { x: 890, rx: 42, ry: 5.0, yOff: 10 },
  { x: 1290, rx: 64, ry: 6.8, yOff: 14 },
  { x: 1680, rx: 48, ry: 5.4, yOff: 11 },
  { x: 2040, rx: 56, ry: 6.0, yOff: 13 },
  { x: 2420, rx: 44, ry: 5.2, yOff: 9 },
  { x: 2810, rx: 62, ry: 6.6, yOff: 13 },
  { x: 3190, rx: 50, ry: 5.8, yOff: 11 },
  { x: 3490, rx: 40, ry: 4.8, yOff: 10 },
];

const WATER_RIPPLES = Array.from({ length: 24 }, (_, i) => ({
  u: ((i * 53.7 + 11) % 100) / 100,
  v: 0.12 + ((i * 31.3 + 7) % 82) / 100,
  phase: i * 0.73,
  speed: 0.78 + (i % 5) * 0.14,
}));

const WIND_GUST_SHEETS = Array.from({ length: 6 }, (_, i) => ({
  y: 0.18 + (i % 3) * 0.22 + (i > 2 ? 0.09 : 0),
  w: 220 + (i % 3) * 90,
  speed: 0.14 + (i % 3) * 0.045,
  phase: (i * 0.19) % 1,
}));

const GROUND_DUST_WISPS = Array.from({ length: 12 }, (_, i) => ({
  x: ((i * 83.1 + 17) % 100) / 100,
  yOff: 4 + (i % 4) * 7,
  w: 48 + (i % 3) * 28,
  speed: 0.22 + (i % 4) * 0.05,
  phase: i * 0.61,
}));

let fogBankCanvas = null;
function getFogBankCanvas() {
  if (fogBankCanvas) return fogBankCanvas;
  const off = document.createElement('canvas');
  off.width = 256;
  off.height = 96;
  const octx = off.getContext('2d');
  if (octx) {
    octx.save();
    octx.scale(1, 0.375);
    const grad = octx.createRadialGradient(128, 128, 12, 128, 128, 128);
    grad.addColorStop(0, 'rgba(242, 248, 255, 0.86)');
    grad.addColorStop(0.55, 'rgba(232, 242, 250, 0.42)');
    grad.addColorStop(1, 'rgba(232, 242, 250, 0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 256, 256);
    octx.restore();
  }
  fogBankCanvas = off;
  return off;
}

let puddleGlowLight = null;
let puddleGlowSunset = null;
let puddleGlowNight = null;
function getPuddleCanvas(time) {
  const key = time === 'night' ? 'night' : time === 'sunset' ? 'sunset' : 'dawn';
  if (key === 'night' && puddleGlowNight) return puddleGlowNight;
  if (key === 'sunset' && puddleGlowSunset) return puddleGlowSunset;
  if (key === 'dawn' && puddleGlowLight) return puddleGlowLight;

  const off = document.createElement('canvas');
  off.width = 160;
  off.height = 40;
  const octx = off.getContext('2d');
  if (octx) {
    octx.save();
    octx.scale(1, 0.25);
    const drawLobe = (cx, cy, r) => {
      const g = octx.createRadialGradient(cx, cy, 4, cx, cy, r);
      if (key === 'night') {
        g.addColorStop(0, 'rgba(84, 118, 166, 0.44)');
        g.addColorStop(0.65, 'rgba(54, 82, 124, 0.26)');
        g.addColorStop(1, 'rgba(18, 30, 52, 0)');
      } else if (key === 'sunset') {
        g.addColorStop(0, 'rgba(208, 160, 152, 0.40)');
        g.addColorStop(0.65, 'rgba(136, 98, 102, 0.22)');
        g.addColorStop(1, 'rgba(42, 28, 38, 0)');
      } else {
        g.addColorStop(0, 'rgba(186, 216, 238, 0.46)');
        g.addColorStop(0.66, 'rgba(128, 164, 194, 0.28)');
        g.addColorStop(1, 'rgba(34, 52, 68, 0)');
      }
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    };
    drawLobe(68, 80, 66);
    drawLobe(106, 86, 44);
    octx.restore();
  }
  if (key === 'night') puddleGlowNight = off;
  else if (key === 'sunset') puddleGlowSunset = off;
  else puddleGlowLight = off;
  return off;
}

let rainCurtainCanvas = null;
function getRainCurtainCanvas() {
  if (rainCurtainCanvas) return rainCurtainCanvas;
  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 128;
  const octx = off.getContext('2d');
  if (octx) {
    const grad = octx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(206, 224, 242, 0)');
    grad.addColorStop(0.5, 'rgba(206, 224, 242, 0.22)');
    grad.addColorStop(1, 'rgba(206, 224, 242, 0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 128, 128);
  }
  rainCurtainCanvas = off;
  return off;
}

function getWeatherProfile(weather, time, elapsed, reducedMotion = false) {
  const isRain = weather === 'rain';
  const isWindy = weather === 'windy';
  const isMist = weather === 'mist';
  const isNight = time === 'night';
  const motionMult = reducedMotion ? 0.42 : 1;

  // Smooth slow dual-wave gust envelope (0..1) — calming rhythm, never jarring
  const gust = 0.5 + 0.34 * Math.sin(elapsed * (isWindy ? 0.85 : 0.55) * motionMult)
    + 0.16 * Math.sin(elapsed * (isWindy ? 1.7 : 1.15) * motionMult + 1.4);

  const windSwayMult = (isWindy ? 3.5 : isRain ? 2.2 : isMist ? 0.78 : 1.0) * motionMult;
  const windFreq = (isWindy ? 2.85 : isRain ? 2.0 : isMist ? 0.85 : 1.25) * (reducedMotion ? 0.58 : 1);
  const windLean = (isWindy
    ? -(0.075 + gust * 0.068)
    : isRain
      ? -(0.032 + gust * 0.028)
      : 0) * motionMult;

  const rainSlant = isRain ? 0.24 + gust * 0.1 : 0.16;
  const overcastAlpha = isRain
    ? (isNight ? 0.22 : time === 'sunset' ? 0.24 : 0.28)
    : isMist
      ? (isNight ? 0.14 : 0.19)
      : 0;

  return {
    weather,
    isRain,
    isWindy,
    isMist,
    isClear: !isRain && !isWindy && !isMist,
    motionMult,
    gust,
    windSwayMult,
    windFreq,
    windLean,
    rainSlant,
    overcastAlpha,
    wetAmount: isRain ? 1 : isMist ? 0.3 : 0,
    waterChop: isRain ? 1.85 : isWindy ? 2.45 : isMist ? 0.55 : 1.0,
    boatRock: isRain ? 2.25 : isWindy ? 3.1 : isMist ? 0.65 : 1.0,
    windowWarmBoost: isRain ? 0.28 : isMist ? 0.18 : 0,
    lanternWarmBoost: isRain ? 0.28 : isMist ? 0.2 : 0,
  };
}

const WEATHER_FILTER_SUFFIX = {
  rain: {
    tree: 'brightness(0.76) saturate(1.18) contrast(1.06) hue-rotate(4deg)',
    prop: 'brightness(0.78) saturate(1.14) contrast(1.05)',
    building: 'brightness(0.78) saturate(0.90) contrast(1.06)',
    ridge: 'brightness(0.74) saturate(0.68) contrast(0.90)',
    boat: 'brightness(0.76) saturate(0.84)',
    rim: 'brightness(0.78) saturate(1.18) contrast(1.05)',
    character: 'brightness(0.92) saturate(1.05)',
  },
  mist: {
    tree: 'brightness(1.04) saturate(0.72) contrast(0.88)',
    prop: 'brightness(1.04) saturate(0.74) contrast(0.88)',
    building: 'brightness(1.04) saturate(0.74) contrast(0.86)',
    ridge: 'brightness(1.08) saturate(0.56) contrast(0.78)',
    boat: 'brightness(1.06) saturate(0.62) contrast(0.82)',
    rim: 'brightness(1.02) saturate(0.84)',
    character: 'brightness(0.98) saturate(0.90)',
  },
  windy: {
    tree: 'brightness(0.98) saturate(1.04)',
    prop: 'brightness(0.98) saturate(1.03)',
    building: '',
    ridge: 'brightness(0.95) saturate(0.90) contrast(0.96)',
    boat: '',
    rim: '',
    character: '',
  },
};

function composeWeatherFilter(baseFilter, weather, kind) {
  const table = WEATHER_FILTER_SUFFIX[weather];
  const suffix = table ? table[kind] : '';
  if (!baseFilter) return suffix || '';
  if (!suffix) return baseFilter;
  return `${baseFilter} ${suffix}`;
}

function drawRainPass(ctx, drops, vw, vh, baseGroundY, elapsed, profile, isNight, opts) {
  const { lenScale, alphaLight, alphaMed, lineWidth, camFactor, camX, maxY } = opts;
  const slant = profile.rainSlant;
  const speedScale = profile.motionMult;
  const strokeLight = isNight ? `rgba(176,208,252,${alphaLight})` : `rgba(218,236,255,${alphaLight})`;
  const strokeMed = isNight ? `rgba(186,216,255,${alphaMed})` : `rgba(232,244,255,${alphaMed})`;

  ctx.save();
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  const spanH = maxY || baseGroundY + 42;
  const camShift = camX * camFactor;

  for (let b = 0; b < 2; b++) {
    ctx.strokeStyle = b === 0 ? strokeLight : strokeMed;
    ctx.beginPath();
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      if (d.bucket !== b) continue;
      const pY = (d.y + elapsed * d.speed * speedScale) % 1;
      const pX = mod(d.x - pY * slant * 0.65 - (camShift / Math.max(400, vw)), 1);
      const rx = pX * (vw + 80) - 40;
      const ry = pY * spanH - 18;
      const len = d.len * lenScale;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * slant, ry + len);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawDistantWeatherPass(ctx, params) {
  const { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion = false } = params;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    // Soft storm-tinted overcast veil softening distant ridges & landmarks
    ctx.save();
    const hazeGrad = ctx.createLinearGradient(0, 0, 0, baseGroundY + 10);
    if (isNight) {
      hazeGrad.addColorStop(0, 'rgba(12, 22, 42, 0.36)');
      hazeGrad.addColorStop(0.55, 'rgba(20, 34, 58, 0.24)');
      hazeGrad.addColorStop(1, 'rgba(26, 42, 66, 0.18)');
    } else if (time === 'sunset') {
      hazeGrad.addColorStop(0, 'rgba(66, 58, 78, 0.34)');
      hazeGrad.addColorStop(0.55, 'rgba(84, 72, 88, 0.22)');
      hazeGrad.addColorStop(1, 'rgba(92, 82, 98, 0.16)');
    } else {
      hazeGrad.addColorStop(0, 'rgba(72, 92, 114, 0.34)');
      hazeGrad.addColorStop(0.55, 'rgba(104, 126, 146, 0.24)');
      hazeGrad.addColorStop(1, 'rgba(148, 170, 188, 0.18)');
    }
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, vw, baseGroundY + 10);

    // Sweeping distant rain curtains moving diagonally over mountains & villages
    const curtain = getRainCurtainCanvas();
    const curtainSpan = Math.max(vw + 320, 1600);
    ctx.globalAlpha = isNight ? 0.26 : 0.42;
    for (let i = 0; i < 4; i++) {
      const cx = mod(i * 420 - elapsed * 26 * profile.motionMult - camX * 0.12, curtainSpan) - 220;
      ctx.save();
      ctx.translate(cx, -20);
      ctx.transform(1, 0, -profile.rainSlant, 1, 0, 0);
      ctx.drawImage(curtain, 0, 0, 220 + (i % 2) * 80, baseGroundY + 60);
      ctx.restore();
    }
    ctx.restore();

    // Heavy far rain streaks hitting ridges, lakes, bay & distant villages
    drawRainPass(ctx, FAR_RAIN_DROPS, vw, vh, baseGroundY, elapsed, profile, isNight, {
      lenScale: 0.92,
      alphaLight: isNight ? 0.18 : 0.22,
      alphaMed: isNight ? 0.28 : 0.34,
      lineWidth: 0.95,
      camFactor: 0.14,
      camX,
      maxY: baseGroundY + 18,
    });
  } else if (profile.isMist) {
    // Layered valley fog bank clinging behind trees and town houses
    const fog = getFogBankCanvas();
    ctx.save();
    ctx.globalAlpha = isNight ? 0.28 : 0.44;
    for (let i = 0; i < 5; i++) {
      const rx = vw * (0.28 + (i % 2) * 0.08);
      const ry = Math.max(58, vh * 0.14);
      const fx = mod(i * 0.24 + elapsed * 0.009 * profile.motionMult - camX * 0.00012, 1.35) * vw - rx * 0.55;
      const fy = baseGroundY - 62 - (i % 3) * 34;
      ctx.drawImage(fog, fx - rx, fy - ry, rx * 2, ry * 2);
    }
    ctx.restore();
  } else if (profile.isWindy) {
    // Sweeping far wind-gust air currents blowing across the hills & valleys
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < WIND_GUST_SHEETS.length; i++) {
      const s = WIND_GUST_SHEETS[i];
      const p = (elapsed * s.speed * profile.motionMult + s.phase) % 1;
      const x = -280 + p * (vw + 560);
      const y = s.y * baseGroundY + Math.sin(p * Math.PI * 2 + i) * 10;
      const alpha = Math.sin(p * Math.PI) * (isNight ? 0.12 : 0.22);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = isNight ? 'rgba(196,218,242,0.7)' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s.w * 0.5, y - 9, x + s.w, y + 3);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawMidWeatherPass(ctx, params) {
  const { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion = false } = params;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    // Low rain-spray mist hugging the ground between midground houses/trees and player
    const fog = getFogBankCanvas();
    ctx.save();
    ctx.globalAlpha = isNight ? 0.14 : 0.22;
    for (let i = 0; i < 4; i++) {
      const rx = vw * 0.24;
      const ry = 46;
      const fx = mod(i * 0.29 + elapsed * 0.015 * profile.motionMult - camX * 0.00028, 1.3) * vw - rx * 0.5;
      ctx.drawImage(fog, fx - rx, baseGroundY - 22 - ry * 0.7, rx * 2, ry * 2);
    }
    ctx.restore();

    drawRainPass(ctx, MID_RAIN_DROPS, vw, vh, baseGroundY, elapsed, profile, isNight, {
      lenScale: 1.15,
      alphaLight: isNight ? 0.24 : 0.30,
      alphaMed: isNight ? 0.38 : 0.44,
      lineWidth: 1.15,
      camFactor: 0.38,
      camX,
      maxY: baseGroundY + 34,
    });
  } else if (profile.isMist) {
    const fog = getFogBankCanvas();
    ctx.save();
    ctx.globalAlpha = isNight ? 0.20 : 0.30;
    for (let i = 0; i < 4; i++) {
      const rx = vw * 0.27;
      const ry = 54;
      const fx = mod(i * 0.31 - elapsed * 0.011 * profile.motionMult - camX * 0.00022, 1.35) * vw - rx * 0.5;
      const fy = baseGroundY - 18 - (i % 2) * 28;
      ctx.drawImage(fog, fx - rx, fy - ry, rx * 2, ry * 2);
    }
    ctx.restore();
  }
}

function drawWetGroundOverlay(ctx, params) {
  const {
    pts,
    vw,
    vh,
    camX,
    worldWidth,
    anchorX,
    baseGroundY,
    biome,
    time,
    elapsed,
    weather,
    isNight,
    getBlockHeightAt,
    reducedMotion = false,
  } = params;

  if (!pts || pts.length < 2) return;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    ctx.save();
    // 1. Darkened wet soil/grass/sand/snow wash clipped to the terrain curve
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[pts.length - 1].x, vh + 10);
    ctx.lineTo(pts[0].x, vh + 10);
    ctx.closePath();

    const wetGrad = ctx.createLinearGradient(0, baseGroundY - 18, 0, vh);
    if (isNight) {
      wetGrad.addColorStop(0, 'rgba(28, 48, 78, 0.34)');
      wetGrad.addColorStop(0.28, 'rgba(10, 18, 34, 0.26)');
      wetGrad.addColorStop(1, 'rgba(6, 10, 22, 0.34)');
    } else if (time === 'sunset') {
      wetGrad.addColorStop(0, 'rgba(132, 92, 96, 0.24)');
      wetGrad.addColorStop(0.32, 'rgba(34, 24, 34, 0.20)');
      wetGrad.addColorStop(1, 'rgba(20, 16, 24, 0.28)');
    } else {
      wetGrad.addColorStop(0, 'rgba(138, 174, 206, 0.26)');
      wetGrad.addColorStop(0.25, 'rgba(24, 42, 56, 0.20)');
      wetGrad.addColorStop(1, 'rgba(16, 28, 38, 0.26)');
    }
    ctx.fillStyle = wetGrad;
    ctx.fill();

    // 2. Shimmering wet specular sheen hugging the curved terrain rim
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + 1.5);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 1.5);
    ctx.strokeStyle = isNight ? 'rgba(176, 212, 255, 0.34)' : 'rgba(222, 240, 255, 0.52)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 3. Reflective world-anchored puddles with raindrop ripples & tiny splashes (cached offscreen puddle lobes)
    const puddleSprite = getPuddleCanvas(time);
    const rippleMult = profile.motionMult;
    for (let i = 0; i < PUDDLE_SLOTS.length; i++) {
      const p = PUDDLE_SLOTS[i];
      const dx = wrappedDelta(p.x, camX, worldWidth);
      const sx = anchorX + dx;
      if (sx + p.rx < -40 || sx - p.rx > vw + 40) continue;
      const sy = baseGroundY - getBlockHeightAt(p.x, biome) + p.yOff;

      // Soft irregular organic puddle using cached offscreen watercolor lobes
      const pw = p.rx * 2.5;
      const ph = p.ry * 3.0;
      ctx.drawImage(puddleSprite, sx - pw * 0.48, sy - ph * 0.5, pw, ph);

      // Subtle glossy sky-sheen sliver in the center of the puddle
      ctx.fillStyle = isNight ? 'rgba(214, 234, 255, 0.22)' : 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.ellipse(sx - p.rx * 0.14, sy - p.ry * 0.22, p.rx * 0.42, p.ry * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2 expanding concentric rain ripples inside each puddle
      ctx.strokeStyle = isNight ? 'rgba(206, 228, 255, 0.52)' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.05;
      for (let r = 0; r < 2; r++) {
        const phase = (elapsed * (0.95 + (i % 3) * 0.16) * rippleMult + i * 0.37 + r * 0.5) % 1;
        const rX = sx + (r === 0 ? -p.rx * 0.28 : p.rx * 0.24);
        const rY = sy + (r === 0 ? -0.6 : 0.8);
        ctx.globalAlpha = (1 - phase) * 0.65;
        ctx.beginPath();
        ctx.ellipse(rX, rY, 3 + phase * (p.rx * 0.42), 1 + phase * (p.ry * 0.55), 0, 0, Math.PI * 2);
        ctx.stroke();

        // Delicate tiny splash crown at start of ripple
        if (phase < 0.22) {
          const sp = phase / 0.22;
          ctx.globalAlpha = (1 - sp) * 0.6;
          ctx.beginPath();
          ctx.moveTo(rX - 2 - sp * 2, rY - sp * 4);
          ctx.lineTo(rX, rY);
          ctx.lineTo(rX + 2 + sp * 2, rY - sp * 4);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  } else if (profile.isMist) {
    ctx.save();
    // Soft dewy sheen hugging the rim
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + 1.5);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 1.5);
    ctx.strokeStyle = isNight ? 'rgba(188, 212, 236, 0.22)' : 'rgba(242, 248, 255, 0.38)';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Soft ground mist hugging the rolling terrain line
    const fog = getFogBankCanvas();
    ctx.globalAlpha = isNight ? 0.16 : 0.26;
    for (let i = 0; i < 4; i++) {
      const rx = vw * 0.22;
      const ry = 28;
      const fx = mod(i * 0.3 + elapsed * 0.012 * profile.motionMult - camX * 0.0003, 1.3) * vw - rx * 0.4;
      ctx.drawImage(fog, fx - rx, baseGroundY - 6 - ry * 0.6, rx * 2, ry * 2);
    }
    ctx.restore();
  } else if (profile.isWindy) {
    // Ground-skimming wind dust / mist wisps racing across the rolling path
    ctx.save();
    ctx.strokeStyle = biome === 'snow'
      ? 'rgba(246, 252, 255, 0.56)'
      : biome === 'desert' || biome === 'coast'
        ? 'rgba(244, 218, 174, 0.42)'
        : 'rgba(255, 255, 255, 0.32)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < GROUND_DUST_WISPS.length; i++) {
      const w = GROUND_DUST_WISPS[i];
      const p = mod(w.x + elapsed * w.speed * profile.motionMult - camX * 0.0005, 1.15);
      const sx = p * vw - 60;
      const wx = camX + (sx - anchorX);
      const sy = baseGroundY - getBlockHeightAt(wx, biome) + w.yOff;
      ctx.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * 0.55;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + w.w, sy + Math.sin(elapsed * 2 + w.phase) * 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawTreeRainDrips(ctx, cx, bottomY, treeW, treeH, seed, elapsed, profile, isNight) {
  if (!profile.isRain) return;
  const dripColor = isNight ? 'rgba(182,216,255,0.48)' : 'rgba(228,244,255,0.68)';
  ctx.save();
  ctx.strokeStyle = dripColor;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let d = 0; d < 4; d++) {
    const p = (elapsed * (0.9 + (d % 2) * 0.24) * profile.motionMult + seed * 0.31 + d * 0.27) % 1;
    const ox = (d - 1.5) * (treeW * 0.26);
    const startY = bottomY - treeH * (0.58 - (d % 2) * 0.14);
    const dy = startY + p * (bottomY - startY + 2);
    const dx = cx + ox - p * profile.rainSlant * 22;
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - profile.rainSlant * 4, dy + 6.5);
  }
  ctx.stroke();
  ctx.restore();
}

function drawEaveRainDrips(ctx, cx, bottomY, drawW, drawH, seed, elapsed, profile, isNight) {
  if (!profile.isRain) return;
  const dripColor = isNight ? 'rgba(186,218,255,0.44)' : 'rgba(232,246,255,0.62)';
  ctx.save();
  ctx.strokeStyle = dripColor;
  ctx.lineWidth = 1.05;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const eaveY = bottomY - drawH * 0.56;
  for (let d = 0; d < 5; d++) {
    const p = (elapsed * (1.05 + (d % 3) * 0.18) * profile.motionMult + seed * 0.23 + d * 0.21) % 1;
    const ox = ((d / 4) - 0.5) * drawW * 0.78;
    const dy = eaveY + p * (bottomY - eaveY);
    const dx = cx + ox - p * profile.rainSlant * 16;
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - profile.rainSlant * 3, dy + 6);
  }
  ctx.stroke();
  ctx.restore();
}

function drawWaterWeatherFX(ctx, params) {
  const {
    vw,
    topY,
    bottomY,
    elapsed,
    weather,
    time,
    isNight,
    waterKind = 'sea', // 'sea' | 'bay' | 'river' | 'lake'
    reducedMotion = false,
  } = params;

  const h = Math.max(12, bottomY - topY);
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);
  const isOcean = waterKind === 'sea' || waterKind === 'bay';

  if (profile.isRain) {
    ctx.save();
    // 1. Moody overcast water darkening wash
    ctx.fillStyle = isNight ? 'rgba(10, 20, 38, 0.28)' : 'rgba(34, 58, 78, 0.22)';
    ctx.fillRect(0, topY, vw, h);

    // 2. Organic segmented painterly wave crests across the surface (never rigid edge-to-edge lines)
    const waveRows = isOcean ? 5 : 4;
    ctx.strokeStyle = isNight ? 'rgba(182, 214, 248, 0.28)' : 'rgba(232, 246, 255, 0.42)';
    ctx.lineCap = 'round';
    for (let r = 0; r < waveRows; r++) {
      const t = (r + 0.5) / waveRows;
      const wy = topY + t * h;
      const amp = (1.4 + t * (isOcean ? 2.6 : 1.5)) * profile.motionMult;
      ctx.lineWidth = isOcean ? 1.1 + t * 0.9 : 0.95 + t * 0.6;
      const segCount = isOcean ? 7 : 5;
      for (let s = 0; s < segCount; s++) {
        const segLen = 58 + ((s * 37 + r * 23) % 52) * (0.65 + t * 0.55);
        const sx = mod(s * (vw / segCount) + r * 95 + elapsed * (12 + r * 3.5) * profile.motionMult, vw + 160) - 80;
        const bob = Math.sin(elapsed * (2.1 + r * 0.35) * profile.motionMult + s * 1.9 + r) * amp;
        ctx.globalAlpha = 0.28 + 0.28 * Math.abs(Math.sin(elapsed * 1.3 + s + r * 1.4));
        ctx.beginPath();
        ctx.moveTo(sx, wy + bob);
        ctx.quadraticCurveTo(sx + segLen * 0.5, wy + bob - amp * 0.85, sx + segLen, wy + bob + amp * 0.15);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // 3. Perspective-scaled raindrop ripple rings dancing across river/lake/sea!
    ctx.strokeStyle = isNight ? 'rgba(196, 224, 255, 0.52)' : 'rgba(244, 252, 255, 0.70)';
    ctx.lineWidth = 1.15;
    const rippleCount = isOcean ? WATER_RIPPLES.length : 18;
    for (let i = 0; i < rippleCount; i++) {
      const rp = WATER_RIPPLES[i];
      const p = (elapsed * rp.speed * profile.motionMult + rp.phase) % 1;
      const rx = rp.u * vw;
      const ry = topY + rp.v * h;
      const persp = 0.45 + rp.v * 0.85;
      ctx.globalAlpha = (1 - p) * 0.68;
      ctx.beginPath();
      ctx.ellipse(rx, ry, (3.5 + p * 16) * persp, (1.1 + p * 3.8) * persp, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (profile.isWindy) {
    ctx.save();
    const waveRows = isOcean ? 5 : 4;
    ctx.lineCap = 'round';
    for (let r = 0; r < waveRows; r++) {
      const t = (r + 0.45) / waveRows;
      const wy = topY + t * h;
      const amp = (2.0 + t * (isOcean ? 3.8 : 2.0)) * profile.motionMult;
      ctx.strokeStyle = isNight ? 'rgba(194, 222, 248, 0.34)' : 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = isOcean ? 1.4 + t * 1.1 : 1.1 + t * 0.6;
      const segCount = isOcean ? 7 : 5;
      for (let s = 0; s < segCount; s++) {
        const segLen = 68 + ((s * 41 + r * 19) % 58) * (0.65 + t * 0.6);
        const sx = mod(s * (vw / segCount) + r * 110 + elapsed * (28 + r * 8) * profile.motionMult, vw + 180) - 90;
        const bob = Math.sin(elapsed * (2.6 + r * 0.45) * profile.motionMult + s * 1.7 + r) * amp;
        ctx.globalAlpha = 0.28 + 0.34 * Math.abs(Math.sin(elapsed * 1.8 + s * 1.1 + r));
        ctx.beginPath();
        ctx.moveTo(sx, wy + bob);
        ctx.quadraticCurveTo(sx + segLen * 0.5, wy + bob - amp, sx + segLen, wy + bob + amp * 0.2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // Sweeping whitecap streaks drifting briskly across the water
    const foamCount = isOcean ? 11 : 7;
    ctx.strokeStyle = isNight ? 'rgba(216, 234, 252, 0.42)' : 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = isOcean ? 2.1 : 1.4;
    for (let i = 0; i < foamCount; i++) {
      const t = 0.16 + ((i * 29) % 76) / 100;
      const fx = mod(i * 150 + elapsed * (34 + (i % 3) * 14) * profile.motionMult, vw + 160) - 80;
      const fy = topY + t * h + Math.sin(elapsed * 2.4 + i) * 2.5;
      const fw = (22 + t * (isOcean ? 38 : 22));
      ctx.globalAlpha = 0.32 + 0.36 * Math.sin(elapsed * 2.2 + i * 1.4);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + fw * 0.5, fy - (isOcean ? 3.5 : 1.8), fx + fw, fy + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  } else if (profile.isMist) {
    // Low dreamy mist ribbons drifting softly across river / lake / sea
    const fog = getFogBankCanvas();
    ctx.save();
    ctx.globalAlpha = isNight ? 0.22 : 0.34;
    for (let i = 0; i < 4; i++) {
      const rx = vw * 0.24;
      const ry = Math.max(22, h * 0.36);
      const fx = mod(i * 0.28 + elapsed * 0.011 * profile.motionMult, 1.3) * vw - rx * 0.4;
      const fy = topY + h * (0.28 + (i % 2) * 0.32);
      ctx.drawImage(fog, fx - rx, fy - ry, rx * 2, ry * 2);
    }
    ctx.restore();
  }
}

export {
  getWeatherProfile,
  composeWeatherFilter,
  drawDistantWeatherPass,
  drawMidWeatherPass,
  drawWetGroundOverlay,
  drawTreeRainDrips,
  drawEaveRainDrips,
  drawWaterWeatherFX,
};
