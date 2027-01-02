import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';
import { getWeatherProfile, drawWaterWeatherFX } from './weatherEffects.js';

// Locally bundled 2D artwork for Hội An Ancient Town.
let hoianLantern;
function getHoianLantern() {
  if (!hoianLantern) {
    hoianLantern = new Image();
    hoianLantern.src = withAssetVersion('assets/vietnam/paper-lantern.svg');
  }
  return hoianLantern.complete && hoianLantern.naturalWidth ? hoianLantern : null;
}

const hoianSpriteCache = new Map();
const hoianTintCache = new Map();
const softGlowCache = new Map();

function getSoftGlowCanvas(key, innerRgba, outerRgba) {
  let off = softGlowCache.get(key);
  if (off) return off;
  off = document.createElement('canvas');
  off.width = 64;
  off.height = 64;
  const octx = off.getContext('2d');
  if (octx) {
    const rg = octx.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, innerRgba);
    rg.addColorStop(1, outerRgba);
    octx.fillStyle = rg;
    octx.fillRect(0, 0, 64, 64);
  }
  softGlowCache.set(key, off);
  return off;
}

function getHoianSprite(key, src) {
  let img = hoianSpriteCache.get(key);
  if (!img) {
    img = new Image();
    img.src = withAssetVersion(src);
    hoianSpriteCache.set(key, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

function getTintedHoianSprite(key, src, time) {
  const img = getHoianSprite(key, src);
  if (!img) return null;
  if (time === 'dawn') return img;
  const cacheKey = `${key}:${time}`;
  const cached = hoianTintCache.get(cacheKey);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const octx = off.getContext('2d');
  if (!octx) return img;
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = 'source-atop';
  if (time === 'night') {
    octx.fillStyle = 'rgba(26, 26, 56, 0.46)';
  } else {
    // warm golden-rose dusk wash
    octx.fillStyle = 'rgba(180, 92, 62, 0.24)';
  }
  octx.fillRect(0, 0, off.width, off.height);
  hoianTintCache.set(cacheKey, off);
  return off;
}

const HOIAN_HOUSE_DEFS = [
  {
    key: 'merchant',
    src: 'assets/vietnam/hoian-house-merchant.png',
    w: 176,
    h: 100,
    glows: [
      { rx: 0.36, ry: 0.46, r: 16 },
      { rx: 0.50, ry: 0.46, r: 17 },
      { rx: 0.64, ry: 0.46, r: 16 },
      { rx: 0.50, ry: 0.72, r: 24 },
    ],
  },
  {
    key: 'shophouse',
    src: 'assets/vietnam/hoian-house-shophouse.png',
    w: 120,
    h: 146,
    glows: [
      { rx: 0.30, ry: 0.39, r: 16 },
      { rx: 0.69, ry: 0.39, r: 16 },
      { rx: 0.50, ry: 0.80, r: 24 },
    ],
  },
  {
    key: 'tube',
    src: 'assets/vietnam/hoian-house-tube.png',
    w: 102,
    h: 174,
    glows: [
      { rx: 0.20, ry: 0.68, r: 12 },
      { rx: 0.50, ry: 0.68, r: 12 },
      { rx: 0.80, ry: 0.68, r: 12 },
      { rx: 0.68, ry: 0.80, r: 20 },
    ],
  },
];

const HOIAN_STREET_PATTERN = [
  { type: 0, dx: 0 },
  { type: 1, dx: 178 },
  { type: 2, dx: 300 },
  { type: 0, dx: 404 },
  // gap for Chùa Cầu focal view
  { type: 1, dx: 636 },
  { type: 2, dx: 758 },
  { type: 0, dx: 862 },
  { type: 1, dx: 1040 },
  { type: 2, dx: 1162 },
];
const HOIAN_SPAN = 1272;

function drawHalongBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, _worldWidth, _sunX, _sunY, _theme, weather = 'clear', reducedMotion = false) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const horizonY = baseGroundY - 94;
  const wp = getWeatherProfile(weather, time, elapsed, reducedMotion);

  // Emerald sea expanse
  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, baseGroundY + 26);
  if (isNight) {
    seaGrad.addColorStop(0, '#163142');
    seaGrad.addColorStop(0.55, '#0f2836');
    seaGrad.addColorStop(1, '#091b26');
  } else if (isSunset) {
    seaGrad.addColorStop(0, '#d88878');
    seaGrad.addColorStop(0.45, '#5b727d');
    seaGrad.addColorStop(1, '#2d4d58');
  } else {
    seaGrad.addColorStop(0, '#8ad2cc');
    seaGrad.addColorStop(0.5, '#4da3a1');
    seaGrad.addColorStop(1, '#2b7779');
  }
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizonY, vw, baseGroundY - horizonY + 34);

  // Soft sunlit shimmer strip on water
  const shimmerX = vw * (isNight ? 0.82 : isSunset ? 0.78 : 0.84);
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sy = horizonY + 12 + i * 13;
    const sw = 44 + i * 18 + Math.sin(elapsed * 1.4 + i) * 14;
    ctx.fillStyle = isNight
      ? `rgba(214,236,255,${0.12 - i * 0.012})`
      : isSunset
        ? `rgba(255,204,136,${0.26 - i * 0.025})`
        : `rgba(244,255,250,${0.24 - i * 0.022})`;
    ctx.beginPath();
    ctx.roundRect(shimmerX - sw * 0.5, sy, sw, 2.8, 2);
    ctx.fill();
  }
  ctx.restore();

  // Flat procedural karst/rock polygons removed; painted ridge art provides the scenery.

  // Traditional wooden junk boats with ribbed terracotta sails gliding on the bay
  const boats = [
    { x: 320, y: horizonY + 46, scale: 1.0, speed: 9 },
  ];
  boats.forEach((b, idx) => {
    const bx = mod(b.x + elapsed * b.speed * (wp.isWindy ? 1.55 : wp.isMist ? 0.7 : 1) - camX * 0.18, vw + 260) - 130;
    const by = b.y + Math.sin(elapsed * (1.6 * wp.boatRock) + idx * 2.1) * (2.4 * wp.boatRock * wp.motionMult);
    const tilt = Math.sin(elapsed * (1.4 * wp.boatRock) + idx * 1.3) * 0.045 * wp.boatRock * wp.motionMult;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tilt);
    ctx.scale(b.speed < 0 ? -b.scale : b.scale, b.scale);
    // Hull
    ctx.fillStyle = isNight ? '#2a2222' : '#5e3c2c';
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.lineTo(28, -2);
    ctx.lineTo(18, 9);
    ctx.lineTo(-18, 9);
    ctx.closePath();
    ctx.fill();
    // Warm cabin lantern dot at sunset/night
    if (isNight || isSunset) {
      ctx.fillStyle = 'rgba(255,214,126,0.88)';
      ctx.beginPath();
      ctx.arc(0, -5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ribbed terracotta junk sails
    const sailCol = isNight ? '#6e3a32' : isSunset ? '#c96244' : '#be5d3f';
    ctx.fillStyle = sailCol;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-8, -42);
    ctx.quadraticCurveTo(14, -36, 16, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(-20, -28);
    ctx.quadraticCurveTo(-8, -24, -6, -5);
    ctx.closePath();
    ctx.fill();
    // Sail battens
    ctx.strokeStyle = isNight ? 'rgba(30,18,18,0.45)' : 'rgba(90,34,20,0.34)';
    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
      const ry = -4 - r * 7.5;
      ctx.beginPath();
      ctx.moveTo(-8, ry);
      ctx.lineTo(14 - r * 1.4, ry - 1.5);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Weather-reactive emerald bay waves, raindrop ripples & sea mist
  drawWaterWeatherFX(ctx, {
    vw,
    topY: horizonY + 4,
    bottomY: baseGroundY + 2,
    elapsed,
    weather,
    time,
    isNight,
    waterKind: 'bay',
    reducedMotion,
  });

  // Gentle layered wave crests near shore (amplified in rain & wind)
  ctx.save();
  ctx.fillStyle = isNight ? 'rgba(24,62,80,0.46)' : isSunset ? 'rgba(138,108,118,0.34)' : 'rgba(138,218,210,0.38)';
  ctx.beginPath();
  ctx.moveTo(0, baseGroundY + 26);
  const waveAmp = 4 * (wp.isWindy ? 1.85 : wp.isRain ? 1.45 : wp.isMist ? 0.6 : 1) * wp.motionMult;
  for (let x = 0; x <= vw + 28; x += 28) {
    const wx = x + camX * 0.24;
    const wy = baseGroundY - 14 + Math.sin(wx * 0.018 + elapsed * (1.3 * wp.waterChop)) * waveAmp;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(vw, baseGroundY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Seabirds gliding near karsts (sheltered during rain)
  if (!wp.isRain) {
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(202,226,242,0.48)' : 'rgba(255,252,246,0.82)';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const gx = mod(160 + i * 240 + elapsed * (16 + i * 3), vw + 160) - 80;
      const gy = horizonY - 46 - (i % 3) * 18 + Math.sin(elapsed * 1.8 + i * 1.5) * 6;
      const wing = Math.sin(elapsed * 4.2 + i) * 3.8;
      ctx.beginPath();
      ctx.moveTo(gx - 7, gy - wing);
      ctx.quadraticCurveTo(gx - 3, gy - 2.5, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 2.5, gx + 7, gy - wing);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHoianBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, _worldWidth, _sunX, _sunY, _theme, weather = 'clear', reducedMotion = false) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const riverY = baseGroundY - 66;
  const wp = getWeatherProfile(weather, time, elapsed, reducedMotion);

  // Thu Bồn River reflecting heritage town lights
  const riverGrad = ctx.createLinearGradient(0, riverY, 0, baseGroundY + 26);
  if (isNight) {
    riverGrad.addColorStop(0, '#1e2038');
    riverGrad.addColorStop(1, '#121526');
  } else if (isSunset) {
    riverGrad.addColorStop(0, '#c87e62');
    riverGrad.addColorStop(1, '#5e4350');
  } else {
    riverGrad.addColorStop(0, '#8cc2c6');
    riverGrad.addColorStop(1, '#4f8892');
  }
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, riverY, vw, baseGroundY - riverY + 34);

  // Distant heritage ochre shophouse skyline (0.14x parallax) using 2D illustrated Hoi An houses
  // Subtle stone embankment ledge along the Thu Bồn riverfront
  ctx.fillStyle = isNight ? '#24202c' : isSunset ? '#734f46' : '#8d7564';
  ctx.fillRect(0, riverY - 2, vw, 6);

  // Painted town art supplies the houses; procedural sprites only as a fallback (disabled).
  const drawProceduralTown = false;
  for (let i = 0; drawProceduralTown && i < HOIAN_STREET_PATTERN.length; i++) {
    const slot = HOIAN_STREET_PATTERN[i];
    const def = HOIAN_HOUSE_DEFS[slot.type];
    const hx = mod(slot.dx - camX * 0.14, HOIAN_SPAN) - 180;
    if (hx < -def.w - 40 || hx > vw + 40) continue;
    const hy = riverY - def.h + 3;
    const sprite = getTintedHoianSprite(def.key, def.src, time);

    ctx.save();
    if (sprite) {
      ctx.drawImage(sprite, hx, hy, def.w, def.h);
      if (isNight || isSunset) {
        const strength = isNight ? 0.42 : 0.24;
        const glow = getSoftGlowCanvas('hoian-warm', 'rgba(255, 206, 122, 1)', 'rgba(255, 192, 96, 0)');
        ctx.globalAlpha = strength;
        for (let gIdx = 0; gIdx < def.glows.length; gIdx++) {
          const gl = def.glows[gIdx];
          const gx = hx + def.w * gl.rx;
          const gy = hy + def.h * gl.ry;
          ctx.drawImage(glow, gx - gl.r, gy - gl.r, gl.r * 2, gl.r * 2);
        }
        ctx.globalAlpha = 1;
      }
    } else {
      // Minimal placeholder while image decodes
      const housePalette = isNight ? ['#3d3228', '#332922'] : ['#e8c46a', '#dfb85c'];
      ctx.fillStyle = housePalette[i % housePalette.length];
      ctx.fillRect(hx, hy + 20, def.w, def.h - 20);
      const lantern = getHoianLantern();
      if (lantern) ctx.drawImage(lantern, hx + def.w * 0.5 - 4, hy + 24, 8, 12);
    }
    ctx.restore();
  }

  // Soft reflected shimmer of the old town lights on Thu Bồn River
  if (isNight || isSunset) {
    const shimmerGlow = getSoftGlowCanvas('hoian-warm', 'rgba(255, 206, 122, 1)', 'rgba(255, 192, 96, 0)');
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = prevAlpha * (isNight ? 0.18 : 0.24);
    for (let i = 0; i < 10; i++) {
      const rx = mod(i * 134 - camX * 0.14 + Math.sin(elapsed * 0.9 + i) * 6, HOIAN_SPAN) - 120;
      if (rx < -60 || rx > vw + 60) continue;
      ctx.drawImage(shimmerGlow, rx - 28, riverY + 4, 56, 20);
    }
    ctx.globalAlpha = prevAlpha;
  }

  // Iconic Chùa Cầu (Japanese Covered Bridge) arching over the river
  const bcX = mod(560 - camX * 0.18, HOIAN_SPAN) - 160;
  const bridgeSprite = getTintedHoianSprite('chua-cau', 'assets/vietnam/hoian-chua-cau.png', time);
  const bw = 224;
  const bh = 99;
  if (drawProceduralTown && bcX > -bw && bcX < vw + bw) {
    ctx.save();
    if (bridgeSprite) {
      const bx = bcX - bw * 0.5;
      const by = riverY - bh + 22;
      ctx.drawImage(bridgeSprite, bx, by, bw, bh);
      if (isNight || isSunset) {
        const s = isNight ? 0.36 : 0.22;
        const glow = getSoftGlowCanvas('hoian-warm', 'rgba(255, 206, 122, 1)', 'rgba(255, 192, 96, 0)');
        ctx.globalAlpha = s;
        for (const rx of [0.22, 0.32, 0.42, 0.58, 0.68, 0.78]) {
          const gx = bx + bw * rx;
          const gy = by + bh * 0.54;
          ctx.drawImage(glow, gx - 14, gy - 14, 28, 28);
        }
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.translate(bcX, riverY + 6);
      ctx.fillStyle = isNight ? '#58292c' : '#bd5242';
      ctx.fillRect(-68, -28, 136, 22);
    }
    ctx.restore();
  }

  // Weather-reactive river ripples, raindrop splash rings & drifting mist on Thu Bồn River
  drawWaterWeatherFX(ctx, {
    vw,
    topY: riverY + 2,
    bottomY: baseGroundY + 2,
    elapsed,
    weather,
    time,
    isNight,
    waterKind: 'river',
    reducedMotion,
  });

  // Drifting Hoa Đăng (glowing paper river lanterns) on Thu Bồn River
  const lanternCols = ['#ff9f5a', '#ffd166', '#ff7b9c', '#ffbc6b'];
  const lanternGlow = (isNight || isSunset || wp.isRain || wp.isMist)
    ? getSoftGlowCanvas('hoian-lantern', 'rgba(255, 198, 102, 1)', 'rgba(255, 198, 102, 0)')
    : null;
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < 8; i++) {
    const speedMult = wp.isWindy ? 1.7 : wp.isRain ? 1.3 : 1;
    const fx = mod(i * 190 + elapsed * (10 + (i % 3) * 2) * speedMult - camX * 0.24, vw + 160) - 80;
    const bobAmp = 2 * wp.boatRock * wp.motionMult;
    const fy = riverY + 22 + (i % 3) * 14 + Math.sin(elapsed * (1.4 * wp.waterChop) + i) * bobAmp;
    if (lanternGlow) {
      ctx.globalAlpha = prevAlpha * 0.58;
      ctx.drawImage(lanternGlow, fx - 18, fy - 18, 36, 36);
      ctx.globalAlpha = prevAlpha;
    }
    ctx.fillStyle = lanternCols[i % lanternCols.length];
    ctx.beginPath();
    ctx.ellipse(fx, fy, 5.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,214,0.92)';
    ctx.beginPath();
    ctx.arc(fx, fy - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHanoiBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, _worldWidth, _sunX, _sunY, _theme, weather = 'clear', reducedMotion = false) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const lakeY = baseGroundY - 68;

  // Calm Hoan Kiem Lake emerald water
  const lakeGrad = ctx.createLinearGradient(0, lakeY - 40, 0, baseGroundY + 26);
  lakeGrad.addColorStop(0, isNight ? 'rgba(24,43,58,0)' : isSunset ? 'rgba(184,130,118,0)' : 'rgba(122,184,168,0)');
  if (isNight) {
    lakeGrad.addColorStop(0.4, '#182b3a');
    lakeGrad.addColorStop(1, '#101f2b');
  } else if (isSunset) {
    lakeGrad.addColorStop(0.4, '#b88276');
    lakeGrad.addColorStop(1, '#4c5e62');
  } else {
    lakeGrad.addColorStop(0.4, '#7ab8a8');
    lakeGrad.addColorStop(1, '#468276');
  }
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, lakeY - 40, vw, baseGroundY - lakeY + 74);

  // Subtle horizontal lake ripples + weather-reactive waves, rain rings & mist
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(182,216,226,0.16)' : 'rgba(255,255,248,0.28)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const rx = mod(i * 220 + elapsed * 6 - camX * 0.16, vw + 160) - 80;
    const ry = lakeY + 14 + (i % 3) * 15;
    ctx.beginPath();
    ctx.moveTo(rx - 28, ry);
    ctx.lineTo(rx + 28, ry);
    ctx.stroke();
  }
  ctx.restore();

  drawWaterWeatherFX(ctx, {
    vw,
    topY: lakeY + 2,
    bottomY: baseGroundY + 2,
    elapsed,
    weather,
    time,
    isNight,
    waterKind: 'lake',
    reducedMotion,
  });

  // Landmarks (Tháp Rùa, Cầu Thê Húc, Chùa Một Cột) come from the painted art.
}

// Sa Pa relies on the painted terraced-valley ridge art; the old flat
// procedural Fansipan/terrace polygons were removed for visual consistency.
function drawSapaBackdrop() {}

export const VIETNAM_BACKDROP_DRAWERS = {
  halong: drawHalongBackdrop,
  hoian: drawHoianBackdrop,
  hanoi: drawHanoiBackdrop,
  sapa: drawSapaBackdrop,
};
