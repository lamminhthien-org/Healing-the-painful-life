import { mod } from './fxAndIcons.js';

// Artwork is loaded once and reused as scrolling, time-tinted image layers.
const images = new Map();
function getImage(name) {
  if (typeof Image === 'undefined') return null;
  if (!images.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = `assets/backdrops/world-sprites/${name}.png`;
    images.set(name, image);
  }
  const image = images.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function paint(ctx, name, x, bottom, width, height) {
  const image = getImage(name);
  if (!image) return;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, bottom - drawHeight, drawWidth, drawHeight);
}

function tile(ctx, name, vw, bottom, width, height, offset) {
  const image = getImage(name);
  if (!image) return;
  const start = -mod(offset, width);
  for (let x = start; x < vw; x += width) {
    ctx.drawImage(image, x, bottom - height, width, height);
  }
}

function withTime(ctx, time, render) {
  ctx.save();
  ctx.filter = time === 'night' ? 'brightness(0.42) saturate(0.65)' : time === 'sunset' ? 'sepia(0.35) brightness(0.8) saturate(0.85)' : 'brightness(0.86) saturate(0.8)';
  render();
  ctx.restore();
}

function drawCoastBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    const sea = getImage('sea');
    if (sea) {
      const width = 676;
      const start = -mod(camX * 0.1 + elapsed * 2, width);
      for (let x = start; x < vw; x += width) {
        ctx.drawImage(sea, 0, 640, 1920, 440, x, baseGroundY - 143, width, 155);
      }
    }
    const x = mod(800 - camX * 0.13, 1600) - 150;
    paint(ctx, 'lighthouse', x, baseGroundY - 46, 150, 180);
  });
}

function drawAsiaBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY - 5, 760, 300, camX * 0.1);
    const x = mod(750 - camX * 0.2, 1450) - 120;
    paint(ctx, 'torii', x, baseGroundY - 5, 150, 117);
  });
}

const WORLD_BACKDROP_DRAWERS = {
  coast: drawCoastBackdrop,
  asia: drawAsiaBackdrop,
};

export { drawCoastBackdrop, drawAsiaBackdrop, WORLD_BACKDROP_DRAWERS };
