/* =========================================================================
 * World Renderer — Complete 11-layer watercolor side-scrolling canvas
 * renderer for "Hồi Âm Con Đường" (Echoes of the Path).
 *
 * Uses ALL locally bundled Peaceful Walk artwork under `public/assets/`:
 * - Weather sprites: `cloud-storm.webp`, `cloud-bank.webp`, `sky-cirrus.webp`,
 *   `sky-cumulus.webp`, `rain-sheet.webp`, `water-ripple.webp`, `wind-gust.webp`,
 *   `soil-wet.webp`, `rim-grass-wet.webp`
 * - DPR-aware resize (capped 2.0 desktop / 1.5 mobile) & `reducedMotion`.
 * ========================================================================= */

import { mod, clamp, getGroundHeightAt, getBiomeRimMeta } from './terrainMath.js';
import {
  drawPlayerRig, drawNpcCompanion, drawEnemySprite, drawBossSprite,
  drawProjectile, drawLootOrb, drawPortalGate,
} from './spriteDrawer.js';

const WATER_BIOMES = new Set(['coast', 'halong', 'hoian', 'hanoi']);
const DEFAULT_THEME = {
  stops: ['#7aa4c8', '#b7d4e6', '#e6e3d5', '#f2e8d4'],
  tintColor: 'rgba(255,255,255,0)', tintAlpha: 0,
  ao: 'rgba(28,36,34,0.34)', heroGlow: 'rgba(255,244,200,0.45)',
  cloudAlpha: 0.78, vignette: 'rgba(18,22,28,0.28)', veil: 'rgba(238,244,248,1)',
};
const PUDDLE_SLOTS = [
  { x: 240, rx: 46, ry: 7.5 }, { x: 640, rx: 58, ry: 9 }, { x: 1080, rx: 48, ry: 8 },
  { x: 1520, rx: 62, ry: 9.5 }, { x: 1960, rx: 52, ry: 8 }, { x: 2380, rx: 60, ry: 9 },
  { x: 2820, rx: 50, ry: 8 }, { x: 3180, rx: 54, ry: 8.5 },
];
const STARS = Array.from({ length: 42 }, (_, i) => ({
  xFrac: ((i * 73 + 19) % 100) / 100, yFrac: ((i * 41 + 7) % 52) / 100,
  r: 1 + (i % 3) * 0.65, phase: i * 1.17,
}));
const MOTES = Array.from({ length: 18 }, (_, i) => ({
  xFrac: ((i * 59 + 11) % 100) / 100, yFrac: 0.16 + ((i * 37 + 13) % 68) / 100,
  size: 16 + (i % 4) * 8, speed: 0.012 + (i % 5) * 0.004, phase: i * 0.91,
}));
const FALLBACK_FILL = {
  grass: 'assets/terrain/soil.webp', sand: 'assets/terrain/sand.webp',
  snow: 'assets/terrain/snow.webp', autumn: 'assets/terrain/autumn.webp',
};

function drawTiledRain(ctx, img, vw, spanH, elapsed, speedY, speedX, tileSize, alpha, camShift = 0) {
  if (!img) return;
  const offY = mod(elapsed * speedY, tileSize);
  const offX = mod(-elapsed * speedX - camShift, tileSize);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, vw, spanH); ctx.clip(); ctx.globalAlpha = alpha;
  for (let y = offY - tileSize; y < spanH + tileSize; y += tileSize) {
    for (let x = offX - tileSize; x < vw + tileSize; x += tileSize) ctx.drawImage(img, x, y, tileSize, tileSize);
  }
  ctx.restore();
}

function drawWindGusts(ctx, img, vw, baseGroundY, elapsed, alpha, motionMult) {
  if (!img) return;
  const aspect = (img.naturalHeight || 220) / (img.naturalWidth || 960);
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const w = Math.max(320, vw * (0.28 + (i % 2) * 0.12));
    const h = w * aspect * 0.72;
    const p = (elapsed * (0.09 + (i % 3) * 0.03) * motionMult + i * 0.27) % 1;
    const y = (0.18 + (i % 3) * 0.22) * baseGroundY + Math.sin(p * Math.PI * 2 + i) * 10;
    ctx.globalAlpha = Math.sin(p * Math.PI) * alpha;
    ctx.drawImage(img, -w + p * (vw + w * 2), y, w, h);
  }
  ctx.restore();
}

function drawContainBottom(ctx, img, cx, bottomY, boxW, boxH) {
  if (!img) return;
  const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
  if (!nw || !nh) return;
  const s = Math.min(boxW / nw, boxH / nh);
  ctx.drawImage(img, cx - nw * s * 0.5, bottomY - nh * s, nw * s, nh * s);
}

function getWeatherFilter(weather, time, kind) {
  const parts = [];
  if (time === 'night') parts.push(kind === 'ridge' ? 'brightness(0.42) saturate(0.55) hue-rotate(14deg)' : kind === 'cloud' ? 'brightness(0.44) saturate(0.55) hue-rotate(14deg)' : 'brightness(0.58) saturate(0.76)');
  else if (time === 'sunset') parts.push(kind === 'cloud' ? 'sepia(0.36) brightness(0.84) saturate(1.06)' : 'sepia(0.22) brightness(0.88) saturate(0.98)');
  if (weather === 'rain') parts.push(kind === 'building' ? 'brightness(0.84) saturate(0.96) contrast(1.04)' : kind === 'ridge' ? 'brightness(0.74) saturate(0.68) contrast(0.90)' : kind === 'cloud' ? 'brightness(0.96) saturate(0.68) contrast(0.90)' : 'brightness(0.80) saturate(1.12) contrast(1.04)');
  else if (weather === 'mist') parts.push(kind === 'ridge' ? 'brightness(1.08) saturate(0.56) contrast(0.78)' : 'brightness(1.04) saturate(0.72) contrast(0.88)');
  return parts.join(' ');
}

function parseRgbTriplet(raw, time) {
  const m = typeof raw === 'string' && raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) return `${m[1]},${m[2]},${m[3]}`;
  return time === 'night' ? '18,30,58' : time === 'sunset' ? '255,196,150' : '238,244,248';
}

export function createWorldRenderer(canvas, loader) {
  if (!canvas || !canvas.getContext) return null;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  let vw = 1280, vh = 720, dpr = 1, lastStageId = '', veilAlpha = 0, bossDim = 0;
  let skyGradKey = '', skyGrad = null, vigGrad = null;
  const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');

  function resize(width, height) {
    vw = Math.max(1, Math.round(width));
    vh = Math.max(1, Math.round(height));
    dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, isMobile ? 1.5 : 2.0);
    const tw = Math.max(1, Math.round(vw * dpr)), th = Math.max(1, Math.round(vh * dpr));
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skyGradKey = '';
  }

  function ensureGradients(theme, time) {
    const stops = theme.stops || DEFAULT_THEME.stops;
    const key = `${vw}|${vh}|${time}|${stops.join(',')}|${theme.vignette || ''}`;
    if (skyGrad && skyGradKey === key) return;
    skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
    skyGrad.addColorStop(0, stops[0] || '#7aa4c8');
    skyGrad.addColorStop(0.46, stops[1] || stops[0] || '#b7d4e6');
    skyGrad.addColorStop(0.78, stops[2] || stops[1] || '#e6e3d5');
    skyGrad.addColorStop(1, stops[3] || stops[2] || '#f2e8d4');
    vigGrad = ctx.createRadialGradient(vw * 0.5, vh * 0.46, Math.min(vw, vh) * 0.34, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(1, theme.vignette || DEFAULT_THEME.vignette);
    skyGradKey = key;
  }

  function drawSkyAndCelestial(elapsed, time, weather, theme, reducedMotion) {
    ensureGradients(theme, time);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, vw, vh);
    const isNight = time === 'night';
    const cx = vw * (isNight ? 0.78 : 0.74), cy = vh * (time === 'sunset' ? 0.34 : 0.2);
    const r = Math.min(vw, vh) * (isNight ? 0.068 : 0.08);
    if (isNight && weather !== 'rain') {
      ctx.save(); ctx.fillStyle = '#eef4ff';
      for (let i = 0; i < STARS.length; i++) {
        const s = STARS[i];
        ctx.globalAlpha = reducedMotion ? 0.75 : 0.52 + 0.42 * Math.sin(elapsed * 2.1 + s.phase);
        ctx.beginPath(); ctx.arc(s.xFrac * vw, s.yFrac * vh, s.r, 0, Math.PI * 2); ctx.fill();
      }
      const aGlow = loader.getGlowCanvas('aurora1', 'rgba(130,218,214,0.22)', 'rgba(130,218,214,0)');
      ctx.globalAlpha = 0.42;
      ctx.drawImage(aGlow, vw * 0.14 + (reducedMotion ? 0 : Math.sin(elapsed * 0.2) * vw * 0.06), vh * 0.02, vw * 0.52, vh * 0.38);
      ctx.restore();
    }
    const haloColor = isNight ? 'rgba(205,228,255,0.44)' : time === 'sunset' ? 'rgba(255,196,120,0.48)' : 'rgba(255,244,186,0.48)';
    ctx.drawImage(loader.getGlowCanvas(`cel_${time}`, haloColor, 'rgba(255,255,255,0)'), cx - r * 3.2, cy - r * 3.2, r * 6.4, r * 6.4);
    const celestialImg = loader.getImage(isNight ? 'assets/celestial/moon.png' : 'assets/celestial/sun.png');
    if (celestialImg) {
      ctx.save(); ctx.globalAlpha = weather === 'rain' ? 0.42 : weather === 'mist' ? 0.65 : 0.96;
      ctx.drawImage(celestialImg, cx - r, cy - r, r * 2, r * 2); ctx.restore();
    }
  }

  function drawClouds(camX, elapsed, time, weather, theme, motionMult) {
    const cloudFilter = getWeatherFilter(weather, time, 'cloud');
    const speedMult = (weather === 'windy' ? 2.2 : weather === 'rain' ? 1.4 : weather === 'mist' ? 0.55 : 1) * motionMult;
    const baseAlpha = (theme.cloudAlpha ?? 0.78) * (weather === 'rain' ? 0.92 : weather === 'mist' ? 0.74 : 1);
    const pick = (src) => (cloudFilter ? loader.getTinted(src, cloudFilter) : null) || loader.getImage(src);

    const bankImg = pick('assets/atmosphere/cloud-bank.webp');
    if (bankImg) {
      const w = Math.max(480, vw * 0.65), h = w * ((bankImg.naturalHeight || 360) / (bankImg.naturalWidth || 1200));
      const gap = w * 0.92, off = mod(camX * 0.04 + elapsed * 3 * speedMult, gap);
      ctx.save(); ctx.globalAlpha = baseAlpha * (weather === 'rain' ? 0.45 : 0.28);
      for (let x = -off - w * 0.25; x < vw + w * 0.25; x += gap) ctx.drawImage(bankImg, x, vh * (weather === 'rain' ? 0.12 : 0.22), w, h);
      ctx.restore();
    }
    const cirrusImg = pick('assets/atmosphere/sky-cirrus.webp');
    if (cirrusImg) {
      const w = 360, h = w * ((cirrusImg.naturalHeight || 200) / (cirrusImg.naturalWidth || 960)), span = Math.max(vw + 560, 1920);
      ctx.save(); ctx.globalAlpha = baseAlpha * (time === 'night' ? 0.36 : 0.56);
      for (let i = 0; i < 4; i++) ctx.drawImage(cirrusImg, mod(i * 460 - camX * 0.03 - elapsed * (3.2 + i * 0.4) * speedMult, span) - 340, vh * (0.04 + (i % 2) * 0.07), w, h);
      ctx.restore();
    }
    const span = Math.max(vw + 560, 2000);
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const src = weather === 'rain' ? (i % 2 === 0 ? 'assets/atmosphere/cloud-storm.webp' : 'assets/atmosphere/sky-cumulus.webp') : 'assets/atmosphere/sky-cumulus.webp';
      const img = pick(src);
      if (!img) continue;
      const w = src.includes('storm') ? 320 : 250, h = w * ((img.naturalHeight || 260) / (img.naturalWidth || 640));
      ctx.globalAlpha = baseAlpha * (src.includes('storm') ? 0.56 : 0.68);
      ctx.drawImage(img, mod(i * 420 - camX * 0.08 - elapsed * (4.8 + (i % 3) * 0.7) * speedMult, span) - 320, 24 + (i % 3) * 32, w, h);
    }
    ctx.restore();
  }

  function drawParallaxPlate(entry, parallax, camX, baseGroundY, heightFrac, yShift, filter, alpha = 1) {
    const src = typeof entry === 'string' ? entry : entry?.src;
    if (!src) return;
    const img = (filter ? loader.getTinted(src, filter) : null) || loader.getImage(src);
    if (!img) return;
    const drawH = Math.max(120, vh * heightFrac), drawW = drawH * ((img.naturalWidth || 1024) / (img.naturalHeight || 512));
    const period = drawW * 2;
    const scrollX = camX * parallax;
    const firstTile = Math.floor(scrollX / drawW) - 1;
    ctx.save(); ctx.globalAlpha = alpha;
    for (let i = firstTile; ; i++) {
      const sx = i * drawW - scrollX;
      if (sx > vw + drawW) break;
      const mirror = Math.abs(i) % 2 === 1;
      if (mirror) {
        ctx.save();
        ctx.translate(sx + drawW, baseGroundY - drawH + yShift);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, drawW + 1, drawH);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx, baseGroundY - drawH + yShift, drawW + 1, drawH);
      }
    }
    ctx.restore();
  }

  function drawWaterSurface(biome, camX, elapsed, baseGroundY, weather, time, motionMult) {
    if (!WATER_BIOMES.has(biome)) return;
    const topY = Math.max(vh * 0.48, baseGroundY - 120), waterH = Math.max(60, baseGroundY - topY + 28), isNight = time === 'night';
    ctx.save();
    const wGrad = ctx.createLinearGradient(0, topY, 0, topY + waterH);
    const bodyRgb = isNight ? '24,48,76' : time === 'sunset' ? '138,112,118' : '72,134,158';
    const peakA = isNight ? 0.62 : 0.46;
    wGrad.addColorStop(0, `rgba(${bodyRgb},0)`);
    wGrad.addColorStop(0.22, `rgba(${bodyRgb},${peakA})`);
    wGrad.addColorStop(1, `rgba(${bodyRgb},${peakA})`);
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, topY, vw, waterH);
    const rippleImg = loader.getImage('assets/weather/water-ripple.webp');
    if (rippleImg) {
      const tileW = Math.max(420, vw * 0.44), spd = (weather === 'windy' ? 36 : weather === 'rain' ? 22 : 12) * motionMult;
      const offX = mod(elapsed * spd + camX * 0.14, tileW), offX2 = mod(-elapsed * spd * 0.6 + camX * 0.1, tileW);
      ctx.globalAlpha = weather === 'rain' ? 0.5 : weather === 'windy' ? 0.42 : 0.34;
      for (let x = -offX - tileW; x < vw + tileW; x += tileW) ctx.drawImage(rippleImg, x, topY + 14, tileW + 2, waterH - 12);
      ctx.globalAlpha *= 0.5;
      for (let x = -offX2 - tileW; x < vw + tileW; x += tileW) ctx.drawImage(rippleImg, x, topY + 22, tileW + 2, waterH * 0.86);
    }
    const boatImg = loader.getImage('assets/atmosphere/sailboat.webp');
    if (boatImg) {
      const bw = 92, bh = bw * ((boatImg.naturalHeight || 96) / (boatImg.naturalWidth || 96));
      const bx = mod(vw * 0.62 - camX * 0.18 + elapsed * 7 * motionMult, vw + 260) - 130;
      const by = topY + waterH * 0.56 + Math.sin(elapsed * 1.8) * (motionMult * 4);
      ctx.save(); ctx.translate(bx, by);
      ctx.rotate(Math.sin(elapsed * 1.5) * (weather === 'windy' ? 0.08 : weather === 'rain' ? 0.05 : 0.025) * motionMult);
      ctx.globalAlpha = isNight ? 0.72 : 0.92; ctx.drawImage(boatImg, -bw * 0.5, -bh * 0.85, bw, bh); ctx.restore();
    }
    ctx.restore();
  }

  function drawMidgroundObjects(stage, camX, baseGroundY, biome, worldWidth, elapsed, weather, time, motionMult) {
    const isRain = weather === 'rain', isNight = time === 'night';
    const windLean = weather === 'windy' ? -0.085 * motionMult : isRain ? -0.035 * motionMult : 0;
    const windSway = (weather === 'windy' ? 3.2 : isRain ? 2.0 : weather === 'mist' ? 0.75 : 1.0) * motionMult;
    const bFilter = getWeatherFilter(weather, time, 'building'), pFilter = getWeatherFilter(weather, time, 'prop');

    const buildings = Array.isArray(stage.buildings) ? stage.buildings : [];
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i], sx = b.x - camX, bw = b.w || 220, bh = b.h || 200;
      if (sx + bw < -60 || sx - bw > vw + 60) continue;
      const sy = baseGroundY - getGroundHeightAt(b.x, biome, worldWidth) + 6;
      const src = isRain && b.srcRain && loader.getImage(b.srcRain) ? b.srcRain : b.src;
      const img = (bFilter ? loader.getTinted(src, bFilter) : null) || loader.getImage(src);
      if (isNight || isRain || weather === 'mist') {
        ctx.save(); ctx.globalAlpha = isNight ? 0.65 : isRain ? 0.44 : 0.3;
        ctx.drawImage(loader.getGlowCanvas('windowWarm', 'rgba(255,212,126,0.52)', 'rgba(255,190,100,0)'), sx - bw * 0.42, sy - bh * 0.72, bw * 0.84, bh * 0.65);
        ctx.restore();
      }
      drawContainBottom(ctx, img, sx, sy, bw, bh);
    }

    const groups = [{ arr: stage.trees, amp: 0.032 }, { arr: stage.props, amp: 0.022 }, { arr: stage.shrubs, amp: 0.048 }, { arr: stage.lanterns, amp: 0.06 }];
    for (let g = 0; g < groups.length; g++) {
      const { arr, amp } = groups[g];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const item = arr[i], sx = item.x - camX, w = item.w || 96, h = item.h || 120;
        if (sx + w < -60 || sx - w > vw + 60) continue;
        const sy = baseGroundY - getGroundHeightAt(item.x, biome, worldWidth) - (item.yOffset || item.altitude || 0) + 4;
        const src = isRain && item.srcRain && loader.getImage(item.srcRain) ? item.srcRain : item.src;
        const img = (pFilter ? loader.getTinted(src, pFilter) : null) || loader.getImage(src);
        if (!img) continue;
        const isLantern = (src || '').includes('lantern');
        const sway = Math.sin(elapsed * (isLantern ? 2.4 : 1.5) * motionMult + item.x * 0.02 + i) * amp * windSway + windLean;
        if (isLantern) {
          ctx.save(); ctx.globalAlpha = isNight || isRain ? 0.72 : 0.42;
          ctx.drawImage(loader.getGlowCanvas('lanternGlow', 'rgba(255,214,120,0.62)', 'rgba(255,188,92,0)'), sx - 44, sy - h * 0.8 - 32, 88, 88);
          ctx.restore();
        }
        ctx.save(); ctx.translate(sx, sy);
        if (isLantern) {
          // Ground floating lanterns visually with a delicate dark wooden pole / cord anchor
          ctx.save();
          ctx.strokeStyle = isNight ? 'rgba(64,48,36,0.72)' : 'rgba(72,54,38,0.68)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, (item.yOffset || item.altitude || 0) + 4);
          ctx.lineTo(0, -h * 0.92);
          ctx.stroke();
          ctx.restore();
          ctx.rotate(sway);
        } else ctx.transform(1, 0, sway, 1, 0, 0);
        drawContainBottom(ctx, img, 0, 0, w, h); ctx.restore();
      }
    }
  }

  function drawTerrain(stage, camX, baseGroundY, biome, worldWidth, elapsed, weather, time, theme, motionMult) {
    const step = 28, pts = [];
    for (let sx = -step; sx <= vw + step * 2; sx += step) pts.push({ x: sx, y: baseGroundY - getGroundHeightAt(camX + sx, biome, worldWidth) });
    const rimMeta = getBiomeRimMeta(biome), isRain = weather === 'rain', isNight = time === 'night';
    const useWet = isRain && rimMeta.kind === 'grass';
    const fillSrc = useWet ? (stage.terrainFillWet || 'assets/terrain/soil-wet.webp') : (stage.terrainFill || FALLBACK_FILL[rimMeta.kind] || 'assets/terrain/soil.webp');
    const pat = loader.getPattern(ctx, fillSrc) || loader.getPattern(ctx, FALLBACK_FILL[rimMeta.kind]);

    ctx.save();
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[pts.length - 1].x, vh + 12); ctx.lineTo(pts[0].x, vh + 12); ctx.closePath();
    if (pat) { ctx.save(); ctx.translate(-mod(camX, 192), 0); ctx.fillStyle = pat; ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = rimMeta.shadow; ctx.fill(); }
    ctx.fillStyle = isNight ? 'rgba(8,14,26,0.28)' : 'rgba(20,24,28,0.14)'; ctx.fill();
    if ((theme.tintAlpha || 0) > 0.01) { ctx.globalAlpha = theme.tintAlpha * 0.5; ctx.fillStyle = theme.tintColor; ctx.fill(); ctx.globalAlpha = 1; }

    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = isNight ? 0.62 : 0.88;
    const strokePts = (offY, color, lw) => {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y + offY);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + offY);
      ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
    };
    strokePts(10, rimMeta.shadow, 12); strokePts(5, rimMeta.cap, 8); strokePts(0, rimMeta.rim, 1.5);
    ctx.globalAlpha = 1;

    const wetRimSrc = stage.terrainRimWet || 'assets/terrain/rim-grass-wet.webp';
    const dryRimSrc = stage.terrainRim || `assets/terrain/rim-${rimMeta.kind}.webp`;
    const rimSrc = useWet && loader.getImage(wetRimSrc) ? wetRimSrc : dryRimSrc;
    const rimFilter = isNight ? 'brightness(0.50) saturate(0.72)' : time === 'sunset' ? 'sepia(0.24) brightness(0.88)' : '';
    const rimImg = (rimFilter ? loader.getTinted(rimSrc, rimFilter) : null) || loader.getImage(rimSrc);
    if (rimImg) {
      const rw = rimImg.naturalWidth || rimImg.width, rh = rimImg.naturalHeight || rimImg.height;
      const yFrac = rimSrc === wetRimSrc ? 0 : rimMeta.yFrac, hFrac = rimSrc === wetRimSrc ? 1 : rimMeta.hFrac;
      const tileW = 96, tileH = rimSrc === wetRimSrc ? 24 : 22;
      for (let x = -mod(camX, tileW) - tileW; x < vw + tileW; x += tileW) {
        const y0 = baseGroundY - getGroundHeightAt(camX + x, biome, worldWidth);
        const y1 = baseGroundY - getGroundHeightAt(camX + x + tileW, biome, worldWidth);
        ctx.save(); ctx.translate(x, y0 + 2); ctx.rotate(Math.atan2(y1 - y0, tileW));
        ctx.drawImage(rimImg, 0, rh * yFrac, rw, rh * hFrac, 0, -tileH * 0.56, tileW + 1, tileH + 4); ctx.restore();
      }
    }
    if (isRain) {
      const rippleImg = loader.getImage('assets/weather/water-ripple.webp');
      if (rippleImg) {
        const rw = rippleImg.naturalWidth || 1024, rh = rippleImg.naturalHeight || 529;
        for (let i = 0; i < PUDDLE_SLOTS.length; i++) {
          const p = PUDDLE_SLOTS[i], sx = p.x - camX;
          if (sx + p.rx < -40 || sx - p.rx > vw + 40) continue;
          const py = baseGroundY - getGroundHeightAt(p.x, biome, worldWidth) + 12;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(sx, py, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.globalAlpha = 0.42 + 0.16 * Math.sin(elapsed * 2.2 * motionMult + i * 1.4);
          ctx.drawImage(rippleImg, (i % 3) * rw * 0.25, (i % 2) * rh * 0.34, rw * 0.42, rh * 0.34, sx - p.rx, py - p.ry, p.rx * 2, p.ry * 2);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  function drawForegroundEffects(stage, elapsed, weather, time, reducedMotion, motionMult) {
    const leafImg = loader.getImage(stage.leafEffect || 'assets/effects/blossom.svg');
    if (leafImg) {
      ctx.save();
      const count = reducedMotion ? 6 : 12;
      for (let i = 0; i < count; i++) {
        const lx = mod(i * 173 - elapsed * (weather === 'windy' ? 92 : 28) * motionMult * (0.7 + (i % 3) * 0.22), vw + 80) - 40;
        const ly = mod(i * 97 + elapsed * (weather === 'windy' ? 24 : 18) * motionMult * (0.8 + (i % 2) * 0.25) + Math.sin(elapsed + i) * 14, vh * 0.92);
        const sz = 14 + (i % 4) * 5;
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(elapsed * (0.9 + (i % 3) * 0.4) * motionMult + i);
        ctx.globalAlpha = time === 'night' ? 0.52 : 0.78; ctx.drawImage(leafImg, -sz * 0.5, -sz * 0.5, sz, sz); ctx.restore();
      }
      ctx.restore();
    }
    const isNight = time === 'night';
    if (weather === 'rain') drawTiledRain(ctx, loader.getImage('assets/weather/rain-sheet.webp'), vw, vh, elapsed + 0.9, 390 * motionMult, 112 * motionMult, 480, isNight ? 0.34 : 0.46, 0);
    else if (weather === 'windy') drawWindGusts(ctx, loader.getImage('assets/weather/wind-gust.webp'), vw, vh * 0.78, elapsed, isNight ? 0.14 : 0.24, motionMult);
    else if (weather === 'mist') {
      const mistImg = loader.getImage('assets/atmosphere/cloud-bank.webp');
      if (mistImg) {
        const w = Math.max(420, vw * 0.5), h = w * ((mistImg.naturalHeight || 360) / (mistImg.naturalWidth || 1200));
        ctx.save(); ctx.globalAlpha = isNight ? 0.18 : 0.28;
        for (let i = 0; i < 3; i++) ctx.drawImage(mistImg, mod(i * 0.36 - elapsed * 0.012 * motionMult, 1.45) * vw - w * 0.4, vh * 0.62 - h * 0.5, w, h);
        ctx.restore();
      }
    }
    const lightImg = loader.getAlphaSprite('assets/effects/light.png');
    if (lightImg) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < MOTES.length; i++) {
        const m = MOTES[i], pulse = reducedMotion ? 0.45 : 0.32 + 0.38 * Math.sin(elapsed * 2.4 + m.phase);
        ctx.globalAlpha = isNight ? pulse * 0.78 : pulse * 0.36;
        ctx.drawImage(lightImg, mod(m.xFrac + elapsed * m.speed * motionMult, 1) * vw - m.size * 0.5, (m.yFrac + Math.sin(elapsed * 1.1 + m.phase) * 0.025) * vh - m.size * 0.5, m.size, m.size);
      }
      ctx.restore();
    }
  }

  function render(state = {}, stage = {}, theme = DEFAULT_THEME, fxManager = null, assets = {}) {
    const activeTheme = theme || DEFAULT_THEME;
    const biome = stage.biome || state.biome || 'meadow';
    const time = state.time || stage.time || 'day';
    const weather = state.weather || stage.weather || 'clear';
    const elapsed = state.elapsed || 0;
    const reducedMotion = Boolean(state.reducedMotion);
    const motionMult = reducedMotion ? 0.4 : 1;
    const worldWidth = stage.worldWidth || state.worldWidth || 3400;
    const baseGroundY = Math.round(vh * (stage.groundFrac ?? 0.77));

    const stageId = stage.id || biome;
    if (lastStageId && lastStageId !== stageId) veilAlpha = 0.52;
    lastStageId = stageId;
    veilAlpha = Math.max(0, veilAlpha - 0.018);

    const rawCamX = state.camX ?? clamp((state.player?.x || 0) - vw * 0.38, 0, Math.max(0, worldWidth - vw));
    const hasDirShake = typeof state.shakeX === 'number' || typeof state.shakeY === 'number';
    const shakeScale = reducedMotion ? 0.25 : 1;
    let camShakeX = 0, camShakeY = 0;
    if (hasDirShake && (Math.abs(state.shakeX || 0) > 0.05 || Math.abs(state.shakeY || 0) > 0.05)) {
      camShakeX = (state.shakeX || 0) * shakeScale;
      camShakeY = (state.shakeY || 0) * shakeScale;
    } else {
      const shakeMag = (state.shake || 0) * shakeScale;
      if (shakeMag > 0.1) {
        camShakeX = Math.sin(elapsed * 58) * shakeMag;
        camShakeY = Math.cos(elapsed * 47) * shakeMag * 0.75;
      }
    }
    ctx.save();
    ctx.translate(camShakeX, camShakeY);

    drawSkyAndCelestial(elapsed, time, weather, activeTheme, reducedMotion);
    drawClouds(rawCamX, elapsed, time, weather, activeTheme, motionMult);

    const ridgeFilter = getWeatherFilter(weather, time, 'ridge'), bd = stage.backdrop || {};
    drawParallaxPlate(bd.far, 0.14, rawCamX, baseGroundY, 0.56, 20, ridgeFilter, 0.92);
    drawParallaxPlate(bd.mid, 0.28, rawCamX, baseGroundY, 0.46, 18, ridgeFilter, 0.94);
    drawParallaxPlate(bd.village, 0.42, rawCamX, baseGroundY, 0.42, 16, getWeatherFilter(weather, time, 'building'), 0.96);

    if (weather === 'rain') drawTiledRain(ctx, loader.getImage('assets/weather/rain-sheet.webp'), vw, baseGroundY + 24, elapsed, 210 * motionMult, 58 * motionMult, 360, time === 'night' ? 0.28 : 0.4, rawCamX * 0.14);
    else if (weather === 'mist') {
      const mistImg = loader.getImage('assets/atmosphere/cloud-bank.webp');
      if (mistImg) {
        const w = Math.max(460, vw * 0.55), h = w * ((mistImg.naturalHeight || 360) / (mistImg.naturalWidth || 1200));
        ctx.save(); ctx.globalAlpha = time === 'night' ? 0.22 : 0.36;
        for (let i = 0; i < 3; i++) ctx.drawImage(mistImg, mod(i * 0.35 + elapsed * 0.008 * motionMult - rawCamX * 0.00012, 1.45) * vw - w * 0.4, baseGroundY - h * 0.78, w, h);
        ctx.restore();
      }
    } else if (weather === 'windy') drawWindGusts(ctx, loader.getImage('assets/weather/wind-gust.webp'), vw, baseGroundY, elapsed, 0.16, motionMult);

    drawWaterSurface(biome, rawCamX, elapsed, baseGroundY, weather, time, motionMult);
    drawMidgroundObjects(stage, rawCamX, baseGroundY, biome, worldWidth, elapsed, weather, time, motionMult);
    drawTerrain(stage, rawCamX, baseGroundY, biome, worldWidth, elapsed, weather, time, activeTheme, motionMult);

    const hasLiveEnemies = Array.isArray(state.enemies) && state.enemies.some((e) => e && !e.dead);
    const targetBossDim = state.boss && !state.boss.dead ? 0.14 : hasLiveEnemies ? 0.06 : 0;
    bossDim += (targetBossDim - bossDim) * (reducedMotion ? 0.14 : 0.08);
    if (bossDim > 0.005) {
      ctx.fillStyle = `rgba(18,14,22,${bossDim.toFixed(3)})`;
      ctx.fillRect(-24, -24, vw + 48, vh + 48);
    }

    const toSX = (wx) => wx - rawCamX;
    const toSY = (wx, wy = 0) => baseGroundY - getGroundHeightAt(wx, biome, worldWidth) - wy;
    const portal = state.portal || stage.portal;
    if (portal && typeof portal.x === 'number') drawPortalGate(ctx, toSX(portal.x), toSY(portal.x, 0), Boolean(state.portalUnlocked ?? portal.unlocked), { loader, elapsed, theme: activeTheme, reducedMotion });
    const npc = state.npc || stage.npc;
    if (npc && typeof npc.x === 'number') drawNpcCompanion(ctx, npc, toSX(npc.x), toSY(npc.x, npc.y || 0), { loader, elapsed, theme: activeTheme, time, weather, npcAssets: assets.npcAssets, reducedMotion });
    if (Array.isArray(state.loot)) for (let i = 0; i < state.loot.length; i++) drawLootOrb(ctx, state.loot[i], toSX(state.loot[i].x), toSY(state.loot[i].x, state.loot[i].y ?? 24), { loader, elapsed, reducedMotion });
    if (Array.isArray(state.enemies)) for (let i = 0; i < state.enemies.length; i++) if (state.enemies[i] && (state.enemies[i].opacity ?? 1) > 0.01) drawEnemySprite(ctx, state.enemies[i], toSX(state.enemies[i].x), toSY(state.enemies[i].x, state.enemies[i].y || 0), { loader, elapsed, theme: activeTheme, time, weather, reducedMotion });
    if (state.boss && (state.boss.opacity ?? 1) > 0.01) drawBossSprite(ctx, state.boss, toSX(state.boss.x), toSY(state.boss.x, state.boss.y || 0), { loader, elapsed, theme: activeTheme, time, weather, reducedMotion });

    const ultDim = clamp(state.ultDim ?? (state.ultimateActive ? 0.34 : 0), 0, 0.55);
    if (ultDim > 0.01) { ctx.fillStyle = `rgba(14,16,28,${ultDim})`; ctx.fillRect(-24, -24, vw + 48, vh + 48); }

    if (state.player) drawPlayerRig(ctx, state.player, toSX(state.player.x), toSY(state.player.x, state.player.y || 0), { loader, elapsed, theme: activeTheme, time, weather, playerAssets: assets.playerAssets, reducedMotion });
    if (Array.isArray(state.projectiles)) for (let i = 0; i < state.projectiles.length; i++) drawProjectile(ctx, state.projectiles[i], toSX(state.projectiles[i].x), toSY(state.projectiles[i].x, state.projectiles[i].y ?? 48), { loader, elapsed, reducedMotion, toSX, toSY, camX: rawCamX, baseGroundY, biome, worldWidth });
    if (fxManager && typeof fxManager.drawWorldFx === 'function') fxManager.drawWorldFx(ctx, rawCamX, baseGroundY, vw, vh, biome, elapsed, { worldWidth, reducedMotion });
    drawForegroundEffects(stage, elapsed, weather, time, reducedMotion, motionMult);
    ctx.restore();

    if (vigGrad) { ctx.fillStyle = vigGrad; ctx.fillRect(0, 0, vw, vh); }
    if (veilAlpha > 0.005) { ctx.fillStyle = `rgba(${parseRgbTriplet(activeTheme.veil, time)},${veilAlpha})`; ctx.fillRect(0, 0, vw, vh); }
  }

  return { resize, render };
}
