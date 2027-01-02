import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';

// Boats sit on the water plane and move gently independently of the camera.
function drawDistantBoats(ctx, { biome, time, vw, baseGroundY, camX, elapsed, cache }) {
  if (!['coast', 'halong', 'hoian'].includes(biome)) return;
  const src = 'assets/atmosphere/sailboat.webp';
  const isCoast = biome === 'coast';
  const filter = isCoast
    ? (time === 'night'
      ? 'brightness(0.45) saturate(0.6) contrast(0.72)'
      : time === 'sunset'
        ? 'sepia(0.55) brightness(1.08) contrast(0.68)'
        : 'sepia(0.22) brightness(1.12) contrast(0.68)')
    : (time === 'night' ? 'brightness(0.55)' : time === 'sunset' ? 'sepia(0.3) brightness(0.85)' : '');
  const image = (filter && cache.getTintedStrip(src, filter, 0)) || cache.getImage(src);
  if (!image) return;
  const count = isCoast ? 4 : 3;
  const span = Math.max(1350, vw + 340);
  ctx.save();
  ctx.globalAlpha = isCoast ? (time === 'night' ? 0.36 : 0.46) : (time === 'night' ? 0.65 : 0.8);
  for (let i = 0; i < count; i++) {
    const x = mod(190 + i * 420 + elapsed * (2.5 + i * 0.9) - camX * (isCoast ? 0.12 + (i % 2) * 0.04 : 0.17), span) - 110;
    const y = baseGroundY - (isCoast ? 76 + (i % 3) * 14 : 57) + (i % 2) * 8 + Math.sin(elapsed * 0.85 + i) * 2.2;
    const sizeScale = isCoast ? 0.72 + (i % 3) * 0.2 : 1;
    drawSpriteContain(ctx, image, x, y, (48 + (i % 2) * 10) * sizeScale, (45 + (i % 2) * 10) * sizeScale);
  }
  ctx.restore();
}

export { drawDistantBoats };
