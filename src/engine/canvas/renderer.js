import { SKY_THEMES, PARALLAX_ASSETS } from './skyThemes.js';
import { mod, wrappedDelta } from './fxAndIcons.js';
import { getPropTimeFilter, drawGroundRimDetails, drawBiomeThorn } from './props.js';
import { drawBiomeLivingBackdrop } from './livingBackdrop.js';
import { drawDistantTreeLine, drawScenicRidges } from './sceneDepth.js';
import { drawDistantBoats } from './scenicDetails.js';
import { drawForestGroves } from './forestGroves.js';
import { drawTownStreet } from './townStreet.js';
import { drawBiomeLivingMidground } from './livingMidground.js';
import { createAssetCache, drawSoftMistBand } from './assetCache.js';
import { createWeatherAndParticles } from './particleAndWeather.js';
import {
  getWeatherProfile,
  drawDistantWeatherPass,
  drawMidWeatherPass,
  drawWetGroundOverlay,
} from './weatherEffects.js';
import {
  getCloudFilter,
  drawLayeredClouds,
  drawNightAurora,
  drawForegroundFlora,
} from './skyLayers.js';
import {
  drawFarTrees,
  drawMidProps,
  drawRollingGround,
  drawSignposts,
  drawNpcs,
  drawCritters,
  drawCollectibleStars,
  drawPlayer,
} from './worldEntities.js';

/* =========================================================================
 * WorldCanvasRenderer — Single-layer hardware-accelerated Canvas 2D engine
 * Keeps all 46 original PNG assets, biomes, times, weather, lighting & FX
 * with dramatically lower GPU/CPU/RAM usage than DOM+CSS filter compositing.
 * ========================================================================= */

function createCanvasRenderer(canvas, config) {
  if (!canvas || !canvas.getContext) return null;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  const {
    worldWidth,
    initialBiome,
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
    initialBiome,
    parallaxAssets: PARALLAX_ASSETS,
    biomeGroundAssets,
    biomePropAssets,
    critterAssets,
    playerAssets,
    starAsset,
    signAsset,
  });

  // Adaptive DPR-aware canvas resize for weak Android / mobile devices
  let vw = 0;
  let vh = 0;
  let dpr = 1;
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const isMobileLike =
    typeof window !== 'undefined' &&
    (/Android|iPhone|iPad|Mobile/i.test(nav.userAgent || '') ||
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches));
  const isLowEndDevice =
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) ||
    (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4);
  const queryDpr =
    typeof window !== 'undefined'
      ? Number(new URLSearchParams(window.location.search).get('dpr'))
      : NaN;
  const hasExplicitDpr = Number.isFinite(queryDpr) && queryDpr >= 0.5 && queryDpr <= 3;

  // Start conservatively on low-end/mobile devices and adapt down if frame times stay high
  let maxDpr = hasExplicitDpr
    ? queryDpr
    : isMobileLike
      ? isLowEndDevice
        ? 1.0
        : 1.5
      : 2.0;
  let lastRenderWallMs = 0;
  let frameTimeEma = 16.7;
  let slowFrameStreak = 0;

  function applyCanvasSize() {
    if (vw === 0 || vh === 0) return;
    const rawDpr = window.devicePixelRatio || 1;
    dpr = Math.min(rawDpr, maxDpr);
    const targetW = Math.max(1, Math.round(vw * dpr));
    const targetH = Math.max(1, Math.round(vh * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resize(width, height) {
    vw = Math.max(1, width);
    vh = Math.max(1, height);
    applyCanvasSize();
  }

  // Cache static gradients per (vw, vh, biome, time, baseGroundY) to avoid per-frame allocations
  let gradCacheKey = '';
  let gradCache = null;

  function getStaticGradients(biome, time, theme, baseGroundY, sunX, sunY, sunR) {
    const key = `${vw}|${vh}|${biome}|${time}|${baseGroundY}`;
    if (gradCache && gradCacheKey === key) return gradCache;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
    skyGrad.addColorStop(0, theme.stops[0]);
    skyGrad.addColorStop(0.46, theme.stops[1]);
    skyGrad.addColorStop(0.78, theme.stops[2]);
    skyGrad.addColorStop(1, theme.stops[3]);

    const isNight = time === 'night';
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

    const rayGrads = [96, 154].map((rw) => {
      const rg = ctx.createLinearGradient(-rw * 0.5, 0, rw * 0.5, 0);
      rg.addColorStop(0, 'rgba(255,255,255,0)');
      rg.addColorStop(0.5, theme.ray);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      return rg;
    });

    const horGlow = ctx.createLinearGradient(0, baseGroundY - 140, 0, baseGroundY + 20);
    horGlow.addColorStop(0, 'rgba(255,255,255,0)');
    horGlow.addColorStop(0.7, theme.mistFar);
    horGlow.addColorStop(1, 'rgba(255,255,255,0)');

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

    const topAo = ctx.createLinearGradient(0, 0, 0, 88);
    topAo.addColorStop(0, 'rgba(14,24,36,0.16)');
    topAo.addColorStop(1, 'rgba(14,24,36,0)');

    gradCacheKey = key;
    gradCache = { skyGrad, halo, rayGrads, horGlow, vig, topAo };
    return gradCache;
  }

  const fxPool = createWeatherAndParticles();

  // Track gentle biome & time-of-day crossfade veil
  let veilAlpha = 0;
  let lastBiomeSeen = '';
  let lastTimeSeen = '';
  let comfortAlpha = 0;
  let breathAura = 0;

  function parseVeilRgb(theme, time) {
    const raw = typeof theme?.veil === 'string' ? theme.veil : '';
    const match = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (match) return `${match[1]},${match[2]},${match[3]}`;
    if (time === 'night') return '18,30,58';
    if (time === 'sunset') return '255,196,150';
    return '238,244,248';
  }

  function triggerBiomeVeil() {
    veilAlpha = 0.55;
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
      reducedMotion = false,
      breathRunning = false,
      breathScale = 1,
      breathPhaseKey = '',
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
      veilAlpha = Math.max(veilAlpha, 0.55);
      cache.warmupBiome?.(biome);
    } else if (lastTimeSeen && lastTimeSeen !== time) {
      veilAlpha = Math.max(veilAlpha, 0.42);
    }
    lastBiomeSeen = biome;
    lastTimeSeen = time;
    if (veilAlpha > 0) veilAlpha = Math.max(0, veilAlpha - dt * 0.95);

    const targetComfort = softComfort ? 0.14 : 0;
    const comfortStep = (0.14 / 0.45) * dt;
    if (comfortAlpha < targetComfort) {
      comfortAlpha = Math.min(targetComfort, comfortAlpha + comfortStep);
    } else if (comfortAlpha > targetComfort) {
      comfortAlpha = Math.max(targetComfort, comfortAlpha - comfortStep);
    }

    const targetBreathAura = breathRunning ? 1 : 0;
    const breathStep = dt * 1.6;
    if (breathAura < targetBreathAura) {
      breathAura = Math.min(targetBreathAura, breathAura + breathStep);
    } else if (breathAura > targetBreathAura) {
      breathAura = Math.max(targetBreathAura, breathAura - breathStep);
    }

    // Runtime adaptive DPR down-scaling when sustained frame times exceed ~30ms
    if (!hasExplicitDpr && dpr > 1.0) {
      const nowMs = performance.now();
      if (lastRenderWallMs > 0) {
        const wallDt = nowMs - lastRenderWallMs;
        if (wallDt > 0 && wallDt < 250) {
          frameTimeEma = frameTimeEma * 0.9 + wallDt * 0.1;
          if (frameTimeEma > 28) {
            slowFrameStreak++;
            if (slowFrameStreak >= 24) {
              maxDpr = maxDpr > 1.5 ? 1.5 : maxDpr > 1.25 ? 1.25 : 1.0;
              slowFrameStreak = 0;
              frameTimeEma = 16.7;
              applyCanvasSize();
            }
          } else {
            slowFrameStreak = Math.max(0, slowFrameStreak - 1);
          }
        }
      }
      lastRenderWallMs = nowMs;
    }

    const isNight = time === 'night';
    const sunX = vw * (isNight ? 0.82 : time === 'sunset' ? 0.78 : 0.84);
    const sunY = vh * (isNight ? 0.19 : time === 'sunset' ? 0.34 : 0.18);
    const sunR = Math.min(vw, vh) * 0.056;
    const grads = getStaticGradients(biome, time, theme, baseGroundY, sunX, sunY, sunR);

    // 1. Sky Gradient
    ctx.fillStyle = grads.skyGrad;
    ctx.fillRect(0, 0, vw, vh);

    // 2. Twinkling Night Stars & Soft Aurora Glow
    drawNightAurora(ctx, vw, vh, elapsed, biome, time, weather);
    fxPool.drawNightStars(ctx, vw, vh, elapsed, theme, reducedMotion);

    // 3. Celestial Body (Sun / Moon + soft atmospheric halo)
    ctx.fillStyle = grads.halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
    ctx.fill();

    const celestialSrc = isNight ? 'assets/celestial/moon.png' : 'assets/celestial/sun.png';
    const sunFilter = isNight ? '' : time === 'sunset' ? 'sepia(0.55) saturate(1.2)' : 'sepia(0.25)';
    const celestial = (sunFilter ? cache.getTintedStrip(celestialSrc, sunFilter, 0) : null) || cache.getImage(celestialSrc);
    if (celestial) {
      ctx.drawImage(celestial, sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
    }

    const weatherProfile = getWeatherProfile(weather, time, elapsed, reducedMotion);

    // 4. Volumetric God-Rays (smooth feathered gradients, muted in rain & mist)
    const rayPulse = 0.56 + 0.32 * Math.sin(elapsed * 0.7);
    ctx.save();
    ctx.globalAlpha = rayPulse * (weatherProfile.isRain ? 0.16 : weatherProfile.isMist ? 0.42 : 1);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(vw * (0.92 - i * 0.11), -20);
      ctx.rotate(((24 + i * 6) * Math.PI) / 180);
      const rw = 96 + (i % 2) * 58;
      const rh = vh * 1.35;
      ctx.fillStyle = grads.rayGrads[i % 2];
      ctx.fillRect(-rw * 0.5, 0, rw, rh);
      ctx.restore();
    }
    ctx.restore();

    // 5. Drifting Fluffy PNG Clouds (3 depth bands, time-tinted)
    drawLayeredClouds(ctx, {
      vw,
      vh,
      camX,
      elapsed,
      time,
      weather,
      theme,
      clouds,
      cache,
    });

    // 6. Ambient Sky Birds (daytime clear & windy)
    fxPool.drawSkyBirds(ctx, vw, vh, elapsed, weather, time, isNight);

    // Legacy flat cartoon strips (mountains / hills / forest / far biome strips) were removed;
    // the painted scenic ridges below provide the distant landscape for every biome.
    if (biome === 'meadow') {
      drawSoftMistBand(ctx, vw, baseGroundY - 58, 120, theme.mistFar);
    }

    drawScenicRidges(ctx, { biome, time, weather, vw, vh, baseGroundY, camX, cache });

    // Soft horizon atmospheric bounce glow behind distant landmarks
    ctx.fillStyle = grads.horGlow;
    ctx.fillRect(0, baseGroundY - 140, vw, 160);

    // 7b. Living Background Objects & Procedural Biome Scenery (All 11 Biomes)
    drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme, weather, reducedMotion);

    drawDistantBoats(ctx, { biome, time, weather, vw, baseGroundY, camX, elapsed, reducedMotion, cache });

    // 7b-w. Distant multi-depth weather curtain (rain pouring across ridges/bay/villages, valley mist, wind gusts)
    drawDistantWeatherPass(ctx, { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion, cache });

    drawDistantTreeLine(ctx, { biome, time, weather, vw, baseGroundY, camX, biomePropAssets, cache });
    drawSoftMistBand(ctx, vw, baseGroundY - 12, 110, theme.mistMid);

    // Weather-driven wind sway, gust frequency & steady directional lean
    const windSwayMult = weatherProfile.windSwayMult;
    const windFreq = weatherProfile.windFreq;
    const windLean = weatherProfile.windLean;
    const propTimeFilter = getPropTimeFilter(time);

    // 7c. Intertwined Forest Groves (dense natural clusters with scenic vista clearings)
    drawForestGroves(ctx, {
      biome,
      time,
      weather,
      weatherProfile,
      elapsed,
      vw,
      baseGroundY,
      camX,
      worldWidth,
      anchorX,
      windFreq,
      windSwayMult,
      windLean,
      biomePropAssets,
      getBlockHeightAt,
      cache,
    });

    // 8. Far Trees (0.64x depth parallax) with wet/mist tint, directional wind lean & canopy sway
    drawFarTrees(ctx, {
      farTrees,
      camX,
      worldWidth,
      anchorX,
      vw,
      baseGroundY,
      biome,
      time,
      weather,
      elapsed,
      isNight,
      windFreq,
      windSwayMult,
      windLean,
      propTimeFilter,
      biomePropAssets,
      cache,
    });

    // 8a. Nearby Small-Town Houses, Shops & Landmarks (1.0x ground plane behind characters)
    drawTownStreet(ctx, {
      biome,
      time,
      weather,
      weatherProfile,
      elapsed,
      vw,
      baseGroundY,
      camX,
      worldWidth,
      anchorX,
      theme,
      getBlockHeightAt,
      cache,
    });

    // 8b. Living Mid-Ground Accents (butterflies, sand wisps, leaf eddy, canopy shafts, bamboo, bay mist, windy leaves)
    drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme, reducedMotion, weather);

    drawSoftMistBand(ctx, vw, baseGroundY + 18, 90, theme.mistNear);

    // Subtle atmospheric tint wash behind foreground props for aerial depth
    if (theme.tintAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = theme.tintAlpha * 0.5;
      ctx.fillStyle = theme.tintColor;
      ctx.fillRect(0, 0, vw, baseGroundY + 20);
      ctx.restore();
    }

    // 9. Mid-Ground Props (trees, bushes, flowers) with wet tint, canopy drips & wind sway
    drawMidProps(ctx, {
      midProps,
      camX,
      worldWidth,
      anchorX,
      vw,
      baseGroundY,
      biome,
      time,
      weather,
      weatherProfile,
      elapsed,
      theme,
      windFreq,
      windSwayMult,
      windLean,
      propTimeFilter,
      biomePropAssets,
      getBlockHeightAt,
      cache,
    });

    // 9b. Mid-depth weather pass (rain sheets & fog weaving between houses/trees and player)
    drawMidWeatherPass(ctx, { vw, vh, baseGroundY, elapsed, weather, time, isNight, camX, reducedMotion, cache });

    // 10. Curved Rolling Mountain / Hill Ground (CanvasPattern + Calm Depth Fade + Cap + Wet Puddles/Mist/Dust)
    const pts = drawRollingGround(ctx, {
      vw,
      vh,
      camX,
      anchorX,
      baseGroundY,
      biome,
      time,
      weather,
      theme,
      isNight,
      biomeGroundAssets,
      getBlockHeightAt,
      cache,
    });

    drawWetGroundOverlay(ctx, {
      pts,
      vw,
      vh,
      camX,
      worldWidth,
      anchorX,
      baseGroundY,
      biome,
      time,
      elapsed,
      weather,
      isNight,
      getBlockHeightAt,
      reducedMotion,
      cache,
    });

    // 10b. Living Swaying Rim Flora, Wildflowers, Petals, Shells & Snowdrifts
    drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult, cache, biomePropAssets, weather, windLean);

    // 11. Floating ledges intentionally removed for a clean, calm horizon.

    // 12. Gentle Thorns (biome-matched natural tufts)
    for (let i = 0; i < thorns.length; i++) {
      const th = thorns[i];
      const center = th.x + th.w * 0.5;
      const dx = wrappedDelta(center, camX, worldWidth);
      const sx = anchorX + dx;
      if (sx < -60 || sx > vw + 60) continue;
      const sy = baseGroundY - th.baseY + 4;
      const angle = (getSlopeAngleDeg(center, biome) * Math.PI) / 180;
      drawBiomeThorn(ctx, sx, sy, th.w, angle, biome, isNight, cache, biomePropAssets);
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

    // 14. Companion NPCs (wearing cozy raincoats in rain, gentle lean in wind)
    drawNpcs(ctx, {
      npcs,
      camX,
      worldWidth,
      anchorX,
      vw,
      baseGroundY,
      biome,
      theme,
      time,
      weather,
      weatherProfile,
      elapsed,
      isNight,
      playerAssets,
      getBlockHeightAt,
      getSlopeAngleDeg,
      cache,
    });

    // 15. Peaceful Moving Critters (meadow & autumn; bees shelter during rain)
    drawCritters(ctx, {
      biome,
      weather,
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

    // 17. Playable Character + Dynamic Contact Shadow + Warm Rim Halo (raincoat in rain)
    drawPlayer(ctx, {
      player,
      anchorX,
      baseGroundY,
      theme,
      time,
      weather,
      weatherProfile,
      elapsed,
      isNight,
      breathAura,
      breathScale,
      breathPhaseKey,
      playerAssets,
      cache,
    });

    // 18. Ambient Motes (pollen / fireflies / snow / autumn leaves / sakura petals / lanterns)
    fxPool.drawAmbientMotes(ctx, vw, vh, dt, elapsed, biome, isNight, theme);

    // 18b. Foreground Parallax Flora Border framing the lower ground strip
    drawForegroundFlora(ctx, {
      vw,
      vh,
      camX,
      elapsed,
      biome,
      time,
      weather,
      isNight,
      windSwayMult,
      windLean,
      biomePropAssets,
      cache,
    });

    // 19. Weather Layers (ONLY drawn when active — gently damped under Reduce Motion)
    fxPool.drawWeatherLayer(ctx, vw, vh, baseGroundY, dt, elapsed, weather, isNight, reducedMotion);

    // 20. Star Burst & Release Light Particles
    fxPool.updateAndDrawParticles(ctx, dt);

    // 21. Subtle Cinema Vignette (gently softened during guided breathing) & Top HUD AO
    if (breathAura > 0.001) {
      ctx.save();
      ctx.globalAlpha = 1 - breathAura * 0.3;
      ctx.fillStyle = grads.vig;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    } else {
      ctx.fillStyle = grads.vig;
      ctx.fillRect(0, 0, vw, vh);
    }

    ctx.fillStyle = grads.topAo;
    ctx.fillRect(0, 0, vw, 88);

    // Warm Eye-Comfort Overlay (smoothly lerped)
    if (comfortAlpha > 0.001) {
      ctx.fillStyle = `rgba(255,204,132,${comfortAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }

    // Night-safe Biome / Time-of-Day Crossfade Mist Veil
    if (veilAlpha > 0.01) {
      const veilRgb = parseVeilRgb(theme, time);
      ctx.fillStyle = `rgba(${veilRgb},${veilAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  return {
    resize,
    render,
    spawnStarBurst: fxPool.spawnStarBurst,
    spawnReleaseMotes: fxPool.spawnReleaseMotes,
    triggerBiomeVeil,
  };
}


export { createCanvasRenderer, createCanvasRenderer as createWorldCanvasRenderer };
export default createCanvasRenderer;
