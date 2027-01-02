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
  coast: 'wind', asia: 'flower-2',
  halong: 'mountain', hoian: 'house', hanoi: 'landmark', sapa: 'mountain',
};
import { withAssetVersion } from '../../lib/cacheReset.js';

const iconImages = new Map();
const tintedIconCache = new Map();
const ICON_CANVAS_SIZE = 32;

function iconImage(name) {
  if (!iconImages.has(name)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = withAssetVersion(`assets/canvas-icons/${name}.svg`);
    iconImages.set(name, image);
  }
  const image = iconImages.get(name);
  return image.complete && image.naturalWidth ? image : null;
}

function getTintedIcon(name, filter) {
  const key = `${name}|${filter}`;
  if (tintedIconCache.has(key)) return tintedIconCache.get(key);
  const image = iconImage(name);
  if (!image) return null;
  const off = document.createElement('canvas');
  off.width = ICON_CANVAS_SIZE;
  off.height = ICON_CANVAS_SIZE;
  const octx = off.getContext('2d');
  if (filter) octx.filter = filter;
  octx.drawImage(image, 0, 0, ICON_CANVAS_SIZE, ICON_CANVAS_SIZE);
  octx.filter = 'none';
  tintedIconCache.set(key, off);
  return off;
}

function drawEmotionFx(ctx, emotion, elapsed, isNight) {
  const names = { happy: 'sparkles', sad: 'droplets', crying: 'droplets', angry: 'cloud-lightning' };
  const name = names[emotion];
  if (!name) return;
  const filter = isNight ? 'invert(0.86)' : 'invert(0.35) sepia(0.5)';
  const icon = getTintedIcon(name, filter);
  if (!icon) return;
  const size = emotion === 'happy' ? 19 : 17;
  ctx.save();
  const baseAlpha = emotion === 'angry' ? 0.48 : 0.7;
  const pulseAmp = emotion === 'angry' ? 0.1 : 0.2;
  ctx.globalAlpha = baseAlpha + pulseAmp * Math.sin(elapsed * 2);
  ctx.drawImage(icon, 22, -126 + Math.sin(elapsed * 1.5) * 3, size, size);
  ctx.restore();
}

function drawSignIcon(ctx, biome, cx, cy, isNight) {
  const icon = getTintedIcon(signIconNames[biome] || 'leaf', 'invert(0.28) sepia(0.7) saturate(0.7)');
  if (!icon) return;
  ctx.save();
  ctx.globalAlpha = isNight ? 0.65 : 0.75;
  ctx.drawImage(icon, cx - 7, cy - 7, 14, 14);
  ctx.restore();
}

export { mod, wrappedDelta, drawEmotionFx, drawSignIcon };
