import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';

const natureImages = new Map();
const tintedCache = new Map();
const MAX_TINTED_ENTRIES = 36;

function getTintedCanvas(name, image, filter) {
  if (!image) return null;
  if (!filter) return image;
  const key = `${name}|${filter}`;
  if (tintedCache.has(key)) return tintedCache.get(key);
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  octx.filter = filter;
  octx.drawImage(image, 0, 0, w, h);
  octx.filter = 'none';
  if (tintedCache.size >= MAX_TINTED_ENTRIES) {
    const oldestKey = tintedCache.keys().next().value;
    if (oldestKey !== undefined) tintedCache.delete(oldestKey);
  }
  tintedCache.set(key, off);
  return off;
}

function getNatureImage(name) {
  if (typeof Image === 'undefined') return null;
  if (!natureImages.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = withAssetVersion(name === 'windmill' || name === 'palm'
      ? `assets/painted-props/${name}.webp`
      : `assets/backdrops/nature/${name}${name === 'sheep' ? '.svg' : '.png'}`);
    natureImages.set(name, image);
  }
  const image = natureImages.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function drawNatureSprite(ctx, name, x, bottom, width, height, time, alpha = 1) {
  const raw = getNatureImage(name);
  if (!raw) return;
  const filter = time === 'night' ? 'brightness(0.45) saturate(0.7)' : time === 'sunset' ? 'sepia(0.35) brightness(0.8)' : '';
  const image = getTintedCanvas(name, raw, filter);
  if (!image) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // Fit artwork into its visual footprint without stretching the original art.
  const imgW = image.naturalWidth || image.width;
  const imgH = image.naturalHeight || image.height;
  const scale = Math.min(width / imgW, height / imgH);
  const drawWidth = imgW * scale;
  const drawHeight = imgH * scale;
  ctx.drawImage(image, x - drawWidth / 2, bottom - drawHeight, drawWidth, drawHeight);
  ctx.restore();
}


function drawMeadowBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  // Windmill and grazing sheep are now painted into meadow-village.png.
  // Keep only the subtle hopping rabbit in the foreground meadow.
  const rt = (elapsed * 0.85) % 11.5;
  if (rt < 6.5) {
    const x = mod(320 - camX * 0.22 + rt / 6.5 * 260, vw + 160) - 80;
    drawNatureSprite(ctx, 'rabbit', x, baseGroundY - 26 - Math.abs(Math.sin(rt * 3.4 * Math.PI)) * 6, 18, 22, time, 0.7);
  }
}

function drawDesertBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  // Palm silhouettes retain the oasis landmark; the pool is omitted until a
  // suitable transparent water asset is available.
  const oasisX = mod(760 - camX * 0.16, 1500) - 180;
  for (let i = 0; i < 3; i++) {
    const size = 60 + (i % 2) * 20;
    drawNatureSprite(ctx, 'palm', oasisX + (i - 1) * 42, baseGroundY - 22 - (i % 2) * 8, size * 0.85, size, time, 0.7);
  }
  const caravan = mod(-camX * 0.08 + elapsed * 7.5, vw + 420) - 210;
  for (let i = 0; i < 3; i++) {
    const size = 30 - i * 2;
    drawNatureSprite(ctx, 'camel', caravan - i * 28, baseGroundY - 48 + Math.sin(elapsed * 2.2 + i) * 0.6, size * 1.25, size, time, 0.65);
  }
}

function drawSnowBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  // Nearby alpine cottages are now rendered by townStreet.js using painted watercolor art.
  const ht = (elapsed * 0.9 + 3) % 12;
  if (ht < 6) {
    const x = mod(120 - camX * 0.24 + ht / 6 * 280, vw + 160) - 80;
    drawNatureSprite(ctx, 'rabbit', x, baseGroundY - 12 - Math.abs(Math.sin(ht * 3.6 * Math.PI)) * 6, 18, 22, time, 0.75);
  }
}

function drawAutumnBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  // Cottage is now painted into autumn-village.png; keep the gentle deer accent.
  const deerX = mod(300 - camX * 0.21, 1400) - 140;
  if (deerX > -100 && deerX < vw + 100) {
    drawNatureSprite(ctx, 'deer', deerX, baseGroundY - 28, 38, 42, time, 0.72);
  }
}

// Detailed tree sprites are loaded once and composited in two scrolling depth layers.
const forestImages = new Map();
function getForestImage(name) {
  if (typeof Image === 'undefined') return null;
  if (!forestImages.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = withAssetVersion(name === 'pine' ? 'assets/painted-props/pine-vinish.webp' : 'assets/painted-props/oak.webp');
    forestImages.set(name, image);
  }
  const image = forestImages.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function drawForestBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const rawPine = getForestImage('pine');
  const rawTree = getForestImage('tree');
  if (!rawPine || !rawTree) return;

  // Soft distant silhouette ridge line only; dense intertwined grove clusters with
  // vista clearings are drawn by forestGroves.js so distant scenery stays visible.
  const filter = time === 'night'
    ? 'brightness(0.38) saturate(0.55)'
    : time === 'sunset'
      ? 'brightness(0.62) sepia(0.32) saturate(0.72)'
      : 'brightness(0.82) saturate(0.62)';
  const pine = getTintedCanvas('forest-pine', rawPine, filter);
  const tree = getTintedCanvas('forest-tree', rawTree, filter);
  if (!pine || !tree) return;

  const spacing = 190;
  const speed = 0.12;
  const baseHeight = 96;
  const bottom = baseGroundY - 52;
  ctx.save();
  ctx.globalAlpha = 0.34;
  const scroll = camX * speed;
  const first = Math.floor(scroll / spacing) - 1;
  const last = Math.ceil((scroll + vw) / spacing) + 1;
  for (let i = first; i <= last; i++) {
    if (mod(i, 3) === 1) continue; // Keep soft horizon openings
    const x = i * spacing - scroll;
    const image = mod(i, 4) === 2 ? tree : pine;
    const imgW = image.naturalWidth || image.width;
    const imgH = image.naturalHeight || image.height;
    const height = baseHeight * [0.84, 1, 0.92, 1.06, 0.88][mod(i, 5)];
    const width = height * imgW / imgH;
    ctx.drawImage(image, x - width * 0.5, bottom - height, width, height);
  }
  ctx.restore();
}


const NATURE_BACKDROP_DRAWERS = {
  meadow: drawMeadowBackdrop,
  desert: drawDesertBackdrop,
  snow: drawSnowBackdrop,
  autumn: drawAutumnBackdrop,
  forest: drawForestBackdrop,
};

export {
  drawMeadowBackdrop,
  drawDesertBackdrop,
  drawSnowBackdrop,
  drawAutumnBackdrop,
  drawForestBackdrop,
  NATURE_BACKDROP_DRAWERS,
};
