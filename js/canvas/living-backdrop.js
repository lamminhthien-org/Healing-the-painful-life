(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  CC.BACKDROP_DRAWERS = CC.BACKDROP_DRAWERS || {};

  /**
   * Dispatch per-biome living backdrop rendering to registered biome drawers
   * (`backdrop-nature.js` and `backdrop-worlds.js`).
   */
  function drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    CC.BACKDROP_DRAWERS[biome]?.(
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
      theme
    );
  }

  CC.drawBiomeLivingBackdrop = drawBiomeLivingBackdrop;
})();
