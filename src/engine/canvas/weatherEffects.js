import { mod, wrappedDelta } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';

/* =========================================================================
 * Weather Reactivity Engine
 * Single source of truth for per-weather visual profiles, material tinting,
 * and hand-painted watercolor weather sprite compositing (storm clouds,
 * rain sheets, mist banks, wind gust ribbons, wet puddles & water ripples).
 *
 * Healing & art guardrails:
 * - Use hand-painted WebP sprites in `public/assets/` instead of procedural
 *   Canvas gradients, straight line strokes, or geometric ovals.
 * - Zero harsh flashes or rapid chaotic flicker.
 * - Honors `reducedMotion` across sway, rain speed, drips, and water waves.
 * ========================================================================= */

const WEATHER_SPRITES = {
  rainSheet: 'assets/weather/rain-sheet.webp',
  waterRipple: 'assets/weather/water-ripple.webp',
  windGust: 'assets/weather/wind-gust.webp',
  cloudBank: 'assets/atmosphere/cloud-bank.webp',
  cloudStorm: 'assets/atmosphere/cloud-storm.webp',
};

const lazySpriteCache = new Map();

function getWeatherSprite(cache, src) {
  if (cache && typeof cache.getImage === 'function') {
    const img = cache.getImage(src);
    if (img) return img;
  }
  let rec = lazySpriteCache.get(src);
  if (!rec) {
    const img = new Image();
    img.decoding = 'async';
    rec = { img, loaded: false };
    img.onload = () => {
      rec.loaded = true;
    };
    img.src = withAssetVersion(src);
    lazySpriteCache.set(src, rec);
  }
  return rec.loaded && rec.img.naturalWidth > 0 ? rec.img : null;
}

const PUDDLE_SLOTS = [
  { x: 180, rx: 48, ry: 8, yOff: 10 },
  { x: 520, rx: 60, ry: 9, yOff: 12 },
  { x: 890, rx: 44, ry: 7.5, yOff: 10 },
  { x: 1290, rx: 64, ry: 9.5, yOff: 14 },
  { x: 1680, rx: 50, ry: 8, yOff: 11 },
  { x: 2040, rx: 58, ry: 9, yOff: 13 },
  { x: 2420, rx: 46, ry: 7.5, yOff: 9 },
  { x: 2810, rx: 62, ry: 9.2, yOff: 13 },
  { x: 3190, rx: 52, ry: 8.2, yOff: 11 },
  { x: 3490, rx: 42, ry: 7.2, yOff: 10 },
];

const WIND_GUST_SHEETS = Array.from({ length: 5 }, (_, i) => ({
  y: 0.16 + (i % 3) * 0.24 + (i > 2 ? 0.08 : 0),
  w: 320 + (i % 3) * 120,
  speed: 0.12 + (i % 3) * 0.04,
  phase: (i * 0.21) % 1,
}));

const GROUND_DUST_WISPS = Array.from({ length: 6 }, (_, i) => ({
  x: ((i * 71.3 + 13) % 100) / 100,
  yOff: 6 + (i % 3) * 6,
  w: 160 + (i % 3) * 70,
  speed: 0.16 + (i % 3) * 0.045,
  phase: i * 0.72,
}));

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
    building: 'brightness(0.84) saturate(0.96) contrast(1.04)',
    ridge: 'brightness(0.74) saturate(0.68) contrast(0.90)',
    boat: 'brightness(0.76) saturate(0.84)',
    rim: 'brightness(0.82) saturate(1.14) contrast(1.04)',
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

function drawTiledRainSheet(ctx, img, vw, spanH, elapsed, speedY, speedX, tileSize, alpha, camShift = 0) {
  if (!img) return;
  const offY = mod(elapsed * speedY, tileSize);
  const offX = mod(-elapsed * speedX - camShift, tileSize);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, vw, spanH);
  ctx.clip();
  ctx.globalAlpha = alpha;
  for (let y = offY - tileSize; y < spanH + tileSize; y += tileSize) {
    for (let x = offX - tileSize; x < vw + tileSize; x += tileSize) {
      ctx.drawImage(img, x, y, tileSize, tileSize);
    }
  }
  ctx.restore();
}

function drawDistantWeatherPass(ctx, params) {
  const { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion = false, cache } = params;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    // Low sweeping storm cloud bank behind distant trees and villages
    const stormCloud = getWeatherSprite(cache, WEATHER_SPRITES.cloudStorm);
    if (stormCloud) {
      const w = Math.max(480, vw * 0.62);
      const h = w * ((stormCloud.naturalHeight || 435) / (stormCloud.naturalWidth || 1024));
      const span = Math.max(vw + w, 1700);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.34 : time === 'sunset' ? 0.38 : 0.44;
      for (let i = 0; i < 3; i++) {
        const cx = mod(i * (span / 3) - elapsed * 14 * profile.motionMult - camX * 0.08, span) - w * 0.5;
        ctx.drawImage(stormCloud, cx, Math.max(0, baseGroundY - h * 1.18 - (i % 2) * 34), w, h);
      }
      ctx.restore();
    }

    // Far hand-painted watercolor rain sheet pouring across ridges & bay
    const rainImg = getWeatherSprite(cache, WEATHER_SPRITES.rainSheet);
    drawTiledRainSheet(
      ctx,
      rainImg,
      vw,
      baseGroundY + 24,
      elapsed,
      210 * profile.motionMult,
      58 * profile.motionMult,
      360,
      isNight ? 0.34 : 0.46,
      camX * 0.14
    );
  } else if (profile.isMist) {
    // Layered painted valley mist bank clinging behind trees and town houses
    const mistImg = getWeatherSprite(cache, WEATHER_SPRITES.cloudBank);
    if (mistImg) {
      const w = Math.max(460, vw * 0.54);
      const h = w * ((mistImg.naturalHeight || 400) / (mistImg.naturalWidth || 1200));
      ctx.save();
      ctx.globalAlpha = isNight ? 0.28 : 0.44;
      for (let i = 0; i < 4; i++) {
        const fx = mod(i * 0.28 + elapsed * 0.008 * profile.motionMult - camX * 0.00012, 1.45) * vw - w * 0.45;
        const fy = baseGroundY - h * (0.72 + (i % 2) * 0.28);
        ctx.drawImage(mistImg, fx, fy, w, h);
      }
      ctx.restore();
    }
  } else if (profile.isWindy) {
    // Hand-painted ink-and-wash wind gust ribbons drifting across hills & sky
    const gustImg = getWeatherSprite(cache, WEATHER_SPRITES.windGust);
    if (gustImg) {
      const aspect = (gustImg.naturalHeight || 423) / (gustImg.naturalWidth || 960);
      ctx.save();
      for (let i = 0; i < WIND_GUST_SHEETS.length; i++) {
        const s = WIND_GUST_SHEETS[i];
        const p = (elapsed * s.speed * profile.motionMult + s.phase) % 1;
        const x = -s.w + p * (vw + s.w * 2);
        const y = s.y * baseGroundY + Math.sin(p * Math.PI * 2 + i) * 10;
        ctx.globalAlpha = Math.sin(p * Math.PI) * (isNight ? 0.24 : 0.42);
        ctx.drawImage(gustImg, x, y, s.w, s.w * aspect);
      }
      ctx.restore();
    }
  }
}

function drawMidWeatherPass(ctx, params) {
  const { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion = false, cache } = params;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    // Soft painted rain-spray mist hugging the ground between midground houses and player
    const mistImg = getWeatherSprite(cache, WEATHER_SPRITES.cloudBank);
    if (mistImg) {
      const w = Math.max(380, vw * 0.44);
      const h = w * ((mistImg.naturalHeight || 400) / (mistImg.naturalWidth || 1200));
      ctx.save();
      ctx.globalAlpha = isNight ? 0.14 : 0.22;
      for (let i = 0; i < 3; i++) {
        const fx = mod(i * 0.36 + elapsed * 0.014 * profile.motionMult - camX * 0.00028, 1.4) * vw - w * 0.4;
        ctx.drawImage(mistImg, fx, baseGroundY - h * 0.62, w, h);
      }
      ctx.restore();
    }

    // Closer, faster painted watercolor rain sheet weaving in front of town & trees
    const rainImg = getWeatherSprite(cache, WEATHER_SPRITES.rainSheet);
    drawTiledRainSheet(
      ctx,
      rainImg,
      vw,
      baseGroundY + 38,
      elapsed + 1.37,
      360 * profile.motionMult,
      102 * profile.motionMult,
      460,
      isNight ? 0.42 : 0.56,
      camX * 0.38
    );
  } else if (profile.isMist) {
    const mistImg = getWeatherSprite(cache, WEATHER_SPRITES.cloudBank);
    if (mistImg) {
      const w = Math.max(400, vw * 0.48);
      const h = w * ((mistImg.naturalHeight || 400) / (mistImg.naturalWidth || 1200));
      ctx.save();
      ctx.globalAlpha = isNight ? 0.20 : 0.32;
      for (let i = 0; i < 3; i++) {
        const fx = mod(i * 0.35 - elapsed * 0.01 * profile.motionMult - camX * 0.00022, 1.4) * vw - w * 0.4;
        ctx.drawImage(mistImg, fx, baseGroundY - h * 0.52 - (i % 2) * 18, w, h);
      }
      ctx.restore();
    }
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
    cache,
  } = params;

  if (!pts || pts.length < 2) return;
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);

  if (profile.isRain) {
    const rippleImg = getWeatherSprite(cache, WEATHER_SPRITES.waterRipple);
    ctx.save();
    // Subtle dark wet sheen tint clipped to terrain silhouette (actual muddy soil texture swaps in drawRollingGround)
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[pts.length - 1].x, vh + 10);
    ctx.lineTo(pts[0].x, vh + 10);
    ctx.closePath();
    ctx.fillStyle = isNight ? 'rgba(12, 22, 42, 0.26)' : 'rgba(22, 36, 48, 0.16)';
    ctx.fill();

    // World-anchored painted rain puddle ripple patches using `water-ripple.webp`
    if (rippleImg) {
      const rw = rippleImg.naturalWidth || 1024;
      const rh = rippleImg.naturalHeight || 529;
      for (let i = 0; i < PUDDLE_SLOTS.length; i++) {
        const p = PUDDLE_SLOTS[i];
        const dx = wrappedDelta(p.x, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx + p.rx < -40 || sx - p.rx > vw + 40) continue;
        const sy = baseGroundY - getBlockHeightAt(p.x, biome) + p.yOff;
        const pulse = 0.42 + 0.22 * Math.sin(elapsed * 2.2 * profile.motionMult + i * 1.3);
        const srcX = (i % 3) * (rw * 0.26);
        const srcY = (i % 2) * (rh * 0.34);
        ctx.globalAlpha = isNight ? pulse * 0.68 : pulse;
        ctx.drawImage(
          rippleImg,
          srcX,
          srcY,
          rw * 0.44,
          rh * 0.36,
          sx - p.rx,
          sy - p.ry,
          p.rx * 2,
          p.ry * 2
        );
      }
    }
    ctx.restore();
  } else if (profile.isMist) {
    const mistImg = getWeatherSprite(cache, WEATHER_SPRITES.cloudBank);
    if (mistImg) {
      const w = Math.max(360, vw * 0.40);
      const h = w * ((mistImg.naturalHeight || 400) / (mistImg.naturalWidth || 1200));
      ctx.save();
      ctx.globalAlpha = isNight ? 0.16 : 0.26;
      for (let i = 0; i < 3; i++) {
        const fx = mod(i * 0.36 + elapsed * 0.011 * profile.motionMult - camX * 0.0003, 1.4) * vw - w * 0.4;
        ctx.drawImage(mistImg, fx, baseGroundY - h * 0.32, w, h);
      }
      ctx.restore();
    }
  } else if (profile.isWindy) {
    // Painted wind wisps skimming across the rolling path
    const gustImg = getWeatherSprite(cache, WEATHER_SPRITES.windGust);
    if (gustImg) {
      const aspect = (gustImg.naturalHeight || 423) / (gustImg.naturalWidth || 960);
      ctx.save();
      for (let i = 0; i < GROUND_DUST_WISPS.length; i++) {
        const w = GROUND_DUST_WISPS[i];
        const p = mod(w.x + elapsed * w.speed * profile.motionMult - camX * 0.0005, 1.25);
        const sx = p * vw - w.w * 0.5;
        const wx = camX + (sx - anchorX);
        const sy = baseGroundY - getBlockHeightAt(wx, biome) + w.yOff - w.w * aspect * 0.4;
        ctx.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * (isNight ? 0.20 : 0.34);
        ctx.drawImage(gustImg, sx, sy, w.w, w.w * aspect * 0.72);
      }
      ctx.restore();
    }
  }
}

function drawTreeRainDrips(ctx, cx, bottomY, treeW, treeH, seed, elapsed, profile, isNight, cache) {
  if (!profile.isRain) return;
  const rainImg = getWeatherSprite(cache, WEATHER_SPRITES.rainSheet);
  if (!rainImg) return;
  const p = (elapsed * 0.45 * profile.motionMult + seed * 0.19) % 1;
  ctx.save();
  ctx.globalAlpha = isNight ? 0.28 : 0.40;
  const rw = rainImg.naturalWidth || 768;
  const rh = rainImg.naturalHeight || 768;
  const sy = Math.floor(p * rh * 0.5);
  ctx.drawImage(
    rainImg,
    0,
    sy,
    rw * 0.5,
    rh * 0.5,
    cx - treeW * 0.42,
    bottomY - treeH * 0.62,
    treeW * 0.84,
    treeH * 0.62
  );
  ctx.restore();
}

function drawEaveRainDrips(ctx, cx, bottomY, drawW, drawH, seed, elapsed, profile, isNight, cache) {
  if (!profile.isRain) return;
  const rainImg = getWeatherSprite(cache, WEATHER_SPRITES.rainSheet);
  if (!rainImg) return;
  const p = (elapsed * 0.5 * profile.motionMult + seed * 0.23) % 1;
  ctx.save();
  ctx.globalAlpha = isNight ? 0.26 : 0.38;
  const rw = rainImg.naturalWidth || 768;
  const rh = rainImg.naturalHeight || 768;
  const sy = Math.floor(p * rh * 0.5);
  ctx.drawImage(
    rainImg,
    rw * 0.25,
    sy,
    rw * 0.5,
    rh * 0.5,
    cx - drawW * 0.42,
    bottomY - drawH * 0.58,
    drawW * 0.84,
    drawH * 0.58
  );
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
    cache,
  } = params;

  const h = Math.max(16, bottomY - topY);
  const profile = getWeatherProfile(weather, time, elapsed, reducedMotion);
  const isOcean = waterKind === 'sea' || waterKind === 'bay';

  if (profile.isRain) {
    ctx.save();
    // Moody overcast tint on the water body
    ctx.fillStyle = isNight ? 'rgba(10, 20, 38, 0.28)' : 'rgba(34, 58, 78, 0.20)';
    ctx.fillRect(0, topY, vw, h);

    // Hand-painted watercolor wave crests & concentric raindrop ripples
    const rippleImg = getWeatherSprite(cache, WEATHER_SPRITES.waterRipple);
    if (rippleImg) {
      const tileW = isOcean ? Math.max(460, vw * 0.48) : Math.max(380, vw * 0.42);
      const scrollX = mod(elapsed * (isOcean ? 18 : 12) * profile.motionMult, tileW);
      ctx.globalAlpha = isNight ? 0.34 : 0.48;
      for (let x = scrollX - tileW; x < vw + tileW; x += tileW) {
        ctx.drawImage(rippleImg, x, topY, tileW + 2, h);
      }
      // Subtle counter-drifting second layer for living organic motion
      const scrollX2 = mod(-elapsed * (isOcean ? 11 : 7) * profile.motionMult, tileW);
      ctx.globalAlpha = isNight ? 0.16 : 0.24;
      for (let x = scrollX2 - tileW; x < vw + tileW; x += tileW) {
        ctx.drawImage(rippleImg, x, topY + 2, tileW + 2, h * 0.94);
      }
    }
    ctx.restore();
  } else if (profile.isWindy) {
    ctx.save();
    const rippleImg = getWeatherSprite(cache, WEATHER_SPRITES.waterRipple);
    if (rippleImg) {
      const tileW = isOcean ? Math.max(480, vw * 0.5) : Math.max(380, vw * 0.42);
      const scrollX = mod(elapsed * (isOcean ? 38 : 24) * profile.motionMult, tileW);
      ctx.globalAlpha = isNight ? 0.26 : 0.38;
      for (let x = scrollX - tileW; x < vw + tileW; x += tileW) {
        ctx.drawImage(rippleImg, x, topY, tileW + 2, h);
      }
    }
    const gustImg = getWeatherSprite(cache, WEATHER_SPRITES.windGust);
    if (gustImg) {
      const aspect = (gustImg.naturalHeight || 423) / (gustImg.naturalWidth || 960);
      const gw = isOcean ? 260 : 200;
      const gh = Math.min(h * 0.65, gw * aspect);
      for (let i = 0; i < 3; i++) {
        const p = mod(elapsed * (0.16 + i * 0.03) * profile.motionMult + i * 0.33, 1);
        ctx.globalAlpha = Math.sin(p * Math.PI) * (isNight ? 0.22 : 0.34);
        ctx.drawImage(gustImg, -gw + p * (vw + gw * 2), topY + h * (0.18 + i * 0.22), gw, gh);
      }
    }
    ctx.restore();
  } else if (profile.isMist) {
    const mistImg = getWeatherSprite(cache, WEATHER_SPRITES.cloudBank);
    if (mistImg) {
      const w = Math.max(360, vw * 0.42);
      const mh = Math.max(36, h * 0.92);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.24 : 0.36;
      for (let i = 0; i < 3; i++) {
        const fx = mod(i * 0.34 + elapsed * 0.011 * profile.motionMult, 1.4) * vw - w * 0.4;
        ctx.drawImage(mistImg, fx, topY + (h - mh) * 0.4, w, mh);
      }
      ctx.restore();
    }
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
