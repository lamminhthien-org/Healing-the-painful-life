(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  /* =========================================================================
   * WorldCanvasRenderer — Single-layer hardware-accelerated Canvas 2D engine
   * Keeps all 46 original PNG assets, biomes, times, weather, lighting & FX
   * with dramatically lower GPU/CPU/RAM usage than DOM+CSS filter compositing.
   * ========================================================================= */

  const {
    SKY_THEMES,
    PARALLAX_ASSETS,
    mod,
    wrappedDelta,
    getPropTimeFilter,
    drawGroundRimDetails,
    drawBiomeLedge,
    drawBiomeThorn,
    drawBiomeLivingBackdrop,
    drawBiomeLivingMidground,
    createAssetCache,
    drawTiledStrip,
    drawSoftMistBand,
    createWeatherAndParticles,
    drawFarTrees,
    drawMidProps,
    drawRollingGround,
    drawSignposts,
    drawNpcs,
    drawCritters,
    drawCollectibleStars,
    drawPlayer,
  } = CC;

  function createWorldCanvasRenderer(canvas, config) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return null;

    const {
      worldWidth,
      groundOffsetFn,
      getBlockHeightAt,
      getSlopeAngleDeg,
      biomePropAssets,
      biomeGroundAssets,
      critterAssets,
      playerAssets,
      starAsset,
      signAsset,
    } = config;

    const cache = createAssetCache(ctx);
    cache.warmupAssets({
      parallaxAssets: PARALLAX_ASSETS,
      biomeGroundAssets,
      biomePropAssets,
      critterAssets,
      playerAssets,
      starAsset,
      signAsset,
    });

    // Crisp DPR-aware canvas resize
    let vw = 0;
    let vh = 0;
    let dpr = 1;
    function resize(width, height) {
      vw = Math.max(1, width);
      vh = Math.max(1, height);
      // Cap DPR at 2 for razor-sharp Retina edges without oversizing 3x mobile buffers
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const fxPool = createWeatherAndParticles({
      onLightning: config.onLightning,
      getViewport: () => ({ vw, vh }),
    });

    // Track gentle biome crossfade veil
    let veilAlpha = 0;
    let lastBiomeSeen = '';

    function triggerBiomeVeil() {
      veilAlpha = 0.72;
    }

    // Main render entry called once per rAF frame
    function render(frame) {
      if (vw === 0 || vh === 0) return;

      const {
        dt,
        elapsed,
        biome,
        time,
        weather,
        softComfort,
        camX,
        anchorX,
        clouds,
        farTrees,
        midProps,
        ledges,
        thorns,
        npcs,
        signposts,
        snails,
        bees,
        frogs,
        stars,
        player,
        activeSignIdx,
      } = frame;

      const theme = (SKY_THEMES[biome] && SKY_THEMES[biome][time]) || SKY_THEMES.meadow.dawn;
      const groundOffset = groundOffsetFn();
      const baseGroundY = vh - groundOffset;

      if (lastBiomeSeen && lastBiomeSeen !== biome) {
        veilAlpha = Math.max(veilAlpha, 0.58);
      }
      lastBiomeSeen = biome;
      if (veilAlpha > 0) veilAlpha = Math.max(0, veilAlpha - dt * 1.1);

      // 1. Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
      skyGrad.addColorStop(0, theme.stops[0]);
      skyGrad.addColorStop(0.46, theme.stops[1]);
      skyGrad.addColorStop(0.78, theme.stops[2]);
      skyGrad.addColorStop(1, theme.stops[3]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Twinkling Night Stars
      fxPool.drawNightStars(ctx, vw, vh, elapsed, theme);

      // 3. Celestial Body (Sun / Moon + soft atmospheric halo)
      const isNight = time === 'night';
      const sunX = vw * (isNight ? 0.82 : time === 'sunset' ? 0.78 : 0.84);
      const sunY = vh * (isNight ? 0.19 : time === 'sunset' ? 0.34 : 0.18);
      const sunR = Math.min(vw, vh) * 0.056;

      const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 3.8);
      if (isNight) {
        halo.addColorStop(0, 'rgba(218,236,255,0.42)');
        halo.addColorStop(0.45, 'rgba(164,198,255,0.14)');
        halo.addColorStop(1, 'rgba(164,198,255,0)');
      } else if (time === 'sunset') {
        halo.addColorStop(0, 'rgba(255,212,148,0.52)');
        halo.addColorStop(0.45, 'rgba(255,156,96,0.18)');
        halo.addColorStop(1, 'rgba(255,156,96,0)');
      } else {
        halo.addColorStop(0, 'rgba(255,244,186,0.52)');
        halo.addColorStop(0.45, 'rgba(255,232,162,0.18)');
        halo.addColorStop(1, 'rgba(255,232,162,0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = isNight ? '#eef4ff' : time === 'sunset' ? '#ffd28e' : '#fff0a6';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      if (isNight) {
        ctx.fillStyle = theme.stops[1];
        ctx.beginPath();
        ctx.arc(sunX + sunR * 0.34, sunY - sunR * 0.16, sunR * 0.82, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Volumetric God-Rays (smooth feathered gradients, zero blur filter)
      const rayPulse = 0.56 + 0.32 * Math.sin(elapsed * 0.7);
      ctx.save();
      ctx.globalAlpha = rayPulse * (weather === 'storm' ? 0.14 : weather === 'rain' ? 0.35 : 1);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(vw * (0.92 - i * 0.11), -20);
        ctx.rotate(((24 + i * 6) * Math.PI) / 180);
        const rw = 96 + (i % 2) * 58;
        const rh = vh * 1.35;
        const rg = ctx.createLinearGradient(-rw * 0.5, 0, rw * 0.5, 0);
        rg.addColorStop(0, 'rgba(255,255,255,0)');
        rg.addColorStop(0.5, theme.ray);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(-rw * 0.5, 0, rw, rh);
        ctx.restore();
      }
      ctx.restore();

      // 5. Drifting Fluffy PNG Clouds
      const cloudSpeedMult =
        weather === 'storm' ? 2.65 : weather === 'windy' ? 1.95 : weather === 'rain' ? 1.25 : weather === 'mist' ? 0.55 : 1.0;
      const cloudSpan = Math.max(vw + 420, 1800);
      ctx.save();
      ctx.globalAlpha = theme.cloudAlpha * (weather === 'storm' ? 0.70 : weather === 'rain' ? 0.78 : 1);
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const img = cache.getImage(c.src);
        if (!img) continue;
        const driftOffset = elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        const ch = (img.naturalHeight / img.naturalWidth) * c.w;
        ctx.drawImage(img, sx, c.y, c.w, ch);
      }
      ctx.restore();

      // 6. Ambient Sky Birds (daytime clear & windy)
      fxPool.drawSkyBirds(ctx, vw, vh, elapsed, weather, time, isNight);

      // 7. Distant Parallax Backdrop Strips
      const isStormyMood = biome === 'storm' || biome === 'ruins' || biome === 'gale' || weather === 'storm';
      const ridgeDrift = elapsed * 4.5 * cloudSpeedMult;
      drawTiledStrip(
        ctx,
        vw,
        cache.getImage(PARALLAX_ASSETS.cloudRidge),
        -(camX * 0.06 + ridgeDrift),
        biome === 'coast' ? baseGroundY - 120 : baseGroundY - 24,
        614,
        240,
        240,
        isNight ? 0.22 : isStormyMood ? 0.24 : 0.84
      );

      if (biome === 'meadow') {
        drawTiledStrip(
          ctx,
          vw,
          cache.getTintedStrip(
            PARALLAX_ASSETS.mountains,
            isNight ? 'brightness(0.45) saturate(0.7)' : time === 'sunset' ? 'sepia(0.35) brightness(0.84) hue-rotate(-28deg)' : 'brightness(0.96) saturate(0.78)',
            0
          ),
          -camX * 0.12,
          baseGroundY - 70,
          742,
          290,
          290,
          0.92
        );
        drawSoftMistBand(ctx, vw, baseGroundY - 58, 120, theme.mistFar);
        drawTiledStrip(
          ctx,
          vw,
          cache.getTintedStrip(
            PARALLAX_ASSETS.hillsLarge,
            isNight ? 'brightness(0.36) saturate(0.75) hue-rotate(12deg)' : time === 'sunset' ? 'sepia(0.42) brightness(0.74) hue-rotate(-24deg)' : 'brightness(0.86) saturate(0.88) hue-rotate(12deg)',
            0
          ),
          -camX * 0.22,
          baseGroundY - 28,
          614,
          240,
          240,
          0.94
        );
        drawTiledStrip(
          ctx,
          vw,
          cache.getTintedStrip(
            PARALLAX_ASSETS.forest,
            isNight ? 'brightness(0.32) saturate(0.7) hue-rotate(14deg)' : time === 'sunset' ? 'sepia(0.4) brightness(0.68) hue-rotate(-22deg)' : 'brightness(0.82) saturate(0.92) hue-rotate(-38deg)',
            0.52
          ),
          -camX * 0.29,
          baseGroundY + 10,
          520,
          520,
          410,
          0.92
        );
      } else if (biome === 'desert') {
        const dFilter = getPropTimeFilter(time);
        drawTiledStrip(
          ctx,
          vw,
          cache.getTintedStrip(PARALLAX_ASSETS.desertFar, dFilter, 0.52),
          -camX * 0.14,
          baseGroundY + 64,
          560,
          560,
          520,
          isNight ? 0.62 : 0.9
        );
      } else if (biome === 'snow') {
        const sFilter = getPropTimeFilter(time);
        drawTiledStrip(
          ctx,
          vw,
          sFilter ? cache.getTintedStrip(PARALLAX_ASSETS.snowFar, sFilter, 0) : cache.getImage(PARALLAX_ASSETS.snowFar),
          -camX * 0.14,
          baseGroundY + 8,
          973,
          380,
          380,
          isNight ? 0.68 : 0.88
        );
      } else if (biome === 'autumn') {
        const aFilter = getPropTimeFilter(time);
        drawTiledStrip(
          ctx,
          vw,
          cache.getTintedStrip(PARALLAX_ASSETS.autumnFar, aFilter, 0.5),
          -camX * 0.14,
          baseGroundY + 8,
          560,
          560,
          520,
          isNight ? 0.62 : 0.88
        );
      }

      // Soft horizon atmospheric bounce glow behind distant landmarks
      const horGlow = ctx.createLinearGradient(0, baseGroundY - 140, 0, baseGroundY + 20);
      horGlow.addColorStop(0, 'rgba(255,255,255,0)');
      horGlow.addColorStop(0.7, theme.mistFar);
      horGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = horGlow;
      ctx.fillRect(0, baseGroundY - 140, vw, 160);

      // 7b. Living Background Objects & Procedural Biome Scenery (All 10 Biomes)
      drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme);

      drawSoftMistBand(ctx, vw, baseGroundY - 12, 110, theme.mistMid);

      // Wind sway multiplier so trees, bushes & flowers breathe gently in every weather
      const windSwayMult =
        weather === 'storm' ? 3.5 : weather === 'windy' ? 2.6 : weather === 'rain' ? 1.65 : weather === 'mist' ? 0.85 : 1.0;
      const windFreq =
        weather === 'storm' ? 3.2 : weather === 'windy' ? 2.4 : weather === 'rain' ? 1.8 : 1.25;
      const propTimeFilter = getPropTimeFilter(time);

      // 8. Far Trees (0.64x depth parallax) with gentle canopy sway & time-of-day harmony
      drawFarTrees(ctx, {
        farTrees,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        biome,
        time,
        elapsed,
        isNight,
        windFreq,
        windSwayMult,
        propTimeFilter,
        biomePropAssets,
        cache,
      });

      // 8b. Living Mid-Ground Accents (butterflies, sand wisps, leaf eddy, canopy shafts, bamboo)
      drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme);

      drawSoftMistBand(ctx, vw, baseGroundY + 18, 90, theme.mistNear);

      // Subtle atmospheric tint wash behind foreground props for aerial depth
      if (theme.tintAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = theme.tintAlpha * 0.5;
        ctx.fillStyle = theme.tintColor;
        ctx.fillRect(0, 0, vw, baseGroundY + 20);
        ctx.restore();
      }

      // 9. Mid-Ground Props (trees, bushes, flowers, lanterns, ruins) with soft ground AO, glow & wind sway
      drawMidProps(ctx, {
        midProps,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        biome,
        time,
        elapsed,
        theme,
        windFreq,
        windSwayMult,
        propTimeFilter,
        biomePropAssets,
        getBlockHeightAt,
        cache,
      });

      // 10. Curved Rolling Mountain / Hill Ground (CanvasPattern + Calm Depth Fade + Cap + Living Rim Flora)
      const pts = drawRollingGround(ctx, {
        vw,
        vh,
        camX,
        anchorX,
        baseGroundY,
        biome,
        theme,
        isNight,
        biomeGroundAssets,
        getBlockHeightAt,
        cache,
      });

      // 10b. Living Swaying Rim Flora, Wildflowers, Petals, Shells & Snowdrifts
      drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult);

      // 11. One-Way Floating Ledges (biome-styled)
      for (let i = 0; i < ledges.length; i++) {
        const l = ledges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX, worldWidth);
        const sx = anchorX + dx - l.w * 0.5;
        if (sx + l.w < -40 || sx > vw + 40) continue;
        const sy = baseGroundY - l.y;
        drawBiomeLedge(ctx, sx, sy, l.w, biome, theme, isNight);
      }

      // 12. Gentle Thorns (biome-matched natural tufts)
      for (let i = 0; i < thorns.length; i++) {
        const th = thorns[i];
        const center = th.x + th.w * 0.5;
        const dx = wrappedDelta(center, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -60 || sx > vw + 60) continue;
        const sy = baseGroundY - th.baseY + 4;
        const angle = (getSlopeAngleDeg(center, biome) * Math.PI) / 180;
        drawBiomeThorn(ctx, sx, sy, th.w, angle, biome, isNight);
      }

      // 13. Wooden Signposts (harmonized with time-of-day lighting)
      drawSignposts(ctx, {
        signposts,
        activeSignIdx,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        biome,
        theme,
        isNight,
        propTimeFilter,
        signAsset,
        getBlockHeightAt,
        cache,
      });

      // 14. Companion NPCs
      drawNpcs(ctx, {
        npcs,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        theme,
        time,
        isNight,
        playerAssets,
        cache,
      });

      // 15. Peaceful Moving Critters (meadow & autumn)
      drawCritters(ctx, {
        biome,
        snails,
        bees,
        frogs,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        elapsed,
        theme,
        critterAssets,
        getBlockHeightAt,
        getSlopeAngleDeg,
        cache,
      });

      // 16. Collectible Floating Stars
      drawCollectibleStars(ctx, {
        stars,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        biome,
        elapsed,
        starAsset,
        getBlockHeightAt,
        cache,
      });

      // 17. Playable Character + Dynamic Contact Shadow + Warm Rim Halo
      drawPlayer(ctx, {
        player,
        anchorX,
        baseGroundY,
        theme,
        time,
        elapsed,
        isNight,
        playerAssets,
        cache,
      });

      // 18. Ambient Motes (pollen / fireflies / snow / autumn leaves / sakura petals / lanterns)
      fxPool.drawAmbientMotes(ctx, vw, vh, dt, elapsed, biome, isNight, theme);

      // 19. Weather Layers (ONLY drawn when active — always alive even under Reduce Motion)
      fxPool.drawWeatherLayer(ctx, vw, vh, baseGroundY, dt, elapsed, weather, isNight);

      // 20. Star Burst & Release Light Particles
      fxPool.updateAndDrawParticles(ctx, dt);

      // 21. Subtle Cinema Vignette & Top HUD AO
      const vig = ctx.createRadialGradient(
        vw * 0.5,
        vh * 0.46,
        Math.min(vw, vh) * 0.34,
        vw * 0.5,
        vh * 0.5,
        Math.max(vw, vh) * 0.78
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, theme.vignette);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);

      const topAo = ctx.createLinearGradient(0, 0, 0, 88);
      topAo.addColorStop(0, 'rgba(14,24,36,0.16)');
      topAo.addColorStop(1, 'rgba(14,24,36,0)');
      ctx.fillStyle = topAo;
      ctx.fillRect(0, 0, vw, 88);

      // Warm Eye-Comfort Overlay
      if (softComfort) {
        ctx.fillStyle = 'rgba(255,204,132,0.14)';
        ctx.fillRect(0, 0, vw, vh);
      }

      // Biome Crossfade Mist Veil
      if (veilAlpha > 0.01) {
        ctx.fillStyle = `rgba(240,248,255,${(veilAlpha * 0.7).toFixed(3)})`;
        ctx.fillRect(0, 0, vw, vh);
      }
    }

    return {
      resize,
      render,
      spawnStarBurst: fxPool.spawnStarBurst,
      spawnReleaseMotes: fxPool.spawnReleaseMotes,
      triggerBiomeVeil,
      triggerLightning: fxPool.triggerLightning,
    };
  }

  window.createWorldCanvasRenderer = createWorldCanvasRenderer;
})();
