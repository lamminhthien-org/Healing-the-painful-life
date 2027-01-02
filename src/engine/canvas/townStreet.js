import { wrappedDelta } from './fxAndIcons.js';
import { drawShadowEllipse } from './assetCache.js';
import { composeWeatherFilter, drawEaveRainDrips } from './weatherEffects.js';

// Nearby small-town houses, shops, cafes & heritage landmarks seated along the
// ground plane (1.0x parallax) behind characters, signposts, and ledges.
// All artwork is locally bundled original/watercolor imagery.

const TOWN_BUILDINGS = {
  bakery: {
    src: 'assets/town/bakery-cottage.webp',
    rainSrc: 'assets/town/bakery-cottage-rain.webp',
    w: 222,
    h: 201,
    glows: [
      { rx: 0.27, ry: 0.42, r: 22 },
      { rx: 0.70, ry: 0.41, r: 24 },
      { rx: 0.28, ry: 0.71, r: 30 },
      { rx: 0.43, ry: 0.72, r: 16 },
      { rx: 0.64, ry: 0.72, r: 16 },
      { rx: 0.75, ry: 0.70, r: 24 },
    ],
  },
  windmill: {
    src: 'assets/painted-props/windmill.webp',
    w: 196,
    h: 214,
    glows: [
      { rx: 0.52, ry: 0.61, r: 16 },
      { rx: 0.30, ry: 0.87, r: 18 },
    ],
  },
  hoianMerchant: {
    src: 'assets/vietnam/hoian-house-merchant.png',
    rainSrc: 'assets/vietnam/hoian-house-merchant-rain.webp',
    w: 244,
    h: 138,
    glows: [
      { rx: 0.36, ry: 0.48, r: 20 },
      { rx: 0.50, ry: 0.48, r: 22 },
      { rx: 0.64, ry: 0.48, r: 20 },
      { rx: 0.50, ry: 0.76, r: 34 },
    ],
  },
  hoianShophouse: {
    src: 'assets/vietnam/hoian-house-shophouse.png',
    w: 174,
    h: 212,
    glows: [
      { rx: 0.29, ry: 0.36, r: 20 },
      { rx: 0.71, ry: 0.36, r: 20 },
      { rx: 0.50, ry: 0.80, r: 32 },
    ],
  },
  hoianTube: {
    src: 'assets/vietnam/hoian-house-tube.png',
    w: 136,
    h: 232,
    glows: [
      { rx: 0.20, ry: 0.68, r: 15 },
      { rx: 0.50, ry: 0.68, r: 16 },
      { rx: 0.80, ry: 0.68, r: 15 },
      { rx: 0.68, ry: 0.82, r: 26 },
    ],
  },
  chuaCau: {
    src: 'assets/vietnam/hoian-chua-cau.png',
    w: 290,
    h: 128,
    glows: [
      { rx: 0.24, ry: 0.55, r: 18 },
      { rx: 0.36, ry: 0.55, r: 18 },
      { rx: 0.50, ry: 0.52, r: 20 },
      { rx: 0.64, ry: 0.55, r: 18 },
      { rx: 0.76, ry: 0.55, r: 18 },
    ],
  },
  hanoiShophouse: {
    src: 'assets/vietnam/hanoi-shophouse.webp',
    w: 132,
    h: 248,
    glows: [
      { rx: 0.42, ry: 0.80, r: 28 },
      { rx: 0.34, ry: 0.48, r: 16 },
      { rx: 0.66, ry: 0.28, r: 14 },
    ],
  },
  meadowCottage: {
    src: 'assets/town/meadow-cottage.webp',
    w: 244,
    h: 170,
    glows: [
      { rx: 0.30, ry: 0.45, r: 18 },
      { rx: 0.72, ry: 0.44, r: 18 },
      { rx: 0.30, ry: 0.68, r: 26 },
      { rx: 0.72, ry: 0.68, r: 26 },
    ],
  },
};

// Subtle biome-specific material tinting so shared buildings harmonize seamlessly.
const BIOME_TOWN_TINTS = {
  meadow: '',
  autumn: 'sepia(0.16) saturate(1.08)',
  snow: 'saturate(0.68) brightness(1.08) hue-rotate(8deg)',
  coast: 'brightness(1.08) saturate(0.84) hue-rotate(4deg)',
  desert: 'sepia(0.28) saturate(1.08) brightness(0.98)',
  hoian: '',
  hanoi: 'saturate(0.92) brightness(0.98)',
  halong: 'saturate(0.92) brightness(1.02)',
  asia: 'sepia(0.12) saturate(0.92)',
  sapa: 'saturate(0.84) brightness(0.95)',
};

// Curated nearby small-town street layouts per biome.
// Hoi An heritage houses appear ONLY in `hoian`.
// Hanoi Old Quarter uses the narrow French-colonial shophouse with weathered facade variations.
// European cottages & windmills appear ONLY in countryside/coastal/winter biomes.
// `forest` (woodland) and biomes awaiting dedicated custom watercolor architecture
// (`asia`, `sapa`, `halong`, `desert`) remain unobstructed by mismatched houses.
const BIOME_TOWN_LAYOUTS = {
  hoian: [
    { key: 'hoianMerchant', x: 100, scale: 0.96 },
    { key: 'hoianShophouse', x: 298, scale: 0.95 },
    { key: 'hoianTube', x: 454, scale: 0.95 },
    { key: 'hoianMerchant', x: 615, scale: 0.94, flip: true },
    { key: 'chuaCau', x: 960, scale: 0.96 },
    { key: 'hoianShophouse', x: 1210, scale: 0.92 },
    { key: 'hoianTube', x: 1835, scale: 0.95, flip: true },
    { key: 'hoianMerchant', x: 2025, scale: 0.98 },
    { key: 'hoianShophouse', x: 2225, scale: 0.94 },
    { key: 'hoianTube', x: 2410, scale: 0.94 },
    { key: 'hoianMerchant', x: 2630, scale: 0.95, flip: true },
    { key: 'hoianMerchant', x: 3060, scale: 0.95, flip: true },
    { key: 'hoianShophouse', x: 3255, scale: 0.96 },
    { key: 'hoianTube', x: 3415, scale: 0.94 },
  ],
  hanoi: [
    { key: 'hanoiShophouse', x: 180, scale: 0.94 },
    { key: 'hanoiShophouse', x: 320, scale: 0.88, flip: true, tint: 'sepia(0.18) saturate(0.86) brightness(0.95)' },
    { key: 'hanoiShophouse', x: 540, scale: 0.92, tint: 'hue-rotate(-4deg) saturate(0.88) brightness(0.99)' },
    { key: 'hanoiShophouse', x: 980, scale: 0.90, flip: true, tint: 'sepia(0.10) saturate(0.95) brightness(0.96)' },
    { key: 'hanoiShophouse', x: 2040, scale: 0.94 },
    { key: 'hanoiShophouse', x: 2180, scale: 0.87, flip: true, tint: 'sepia(0.22) saturate(0.82) brightness(0.94)' },
    { key: 'hanoiShophouse', x: 2390, scale: 0.91, tint: 'saturate(0.90) brightness(0.97)' },
    { key: 'hanoiShophouse', x: 3110, scale: 0.93, flip: true },
    { key: 'hanoiShophouse', x: 3260, scale: 0.88, tint: 'sepia(0.14) saturate(0.88) brightness(0.96)' },
  ],
  meadow: [
    { key: 'bakery', x: 560, scale: 0.92 },
    { key: 'windmill', x: 860, scale: 0.96 },
    { key: 'meadowCottage', x: 2060, scale: 0.94 },
    { key: 'bakery', x: 2340, scale: 0.88, flip: true },
    { key: 'meadowCottage', x: 2920, scale: 0.88, flip: true },
    { key: 'windmill', x: 3180, scale: 0.90 },
  ],
  autumn: [
    { key: 'meadowCottage', x: 580, scale: 0.92, tint: 'sepia(0.22) saturate(1.12) brightness(0.96)' },
    { key: 'bakery', x: 860, scale: 0.90, flip: true },
    { key: 'windmill', x: 2020, scale: 0.92 },
    { key: 'meadowCottage', x: 2345, scale: 0.90, flip: true, tint: 'sepia(0.26) saturate(1.06) brightness(0.94)' },
    { key: 'bakery', x: 3140, scale: 0.88 },
  ],
  snow: [
    { key: 'meadowCottage', x: 600, scale: 0.92, tint: 'saturate(0.60) brightness(1.10) hue-rotate(12deg)' },
    { key: 'bakery', x: 1180, scale: 0.86, flip: true },
    { key: 'windmill', x: 2160, scale: 0.86 },
    { key: 'meadowCottage', x: 3090, scale: 0.90, flip: true, tint: 'saturate(0.58) brightness(1.12) hue-rotate(10deg)' },
  ],
  coast: [
    { key: 'meadowCottage', x: 190, scale: 0.84, flip: true, tint: 'brightness(1.12) saturate(0.76) hue-rotate(8deg)' },
    { key: 'meadowCottage', x: 540, scale: 0.88, tint: 'brightness(1.12) saturate(0.76) hue-rotate(8deg)' },
    { key: 'windmill', x: 840, scale: 0.86 },
    { key: 'bakery', x: 1480, scale: 0.84, flip: true, tint: 'brightness(1.10) saturate(0.80) hue-rotate(6deg)' },
    { key: 'meadowCottage', x: 2220, scale: 0.86, flip: true, tint: 'brightness(1.10) saturate(0.78) hue-rotate(6deg)' },
    { key: 'bakery', x: 2740, scale: 0.82, tint: 'brightness(1.12) saturate(0.76) hue-rotate(8deg)' },
    { key: 'windmill', x: 3180, scale: 0.88 },
  ],
};

let warmGlowCanvas = null;
function getWarmGlowCanvas() {
  if (warmGlowCanvas) return warmGlowCanvas;
  const off = document.createElement('canvas');
  off.width = 64;
  off.height = 64;
  const octx = off.getContext('2d');
  if (octx) {
    const g = octx.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 224, 150, 1)');
    g.addColorStop(0.45, 'rgba(255, 192, 102, 0.42)');
    g.addColorStop(1, 'rgba(255, 180, 90, 0)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, 64, 64);
  }
  warmGlowCanvas = off;
  return off;
}

function getTimeFilter(time, baseTint) {
  let timePart = '';
  if (time === 'night') timePart = 'brightness(0.50) saturate(0.76) hue-rotate(8deg)';
  else if (time === 'sunset') timePart = 'sepia(0.30) brightness(0.86) saturate(0.96) hue-rotate(-6deg)';
  if (!baseTint) return timePart;
  if (!timePart) return baseTint;
  return `${baseTint} ${timePart}`;
}

function drawTownStreet(ctx, params) {
  const {
    biome,
    time,
    weather = 'clear',
    weatherProfile,
    elapsed,
    vw,
    baseGroundY,
    camX,
    worldWidth,
    anchorX,
    theme,
    getBlockHeightAt,
    cache,
  } = params;

  const layout = BIOME_TOWN_LAYOUTS[biome];
  if (!layout || layout.length === 0) return;

  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const warmWindowBoost = weatherProfile ? weatherProfile.windowWarmBoost : 0;
  const biomeTint = BIOME_TOWN_TINTS[biome] || '';
  const glowSprite = isNight || isSunset || warmWindowBoost > 0.05 ? getWarmGlowCanvas() : null;

  ctx.save();
  for (let i = 0; i < layout.length; i++) {
    const item = layout[i];
    const def = TOWN_BUILDINGS[item.key];
    if (!def) continue;

    const scale = item.scale || 1;
    const drawW = def.w * scale;
    const drawH = def.h * scale;
    const dx = wrappedDelta(item.x, camX, worldWidth);
    const sx = anchorX + dx;
    if (sx + drawW * 0.5 < -80 || sx - drawW * 0.5 > vw + 80) continue;

    const filter = composeWeatherFilter(getTimeFilter(time, item.tint || biomeTint), weather, 'building');
    const useRainSprite = weather === 'rain' && def.rainSrc;
    const activeSrc = (useRainSprite && cache.getImage(def.rainSrc)) ? def.rainSrc : def.src;
    const img = (filter ? cache.getTintedStrip(activeSrc, filter, 0) : null) || cache.getImage(activeSrc);
    if (!img) continue;

    const groundY = getBlockHeightAt(item.x, biome);
    // Slightly embed into the terrain curve so sloped hillsides never expose a floating corner.
    const bottomY = baseGroundY - groundY + 10;

    // Soft grounding ambient occlusion shadow directly beneath the foundation
    drawShadowEllipse(ctx, sx, bottomY - 2, drawW * 0.44, 7.5, theme.ao, isNight ? 0.65 : 0.72);

    ctx.save();
    ctx.translate(sx, bottomY);
    if (item.flip) ctx.scale(-1, 1);
    ctx.globalAlpha = isNight ? 0.94 : 0.98;
    ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);

    // Gentle warm glowing windows & lanterns during dusk, night, rain & mist
    if (glowSprite && def.glows && def.glows.length > 0) {
      const shimmer = 0.9 + 0.1 * Math.sin(elapsed * 2.2 + i * 1.7);
      const baseGlowAlpha = ((isNight ? 0.56 : isSunset ? 0.30 : 0.08) + warmWindowBoost) * shimmer;
      ctx.globalAlpha = Math.min(0.76, baseGlowAlpha);
      for (let gIdx = 0; gIdx < def.glows.length; gIdx++) {
        const gl = def.glows[gIdx];
        const gx = -drawW * 0.5 + drawW * gl.rx;
        const gy = -drawH + drawH * gl.ry;
        const gr = gl.r * scale * (isNight ? 1.18 : 1.0);
        ctx.drawImage(glowSprite, gx - gr, gy - gr, gr * 2, gr * 2);
      }
    }
    ctx.restore();

    if (weatherProfile && weatherProfile.isRain) {
      drawEaveRainDrips(ctx, sx, bottomY, drawW, drawH, i + 1, elapsed, weatherProfile, isNight);
    }
  }
  ctx.restore();
}

export { TOWN_BUILDINGS, BIOME_TOWN_LAYOUTS, drawTownStreet };
