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
    drawEmotionFx,
    drawSignIcon,
    getPropTimeFilter,
    resolveBiomePropSlot,
    getCustomPropEntry,
    drawGroundRimDetails,
    drawBiomeLedge,
    drawBiomeThorn,
    drawBiomeLivingBackdrop,
    drawBiomeLivingMidground,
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

    // Preload image cache (all PNGs are tiny ~0.22 MB total)
    const imgCache = new Map();
    const patternCache = new Map();
    const tintedCache = new Map();

    function getTintedStrip(src, filterStr, fadeTopRatio) {
      const key = `${src}|${filterStr}|${fadeTopRatio}`;
      if (tintedCache.has(key)) return tintedCache.get(key);
      const img = getImage(src);
      if (!img) return null;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (filterStr) octx.filter = filterStr;
      octx.drawImage(img, 0, 0, w, h);
      octx.filter = 'none';
      if (fadeTopRatio > 0) {
        octx.globalCompositeOperation = 'destination-in';
        const g = octx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(fadeTopRatio * 0.65, 'rgba(0,0,0,0)');
        g.addColorStop(fadeTopRatio, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,1)');
        octx.fillStyle = g;
        octx.fillRect(0, 0, w, h);
        octx.globalCompositeOperation = 'source-over';
      }
      tintedCache.set(key, off);
      return off;
    }

    function getImage(src) {
      if (!src) return null;
      let rec = imgCache.get(src);
      if (!rec) {
        const img = new Image();
        img.decoding = 'async';
        rec = { img, loaded: false };
        img.onload = () => {
          rec.loaded = true;
          patternCache.delete(src);
        };
        img.src = src;
        imgCache.set(src, rec);
      }
      return rec.loaded && rec.img.naturalWidth > 0 ? rec.img : null;
    }

    function getPattern(src) {
      if (patternCache.has(src)) return patternCache.get(src);
      const img = getImage(src);
      if (!img) return null;
      const off = document.createElement('canvas');
      off.width = 96;
      off.height = 96;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, 96, 96);
      const pat = ctx.createPattern(off, 'repeat');
      if (pat) patternCache.set(src, pat);
      return pat;
    }

    // Warm up key assets immediately
    Object.values(PARALLAX_ASSETS).forEach(getImage);
    Object.values(biomeGroundAssets).forEach(getImage);
    Object.values(biomePropAssets).forEach((map) => Object.values(map).forEach(getImage));
    Object.values(critterAssets).forEach((arr) => arr.forEach(getImage));
    Object.values(playerAssets).forEach(getImage);
    getImage(starAsset);
    getImage(signAsset);
    getImage('assets/world/prop-cloud-1.png');
    getImage('assets/world/prop-cloud-2.png');

    // Deterministic procedural background entities (stars, birds, motes, rain, wind, mist)
    const bgStars = Array.from({ length: 54 }, (_, i) => ({
      x: ((i * 73.1 + 19) % 100) / 100,
      y: ((i * 37.7 + 7) % 52) / 100,
      r: 0.9 + (i % 3) * 0.55,
      phase: i * 1.13,
      speed: 1.4 + (i % 4) * 0.45,
    }));

    const skyBirds = Array.from({ length: 5 }, (_, i) => ({
      baseX: 0.14 + i * 0.19,
      y: 0.08 + (i % 3) * 0.055,
      scale: 0.72 + (i % 3) * 0.22,
      speed: 0.011 + (i % 3) * 0.004,
      phase: i * 1.9,
    }));

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speedY: 0.008 + Math.random() * 0.014,
      driftX: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.65,
      alpha: 0.42 + Math.random() * 0.48,
    }));

    const rainDrops = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 14 + Math.random() * 14,
      speed: 1.15 + Math.random() * 0.45,
      alpha: 0.28 + Math.random() * 0.34,
    }));

    const rainRipples = Array.from({ length: 10 }, (_, i) => ({
      x: 0.06 + i * 0.095 + (Math.random() - 0.5) * 0.04,
      yOff: 8 + Math.random() * 28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 0.5,
    }));

    const windRibbons = Array.from({ length: 9 }, (_, i) => ({
      y: 0.18 + (i % 5) * 0.13 + Math.random() * 0.04,
      w: 130 + Math.random() * 90,
      speed: 0.18 + Math.random() * 0.12,
      phase: Math.random(),
      alpha: 0.26 + Math.random() * 0.26,
    }));

    const mistWisps = Array.from({ length: 4 }, (_, i) => ({
      x: i * 0.33,
      y: 0.42 + (i % 2) * 0.14,
      rx: 0.36 + (i % 2) * 0.08,
      ry: 0.13 + (i % 3) * 0.03,
      speed: 0.014 + i * 0.004,
      phase: i * 1.4,
    }));

    const stormDrops = Array.from({ length: 96 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 20 + Math.random() * 18,
      speed: 1.75 + Math.random() * 0.65,
      alpha: 0.32 + Math.random() * 0.42,
    }));

    const stormRipples = Array.from({ length: 16 }, (_, i) => ({
      x: 0.03 + i * 0.062 + (Math.random() - 0.5) * 0.03,
      yOff: 6 + Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 0.7,
    }));

    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const lightning = {
      cooldown: 3.2,
      flashAlpha: 0,
      boltTimer: 0,
      boltDuration: 0.28,
      segments: [],
      branches: [],
    };

    function buildLightningBolt(w, baseGY) {
      const startX = w * (0.16 + Math.random() * 0.68);
      const startY = -10;
      const targetY = baseGY * (0.58 + Math.random() * 0.34);
      const segs = [{ x: startX, y: startY }];
      const branches = [];
      const steps = 11;
      let cx = startX;
      let cy = startY;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        cx += (Math.random() - 0.5) * 58;
        cy = startY + (targetY - startY) * t;
        segs.push({ x: cx, y: cy });
        if (i >= 2 && i <= steps - 2 && Math.random() < 0.45) {
          const branch = [{ x: cx, y: cy }];
          let bx = cx;
          let by = cy;
          const bDir = Math.random() < 0.5 ? -1 : 1;
          for (let j = 0; j < 4; j++) {
            bx += bDir * (14 + Math.random() * 24);
            by += 18 + Math.random() * 26;
            branch.push({ x: bx, y: by });
          }
          branches.push(branch);
        }
      }
      return { segs, branches };
    }

    function triggerLightning(vwHint, groundYHint, silent = false) {
      const w = vwHint || vw || 1280;
      const gy = groundYHint || Math.round((vh || 720) * 0.78);
      const bolt = buildLightningBolt(w, gy);
      lightning.segments = bolt.segs;
      lightning.branches = bolt.branches;
      lightning.boltDuration = 0.30;
      lightning.boltTimer = lightning.boltDuration;
      lightning.flashAlpha = reducedMotion ? 0.08 : 0.24;
      lightning.cooldown = 4.8 + Math.random() * 4.8;
      if (!silent && typeof config.onLightning === 'function') {
        config.onLightning();
      }
    }

    // Transient canvas particle effects (star bursts, release orbs)
    const particles = [];

    function spawnStarBurst(sx, sy) {
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const speed = 42 + Math.random() * 44;
        particles.push({
          kind: 'spark',
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.25,
          r: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#ffe57f' : '#fff8d6',
        });
      }
    }

    function spawnReleaseMotes(originX, originY, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'release',
          x: originX + (Math.random() - 0.5) * 160,
          y: originY + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 32,
          vy: -(68 + Math.random() * 64),
          life: -Math.random() * 0.3,
          maxLife: 2.6 + Math.random() * 1.6,
          r: 5 + Math.random() * 5,
          color: i % 2 === 0 ? 'rgba(255,244,198,0.9)' : 'rgba(182,232,216,0.9)',
        });
      }
    }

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

    function drawTiledStrip(img, offsetX, bottomY, tileW, tileH, clipHeight, alpha) {
      if (!img) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const topY = bottomY - clipHeight;
      ctx.beginPath();
      ctx.rect(0, topY, vw, clipHeight);
      ctx.clip();

      const drawY = bottomY - tileH;
      let startX = -mod(-offsetX, tileW);
      if (startX > 0) startX -= tileW;
      let x = startX;
      while (x < vw + tileW) {
        const x0 = Math.round(x);
        const x1 = Math.round(x + tileW);
        ctx.drawImage(img, x0, drawY, x1 - x0, tileH);
        x += tileW;
      }
      ctx.restore();
    }

    function drawSoftMistBand(bottomY, height, color) {
      const grad = ctx.createLinearGradient(0, bottomY - height, 0, bottomY);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, bottomY - height, vw, height);
    }

    function drawSpriteContain(img, x, bottomY, boxW, boxH) {
      if (!img) return;
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      if (!natW || !natH) return;
      const scale = Math.min(boxW / natW, boxH / natH);
      const dw = natW * scale;
      const dh = natH * scale;
      const dx = x + (boxW - dw) * 0.5;
      const dy = bottomY - dh;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function drawShadowEllipse(cx, cy, rx, ry, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
        reducedMotion,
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
      if (theme.starsAlpha > 0.01) {
        ctx.save();
        for (let i = 0; i < bgStars.length; i++) {
          const s = bgStars[i];
          const tw = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
          ctx.globalAlpha = theme.starsAlpha * tw;
          ctx.fillStyle = '#f8fbff';
          ctx.beginPath();
          ctx.arc(s.x * vw, s.y * vh, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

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
        const img = getImage(c.src);
        if (!img) continue;
        const driftOffset = elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        const ch = (img.naturalHeight / img.naturalWidth) * c.w;
        ctx.drawImage(img, sx, c.y, c.w, ch);
      }
      ctx.restore();

      // 6. Ambient Sky Birds (daytime clear & windy)
      if (!isNight && (weather === 'clear' || weather === 'windy')) {
        ctx.save();
        ctx.strokeStyle = time === 'sunset' ? 'rgba(68,42,52,0.52)' : 'rgba(54,84,104,0.48)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let i = 0; i < skyBirds.length; i++) {
          const b = skyBirds[i];
          const bx = mod((b.baseX + elapsed * b.speed) * vw, vw + 80) - 40;
          const by = b.y * vh + Math.sin(elapsed * 1.4 + b.phase) * 7;
          const wing = Math.sin(elapsed * 5.2 + b.phase) * 4.5;
          const s = 8 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - s, by - wing);
          ctx.quadraticCurveTo(bx - s * 0.35, by - wing * 0.3 - 3, bx, by);
          ctx.quadraticCurveTo(bx + s * 0.35, by - wing * 0.3 - 3, bx + s, by - wing);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 7. Distant Parallax Backdrop Strips
      const isStormyMood = biome === 'storm' || biome === 'ruins' || biome === 'gale' || weather === 'storm';
      const ridgeDrift = elapsed * 4.5 * cloudSpeedMult;
      drawTiledStrip(
        getImage(PARALLAX_ASSETS.cloudRidge),
        -(camX * 0.06 + ridgeDrift),
        biome === 'coast' ? baseGroundY - 120 : baseGroundY - 24,
        614,
        240,
        240,
        isNight ? 0.22 : isStormyMood ? 0.24 : 0.84
      );

      if (biome === 'meadow') {
        drawTiledStrip(
          getTintedStrip(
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
        drawSoftMistBand(baseGroundY - 58, 120, theme.mistFar);
        drawTiledStrip(
          getTintedStrip(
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
          getTintedStrip(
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
          getTintedStrip(PARALLAX_ASSETS.desertFar, dFilter, 0.52),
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
          sFilter ? getTintedStrip(PARALLAX_ASSETS.snowFar, sFilter, 0) : getImage(PARALLAX_ASSETS.snowFar),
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
          getTintedStrip(PARALLAX_ASSETS.autumnFar, aFilter, 0.5),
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

      drawSoftMistBand(baseGroundY - 12, 110, theme.mistMid);

      // Wind sway multiplier so trees, bushes & flowers breathe gently in every weather
      const windSwayMult =
        weather === 'storm' ? 3.5 : weather === 'windy' ? 2.6 : weather === 'rain' ? 1.65 : weather === 'mist' ? 0.85 : 1.0;
      const windFreq =
        weather === 'storm' ? 3.2 : weather === 'windy' ? 2.4 : weather === 'rain' ? 1.8 : 1.25;
      const propTimeFilter = getPropTimeFilter(time);

      // 8. Far Trees (0.64x depth parallax) with gentle canopy sway & time-of-day harmony
      const farCam = mod(camX * 0.64, worldWidth);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.62 : 0.82;
      for (let i = 0; i < farTrees.length; i++) {
        const t = farTrees[i];
        const dx = wrappedDelta(t.x, farCam, worldWidth);
        const sx = anchorX + dx - t.w * 0.5;
        if (sx + t.w < -40 || sx > vw + 40) continue;
        const slot = resolveBiomePropSlot(t.kind, biome, i);
        let img = null;
        if (slot.custom) {
          img = getCustomPropEntry(slot.custom, time).canvas;
        } else {
          const propMap = biomePropAssets[t.kind];
          const src = propMap && (propMap[biome] || (biome === 'forest' ? propMap.meadow : null));
          img = (propTimeFilter ? getTintedStrip(src, propTimeFilter, 0) : null) || getImage(src);
        }
        if (!img) continue;
        const phase = t.x * 0.017 + i * 0.9;
        const skew = Math.sin(elapsed * (windFreq * 0.82) + phase) * 0.022 * windSwayMult;
        const bottomY = baseGroundY + 4;
        ctx.save();
        ctx.translate(sx + t.w * 0.5, bottomY);
        ctx.transform(1, 0, skew, 1, 0, 0);
        drawSpriteContain(img, -t.w * 0.5, 0, t.w, t.h);
        ctx.restore();
      }
      ctx.restore();

      // 8b. Living Mid-Ground Accents (butterflies, sand wisps, leaf eddy, canopy shafts, bamboo)
      drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme);

      drawSoftMistBand(baseGroundY + 18, 90, theme.mistNear);

      // Subtle atmospheric tint wash behind foreground props for aerial depth
      if (theme.tintAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = theme.tintAlpha * 0.5;
        ctx.fillStyle = theme.tintColor;
        ctx.fillRect(0, 0, vw, baseGroundY + 20);
        ctx.restore();
      }

      // 9. Mid-Ground Props (trees, bushes, flowers, lanterns, ruins) with soft ground AO, glow & wind sway
      for (let i = 0; i < midProps.length; i++) {
        const p = midProps[i];
        const dx = wrappedDelta(p.x, camX, worldWidth);
        const sx = anchorX + dx - p.w * 0.5;
        if (sx + p.w < -60 || sx > vw + 60) continue;
        const py = getBlockHeightAt(p.x, biome);
        const bottomY = baseGroundY - py + 3;
        drawShadowEllipse(sx + p.w * 0.5, bottomY - 1, p.w * 0.34, 6, theme.ao, 0.8);

        const slot = resolveBiomePropSlot(p.kind, biome, i);
        let img = null;
        let glowSpec = null;
        let drawW = p.w;
        let drawH = p.h;
        if (slot.custom) {
          const entry = getCustomPropEntry(slot.custom, time);
          img = entry.canvas;
          glowSpec = entry.glow;
          if (p.kind === 'flower') {
            if (glowSpec || slot.custom === 'stoneLantern' || slot.custom === 'snowLantern' || slot.custom === 'desertLantern') {
              drawW = 86;
              drawH = 92;
            } else {
              drawW = 70;
              drawH = 66;
            }
          } else if (slot.custom === 'galeCairn') {
            drawW = Math.min(p.w, 108);
            drawH = Math.min(p.h, 112);
          } else if (slot.custom === 'stormRefugeLantern' || slot.custom === 'ruinsAlcoveLamp' || slot.custom === 'galeWindbreakLantern') {
            drawW = Math.max(p.w, 96);
            drawH = Math.min(p.h, 150);
          }
        } else {
          const propMap = biomePropAssets[p.kind];
          const src = propMap && (propMap[biome] || (biome === 'forest' ? propMap.meadow : null));
          img = (propTimeFilter ? getTintedStrip(src, propTimeFilter, 0) : null) || getImage(src);
        }
        if (!img) continue;

        const isLantern = !!(glowSpec);
        const phase = p.x * 0.021 + i * 1.1;
        const isSoft = p.kind === 'flower' || p.kind === 'bush';
        const amp = isLantern ? 0.004 : isSoft ? 0.055 : 0.032;
        const freq = isSoft ? windFreq * 1.35 : windFreq;
        const sway = (Math.sin(elapsed * freq + phase) + 0.35 * Math.sin(elapsed * freq * 1.9 + phase * 0.7)) * amp * windSwayMult;

        if (glowSpec) {
          const natW = img.width || drawW;
          const natH = img.height || drawH;
          const sc = Math.min(drawW / natW, drawH / natH);
          const dw = natW * sc;
          const dh = natH * sc;
          const gx = sx + p.w * 0.5 + (glowSpec.relX - 0.5) * dw;
          const gy = bottomY - dh + glowSpec.relY * dh;
          const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.4 + i * 1.3);
          const gr = glowSpec.radius * pulse;
          const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
          lg.addColorStop(0, glowSpec.color);
          lg.addColorStop(1, 'rgba(255,212,128,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(sx + p.w * 0.5, bottomY);
        ctx.transform(1, 0, sway, 1, 0, 0);
        drawSpriteContain(img, -drawW * 0.5, 0, drawW, drawH);
        ctx.restore();
      }

      // 10. Curved Rolling Mountain / Hill Ground (CanvasPattern + Calm Depth Fade + Cap + Living Rim Flora)
      const step = 28;
      const pts = [];
      for (let sx = -step; sx <= vw + step * 2; sx += step) {
        const wx = camX + (sx - anchorX);
        pts.push({ x: sx, y: baseGroundY - getBlockHeightAt(wx, biome) });
      }

      const groundPat = getPattern(biomeGroundAssets[biome] || biomeGroundAssets.meadow);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(pts[pts.length - 1].x, vh + 10);
      ctx.lineTo(pts[0].x, vh + 10);
      ctx.closePath();

      if (groundPat) {
        const tileShiftX = -mod(camX - anchorX, 96);
        ctx.save();
        ctx.translate(tileShiftX, 0);
        ctx.fillStyle = groundPat;
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = '#9d744f';
        ctx.fill();
      }

      if (theme.tintAlpha > 0.01) {
        ctx.fillStyle = theme.tintColor;
        ctx.globalAlpha = theme.tintAlpha * 0.65;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Soft vertical ground depth fade so the lower HUD & controls rest over calm ground
      const depthGrad = ctx.createLinearGradient(0, baseGroundY - 60, 0, vh);
      depthGrad.addColorStop(0, 'rgba(14,20,30,0)');
      depthGrad.addColorStop(0.55, isNight ? 'rgba(8,14,26,0.22)' : 'rgba(20,24,28,0.12)');
      depthGrad.addColorStop(1, isNight ? 'rgba(6,10,20,0.44)' : 'rgba(18,22,26,0.28)');
      ctx.fillStyle = depthGrad;
      ctx.fill();

      // Cap shadow stroke
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 11);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 11);
      ctx.strokeStyle = theme.capShadow;
      ctx.lineWidth = 22;
      ctx.stroke();

      // Main grass/sand/snow/autumn cap stroke
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 6);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 6);
      ctx.strokeStyle = theme.cap;
      ctx.lineWidth = 17;
      ctx.stroke();

      // Top rim highlight
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();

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
      const signImg = (propTimeFilter ? getTintedStrip(signAsset, propTimeFilter, 0) : null) || getImage(signAsset);
      for (let i = 0; i < signposts.length; i++) {
        const s = signposts[i];
        const dx = wrappedDelta(s.x, camX, worldWidth);
        const sx = anchorX + dx - 39;
        if (sx < -90 || sx > vw + 90) continue;
        const sy = getBlockHeightAt(s.x, biome);
        const bottomY = baseGroundY - sy + 3;
        drawShadowEllipse(sx + 39, bottomY - 1, 22, 5, theme.ao, 0.8);
        if (i === activeSignIdx) {
          const glow = ctx.createRadialGradient(sx + 39, bottomY - 40, 6, sx + 39, bottomY - 40, 52);
          glow.addColorStop(0, 'rgba(255,232,150,0.45)');
          glow.addColorStop(1, 'rgba(255,232,150,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx + 39, bottomY - 40, 52, 0, Math.PI * 2);
          ctx.fill();
        }
        drawSpriteContain(signImg, sx, bottomY, 78, 86);
        // Subtle carved-wood icon on the signpost board
        drawSignIcon(ctx, biome, sx + 39, bottomY - 52, isNight);
      }

      // 14. Companion NPCs
      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        const dx = wrappedDelta(npc.x, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -90 || sx > vw + 90) continue;
        const bottomY = baseGroundY - npc.baseY + 2;
        drawShadowEllipse(sx, bottomY - 1, 26, 6, theme.ao, 0.85);
        const npcGlow = ctx.createRadialGradient(sx, bottomY - 44, 6, sx, bottomY - 44, 48);
        npcGlow.addColorStop(0, npc.type === 'rest' ? 'rgba(182,226,255,0.34)' : 'rgba(176,240,186,0.34)');
        npcGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = npcGlow;
        ctx.beginPath();
        ctx.arc(sx, bottomY - 44, 48, 0, Math.PI * 2);
        ctx.fill();

        const npcSrc = npc.type === 'rest' ? playerAssets.rest : playerAssets.idle;
        const baseNpcFilter =
          npc.type === 'rest'
            ? 'hue-rotate(56deg) saturate(0.95) brightness(1.04)'
            : npc.type === 'guide'
              ? 'hue-rotate(155deg) saturate(0.85) brightness(1.05)'
              : 'hue-rotate(-32deg) saturate(0.95) brightness(1.05)';
        const todNpcFilter =
          isNight
            ? `${baseNpcFilter} brightness(0.76) saturate(0.84)`
            : time === 'sunset'
              ? `${baseNpcFilter} sepia(0.18) brightness(0.92)`
              : baseNpcFilter;
        const npcImg = getTintedStrip(npcSrc, todNpcFilter, 0) || getImage(npcSrc);
        ctx.save();
        ctx.translate(sx, bottomY);
        ctx.scale(npc.facing || 1, 1);
        if (npcImg) {
          ctx.globalAlpha = isNight ? 0.84 : 0.95;
          drawSpriteContain(npcImg, -46, 0, 92, 138);
        }
        ctx.restore();
      }

      // 15. Peaceful Moving Critters (meadow & autumn)
      if (biome === 'meadow' || biome === 'autumn') {
        for (let i = 0; i < snails.length; i++) {
          const s = snails[i];
          const dx = wrappedDelta(s.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -50 || sx > vw + 50) continue;
          const by = baseGroundY - getBlockHeightAt(s.x, biome) + 2;
          const ang = (getSlopeAngleDeg(s.x, biome) * Math.PI) / 180;
          ctx.save();
          ctx.translate(sx, by);
          ctx.rotate(ang);
          ctx.scale(s.dir === 1 ? -1 : 1, 1);
          drawSpriteContain(getImage(critterAssets.snail[s.frameIdx || 0]), -s.size * 0.5, 0, s.size, s.size);
          ctx.restore();
        }
        for (let i = 0; i < bees.length; i++) {
          const b = bees[i];
          const dx = wrappedDelta(b.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -40 || sx > vw + 40) continue;
          const groundY = getBlockHeightAt(b.x, biome);
          const bob = Math.sin(elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
          const by = baseGroundY - (groundY + b.baseY + bob);
          ctx.save();
          ctx.translate(sx, by);
          ctx.scale(b.dir === 1 ? -1 : 1, 1);
          drawSpriteContain(getImage(critterAssets.bee[b.frameIdx || 0]), -b.size * 0.5, b.size * 0.5, b.size, b.size);
          ctx.restore();
        }
        for (let i = 0; i < frogs.length; i++) {
          const f = frogs[i];
          const dx = wrappedDelta(f.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -50 || sx > vw + 50) continue;
          const groundY = getBlockHeightAt(f.x, biome);
          const aoScale = Math.max(0.45, 1 - f.y / 90);
          drawShadowEllipse(sx, baseGroundY - groundY + 1, 16 * aoScale, 4 * aoScale, theme.ao, Math.max(0.18, 0.8 - f.y / 65));
          const by = baseGroundY - (groundY + f.y) + 2;
          drawSpriteContain(getImage(critterAssets.frog[f.frameIdx || 0]), sx - f.size * 0.5, by, f.size, f.size);
        }
      }

      // 16. Collectible Floating Stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        if (st.collected) continue;
        const dx = wrappedDelta(st.x, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -60 || sx > vw + 60) continue;
        const bob = Math.sin(elapsed * 2.4 + st.phase) * 8;
        const groundAtStar = getBlockHeightAt(st.x, biome);
        const sy = baseGroundY - (Math.max(st.y, groundAtStar + 52) + bob);
        const sGlow = ctx.createRadialGradient(sx, sy, 3, sx, sy, 28);
        sGlow.addColorStop(0, 'rgba(255,228,112,0.58)');
        sGlow.addColorStop(1, 'rgba(255,228,112,0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 28, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteContain(getImage(starAsset), sx - 20, sy + 20, 40, 40);
      }

      // 17. Playable Character + Dynamic Contact Shadow + Warm Rim Halo
      const shadowBaseY = baseGroundY - player.shadowBaseY;
      const heightAbove = Math.max(0, player.y - player.shadowBaseY);
      const shadowScale = Math.max(0.38, 1 - heightAbove / 180);
      const shadowAlpha = Math.max(0.14, 0.9 - heightAbove / 160);
      ctx.save();
      ctx.translate(anchorX, shadowBaseY + 2);
      ctx.rotate((player.shadowSlopeDeg * Math.PI) / 180);
      drawShadowEllipse(0, 0, 32 * shadowScale, 7.5, theme.ao, shadowAlpha);
      ctx.restore();

      const py = baseGroundY - player.y;
      ctx.save();
      ctx.translate(anchorX, py);
      ctx.rotate((player.slopeDeg * Math.PI) / 180);
      ctx.scale(player.scaleX * player.facing, player.scaleY);

      // Soft warm/moonlight rim halo behind hero (zero drop-shadow texture cost!)
      const pGlow = ctx.createRadialGradient(0, -68, 8, 0, -68, 68);
      pGlow.addColorStop(0, theme.heroGlow);
      pGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(0, -68, 68, 0, Math.PI * 2);
      ctx.fill();

      const pSrc = playerAssets[player.sprite] || playerAssets.idle;
      const pFilter =
        isNight
          ? 'brightness(0.76) saturate(0.86) hue-rotate(6deg)'
          : time === 'sunset'
            ? 'sepia(0.18) brightness(0.92) saturate(1.04) hue-rotate(-6deg)'
            : '';
      const pImg = (pFilter ? getTintedStrip(pSrc, pFilter, 0) : null) || getImage(pSrc);
      if (pImg) {
        drawSpriteContain(pImg, -52, 2, 104, 156);
      }

      // Restore horizontal flip before upright overlays (z / emotion FX)
      ctx.scale(player.facing, 1);

      // Emotion FX overlay above/around player sprite
      drawEmotionFx(ctx, player.emotion || 'calm', elapsed, isNight);

      // Subtle resting 'z'
      if (player.resting) {
        const zOff = (elapsed * 16) % 24;
        ctx.globalAlpha = Math.max(0, 1 - zOff / 24);
        ctx.fillStyle = isNight ? '#dfeaff' : '#4a6070';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText('z', 22, -108 - zOff);
      }
      ctx.restore();

      // 18. Ambient Motes (pollen / fireflies / snow / autumn leaves / sakura petals / lanterns)
      // Always gently animated so fireflies & particles never freeze as static dots
      // even when OS "Reduce Motion" is enabled.
      ctx.save();
      const isAsiaSakura = biome === 'asia' && !isNight;
      const isAsiaLantern = biome === 'asia' && isNight;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const isSnowOrLeaf = biome === 'snow' || biome === 'autumn' || isAsiaSakura;
        if (isSnowOrLeaf) {
          m.y += m.speedY * (isAsiaSakura ? 1.25 : 1.45) * dt;
          m.x += (m.driftX + Math.sin(elapsed * 0.9 + m.phase) * (isAsiaSakura ? 0.024 : 0.014)) * dt;
        } else if (isAsiaLantern) {
          m.y += -m.speedY * 0.55 * dt;
          m.x += Math.sin(elapsed * 0.55 + m.phase) * 0.008 * dt;
        } else {
          // Organic meandering flight for fireflies and pollen
          m.y += (-m.speedY * 0.75 + Math.cos(elapsed * 0.85 + m.phase * 1.3) * 0.016) * dt;
          m.x += (m.driftX * 1.2 + Math.sin(elapsed * 0.95 + m.phase) * 0.02) * dt;
        }
        if (m.y < -0.04) m.y = 1.03;
        if (m.y > 1.04) m.y = -0.03;
        if (m.x < -0.03) m.x = 1.03;
        if (m.x > 1.03) m.x = -0.03;

        const mx = m.x * vw;
        const my = m.y * vh;
        const pulseSpeed = isNight ? 2.6 : 1.9;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * pulseSpeed + m.phase));

        if (isAsiaLantern) {
          // Render every 2nd mote as a calm warm glowing paper lantern
          if (i % 2 !== 0) continue;
          const lw = 8 * m.scale;
          const lh = 11 * m.scale;
          const haloR = lw * 3.2;
          ctx.globalAlpha = 0.42 + 0.28 * pulse;
          const lg = ctx.createRadialGradient(mx, my, 1, mx, my, haloR);
          lg.addColorStop(0, 'rgba(255,212,126,0.72)');
          lg.addColorStop(0.5, 'rgba(255,148,88,0.22)');
          lg.addColorStop(1, 'rgba(255,148,88,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(mx, my, haloR, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = '#ffbe78';
          ctx.beginPath();
          ctx.roundRect(mx - lw * 0.5, my - lh * 0.5, lw, lh, 3);
          ctx.fill();
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(mx, my + 1, lw * 0.24, 0, Math.PI * 2);
          ctx.fill();
        } else if (isAsiaSakura) {
          // Gently tumbling pink sakura petal
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(elapsed * 1.4 + m.phase * 2);
          ctx.globalAlpha = (m.alpha * 0.9) * (0.7 + 0.3 * pulse);
          ctx.fillStyle = i % 3 === 0 ? '#ffd8e4' : theme.mote;
          ctx.beginPath();
          ctx.ellipse(0, 0, theme.moteSize * m.scale * 1.1, theme.moteSize * m.scale * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const glowRadius = theme.moteSize * m.scale * (isNight ? 2.8 : 2.1);
          ctx.globalAlpha = m.alpha * pulse;
          if (isNight || biome === 'meadow' || biome === 'forest') {
            const mg = ctx.createRadialGradient(mx, my, 0, mx, my, glowRadius);
            mg.addColorStop(0, theme.mote);
            mg.addColorStop(0.42, theme.moteGlow);
            mg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mx, my, glowRadius, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = theme.mote;
          ctx.beginPath();
          ctx.arc(mx, my, theme.moteSize * m.scale * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 19. Weather Layers (ONLY drawn when active — always alive even under Reduce Motion)
      if (weather === 'rain') {
        ctx.save();
        ctx.strokeStyle = isNight ? 'rgba(186,214,255,0.48)' : 'rgba(220,240,255,0.58)';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        for (let i = 0; i < rainDrops.length; i++) {
          const r = rainDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.14 * dt;
          if (r.y > 1.04) {
            r.y = -0.06;
            r.x = Math.random();
          }
          if (r.x < -0.04) r.x = 1.04;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.16, ry + r.len);
          ctx.stroke();
        }
        // Ground rain ripples
        ctx.strokeStyle = isNight ? 'rgba(186,218,255,0.42)' : 'rgba(255,255,255,0.54)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < rainRipples.length; i++) {
          const rp = rainRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 4 + p * 16, 1.5 + p * 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'windy') {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed + w.phase) % 1;
          const wx = -240 + p * (vw + 480);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 12;
          const a = Math.sin(p * Math.PI) * w.alpha;
          const wg = ctx.createLinearGradient(wx, wy, wx + w.w, wy);
          wg.addColorStop(0, 'rgba(255,255,255,0)');
          wg.addColorStop(0.5, isNight ? 'rgba(196,220,255,0.85)' : 'rgba(255,255,255,0.9)');
          wg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + w.w * 0.5, wy - 7, wx + w.w, wy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'mist') {
        ctx.save();
        for (let i = 0; i < mistWisps.length; i++) {
          const mw = mistWisps[i];
          const cx = ((mw.x + Math.sin(elapsed * mw.speed * 10 + mw.phase) * 0.14) % 1.2) * vw;
          const cy = mw.y * vh;
          const rad = mw.rx * vw;
          const mg = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
          mg.addColorStop(0, isNight ? 'rgba(164,194,236,0.28)' : 'rgba(242,248,255,0.34)');
          mg.addColorStop(0.5, isNight ? 'rgba(140,174,222,0.12)' : 'rgba(242,248,255,0.14)');
          mg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, mw.ry * vh, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (weather === 'storm') {
        ctx.save();
        ctx.fillStyle = isNight ? 'rgba(8,14,26,0.32)' : 'rgba(20,30,48,0.28)';
        ctx.fillRect(0, 0, vw, vh);

        lightning.cooldown -= dt;
        if (lightning.cooldown <= 0) {
          triggerLightning(vw, baseGroundY, false);
        }

        if (lightning.boltTimer > 0 && lightning.segments.length > 1) {
          const boltAlpha = Math.max(0, lightning.boltTimer / lightning.boltDuration);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(176,214,255,${(boltAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(lightning.segments[0].x, lightning.segments[0].y);
          for (let i = 1; i < lightning.segments.length; i++) {
            ctx.lineTo(lightning.segments[i].x, lightning.segments[i].y);
          }
          ctx.stroke();
          ctx.strokeStyle = `rgba(244,250,255,${(boltAlpha * 0.96).toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          for (let b = 0; b < lightning.branches.length; b++) {
            const br = lightning.branches[b];
            ctx.strokeStyle = `rgba(216,236,255,${(boltAlpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(br[0].x, br[0].y);
            for (let j = 1; j < br.length; j++) {
              ctx.lineTo(br[j].x, br[j].y);
            }
            ctx.stroke();
          }
          lightning.boltTimer = Math.max(0, lightning.boltTimer - dt);
        }

        ctx.strokeStyle = isNight ? 'rgba(182,212,255,0.56)' : 'rgba(220,236,255,0.68)';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        for (let i = 0; i < stormDrops.length; i++) {
          const r = stormDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.34 * dt;
          if (r.y > 1.06) {
            r.y = -0.06;
            r.x = Math.random() * 1.18;
          }
          if (r.x < -0.08) r.x = 1.08;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.36, ry + r.len);
          ctx.stroke();
        }

        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed * 1.85 + w.phase) % 1;
          const wx = vw + 220 - p * (vw + 460);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 14;
          const a = Math.sin(p * Math.PI) * (w.alpha * 0.85);
          const wg = ctx.createLinearGradient(wx - w.w, wy, wx, wy);
          wg.addColorStop(0, 'rgba(216,232,255,0)');
          wg.addColorStop(0.5, 'rgba(216,232,255,0.65)');
          wg.addColorStop(1, 'rgba(216,232,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx - w.w, wy + 8);
          ctx.quadraticCurveTo(wx - w.w * 0.5, wy - 4, wx, wy - 2);
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(206,228,255,0.58)';
        ctx.lineWidth = 1.3;
        for (let i = 0; i < stormRipples.length; i++) {
          const rp = stormRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.65;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 5 + p * 20, 1.8 + p * 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (lightning.flashAlpha > 0.005) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(220,238,255,${lightning.flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);
          lightning.flashAlpha = Math.max(0, lightning.flashAlpha - dt * 0.95);
        }
        ctx.restore();
      }

      // 20. Star Burst & Release Light Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life < 0) continue;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const t = pt.life / pt.maxLife;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === 'spark') pt.vy += 90 * dt;
        ctx.save();
        ctx.globalAlpha = (1 - t) * (pt.kind === 'release' ? 0.85 : 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (pt.kind === 'release' ? 1 + t * 0.8 : 1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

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
      spawnStarBurst,
      spawnReleaseMotes,
      triggerBiomeVeil,
      triggerLightning,
    };
  }

  window.createWorldCanvasRenderer = createWorldCanvasRenderer;
})();
