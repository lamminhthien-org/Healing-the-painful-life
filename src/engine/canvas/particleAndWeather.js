import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';

const particleImages = {};
for (const [key, src] of Object.entries({
  star: 'assets/effects/star.png',
  light: 'assets/effects/light.png',
  swallow: 'assets/effects/swallow.svg',
  lantern: 'assets/vietnam/paper-lantern.svg',
  leaf: 'assets/effects/maple-leaf.svg',
  trace: 'assets/effects/trace_01.png',
  ring: 'assets/effects/circle_02.png',
  blossom: 'assets/effects/blossom.svg',
  rainSheet: 'assets/weather/rain-sheet.webp',
  cloudBank: 'assets/atmosphere/cloud-bank.webp',
  waterRipple: 'assets/weather/water-ripple.webp',
})) {
  const image = new Image();
  image.decoding = 'async';
  image.src = withAssetVersion(src);
  particleImages[key] = image;
}

const SCREEN_SPRITE_KEYS = new Set(['light', 'star', 'trace', 'ring']);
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
  const image = particleImages[key];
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

let mistPuffCanvas = null;
function getMistPuffCanvas() {
  if (mistPuffCanvas) return mistPuffCanvas;
  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 64;
  const octx = off.getContext('2d');
  if (octx) {
    octx.save();
    octx.scale(1, 0.5);
    const grad = octx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    grad.addColorStop(0.5, 'rgba(244, 250, 255, 0.42)');
    grad.addColorStop(1, 'rgba(244, 250, 255, 0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 128, 128);
    octx.restore();
  }
  mistPuffCanvas = off;
  return off;
}

function drawParticleImage(ctx, key, x, y, width, height, angle = 0) {
  let image;
  if (SCREEN_SPRITE_KEYS.has(key)) {
    image = getAlphaSprite(key);
  } else {
    const raw = particleImages[key];
    image = raw && raw.complete && raw.naturalWidth ? raw : null;
  }
  if (!image) return;

  if (angle === 0) {
    ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}


function createWeatherAndParticles() {
  // Deterministic procedural background entities (stars, birds, motes, rain, wind, mist)
  const bgStars = Array.from({ length: 54 }, (_, i) => ({
    x: ((i * 73.1 + 19) % 100) / 100,
    y: ((i * 37.7 + 7) % 52) / 100,
    r: 0.9 + (i % 3) * 0.55,
    phase: i * 1.13,
    speed: 1.4 + (i % 4) * 0.45,
  }));

  const skyBirds = Array.from({ length: 11 }, (_, i) => ({
    baseX: 0.06 + i * 0.095,
    y: 0.08 + (i % 4) * 0.048 + (i % 2) * 0.02,
    scale: i < 7 ? 1.05 + (i % 3) * 0.28 : 0.65 + (i % 2) * 0.18,
    speed: i < 7 ? 0.012 + (i % 3) * 0.004 : 0.008 + (i % 2) * 0.003,
    phase: i * 1.9,
  }));

  const distantFlock = [
    { dx: 0, dy: 0 },
    { dx: -16, dy: -8 },
    { dx: -30, dy: -15 },
    { dx: -15, dy: 9 },
    { dx: -29, dy: 17 },
  ];

  const motes = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speedY: 0.008 + Math.random() * 0.014,
    driftX: (Math.random() - 0.5) * 0.012,
    phase: Math.random() * Math.PI * 2,
    scale: 0.75 + Math.random() * 0.65,
    alpha: 0.42 + Math.random() * 0.48,
  }));

  const rainDrops = Array.from({ length: 76 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 16 + Math.random() * 18,
    speed: 1.25 + Math.random() * 0.52,
    alpha: 0.28 + Math.random() * 0.36,
  }));

  const rainRipples = Array.from({ length: 16 }, (_, i) => ({
    x: 0.04 + i * 0.06 + (Math.random() - 0.5) * 0.03,
    yOff: 6 + Math.random() * 34,
    phase: Math.random() * Math.PI * 2,
    speed: 0.95 + Math.random() * 0.55,
  }));

  const windRibbons = Array.from({ length: 9 }, (_, i) => ({
    y: 0.18 + (i % 5) * 0.13 + Math.random() * 0.04,
    w: 130 + Math.random() * 90,
    speed: 0.18 + Math.random() * 0.12,
    phase: Math.random(),
    alpha: 0.26 + Math.random() * 0.26,
  }));

  const mistWisps = Array.from({ length: 4 }, (_, i) => ({
    x: i * 0.33,
    y: 0.42 + (i % 2) * 0.14,
    rx: 0.36 + (i % 2) * 0.08,
    ry: 0.13 + (i % 3) * 0.03,
    speed: 0.014 + i * 0.004,
    phase: i * 1.4,
  }));

  // Transient canvas particle effects (star bursts, release orbs)
  const particles = [];

  function spawnStarBurst(sx, sy) {
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
      const speed = 42 + Math.random() * 44;
      particles.push({
        kind: 'spark',
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.25,
        r: 2.5 + Math.random() * 2.5,
        color: i % 2 === 0 ? '#ffe57f' : '#fff8d6',
      });
    }
  }

  function spawnReleaseMotes(originX, originY, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: 'release',
        x: originX + (Math.random() - 0.5) * 160,
        y: originY + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 32,
        vy: -(68 + Math.random() * 64),
        life: -Math.random() * 0.3,
        maxLife: 2.6 + Math.random() * 1.6,
        r: 5 + Math.random() * 5,
        color: i % 2 === 0 ? 'rgba(255,244,198,0.9)' : 'rgba(182,232,216,0.9)',
      });
    }
  }

  function drawNightStars(ctx, vw, vh, elapsed, theme, reducedMotion = false) {
    if (theme.starsAlpha <= 0.01) return;
    ctx.save();
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const tw = 0.45 + 0.55 * Math.sin(elapsed * s.speed * (reducedMotion ? 0.5 : 1) + s.phase);
      ctx.globalAlpha = theme.starsAlpha * tw;
      drawParticleImage(ctx, 'star', s.x * vw, s.y * vh, s.r * 5.8, s.r * 5.8);
    }
    // Occasional gentle shooting star drifting diagonally across the upper sky
    if (!reducedMotion && theme.starsAlpha > 0.6) {
      const cycle = elapsed % 24;
      if (cycle < 1.35) {
        const p = cycle / 1.35;
        const sx = vw * (0.28 + p * 0.42);
        const sy = vh * (0.08 + p * 0.18);
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.45;
        drawParticleImage(ctx, 'trace', sx, sy, 10, 96, -1.16);
        drawParticleImage(ctx, 'light', sx + 22, sy + 9, 18, 18);
      }
    }
    ctx.restore();
  }

  function drawSkyBirds(ctx, vw, vh, elapsed, weather, time, isNight) {
    if (isNight || (weather !== 'clear' && weather !== 'windy')) return;
    ctx.save();
    for (let i = 0; i < skyBirds.length; i++) {
      const b = skyBirds[i];
      const bx = mod((b.baseX + elapsed * b.speed) * vw, vw + 120) - 60;
      const by = b.y * vh + Math.sin(elapsed * 1.4 + b.phase) * 9;
      const flap = 0.62 + 0.38 * Math.abs(Math.sin(elapsed * 5.0 + b.phase));
      ctx.globalAlpha = time === 'sunset' ? 0.68 : 0.62;
      drawParticleImage(ctx, 'swallow', bx, by, 24 * b.scale, 15 * b.scale * flap);
    }
    // Distant gliding V-flock across the upper open sky for added depth
    const flockX = mod((0.18 + elapsed * 0.009) * vw, vw + 220) - 110;
    const flockY = vh * 0.15 + Math.sin(elapsed * 0.55) * 8;
    ctx.globalAlpha = time === 'sunset' ? 0.42 : 0.36;
    for (let i = 0; i < distantFlock.length; i++) {
      const f = distantFlock[i];
      const flap = 0.55 + 0.45 * Math.abs(Math.sin(elapsed * 4.2 + i * 0.7));
      drawParticleImage(ctx, 'swallow', flockX + f.dx, flockY + f.dy, 13, 8 * flap);
    }
    ctx.restore();
  }

  function drawAmbientMotes(ctx, vw, vh, dt, elapsed, biome, isNight, theme) {
    // Always gently animated so fireflies & particles never freeze as static dots
    // even when OS "Reduce Motion" is enabled.
    ctx.save();
    const isAsiaSakura = biome === 'asia' && !isNight;
    const isAsiaLantern = biome === 'asia' && isNight;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const isSnowOrLeaf = biome === 'snow' || biome === 'autumn' || isAsiaSakura;
      if (isSnowOrLeaf) {
        m.y += m.speedY * (isAsiaSakura ? 1.25 : 1.45) * dt;
        m.x += (m.driftX + Math.sin(elapsed * 0.9 + m.phase) * (isAsiaSakura ? 0.024 : 0.014)) * dt;
      } else if (isAsiaLantern) {
        m.y += -m.speedY * 0.55 * dt;
        m.x += Math.sin(elapsed * 0.55 + m.phase) * 0.008 * dt;
      } else {
        // Organic meandering flight for fireflies and pollen
        m.y += (-m.speedY * 0.75 + Math.cos(elapsed * 0.85 + m.phase * 1.3) * 0.016) * dt;
        m.x += (m.driftX * 1.2 + Math.sin(elapsed * 0.95 + m.phase) * 0.02) * dt;
      }
      if (m.y < -0.04) m.y = 1.03;
      if (m.y > 1.04) m.y = -0.03;
      if (m.x < -0.03) m.x = 1.03;
      if (m.x > 1.03) m.x = -0.03;

      const mx = m.x * vw;
      const my = m.y * vh;
      const pulseSpeed = isNight ? 2.6 : 1.9;
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * pulseSpeed + m.phase));

      if (isAsiaLantern) {
        if (i % 2 !== 0) continue;
        const width = 8 * m.scale;
        ctx.globalAlpha = 0.62 + 0.28 * pulse;
        drawParticleImage(ctx, 'lantern', mx, my, width, 12 * m.scale);
      } else if (isAsiaSakura) {
        const size = theme.moteSize * m.scale * 3;
        ctx.globalAlpha = m.alpha * 0.9 * (0.7 + 0.3 * pulse);
        drawParticleImage(ctx, 'blossom', mx, my, size, size, elapsed * 1.4 + m.phase * 2);
      } else {
        const size = theme.moteSize * m.scale * (isNight ? 6 : 4.5);
        ctx.globalAlpha = m.alpha * pulse;
        drawParticleImage(ctx, 'light', mx, my, size, size);

      }
    }
    ctx.restore();
  }

  function drawWeatherLayer(ctx, vw, vh, baseGroundY, dt, elapsed, weather, isNight, reducedMotion = false) {
    const motionMult = reducedMotion ? 0.42 : 1;
    if (weather === 'rain') {
      // Foreground hand-painted watercolor rain sheet drifting briskly across the camera
      const rainImg = particleImages.rainSheet;
      if (rainImg && rainImg.complete && rainImg.naturalWidth > 0) {
        const tile = 520;
        const offY = mod(elapsed * 540 * motionMult, tile);
        const offX = mod(-elapsed * 145 * motionMult, tile);
        ctx.save();
        ctx.globalAlpha = isNight ? 0.42 : 0.56;
        for (let y = offY - tile; y < vh + tile; y += tile) {
          for (let x = offX - tile; x < vw + tile; x += tile) {
            ctx.drawImage(rainImg, x, y, tile, tile);
          }
        }
        ctx.restore();
      }
      // Subtle painted foreground ground splash texture
      const rippleImg = particleImages.waterRipple;
      if (rippleImg && rippleImg.complete && rippleImg.naturalWidth > 0) {
        const rw = rippleImg.naturalWidth;
        const rh = rippleImg.naturalHeight;
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const p = (elapsed * (0.85 + (i % 3) * 0.14) * motionMult + i * 0.29) % 1;
          const rx = ((i * 0.19 + 0.06) % 0.92) * vw;
          const ry = baseGroundY + 14 + (i % 3) * 14;
          ctx.globalAlpha = Math.sin(p * Math.PI) * (isNight ? 0.30 : 0.42);
          ctx.drawImage(rippleImg, (i % 3) * rw * 0.28, (i % 2) * rh * 0.4, rw * 0.38, rh * 0.28, rx - 34, ry - 9, 68, 18);
        }
        ctx.restore();
      }
    } else if (weather === 'windy') {
      // Gentle barely-there air shimmer & drifting breeze leaves (no heavy curly swirl stickers)
      ctx.save();
      for (let i = 0; i < windRibbons.length; i++) {
        const w = windRibbons[i];
        const p = (elapsed * (w.speed * 0.9) * motionMult + w.phase) % 1;
        const wx = -220 + p * (vw + 440);
        const wy = w.y * vh + Math.sin(p * Math.PI * 2 + i) * 10;
        const a = Math.sin(p * Math.PI) * (isNight ? 0.07 : 0.12);
        ctx.globalAlpha = a;
        drawParticleImage(ctx, 'trace', wx + w.w * 0.5, wy, 5, w.w * 0.9, Math.PI / 2);
      }
      // A few tiny detached leaves floating gently across the foreground breeze
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * (0.14 + i * 0.028) * motionMult + i * 0.27) % 1;
        const lx = vw + 50 - p * (vw + 100);
        const ly = baseGroundY - 190 + i * 48 + Math.sin(elapsed * 2.2 * motionMult + i * 1.9) * 20;
        ctx.globalAlpha = isNight ? 0.36 : 0.62;
        drawParticleImage(ctx, 'leaf', lx, ly, 10 + (i % 2) * 2, 10 + (i % 2) * 2, elapsed * 2.6 + i);
      }
      ctx.restore();
    } else if (weather === 'mist') {
      const mistImg = particleImages.cloudBank;
      if (mistImg && mistImg.complete && mistImg.naturalWidth > 0) {
        const aspect = mistImg.naturalHeight / mistImg.naturalWidth;
        ctx.save();
        ctx.globalAlpha = isNight ? 0.16 : 0.24;
        for (let i = 0; i < mistWisps.length; i++) {
          const mw = mistWisps[i];
          const width = Math.max(420, vw * 0.52);
          const height = width * aspect;
          const cx = mod(mw.x + Math.sin(elapsed * mw.speed * 8 * motionMult + mw.phase) * 0.14, 1.3) * vw - width * 0.4;
          const cy = mw.y * vh - height * 0.45;
          ctx.drawImage(mistImg, cx, cy, width, height);
        }
        ctx.restore();
      }
    }
  }

  function updateAndDrawParticles(ctx, dt) {
    if (particles.length === 0) return;
    const prevAlpha = ctx.globalAlpha;
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life < 0) continue;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const t = pt.life / pt.maxLife;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'spark') pt.vy += 90 * dt;
      ctx.globalAlpha = prevAlpha * (1 - t) * (pt.kind === 'release' ? 0.85 : 1);
      const size = pt.r * (pt.kind === 'release' ? 4 + t * 3.2 : 3 - t);
      drawParticleImage(ctx, pt.kind === 'release' ? 'light' : 'star', pt.x, pt.y, size, size);
    }
    ctx.globalAlpha = prevAlpha;
  }

  return {
    drawNightStars,
    drawSkyBirds,
    drawAmbientMotes,
    drawWeatherLayer,
    updateAndDrawParticles,
    spawnStarBurst,
    spawnReleaseMotes,
  };
}


export { createWeatherAndParticles };
