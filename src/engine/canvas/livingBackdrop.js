import { NATURE_BACKDROP_DRAWERS } from './backdropNature.js';
import { WORLD_BACKDROP_DRAWERS } from './backdropWorlds.js';
import { VIETNAM_BACKDROP_DRAWERS } from './backdropVietnam.js';

const BACKDROP_DRAWERS = {
  ...NATURE_BACKDROP_DRAWERS,
  ...WORLD_BACKDROP_DRAWERS,
  ...VIETNAM_BACKDROP_DRAWERS,
};

/**
 * Dispatch per-biome living backdrop rendering to registered biome drawers
 * (`backdrop-nature.js` and `backdrop-worlds.js`).
 */
function drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme, weather = 'clear', reducedMotion = false) {
  BACKDROP_DRAWERS[biome]?.(
    ctx,
    time,
    elapsed,
    vw,
    vh,
    baseGroundY,
    camX,
    worldWidth,
    sunX,
    sunY,
    theme,
    weather,
    reducedMotion
  );
}


export { BACKDROP_DRAWERS, drawBiomeLivingBackdrop };
