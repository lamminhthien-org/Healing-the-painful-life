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
  if (image) ctx.drawImage(image, x, bottom - height, width, height);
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
    paint(ctx, 'lighthouse', x, baseGroundY - 46, 165, 165);
  });
}

function drawAsiaBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY - 5, 760, 300, camX * 0.1);
    const x = mod(750 - camX * 0.2, 1450) - 120;
    paint(ctx, 'torii', x, baseGroundY - 5, 125, 98);
  });
}

function drawStormBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 740, 310, camX * 0.12);
    for (let x = -mod(camX * 0.3, 300) - 100; x < vw; x += 300) {
      paint(ctx, 'treeDead', x, baseGroundY + 5, 100, 145);
    }
  });
}

function drawRuinsBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 800, 280, camX * 0.1);
    for (let x = -mod(camX * 0.24, 520) - 120; x < vw; x += 520) {
      paint(ctx, 'castleSmall', x, baseGroundY + 5, 150, 118);
    }
  });
}

function drawGaleBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  withTime(ctx, time, () => {
    tile(ctx, 'mountains', vw, baseGroundY + 10, 720, 320, camX * 0.14);
    for (let x = -mod(camX * 0.27, 270) - 100; x < vw; x += 270) {
      paint(ctx, 'treePineSnow', x, baseGroundY + 5, 65, 150);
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
