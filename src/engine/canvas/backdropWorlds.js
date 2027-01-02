import { mod } from './fxAndIcons.js';
import { withAssetVersion } from '../../lib/cacheReset.js';

// Artwork is loaded once and reused as scrolling, time-tinted offscreen image layers.
const images = new Map();
const tintedCache = new Map();

function getImage(name) {
  if (typeof Image === 'undefined') return null;
  if (!images.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = withAssetVersion(`assets/backdrops/world-sprites/${name}.png`);
    images.set(name, image);
  }
  const image = images.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function getTimeFilter(time) {
  if (time === 'night') return 'brightness(0.42) saturate(0.65)';
  if (time === 'sunset') return 'sepia(0.35) brightness(0.8) saturate(0.85)';
  return 'brightness(0.86) saturate(0.8)';
}

function getTintedImage(name, time, crop) {
  const key = `${name}|${time}`;
  if (tintedCache.has(key)) return tintedCache.get(key);
  const image = getImage(name);
  if (!image) return null;
  const sx = crop ? crop.sx : 0;
  const sy = crop ? crop.sy : 0;
  const sw = crop ? crop.sw : image.naturalWidth;
  const sh = crop ? crop.sh : image.naturalHeight;
  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const octx = off.getContext('2d');
  octx.filter = getTimeFilter(time);
  octx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
  octx.filter = 'none';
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

function drawCoastBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const sea = getTintedImage('sea', time, { sx: 0, sy: 640, sw: 1920, sh: 440 });
  if (sea) {
    const width = 676;
    const start = -mod(camX * 0.1 + elapsed * 2, width);
    for (let x = start; x < vw; x += width) {
      ctx.drawImage(sea, x, baseGroundY - 143, width, 155);
    }
  }
  const x = mod(800 - camX * 0.13, 1600) - 150;
  paint(ctx, 'lighthouse', time, x, baseGroundY - 46, 150, 180);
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
