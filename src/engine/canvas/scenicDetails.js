import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';

// Boats sit on the water plane and move gently independently of the camera.
function drawDistantBoats(ctx, { biome, time, vw, baseGroundY, camX, elapsed, cache }) {
  if (!['coast', 'halong', 'hoian'].includes(biome)) return;
  const src = 'assets/atmosphere/sailboat.webp';
  const filter = time === 'night' ? 'brightness(0.55)' : time === 'sunset' ? 'sepia(0.3) brightness(0.85)' : '';
  const image = (filter && cache.getTintedStrip(src, filter, 0)) || cache.getImage(src);
  if (!image) return;
  const span = Math.max(1350, vw + 300);
  ctx.save();
  ctx.globalAlpha = time === 'night' ? 0.65 : 0.8;
  for (let i = 0; i < 3; i++) {
    const x = mod(230 + i * 510 + elapsed * (3 + i) - camX * 0.17, span) - 110;
    const y = baseGroundY - (biome === 'coast' ? 85 : 57) + (i % 2) * 11 + Math.sin(elapsed * .8 + i) * 2;
    drawSpriteContain(ctx, image, x, y, 48 + (i % 2) * 10, 45 + (i % 2) * 10);
  }
  ctx.restore();
}

export { drawDistantBoats };
