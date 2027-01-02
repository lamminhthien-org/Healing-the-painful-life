import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';

// All visual forms come from bundled artwork; this module only animates it.
const images = {};
for (const [key, src] of Object.entries({
  butterfly: 'assets/effects/butterfly.svg',
  leaf: 'assets/effects/maple-leaf.svg',
  blossom: 'assets/effects/blossom.svg',
  lizard: 'assets/effects/lizard.svg',
  trace: 'assets/effects/trace_01.png',
  light: 'assets/effects/light.png',
  bamboo: 'assets/vietnam/bamboo-green.svg',
  lantern: 'assets/vietnam/paper-lantern.svg',
})) {
  const image = new Image();
  image.decoding = 'async';
  image.src = withAssetVersion(src);
  images[key] = image;
}

const SCREEN_SPRITE_KEYS = new Set(['trace', 'light']);
const alphaSpriteCache = new Map();

function createFallbackGlowSprite(key) {
  const off = document.createElement('canvas');
  off.width = key === 'trace' ? 32 : 64;
  off.height = key === 'trace' ? 128 : 64;
  const octx = off.getContext('2d');
  if (!octx) return null;
  if (key === 'trace') {
    const grad = octx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = grad;
    octx.beginPath();
    octx.ellipse(16, 64, 6, 60, 0, 0, Math.PI * 2);
    octx.fill();
  } else {
    const grad = octx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,250,235,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 64, 64);
  }
  return off;
}

function getAlphaSprite(key) {
  const image = images[key];
  if (!image || !image.complete || !image.naturalWidth) return null;
  if (alphaSpriteCache.has(key)) return alphaSpriteCache.get(key);

  const scale = Math.min(1, 128 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * scale));
  const h = Math.max(1, Math.round(image.naturalHeight * scale));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) {
    alphaSpriteCache.set(key, image);
    return image;
  }

  octx.drawImage(image, 0, 0, w, h);
  try {
    const imgData = octx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = r > g ? (r > b ? r : b) : (g > b ? g : b);
      if (lum === 0) {
        data[i + 3] = 0;
      } else {
        const boost = 255 / lum;
        data[i] = Math.min(255, Math.round(r * boost));
        data[i + 1] = Math.min(255, Math.round(g * boost));
        data[i + 2] = Math.min(255, Math.round(b * boost));
        data[i + 3] = Math.round((lum * data[i + 3]) / 255);
      }
    }
    octx.putImageData(imgData, 0, 0);
    alphaSpriteCache.set(key, off);
    return off;
  } catch {
    const fallback = createFallbackGlowSprite(key) || image;
    alphaSpriteCache.set(key, fallback);
    return fallback;
  }
}

let forestShaftCanvas = null;
function getForestShaftCanvas() {
  if (forestShaftCanvas) return forestShaftCanvas;
  const off = document.createElement('canvas');
  off.width = 64;
  off.height = 256;
  const octx = off.getContext('2d');
  if (octx) {
    const hGrad = octx.createLinearGradient(0, 0, 64, 0);
    hGrad.addColorStop(0, 'rgba(255, 250, 224, 0)');
    hGrad.addColorStop(0.5, 'rgba(255, 250, 224, 0.95)');
    hGrad.addColorStop(1, 'rgba(255, 250, 224, 0)');
    octx.fillStyle = hGrad;
    octx.fillRect(0, 0, 64, 256);

    octx.globalCompositeOperation = 'destination-in';
    const vGrad = octx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    vGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0.9)');
    vGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.5)');
    vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    octx.fillStyle = vGrad;
    octx.fillRect(0, 0, 64, 256);
  }
  forestShaftCanvas = off;
  return off;
}

function sprite(ctx, key, x, y, width, height, angle = 0, alpha = 1) {
  let image;
  if (SCREEN_SPRITE_KEYS.has(key)) {
    image = getAlphaSprite(key);
  } else {
    const raw = images[key];
    image = raw && raw.complete && raw.naturalWidth ? raw : null;
  }
  if (!image) return;

  if (angle === 0) {
    const prevAlpha = ctx.globalAlpha;
    if (alpha !== 1) ctx.globalAlpha = prevAlpha * alpha;
    ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
    if (alpha !== 1) ctx.globalAlpha = prevAlpha;
    return;
  }
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, groundY, camX, theme, reducedMotion = false, weather = 'clear') {
  const isNight = time === 'night';
  const isRain = weather === 'rain';
  const isWindy = weather === 'windy';
  const motionMult = reducedMotion ? 0.42 : 1;
  // Wind-swept detached leaves/petals blowing off trees across EVERY biome during windy weather
  if (isWindy) {
    const key = biome === 'asia' || biome === 'sapa' ? 'blossom' : 'leaf';
    const count = 9;
    for (let i = 0; i < count; i++) {
      const p = (elapsed * (0.16 + (i % 4) * 0.035) * motionMult + i * 0.13) % 1;
      const x = vw + 80 - p * (vw + 160);
      const y = groundY - 220 + (i % 5) * 46 + Math.sin(elapsed * 2.8 * motionMult + i * 1.7) * 24;
      sprite(ctx, key, x, y, 11 + (i % 3) * 2, 11 + (i % 3) * 2, elapsed * 3.2 + i, isNight ? 0.48 : 0.78);
    }
  }
  if (biome === 'meadow' && !isRain) {
    const flapSpeed = reducedMotion ? 2.2 : 5.0;
    for (let i = 0; i < 4; i++) {
      const x = mod(i * 290 + 120 - camX * 0.72 + Math.sin(elapsed * 0.9 * motionMult + i * 1.7) * 38, vw + 160) - 80;
      const y = groundY - 38 - (i % 3) * 18 + Math.sin(elapsed * 2.2 * motionMult + i * 2.2) * 12;
      const flap = 0.5 + 0.5 * Math.abs(Math.sin(elapsed * flapSpeed + i * 1.4));
      sprite(ctx, 'butterfly', x, y, 15 * flap, 13, 0, isNight ? 0.55 : 0.9);
    }
    for (let i = 0; i < 5; i++) {
      const p = (elapsed * 0.045 * motionMult + i * 0.21) % 1;
      const x = mod(p * (vw + 160) - camX * 0.4, vw + 160) - 80;
      const y = groundY - 36 - (i % 3) * 28 + Math.sin(elapsed * 1.4 * motionMult + i) * 14;
      sprite(ctx, 'light', x, y, 9, 9, 0, 0.6);
    }
  } else if (biome === 'desert') {
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * (0.14 + i * 0.03) * motionMult + i * 0.26) % 1;
      const x = -180 + p * (vw + 360);
      const y = groundY - 12 - (i % 3) * 20;
      sprite(ctx, 'trace', x, y, 18, 180, Math.PI / 2, isNight ? 0.26 : 0.35);
    }
    if (!isNight) {
      const x = mod(480 - camX * 0.85, vw + 260) - 130;
      const scurryWave = 0.5 - 0.5 * Math.cos(elapsed * (reducedMotion ? 0.24 : 0.52));
      const scurry = scurryWave * 28;
      sprite(ctx, 'lizard', x + scurry, groundY - 3, 28, 12, 0, 0.48);
    }
  } else if (biome === 'autumn') {
    const center = mod(540 - camX * 0.68, vw + 240) - 120;
    for (let i = 0; i < 6; i++) {
      const angle = elapsed * 2.2 + i * Math.PI / 3;
      const radius = 18 + (i % 3) * 11;
      sprite(ctx, 'leaf', center + Math.cos(angle) * radius, groundY - 28 + Math.sin(angle) * radius * 0.32 - Math.abs(Math.sin(elapsed * 1.5 + i)) * 18, 11, 11, angle + elapsed, isNight ? 0.56 : 0.86);
    }
  } else if (biome === 'forest') {
    const shaft = getForestShaftCanvas();
    const shaftAlpha = isNight ? 0.12 : 0.2;
    for (let i = 0; i < 3; i++) {
      const x = mod(190 + i * 310 - camX * 0.35 + Math.sin(elapsed * 0.4 + i) * 26, vw + 260) - 130;
      ctx.save();
      ctx.globalAlpha *= shaftAlpha;
      ctx.translate(x, groundY * 0.45);
      ctx.rotate(0.28 + i * 0.04);
      ctx.drawImage(shaft, -45, -groundY / 2, 90, groundY);
      ctx.restore();
    }
  } else if (biome === 'asia') {
    for (let i = 0; i < 8; i++) {
      const x = mod(i * 150 + 40 - camX * 0.38, 1200) - 120;
      if (x < -80 || x > vw + 80) continue;
      const height = 115 + (i % 3) * 32;
      const bambooSway = isWindy
        ? -0.09 + Math.sin(elapsed * 2.5 * motionMult + i * 0.9) * 0.09
        : isRain
          ? -0.04 + Math.sin(elapsed * 1.8 * motionMult + i * 0.9) * 0.06
          : Math.sin(elapsed * 1.15 * motionMult + i * 0.9) * 0.035;
      sprite(ctx, 'bamboo', x, groundY - height / 2 + 6, height * 0.55, height, bambooSway, isNight ? 0.55 : 0.7);
    }
  } else if (biome === 'hoian') {
    for (let s = 0; s < 3; s++) {
      const x1 = mod(s * 420 - camX * 0.48, 1260) - 180;
      const yTop = Math.max(105, groundY - 220);
      for (let k = 1; k <= 5; k++) {
        const t = k / 6;
        const x = x1 + 320 * t;
        const y = yTop + 4 * t * (1 - t) * 44 + 8 + Math.sin(elapsed * 2.1 + k + s) * 2;
        if (isNight || time === 'sunset' || isRain || weather === 'mist') sprite(ctx, 'light', x, y, 40, 40, 0, isNight ? 0.65 : 0.48);
        const lanternSwing = Math.sin(elapsed * (isWindy ? 4.0 : isRain ? 2.8 : 2.1) + k + s) * (isWindy ? 0.22 : isRain ? 0.11 : 0.05);
        sprite(ctx, 'lantern', x, y, 14, 20, lanternSwing);
      }
    }
  } else if (biome === 'sapa' || biome === 'hanoi') {
    const isSapa = biome === 'sapa';
    for (let i = 0; i < (isSapa ? 8 : 6); i++) {
      const x = mod(i * 200 + elapsed * (14 + (i % 3) * 5) - camX * 0.45, vw + 120) - 60;
      const y = mod(i * 85 + elapsed * 17 + Math.sin(elapsed * 1.3 + i) * 16, groundY + 12);
      sprite(ctx, isSapa ? 'blossom' : 'leaf', x, y, 9, 9, elapsed * 0.8 + i, isNight ? 0.5 : 0.8);
    }
  } else if (biome === 'coast') {
    // Sea-breeze sunlight/moonlight sparkles drifting gently over the water surface
    for (let i = 0; i < 10; i++) {
      const x = mod(i * 175 + 60 - camX * 0.18 + Math.sin(elapsed * 0.65 + i * 1.9) * 28, vw + 120) - 60;
      const y = groundY - 26 - (i % 4) * 24 + Math.sin(elapsed * 1.8 + i * 1.4) * 4;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 1.9 + i * 1.1));
      sprite(ctx, 'light', x, y, 10 + (i % 3) * 4, 10 + (i % 3) * 4, 0, (isNight ? 0.42 : 0.58) * pulse);
    }
    // Delicate sea-spray wisps drifting softly above the tide line
    for (let i = 0; i < 3; i++) {
      const p = (elapsed * (0.055 + i * 0.015) * motionMult + i * 0.33) % 1;
      const x = -180 + p * (vw + 360);
      const y = groundY - 18 - i * 18;
      sprite(ctx, 'trace', x, y, 16, 170, Math.PI / 2, isNight ? 0.14 : 0.22);
    }
  } else if (biome === 'halong') {
    // Soft emerald bay water shimmer sparkles drifting gently across Ha Long Bay
    for (let i = 0; i < 8; i++) {
      const x = mod(i * 190 + 70 - camX * 0.16 + Math.sin(elapsed * 0.55 * motionMult + i * 1.7) * 24, vw + 120) - 60;
      const y = groundY - 24 - (i % 4) * 22 + Math.sin(elapsed * 1.4 * motionMult + i * 1.3) * 3.5;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 1.5 * motionMult + i * 1.1));
      sprite(ctx, 'light', x, y, 10 + (i % 3) * 4, 10 + (i % 3) * 4, 0, (isNight ? 0.38 : 0.52) * pulse);
    }
    // Slow drifting sea-mist wisps weaving past the bay horizon
    for (let i = 0; i < 3; i++) {
      const p = (elapsed * (0.035 + i * 0.012) * motionMult + i * 0.34) % 1;
      const x = -180 + p * (vw + 360);
      const y = groundY - 22 - i * 20;
      sprite(ctx, 'trace', x, y, 18, 190, Math.PI / 2, isNight ? 0.12 : 0.2);
    }
  }
}

export { drawBiomeLivingMidground };
