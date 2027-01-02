import { mod } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';
import { composeWeatherFilter, getWeatherProfile } from './weatherEffects.js';

// Boats sit on the water plane and move gently independently of the camera.
function drawDistantBoats(ctx, { biome, time, weather = 'clear', vw, baseGroundY, camX, elapsed, reducedMotion = false, cache }) {
  if (!['coast', 'halong', 'hoian'].includes(biome)) return;
  const src = 'assets/atmosphere/sailboat.webp';
  const isCoast = biome === 'coast';
  const baseFilter = isCoast
    ? (time === 'night'
      ? 'brightness(0.45) saturate(0.6) contrast(0.72)'
      : time === 'sunset'
        ? 'sepia(0.55) brightness(1.08) contrast(0.68)'
        : 'sepia(0.22) brightness(1.12) contrast(0.68)')
    : (time === 'night' ? 'brightness(0.55)' : time === 'sunset' ? 'sepia(0.3) brightness(0.85)' : '');
  const filter = composeWeatherFilter(baseFilter, weather, 'boat');
  const image = (filter && cache.getTintedStrip(src, filter, 0)) || cache.getImage(src);
  if (!image) return;
  const wp = getWeatherProfile(weather, time, elapsed, reducedMotion);
  const count = isCoast ? 4 : 3;
  const span = Math.max(1350, vw + 340);
  const driftMult = wp.isWindy ? 1.85 : wp.isRain ? 1.25 : wp.isMist ? 0.65 : 1.0;
  ctx.save();
  ctx.globalAlpha = (isCoast ? (time === 'night' ? 0.36 : 0.46) : (time === 'night' ? 0.65 : 0.8))
    * (wp.isMist ? 0.72 : wp.isRain ? 0.86 : 1);
  for (let i = 0; i < count; i++) {
    const x = mod(190 + i * 420 + elapsed * (2.5 + i * 0.9) * driftMult - camX * (isCoast ? 0.12 + (i % 2) * 0.04 : 0.17), span) - 110;
    const bobAmp = 2.2 * wp.boatRock * wp.motionMult;
    const y = baseGroundY - (isCoast ? 76 + (i % 3) * 14 : 57) + (i % 2) * 8 + Math.sin(elapsed * (0.85 + wp.boatRock * 0.38) + i) * bobAmp;
    const tilt = Math.sin(elapsed * (1.1 + wp.boatRock * 0.45) + i * 1.6) * 0.04 * wp.boatRock * wp.motionMult;
    const sizeScale = isCoast ? 0.72 + (i % 3) * 0.2 : 1;
    const w = (48 + (i % 2) * 10) * sizeScale;
    const h = (45 + (i % 2) * 10) * sizeScale;
    ctx.save();
    ctx.translate(x + w * 0.5, y);
    ctx.rotate(tilt);
    drawSpriteContain(ctx, image, -w * 0.5, 0, w, h);
    ctx.restore();
  }
  ctx.restore();
}

export { drawDistantBoats };
