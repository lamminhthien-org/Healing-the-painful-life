import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';
import { composeWeatherFilter } from './weatherEffects.js';

// High wispy distant clouds, low horizon puffs, and foreground ground framing
// using locally bundled assets only.

const HIGH_CIRRUS_CLOUDS = [
  { src: 'assets/atmosphere/sky-cirrus.webp', x: 40, y: 0.04, w: 340, drift: 3.2, alpha: 0.54 },
  { src: 'assets/atmosphere/sky-cirrus.webp', x: 520, y: 0.11, w: 390, drift: 3.8, alpha: 0.46 },
  { src: 'assets/atmosphere/sky-cirrus.webp', x: 1020, y: 0.05, w: 320, drift: 3.0, alpha: 0.5 },
  { src: 'assets/atmosphere/sky-cirrus.webp', x: 1490, y: 0.14, w: 370, drift: 3.6, alpha: 0.44 },
];

const HIGH_CLOUDS = [
  { src: 'assets/atmosphere/sky-cumulus.webp', x: 80, y: 18, w: 220, drift: 4.6, alpha: 0.58 },
  { src: 'assets/world/prop-cloud-1.png', x: 420, y: 42, w: 168, drift: 5.2, alpha: 0.5 },
  { src: 'assets/atmosphere/sky-cirrus.webp', x: 760, y: 16, w: 260, drift: 4.0, alpha: 0.48 },
  { src: 'assets/atmosphere/sky-cumulus.webp', x: 1120, y: 48, w: 240, drift: 5.6, alpha: 0.52 },
  { src: 'assets/world/prop-cloud-2.png', x: 1500, y: 24, w: 210, drift: 4.8, alpha: 0.48 },
];

const LOW_HORIZON_CLOUDS = [
  { src: 'assets/atmosphere/cloud-bank.webp', x: 140, y: 0.44, w: 340, drift: 2.6, alpha: 0.48 },
  { src: 'assets/atmosphere/sky-cumulus.webp', x: 640, y: 0.39, w: 310, drift: 3.1, alpha: 0.42 },
  { src: 'assets/atmosphere/cloud-bank.webp', x: 1180, y: 0.45, w: 360, drift: 2.4, alpha: 0.46 },
  { src: 'assets/atmosphere/sky-cumulus.webp', x: 1660, y: 0.41, w: 290, drift: 2.9, alpha: 0.4 },
];

const FOREGROUND_FLORA = [
  { x: 90, kind: 'bush', w: 148, h: 102 },
  { x: 230, kind: 'flower', w: 54, h: 52 },
  { x: 520, kind: 'bush', w: 118, h: 82 },
  { x: 760, kind: 'flower', w: 46, h: 44 },
  { x: 1040, kind: 'bush', w: 162, h: 110 },
  { x: 1260, kind: 'flower', w: 52, h: 50 },
  { x: 1520, kind: 'bush', w: 126, h: 88 },
  { x: 1740, kind: 'flower', w: 48, h: 46 },
];

const COAST_EXTRA_FLORA = [
  { x: 10, kind: 'bush', w: 196, h: 124 },
  { x: 350, kind: 'bush', w: 138, h: 92 },
  { x: 640, kind: 'flower', w: 72, h: 54 },
  { x: 890, kind: 'bush', w: 154, h: 102 },
  { x: 1140, kind: 'flower', w: 68, h: 50 },
  { x: 1380, kind: 'bush', w: 184, h: 116 },
  { x: 1640, kind: 'bush', w: 146, h: 96 },
  { x: 1820, kind: 'flower', w: 76, h: 56 },
];

function cloudSource(src, index = 0, weather = 'clear') {
  if (weather === 'rain') {
    // Keep rain skies gentle and airy: mix soft cloud-bank/cumulus with occasional soft rain clouds
    if (index % 3 === 0) return 'assets/atmosphere/cloud-storm.webp';
    return index % 2 === 0 ? 'assets/atmosphere/cloud-bank.webp' : 'assets/atmosphere/sky-cumulus.webp';
  }
  if (weather === 'windy' && index % 3 === 0) {
    return 'assets/atmosphere/sky-cirrus.webp';
  }
  if (src === 'assets/world/prop-cloud-1.png') {
    return index % 2 === 0 ? 'assets/atmosphere/sky-cumulus.webp' : 'assets/painted-props/cloud.webp';
  }
  if (src === 'assets/world/prop-cloud-2.png') {
    return index % 2 === 0 ? 'assets/atmosphere/cloud-bank.webp' : 'assets/atmosphere/sky-cirrus.webp';
  }
  return src;
}

function getCloudFilter(time, weather = 'clear') {
  let base = '';
  if (time === 'night') base = 'brightness(0.44) saturate(0.55) hue-rotate(14deg)';
  else if (time === 'sunset') base = 'sepia(0.38) brightness(0.84) saturate(1.08) hue-rotate(-14deg)';
  if (weather === 'rain') {
    const rainSoft = 'brightness(0.96) saturate(0.68) contrast(0.90)';
    return base ? `${base} ${rainSoft}` : rainSoft;
  }
  if (weather === 'mist') return composeWeatherFilter(base, 'mist', 'ridge');
  return base;
}

function getImgSize(img) {
  return {
    w: img.naturalWidth || img.width || 1,
    h: img.naturalHeight || img.height || 1,
  };
}

function drawLayeredClouds(ctx, params) {
  const { vw, vh, camX, elapsed, time, weather, theme, clouds, cache } = params;
  const speedMult =
    weather === 'windy' ? 2.35 : weather === 'rain' ? 1.45 : weather === 'mist' ? 0.55 : 1.0;
  const baseAlpha = theme.cloudAlpha * (weather === 'rain' ? 0.92 : weather === 'mist' ? 0.72 : 1);
  const cloudFilter = getCloudFilter(time, weather);

  // A softly painted cloud bank bridges the open sky and distant horizon.
  // Keep rain skies welcoming & misty (never a heavy dark wall).
  const bankSrc = 'assets/atmosphere/cloud-bank.webp';
  const bank = (cloudFilter ? cache.getTintedStrip(bankSrc, cloudFilter, 0) : null) || cache.getImage(bankSrc);
  if (bank) {
    const width = Math.max(520, Math.min(920, vw * 0.78));
    const height = width * (bank.naturalHeight || bank.height) / (bank.naturalWidth || bank.width);
    const gap = width * (weather === 'rain' ? 0.96 : 1.12);
    const offset = mod(camX * 0.035 + elapsed * 2.1 * speedMult, gap);
    ctx.save();
    ctx.globalAlpha = baseAlpha * (weather === 'rain' ? (time === 'night' ? 0.24 : 0.42) : (time === 'night' ? 0.16 : 0.28));
    for (let x = -offset - width * 0.35; x < vw + width * 0.2; x += gap) {
      ctx.drawImage(bank, x, vh * (weather === 'rain' ? 0.12 : 0.21), width, height);
    }
    ctx.restore();
  }

  // Sweeping high-altitude cirrus ribbons across the upper sky
  const cirrusSpan = Math.max(vw + 560, 1980);
  ctx.save();
  for (let i = 0; i < HIGH_CIRRUS_CLOUDS.length; i++) {
    const c = HIGH_CIRRUS_CLOUDS[i];
    const img = (cloudFilter ? cache.getTintedStrip(c.src, cloudFilter, 0) : null) || cache.getImage(c.src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.02 - elapsed * c.drift * speedMult, cirrusSpan) - 340;
    const ch = (sz.h / sz.w) * c.w;
    ctx.globalAlpha = baseAlpha * c.alpha * (time === 'night' ? 0.55 : 0.85);
    ctx.drawImage(img, sx, vh * c.y, c.w, ch);
  }
  ctx.restore();

  // Far high-altitude clouds
  const highSpan = Math.max(vw + 520, 1920);
  ctx.save();
  for (let i = 0; i < HIGH_CLOUDS.length; i++) {
    const c = HIGH_CLOUDS[i];
    const src = cloudSource(c.src, i, weather);
    const isStorm = src === 'assets/atmosphere/cloud-storm.webp';
    const filter = isStorm
      ? (time === 'night' ? 'brightness(0.82) saturate(0.50)' : 'brightness(1.36) saturate(0.48) contrast(0.86)')
      : cloudFilter;
    const img = (filter ? cache.getTintedStrip(src, filter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.03 - elapsed * c.drift * speedMult, highSpan) - 250;
    const ch = (sz.h / sz.w) * c.w * (isStorm ? 0.92 : 0.84);
    ctx.globalAlpha = baseAlpha * c.alpha * (isStorm ? 0.48 : 0.92);
    ctx.drawImage(img, sx, c.y, c.w, ch);
  }
  ctx.restore();

  // Mid hero clouds (slightly larger span across the sky height)
  const midSpan = Math.max(vw + 520, 2100);
  ctx.save();
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const src = cloudSource(c.src, i + 1, weather);
    const isStorm = src === 'assets/atmosphere/cloud-storm.webp';
    const filter = isStorm
      ? (time === 'night' ? 'brightness(0.82) saturate(0.50)' : 'brightness(1.36) saturate(0.48) contrast(0.86)')
      : cloudFilter;
    const img = (filter ? cache.getTintedStrip(src, filter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.08 - elapsed * c.drift * speedMult, midSpan) - 260;
    const drawW = c.w * (isStorm ? 1.24 : 1.28);
    const ch = (sz.h / sz.w) * drawW;
    ctx.globalAlpha = baseAlpha * (isStorm ? 0.46 : 0.90);
    ctx.drawImage(img, sx, c.y - 10, drawW, ch);
  }
  ctx.restore();

  // Low horizon clouds softly connecting sky to distant mountain ridges
  const lowSpan = Math.max(vw + 560, 2100);
  ctx.save();
  for (let i = 0; i < LOW_HORIZON_CLOUDS.length; i++) {
    const c = LOW_HORIZON_CLOUDS[i];
    const src = cloudSource(c.src, i, weather);
    const isStorm = src === 'assets/atmosphere/cloud-storm.webp';
    const useSrc = isStorm ? 'assets/atmosphere/cloud-bank.webp' : src;
    const img = (cloudFilter ? cache.getTintedStrip(useSrc, cloudFilter, 0) : null) || cache.getImage(useSrc);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.05 - elapsed * c.drift * speedMult, lowSpan) - 280;
    const ch = (sz.h / sz.w) * c.w * 0.88;
    ctx.globalAlpha = baseAlpha * c.alpha * (weather === 'rain' ? 0.72 : 1);
    ctx.drawImage(img, sx, vh * c.y - ch * 0.55, c.w, ch);
  }
  ctx.restore();
}

function drawNightAurora(ctx, vw, vh, elapsed, biome, time, weather) {
  if (time !== 'night' || weather === 'rain') return;
  if (!['snow', 'sapa', 'meadow', 'forest', 'asia'].includes(biome)) return;

  ctx.save();
  const isSnow = biome === 'snow';
  const alphaBase = isSnow ? 0.16 : 0.085;
  for (let i = 0; i < 2; i++) {
    const shift = Math.sin(elapsed * 0.18 + i * 1.9) * vw * 0.08;
    const gx = vw * (0.28 + i * 0.34) + shift;
    const gy = vh * (0.16 + i * 0.05);
    const rx = vw * 0.36;
    const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, rx);
    if (isSnow) {
      g.addColorStop(0, `rgba(116, 232, 198, ${alphaBase})`);
      g.addColorStop(0.55, `rgba(104, 178, 240, ${alphaBase * 0.48})`);
    } else {
      g.addColorStop(0, `rgba(164, 198, 255, ${alphaBase})`);
      g.addColorStop(0.55, `rgba(196, 168, 244, ${alphaBase * 0.35})`);
    }
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh * 0.52);
  }
  ctx.restore();
}

function drawForegroundSoilStrata(ctx, pts, vh, biome, time, isNight) {
  if (!pts.length) return;
  ctx.save();
  // Soft layered subsoil bands tucked inside the ground mass for visual depth
  const bandColor = isNight
    ? 'rgba(8, 12, 22, 0.24)'
    : time === 'sunset'
      ? 'rgba(42, 20, 18, 0.14)'
      : 'rgba(28, 22, 18, 0.11)';

  for (let layer = 0; layer < 2; layer++) {
    const yOffset = layer === 0 ? 44 : 88;
    const waveAmp = layer === 0 ? 6 : 9;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + yOffset);
    for (let i = 1; i < pts.length; i++) {
      const wave = Math.sin(i * 0.55 + layer * 1.8) * waveAmp;
      ctx.lineTo(pts[i].x, pts[i].y + yOffset + wave);
    }
    ctx.lineTo(pts[pts.length - 1].x, vh + 12);
    ctx.lineTo(pts[0].x, vh + 12);
    ctx.closePath();
    ctx.fillStyle = bandColor;
    ctx.fill();
  }
  ctx.restore();
}

function drawForegroundFlora(ctx, params) {
  const { vw, vh, camX, elapsed, biome, time, weather = 'clear', isNight, windSwayMult, windLean = 0, biomePropAssets, cache } = params;
  const span = 1920;
  const baseFgFilter = isNight
    ? 'brightness(0.28) saturate(0.62)'
    : time === 'sunset'
      ? 'brightness(0.46) sepia(0.32) saturate(0.84)'
      : 'brightness(0.56) saturate(0.82)';
  const fgFilter = composeWeatherFilter(baseFgFilter, weather, 'prop');

  const isCoast = biome === 'coast';
  const floraList = isCoast ? FOREGROUND_FLORA.concat(COAST_EXTRA_FLORA) : FOREGROUND_FLORA;
  ctx.save();
  for (let i = 0; i < floraList.length; i++) {
    const f = floraList[i];
    const startX = mod(f.x - camX * 1.22, span) - span;
    for (let sx = startX; sx < vw + 40; sx += span) {
      if (sx + f.w < -40) continue;

      // Keep the center band slightly softer so the bottom dock stays crisp and readable
      const centerX = sx + f.w * 0.5;
      const distFromCenter = Math.abs(centerX - vw * 0.5) / Math.max(1, vw * 0.5);
      const baseAlpha = f.kind === 'bush'
        ? (isCoast ? 0.36 : 0.28) + Math.min(1, distFromCenter * 1.35) * 0.5
        : (isCoast ? 0.5 : 0.4) + Math.min(1, distFromCenter * 1.2) * 0.4;
      const alpha = Math.min(0.92, baseAlpha);

      const propMap = biomePropAssets[f.kind];
      const src = propMap && (propMap[biome] || propMap.meadow);
      const img = cache.getTintedStrip(src, fgFilter, 0) || cache.getImage(src);
      if (!img) continue;

      const sway = Math.sin(elapsed * 1.3 + i * 1.7) * 0.03 * windSwayMult + windLean * 0.9;
      const bottomY = vh + (f.kind === 'bush' ? 16 : 6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(centerX, bottomY);
      ctx.transform(1, 0, sway, 1, 0, 0);
      drawSpriteContain(ctx, img, -f.w * 0.5, 0, f.w, f.h);
      ctx.restore();
    }
  }
  ctx.restore();
}

export {
  getCloudFilter,
  drawLayeredClouds,
  drawNightAurora,
  drawForegroundSoilStrata,
  drawForegroundFlora,
};
