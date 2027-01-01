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

function drawStormBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 740, 310, camX * 0.12);
    const scroll = camX * 0.3;
    for (let i = Math.floor(scroll / 300) - 1; i <= Math.ceil((scroll + vw) / 300); i++) {
      const height = [125, 155, 138, 165][mod(i, 4)];
      paint(ctx, 'treeDead', i * 300 - scroll, baseGroundY + 5, 110, height);
    }
  });
}

function drawRuinsBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 800, 280, camX * 0.1);
    const scroll = camX * 0.24;
    for (let i = Math.floor(scroll / 520) - 1; i <= Math.ceil((scroll + vw) / 520); i++) {
      const size = mod(i, 2) ? 125 : 165;
      paint(ctx, 'castleSmall', i * 520 - scroll, baseGroundY + 5, size, size * 0.8);
    }
  });
}

function drawGaleBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 720, 320, camX * 0.14);
    const scroll = camX * 0.27;
    for (let i = Math.floor(scroll / 270) - 1; i <= Math.ceil((scroll + vw) / 270); i++) {
      const height = [130, 165, 145, 178][mod(i, 4)];
      paint(ctx, 'treePineSnow', i * 270 - scroll, baseGroundY + 5, 80, height);
    }
  });
}

const WORLD_BACKDROP_DRAWERS = {
  coast: drawCoastBackdrop,
  asia: drawAsiaBackdrop,
  storm: drawStormBackdrop,
  ruins: drawRuinsBackdrop,
  gale: drawGaleBackdrop,
};

export { drawCoastBackdrop, drawAsiaBackdrop, drawStormBackdrop, drawRuinsBackdrop, drawGaleBackdrop, WORLD_BACKDROP_DRAWERS };
