import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';

// High wispy distant clouds, low horizon puffs, and foreground ground framing
// using locally bundled assets only.

const HIGH_CLOUDS = [
  { src: 'assets/world/prop-cloud-2.png', x: 60, y: 26, w: 112, drift: 4.5, alpha: 0.42 },
  { src: 'assets/world/prop-cloud-1.png', x: 380, y: 46, w: 126, drift: 5.2, alpha: 0.36 },
  { src: 'assets/world/prop-cloud-2.png', x: 740, y: 22, w: 104, drift: 4.0, alpha: 0.4 },
  { src: 'assets/world/prop-cloud-1.png', x: 1100, y: 54, w: 134, drift: 5.6, alpha: 0.35 },
  { src: 'assets/world/prop-cloud-2.png', x: 1480, y: 30, w: 118, drift: 4.8, alpha: 0.38 },
];

const LOW_HORIZON_CLOUDS = [
  { src: 'assets/world/prop-cloud-1.png', x: 180, y: 0.46, w: 220, drift: 2.8, alpha: 0.34 },
  { src: 'assets/world/prop-cloud-2.png', x: 680, y: 0.42, w: 248, drift: 3.2, alpha: 0.3 },
  { src: 'assets/world/prop-cloud-1.png', x: 1220, y: 0.47, w: 230, drift: 2.6, alpha: 0.32 },
  { src: 'assets/world/prop-cloud-2.png', x: 1680, y: 0.43, w: 210, drift: 3.0, alpha: 0.28 },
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

function cloudSource(src) {
  if (src === 'assets/world/prop-cloud-1.png') return 'assets/painted-props/cloud.png';
  if (src === 'assets/world/prop-cloud-2.png') return 'assets/atmosphere/cloud-bank.png';
  return src;
}

function getCloudFilter(time) {
  if (time === 'night') return 'brightness(0.44) saturate(0.55) hue-rotate(14deg)';
  if (time === 'sunset') return 'sepia(0.38) brightness(0.84) saturate(1.08) hue-rotate(-14deg)';
  return '';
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
    weather === 'windy' ? 1.95 : weather === 'rain' ? 1.25 : weather === 'mist' ? 0.55 : 1.0;
  const baseAlpha = theme.cloudAlpha * (weather === 'rain' ? 0.8 : 1);
  const cloudFilter = getCloudFilter(time);

  // A softly painted cloud bank bridges the open sky and distant horizon.
  const bankSrc = 'assets/atmosphere/cloud-bank.png';
  const bank = (cloudFilter ? cache.getTintedStrip(bankSrc, cloudFilter, 0) : null) || cache.getImage(bankSrc);
  if (bank) {
    const width = Math.max(480, Math.min(820, vw * 0.68));
    const height = width * (bank.naturalHeight || bank.height) / (bank.naturalWidth || bank.width);
    const gap = width * 1.35;
    const offset = mod(camX * 0.035 + elapsed * 2 * speedMult, gap);
    ctx.save();
    ctx.globalAlpha = baseAlpha * (time === 'night' ? 0.08 : 0.12);
    for (let x = -offset - width * 0.3; x < vw; x += gap) {
      ctx.drawImage(bank, x, vh * 0.25, width, height);
    }
    ctx.restore();
  }

  // Far high-altitude wisps
  const highSpan = Math.max(vw + 480, 1900);
  ctx.save();
  for (let i = 0; i < HIGH_CLOUDS.length; i++) {
    const c = HIGH_CLOUDS[i];
    const src = cloudSource(c.src);
    const img = (cloudFilter ? cache.getTintedStrip(src, cloudFilter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.03 - elapsed * c.drift * speedMult, highSpan) - 220;
    const ch = (sz.h / sz.w) * c.w * 0.76;
    ctx.globalAlpha = baseAlpha * c.alpha;
    ctx.drawImage(img, sx, c.y, c.w, ch);
  }
  ctx.restore();

  // Mid hero clouds (slightly larger span across the sky height)
  const midSpan = Math.max(vw + 480, 2100);
  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.92;
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const src = cloudSource(c.src);
    const img = (cloudFilter ? cache.getTintedStrip(src, cloudFilter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.08 - elapsed * c.drift * speedMult, midSpan) - 230;
    const ch = (sz.h / sz.w) * c.w;
    ctx.drawImage(img, sx, c.y, c.w, ch);
  }
  ctx.restore();

  // Low horizon clouds softly connecting sky to distant mountain ridges
  const lowSpan = Math.max(vw + 560, 2100);
  ctx.save();
  for (let i = 0; i < LOW_HORIZON_CLOUDS.length; i++) {
    const c = LOW_HORIZON_CLOUDS[i];
    const src = cloudSource(c.src);
    const img = (cloudFilter ? cache.getTintedStrip(src, cloudFilter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const sz = getImgSize(img);
    const sx = mod(c.x - camX * 0.05 - elapsed * c.drift * speedMult, lowSpan) - 280;
    const ch = (sz.h / sz.w) * c.w * 0.88;
    ctx.globalAlpha = baseAlpha * c.alpha;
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
  const { vw, vh, camX, elapsed, biome, time, isNight, windSwayMult, biomePropAssets, cache } = params;
  const span = 1920;
  const fgFilter = isNight
    ? 'brightness(0.28) saturate(0.62)'
    : time === 'sunset'
      ? 'brightness(0.46) sepia(0.32) saturate(0.84)'
      : 'brightness(0.56) saturate(0.82)';

  ctx.save();
  for (let i = 0; i < FOREGROUND_FLORA.length; i++) {
    const f = FOREGROUND_FLORA[i];
    const startX = mod(f.x - camX * 1.22, span) - span;
    for (let sx = startX; sx < vw + 40; sx += span) {
      if (sx + f.w < -40) continue;

      // Keep the center band slightly softer so the bottom dock stays crisp and readable
      const centerX = sx + f.w * 0.5;
      const distFromCenter = Math.abs(centerX - vw * 0.5) / Math.max(1, vw * 0.5);
      const alpha = f.kind === 'bush' ? 0.28 + Math.min(1, distFromCenter * 1.35) * 0.5 : 0.4 + Math.min(1, distFromCenter * 1.2) * 0.4;

      const propMap = biomePropAssets[f.kind];
      const src = propMap && (propMap[biome] || propMap.meadow);
      const img = cache.getTintedStrip(src, fgFilter, 0) || cache.getImage(src);
      if (!img) continue;

      const sway = Math.sin(elapsed * 1.3 + i * 1.7) * 0.03 * windSwayMult;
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
