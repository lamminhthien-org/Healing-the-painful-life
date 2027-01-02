import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';
import { getWeatherProfile, composeWeatherFilter, drawWaterWeatherFX } from './weatherEffects.js';

// Artwork is loaded once and reused as scrolling, time-tinted offscreen image layers.
const images = new Map();
const tintedCache = new Map();

function getImage(name, customPath) {
  if (typeof Image === 'undefined') return null;
  const key = customPath || name;
  if (!images.has(key)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = withAssetVersion(customPath || `assets/backdrops/world-sprites/${name}.png`);
    images.set(key, image);
  }
  const image = images.get(key);
  return image.complete && image.naturalWidth ? image : null;
}

function getTimeFilter(time) {
  if (time === 'night') return 'brightness(0.42) saturate(0.65)';
  if (time === 'sunset') return 'sepia(0.35) brightness(0.8) saturate(0.85)';
  return 'brightness(0.86) saturate(0.8)';
}

function getCoastalTimeFilter(time) {
  if (time === 'night') return 'brightness(0.46) saturate(0.68) hue-rotate(8deg)';
  if (time === 'sunset') return 'sepia(0.28) brightness(0.86) saturate(0.92) hue-rotate(-6deg)';
  return 'brightness(0.98) saturate(0.96)';
}

function getTintedImage(name, time, crop, customPath, customFilter) {
  const key = `${customPath || name}|${time}|${crop ? `${crop.sx},${crop.sy},${crop.sw},${crop.sh}` : 'full'}|${customFilter || ''}`;
  if (tintedCache.has(key)) return tintedCache.get(key);
  const image = getImage(name, customPath);
  if (!image) return null;
  const sx = crop ? crop.sx : 0;
  const sy = crop ? crop.sy : 0;
  const sw = crop ? crop.sw : image.naturalWidth;
  const sh = crop ? crop.sh : image.naturalHeight;
  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const octx = off.getContext('2d');
  octx.filter = customFilter !== undefined ? customFilter : getTimeFilter(time);
  octx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
  octx.filter = 'none';
  if (crop && crop.fadeTop) {
    octx.globalCompositeOperation = 'destination-in';
    const g = octx.createLinearGradient(0, 0, 0, sh);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(crop.fadeTop, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, sw, sh);
    octx.globalCompositeOperation = 'source-over';
  }
  tintedCache.set(key, off);
  return off;
}

function paint(ctx, name, time, x, bottom, width, height) {
  const image = getTintedImage(name, time);
  if (!image) return;
  const scale = Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, bottom - drawHeight, drawWidth, drawHeight);
}

const COAST_SEAGULLS = [
  { baseX: 120, yRatio: 0.24, w: 34, speed: 24, bob: 7, phase: 0.2, flip: true },
  { baseX: 490, yRatio: 0.34, w: 26, speed: 18, bob: 5, phase: 1.9, flip: true },
  { baseX: 860, yRatio: 0.19, w: 42, speed: 29, bob: 8, phase: 3.1, flip: false },
  { baseX: 1220, yRatio: 0.29, w: 28, speed: 21, bob: 6, phase: 4.5, flip: true },
  { baseX: 1580, yRatio: 0.41, w: 24, speed: 16, bob: 4, phase: 5.4, flip: false },
];

function drawCoastBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, _worldWidth, sunX, _sunY, _theme, weather = 'clear', reducedMotion = false) {
  const wp = getWeatherProfile(weather, time, elapsed, reducedMotion);
  const coastalFilter = composeWeatherFilter(getCoastalTimeFilter(time), weather, 'ridge');
  // Hand-painted watercolor ocean surface cropped directly from coastal-village.webp
  const paintedSea = getTintedImage(
    'coastal-village',
    time,
    { sx: 0, sy: 416, sw: 1600, sh: 117, fadeTop: 0.36 },
    'assets/atmosphere/coastal-village.webp',
    coastalFilter
  );
  const isNight = time === 'night';
  const seaTop = baseGroundY - 122;
  const seaHeight = 148;
  const waveSpeedMult = wp.waterChop * wp.motionMult;

  if (paintedSea) {
    // Far slow-drifting wave layer fills the lower bay seamlessly behind the shoreline
    const tileW = 760;
    const startFar = -mod(camX * 0.08 + elapsed * 3.5 * waveSpeedMult, tileW) - tileW;
    ctx.save();
    ctx.globalAlpha = isNight ? 0.86 : 0.94;
    for (let x = startFar; x < vw + tileW; x += tileW) {
      ctx.drawImage(paintedSea, x, seaTop, tileW + 2, seaHeight);
    }
    ctx.restore();

    // Secondary gently counter-drifting shimmer layer for living ocean swell
    const waveTileW = 620;
    const startNear = -mod(camX * 0.14 - elapsed * 6.5 * waveSpeedMult, waveTileW) - waveTileW;
    ctx.save();
    ctx.globalAlpha = isNight ? 0.34 : 0.44;
    for (let x = startNear; x < vw + waveTileW; x += waveTileW) {
      const bob = Math.sin(elapsed * (1.1 + wp.waterChop * 0.45) + x * 0.01) * (2.5 * wp.waterChop * wp.motionMult);
      ctx.drawImage(paintedSea, x, seaTop + 34 + bob, waveTileW + 2, seaHeight - 28);
    }
    ctx.restore();
  }

  // Soft sunlit/moonlit shimmer path dancing across the water beneath the sun/moon (muted under rain/mist)
  const shimmerX = Number.isFinite(sunX) ? sunX : vw * 0.78;
  const shimmerFade = wp.isRain ? 0.28 : wp.isMist ? 0.45 : 1;
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const y = baseGroundY - 102 + t * 92;
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 2.2 + i * 1.3);
    const w = (36 + t * 88) * (0.85 + 0.15 * Math.sin(elapsed * 1.7 + i));
    const sway = Math.sin(elapsed * (1.4 * wp.waterChop) + i * 0.9) * (6 + t * 14);
    ctx.globalAlpha = (isNight ? 0.18 : time === 'sunset' ? 0.28 : 0.22) * pulse * (1 - t * 0.3) * shimmerFade;
    ctx.fillStyle = isNight ? '#dcebff' : time === 'sunset' ? '#ffe0a8' : '#fff8dc';
    ctx.beginPath();
    ctx.ellipse(shimmerX + sway, y, w * 0.5, 2.2 + t * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Weather-reactive ocean waves, raindrop ripples, wind whitecaps & sea mist
  drawWaterWeatherFX(ctx, {
    vw,
    topY: seaTop + 18,
    bottomY: baseGroundY + 2,
    elapsed,
    weather,
    time,
    isNight,
    waterKind: 'sea',
    reducedMotion,
  });

  // Gentle lapping shoreline foam crest hugging the sandy edge (livelier in rain/wind!)
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(204, 224, 240, 0.36)' : 'rgba(255, 252, 244, 0.62)';
  ctx.lineWidth = wp.isWindy ? 3.8 : wp.isRain ? 3.2 : 2.6;
  ctx.lineCap = 'round';
  const foamOffset = -mod(camX * 0.22 + elapsed * 10 * waveSpeedMult, 120);
  const foamAmp = 3.2 * (wp.isWindy ? 1.8 : wp.isRain ? 1.45 : wp.isMist ? 0.6 : 1) * wp.motionMult;
  ctx.beginPath();
  for (let x = foamOffset - 120; x <= vw + 120; x += 26) {
    const fy = baseGroundY - 11 + Math.sin(elapsed * (1.8 + wp.waterChop * 0.5) + x * 0.045) * foamAmp;
    if (x === foamOffset - 120) ctx.moveTo(x, fy);
    else ctx.lineTo(x, fy);
  }
  ctx.stroke();
  ctx.restore();

  // Hand-painted watercolor seagulls gliding peacefully across the coastal sky & bay (fewer/lower in rain)
  if (!wp.isRain) {
    const gullFilter = composeWeatherFilter(
      isNight ? 'brightness(0.58) saturate(0.6)' : time === 'sunset' ? 'sepia(0.22) brightness(0.92)' : '',
      weather,
      'prop'
    );
    const gull = getTintedImage('seagull', time, null, 'assets/painted-props/seagull.webp', gullFilter);
    if (gull) {
      const span = Math.max(vw + 420, 1840);
      ctx.save();
      for (let i = 0; i < COAST_SEAGULLS.length; i++) {
        const g = COAST_SEAGULLS[i];
        const dir = g.flip ? 1 : -1;
        const speedMult = wp.isWindy ? 1.45 : 1;
        const gx = mod(g.baseX + elapsed * g.speed * speedMult * dir - camX * (0.09 + (i % 3) * 0.02), span) - 180;
        const gy = vh * g.yRatio + Math.sin(elapsed * 1.6 + g.phase) * g.bob;
        const gh = g.w * (gull.height / gull.width);
        const tilt = Math.sin(elapsed * 1.6 + g.phase) * 0.09 * dir + (wp.isWindy ? 0.14 : 0);
        ctx.save();
        ctx.globalAlpha = (isNight ? 0.6 : 0.9) * (wp.isMist ? 0.62 : 1);
        ctx.translate(gx, gy);
        ctx.rotate(tilt);
        if (g.flip) ctx.scale(-1, 1);
        ctx.drawImage(gull, -g.w * 0.5, -gh * 0.5, g.w, gh);
        ctx.restore();
      }
      ctx.restore();
    }
  }
}

function drawAsiaBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const x = mod(750 - camX * 0.2, 1450) - 120;
  paint(ctx, 'torii', time, x, baseGroundY - 5, 150, 117);
}

const WORLD_BACKDROP_DRAWERS = {
  coast: drawCoastBackdrop,
  asia: drawAsiaBackdrop,
};

export { drawCoastBackdrop, drawAsiaBackdrop, WORLD_BACKDROP_DRAWERS };
