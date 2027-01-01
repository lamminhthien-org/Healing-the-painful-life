function mod(n, m) {
  return ((n % m) + m) % m;
}

function wrappedDelta(worldX, camX, worldWidth) {
  let d = mod(worldX - camX, worldWidth);
  if (d > worldWidth * 0.5) d -= worldWidth;
  return d;
}

const signIconNames = {
  meadow: 'leaf', desert: 'sun', snow: 'snowflake', autumn: 'leaf', forest: 'tree-pine',
  coast: 'wind', asia: 'flower-2', storm: 'cloud-lightning', ruins: 'landmark', gale: 'mountain',
  halong: 'mountain', hoian: 'house', hanoi: 'landmark', sapa: 'mountain',
};
const iconImages = new Map();
function iconImage(name) {
  if (!iconImages.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = `assets/canvas-icons/${name}.svg`;
    iconImages.set(name, image);
  }
  const image = iconImages.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function drawEmotionFx(ctx, emotion, elapsed, isNight) {
  const names = { happy: 'sparkles', sad: 'droplets', crying: 'droplets', angry: 'cloud-lightning' };
  const name = names[emotion];
  if (!name) return;
  const image = iconImage(name);
  if (!image) return;
  const size = emotion === 'happy' ? 19 : 17;
  ctx.save();
  ctx.globalAlpha = 0.7 + 0.2 * Math.sin(elapsed * 2);
  ctx.filter = isNight ? 'invert(0.86)' : 'invert(0.35) sepia(0.5)';
  ctx.drawImage(image, 22, -126 + Math.sin(elapsed * 1.5) * 3, size, size);
  ctx.restore();
}

function drawSignIcon(ctx, biome, cx, cy, isNight) {
  const image = iconImage(signIconNames[biome] || 'leaf');
  if (!image) return;
  ctx.save();
  ctx.globalAlpha = isNight ? 0.65 : 0.75;
  ctx.filter = 'invert(0.28) sepia(0.7) saturate(0.7)';
  ctx.drawImage(image, cx - 7, cy - 7, 14, 14);
  ctx.restore();
}

export { mod, wrappedDelta, drawEmotionFx, drawSignIcon };
