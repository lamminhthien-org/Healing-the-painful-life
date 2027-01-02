import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';
import { composeWeatherFilter } from './weatherEffects.js';

// Fade the lower edge into the existing scenery instead of exposing a hard seam.
const softenedRidges = new WeakMap();
function softenRidgeBottom(image, fadeStart = 0.72) {
  const cached = softenedRidges.get(image);
  if (cached && cached.fadeStart === fadeStart) return cached.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const layer = canvas.getContext('2d');
  layer.drawImage(image, 0, 0);
  layer.globalCompositeOperation = 'destination-in';
  const mask = layer.createLinearGradient(0, canvas.height * fadeStart, 0, canvas.height);
  mask.addColorStop(0, 'rgba(0,0,0,1)');
  mask.addColorStop(1, 'rgba(0,0,0,0)');
  layer.fillStyle = mask;
  layer.fillRect(0, 0, canvas.width, canvas.height);
  const edges = layer.createLinearGradient(0, 0, canvas.width, 0);
  edges.addColorStop(0, 'rgba(0,0,0,0)');
  edges.addColorStop(0.08, 'rgba(0,0,0,1)');
  edges.addColorStop(0.92, 'rgba(0,0,0,1)');
  edges.addColorStop(1, 'rgba(0,0,0,0)');
  layer.fillStyle = edges;
  layer.fillRect(0, 0, canvas.width, canvas.height);
  softenedRidges.set(image, { fadeStart, canvas });
  return canvas;
}

// Layer existing and generated artwork above the horizon, behind landmarks.
function drawScenicRidges(ctx, { biome, time, weather = 'clear', vw, vh, baseGroundY, camX, cache }) {
  const snowy = biome === 'snow';
  const desert = biome === 'desert';
  const vietnam = ['asia', 'halong', 'hoian', 'hanoi', 'sapa'].includes(biome);
  const biomeArt = {
    halong: 'assets/atmosphere/halong-bay.webp',
    hoian: 'assets/atmosphere/hoian-town.webp',
    hanoi: 'assets/atmosphere/hanoi-lake.webp',
    meadow: 'assets/atmosphere/meadow-village.webp',
    autumn: 'assets/atmosphere/autumn-village.webp',
    forest: 'assets/atmosphere/woodland-village.webp',
    coast: 'assets/atmosphere/coastal-village.webp',
    snow: 'assets/atmosphere/snow-village.webp',
    desert: 'assets/atmosphere/desert-village.webp',
  };
  const src = biomeArt[biome] || (vietnam ? 'assets/atmosphere/vietnam-valley.webp' : 'assets/atmosphere/woodland-village.webp');
  const baseFilter = biome === 'autumn'
    ? (time === 'night' ? 'brightness(0.45) saturate(0.72)' : time === 'sunset' ? 'sepia(0.18) brightness(0.88) saturate(1.06)' : 'saturate(1.04)')
    : snowy
    ? (time === 'night' ? 'brightness(0.45) saturate(0.7)' : time === 'sunset' ? 'sepia(0.25) brightness(0.85)' : 'brightness(0.98)')
    : (time === 'night' ? 'brightness(0.48) saturate(0.65)' : time === 'sunset' ? 'sepia(0.35) brightness(0.82) saturate(0.8)' : 'saturate(0.82)');
  const filter = composeWeatherFilter(baseFilter, weather, 'ridge');
  const image = cache.getTintedStrip(src, filter, 0) || cache.getImage(src);
  if (!image) return;
  const isCoast = biome === 'coast';
  const artwork = softenRidgeBottom(image, isCoast ? 0.90 : 0.72);
  const painted = Boolean(biome === 'halong' || biome === 'hoian' || biome === 'hanoi');
  let height = Math.max(270, Math.min(560, vh * 0.62));
  // Portrait: shrink painted Vietnam art so several landmarks fit in view.
  if (painted && vw < vh) height = Math.max(biome === 'halong' ? 150 : 200, Math.min(height, vw * (biome === 'halong' ? 0.42 : 0.62)));
  const width = height * 3;
  const bottom = baseGroundY - (biome === 'halong' ? 135 : isCoast ? 8 : 35);
  const step = width * 0.92;
  const start = -mod(camX * 0.08, step) - step;
  ctx.save();
  // Distant hazy secondary coastal island layer fills horizon bays with rich depth
  if (isCoast) {
    const farStep = width * 0.85;
    const farStart = -mod(camX * 0.035 + farStep * 0.42, farStep) - farStep;
    const farH = height * 0.86;
    const farW = farH * 3;
    ctx.globalAlpha = time === 'night' ? 0.28 : 0.38;
    for (let x = farStart; x < vw; x += farStep) {
      ctx.drawImage(artwork, x, bottom - farH - 54, farW + 1, farH);
    }
  }
  ctx.globalAlpha = time === 'night' ? (isCoast ? 0.76 : 0.65) : (isCoast ? 0.94 : 0.8);
  for (let x = start; x < vw; x += step) ctx.drawImage(artwork, x, bottom - height, width + 1, height);
  ctx.restore();
}

// A sparse, soft tree line gives land scenes a second, slower parallax plane.
function drawDistantTreeLine(ctx, { biome, time, weather = 'clear', vw, baseGroundY, camX, biomePropAssets, cache }) {
  if (!['meadow', 'snow', 'autumn', 'forest', 'asia', 'sapa'].includes(biome)) return;
  const src = biomePropAssets.farTree[biome];
  const baseFilter = time === 'night' ? 'brightness(0.52) saturate(0.6)' : time === 'sunset' ? 'sepia(0.28) brightness(0.82)' : 'saturate(0.7) brightness(1.08)';
  const filter = composeWeatherFilter(baseFilter, weather, 'tree');
  const image = cache.getTintedStrip(src, filter, 0) || cache.getImage(src);
  if (!image) return;
  const spacing = 155;
  const offset = mod(camX * 0.25, spacing);
  const firstIndex = Math.floor(camX * 0.25 / spacing) - 1;
  ctx.save();
  ctx.globalAlpha = time === 'night' ? 0.28 : 0.34;
  for (let x = -spacing - offset, i = 0; x < vw + spacing; x += spacing, i++) {
    const variant = mod(firstIndex + i, 6);
    const height = 55 + (variant % 3) * 13;
    drawSpriteContain(ctx, image, x, baseGroundY - 14 + (variant % 2) * 8, 65, height);
    drawSpriteContain(ctx, image, x + 49, baseGroundY - 10, 48, height * 0.68);
  }
  ctx.restore();
}

export { drawDistantTreeLine, drawScenicRidges };
