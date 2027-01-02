import { wrappedDelta } from './fxAndIcons.js';
import { drawShadowEllipse } from './assetCache.js';

// Nearby small-town houses, shops, cafes & heritage landmarks seated along the
// ground plane (1.0x parallax) behind characters, signposts, and ledges.
// All artwork is locally bundled original/watercolor imagery.

const TOWN_BUILDINGS = {
  bakery: {
    src: 'assets/town/bakery-cottage.webp',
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
};

// Subtle biome-specific material tinting so shared buildings harmonize seamlessly.
const BIOME_TOWN_TINTS = {
  meadow: '',
  autumn: 'sepia(0.14) saturate(1.06)',
  snow: 'saturate(0.76) brightness(1.04) hue-rotate(6deg)',
  coast: 'brightness(1.05) saturate(0.95)',
  desert: 'sepia(0.28) saturate(1.08) brightness(0.98)',
  hoian: '',
  hanoi: 'saturate(0.88) hue-rotate(-4deg) brightness(0.97)',
  halong: 'saturate(0.92) brightness(1.02)',
  asia: 'sepia(0.12) saturate(0.92)',
  sapa: 'saturate(0.84) brightness(0.95)',
};

// Curated nearby small-town street layouts per biome.
// Buildings are grouped into cozy village pockets with scenic vistas in between.
// `forest` is intentionally omitted (pure uninhabited woodland handled by forestGroves.js).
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
    { key: 'bakery', x: 2425, scale: 0.86 },
    { key: 'hoianTube', x: 2680, scale: 0.96 },
    { key: 'hoianMerchant', x: 3060, scale: 0.95, flip: true },
    { key: 'hoianShophouse', x: 3255, scale: 0.96 },
    { key: 'hoianTube', x: 3415, scale: 0.94 },
  ],
  hanoi: [
    { key: 'hoianTube', x: 150, scale: 0.94 },
    { key: 'hoianShophouse', x: 304, scale: 0.92 },
    { key: 'hoianMerchant', x: 520, scale: 0.94 },
    { key: 'bakery', x: 870, scale: 0.88 },
    { key: 'hoianTube', x: 1055, scale: 0.96, flip: true },
    { key: 'hoianShophouse', x: 2040, scale: 0.92 },
    { key: 'hoianTube', x: 2195, scale: 0.94 },
    { key: 'hoianMerchant', x: 2385, scale: 0.93, flip: true },
    { key: 'hoianShophouse', x: 3110, scale: 0.94 },
    { key: 'hoianTube', x: 3270, scale: 0.93 },
  ],
  meadow: [
    { key: 'bakery', x: 560, scale: 0.92 },
    { key: 'windmill', x: 860, scale: 0.96 },
    { key: 'bakery', x: 2060, scale: 0.88, flip: true },
    { key: 'hoianMerchant', x: 2295, scale: 0.82, tint: 'sepia(0.18) saturate(0.86) brightness(1.02)' },
    { key: 'windmill', x: 3160, scale: 0.9 },
  ],
  autumn: [
    { key: 'bakery', x: 615, scale: 0.92 },
    { key: 'windmill', x: 2020, scale: 0.92 },
    { key: 'bakery', x: 2345, scale: 0.88, flip: true },
    { key: 'hoianMerchant', x: 3140, scale: 0.82, tint: 'sepia(0.24) saturate(0.95) brightness(0.96)' },
  ],
  snow: [
    { key: 'bakery', x: 620, scale: 0.92 },
    { key: 'bakery', x: 1180, scale: 0.84, flip: true },
    { key: 'windmill', x: 2160, scale: 0.86 },
    { key: 'bakery', x: 3090, scale: 0.9 },
  ],
  coast: [
    { key: 'bakery', x: 520, scale: 0.88 },
    { key: 'hoianShophouse', x: 745, scale: 0.84 },
    { key: 'hoianMerchant', x: 2060, scale: 0.86, flip: true },
    { key: 'bakery', x: 2310, scale: 0.84 },
    { key: 'windmill', x: 3180, scale: 0.86 },
  ],
  asia: [
    { key: 'hoianMerchant', x: 520, scale: 0.88 },
    { key: 'hoianTube', x: 710, scale: 0.86 },
    { key: 'hoianMerchant', x: 2090, scale: 0.86, flip: true },
    { key: 'bakery', x: 2330, scale: 0.82 },
  ],
  sapa: [
    { key: 'hoianMerchant', x: 600, scale: 0.84 },
    { key: 'bakery', x: 2140, scale: 0.84, flip: true },
  ],
  halong: [
    { key: 'hoianMerchant', x: 470, scale: 0.86 },
    { key: 'hoianShophouse', x: 765, scale: 0.84 },
    { key: 'hoianMerchant', x: 2150, scale: 0.84, flip: true },
  ],
  desert: [
    { key: 'hoianMerchant', x: 560, scale: 0.86 },
    { key: 'hoianShophouse', x: 2180, scale: 0.82 },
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
  const biomeTint = BIOME_TOWN_TINTS[biome] || '';
  const glowSprite = isNight || isSunset ? getWarmGlowCanvas() : null;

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

    const filter = getTimeFilter(time, item.tint || biomeTint);
    const img = (filter ? cache.getTintedStrip(def.src, filter, 0) : null) || cache.getImage(def.src);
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

    // Gentle warm glowing windows & lanterns during dusk and night
    if (glowSprite && def.glows && def.glows.length > 0) {
      const shimmer = 0.9 + 0.1 * Math.sin(elapsed * 2.2 + i * 1.7);
      const baseGlowAlpha = (isNight ? 0.56 : 0.30) * shimmer;
      ctx.globalAlpha = baseGlowAlpha;
      for (let gIdx = 0; gIdx < def.glows.length; gIdx++) {
        const gl = def.glows[gIdx];
        const gx = -drawW * 0.5 + drawW * gl.rx;
        const gy = -drawH + drawH * gl.ry;
        const gr = gl.r * scale * (isNight ? 1.18 : 0.95);
        ctx.drawImage(glowSprite, gx - gr, gy - gr, gr * 2, gr * 2);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export { TOWN_BUILDINGS, BIOME_TOWN_LAYOUTS, drawTownStreet };
