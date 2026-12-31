(() => {
  'use strict';

  /* =========================================================================
   * WorldCanvasRenderer — Single-layer hardware-accelerated Canvas 2D engine
   * Keeps all 46 original PNG assets, biomes, times, weather, lighting & FX
   * with dramatically lower GPU/CPU/RAM usage than DOM+CSS filter compositing.
   * ========================================================================= */

  const SKY_THEMES = {
    meadow: {
      dawn: {
        stops: ['#7ec5ed', '#bde6f8', '#ffe6c7', '#ffd5ad'],
        mistFar: 'rgba(255,238,214,0.38)',
        mistMid: 'rgba(255,242,224,0.32)',
        mistNear: 'rgba(255,244,198,0.26)',
        ray: 'rgba(255,244,200,0.18)',
        cap: '#8fd455',
        capShadow: '#6eb33b',
        rim: 'rgba(255,248,198,0.58)',
        ao: 'rgba(38,68,26,0.26)',
        vignette: 'rgba(34,58,66,0.13)',
        starsAlpha: 0,
        mote: 'rgba(255,248,214,0.88)',
        moteGlow: 'rgba(255,236,170,0.55)',
        moteSize: 3.0,
        cloudAlpha: 0.92,
        veil: 'rgba(255,244,224,0.0)',
        tintAlpha: 0.0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,234,174,0.46)',
      },
      sunset: {
        stops: ['#5d60a6', '#c47d96', '#f3a470', '#ffd094'],
        mistFar: 'rgba(255,190,146,0.42)',
        mistMid: 'rgba(255,182,132,0.34)',
        mistNear: 'rgba(255,194,122,0.28)',
        ray: 'rgba(255,194,132,0.22)',
        cap: '#87be48',
        capShadow: '#659632',
        rim: 'rgba(255,206,136,0.54)',
        ao: 'rgba(54,32,20,0.30)',
        vignette: 'rgba(46,22,38,0.22)',
        starsAlpha: 0.28,
        mote: 'rgba(255,214,154,0.9)',
        moteGlow: 'rgba(255,184,108,0.6)',
        moteSize: 3.0,
        cloudAlpha: 0.86,
        veil: 'rgba(255,156,96,0.16)',
        tintAlpha: 0.14,
        tintColor: '#e87e42',
        heroGlow: 'rgba(255,188,120,0.54)',
      },
      night: {
        stops: ['#0b142c', '#17274e', '#283c66', '#3c537c'],
        mistFar: 'rgba(126,160,220,0.24)',
        mistMid: 'rgba(108,142,206,0.20)',
        mistNear: 'rgba(132,170,224,0.16)',
        ray: 'rgba(192,218,255,0.12)',
        cap: '#456a4e',
        capShadow: '#2f4c36',
        rim: 'rgba(186,216,255,0.30)',
        ao: 'rgba(8,14,32,0.40)',
        vignette: 'rgba(6,10,26,0.36)',
        starsAlpha: 0.96,
        mote: 'rgba(255,236,132,0.96)',
        moteGlow: 'rgba(255,224,110,0.68)',
        moteSize: 3.4,
        cloudAlpha: 0.42,
        veil: 'rgba(18,34,72,0.42)',
        tintAlpha: 0.38,
        tintColor: '#13244f',
        heroGlow: 'rgba(188,218,255,0.46)',
      },
    },
    desert: {
      dawn: {
        stops: ['#9ed9f6', '#d8eff8', '#fcefd2', '#f8dfb3'],
        mistFar: 'rgba(250,226,178,0.36)',
        mistMid: 'rgba(249,224,172,0.28)',
        mistNear: 'rgba(248,218,158,0.22)',
        ray: 'rgba(255,238,182,0.20)',
        cap: '#ecd6aa',
        capShadow: '#cfa972',
        rim: 'rgba(255,240,194,0.58)',
        ao: 'rgba(122,74,34,0.28)',
        vignette: 'rgba(54,36,20,0.12)',
        starsAlpha: 0,
        mote: 'rgba(255,234,170,0.86)',
        moteGlow: 'rgba(247,210,128,0.5)',
        moteSize: 2.6,
        cloudAlpha: 0.88,
        veil: 'rgba(255,228,176,0.04)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,228,162,0.48)',
      },
      sunset: {
        stops: ['#6b63a0', '#cf847c', '#f2a96e', '#ffd49e'],
        mistFar: 'rgba(255,190,140,0.40)',
        mistMid: 'rgba(255,182,128,0.32)',
        mistNear: 'rgba(255,184,120,0.26)',
        ray: 'rgba(255,198,136,0.22)',
        cap: '#dda974',
        capShadow: '#b8824f',
        rim: 'rgba(255,212,152,0.54)',
        ao: 'rgba(92,46,20,0.32)',
        vignette: 'rgba(58,24,22,0.22)',
        starsAlpha: 0.25,
        mote: 'rgba(255,216,158,0.88)',
        moteGlow: 'rgba(255,184,108,0.55)',
        moteSize: 2.8,
        cloudAlpha: 0.82,
        veil: 'rgba(255,152,88,0.14)',
        tintAlpha: 0.14,
        tintColor: '#e2763c',
        heroGlow: 'rgba(255,190,122,0.52)',
      },
      night: {
        stops: ['#101936', '#1d2d56', '#31426b', '#4b5a7c'],
        mistFar: 'rgba(130,158,214,0.22)',
        mistMid: 'rgba(114,142,196,0.18)',
        mistNear: 'rgba(132,160,210,0.14)',
        ray: 'rgba(192,216,255,0.11)',
        cap: '#8c7e6c',
        capShadow: '#64594c',
        rim: 'rgba(196,218,255,0.30)',
        ao: 'rgba(10,16,36,0.40)',
        vignette: 'rgba(8,12,28,0.36)',
        starsAlpha: 0.96,
        mote: 'rgba(255,232,160,0.85)',
        moteGlow: 'rgba(245,210,128,0.55)',
        moteSize: 3.0,
        cloudAlpha: 0.4,
        veil: 'rgba(18,30,68,0.40)',
        tintAlpha: 0.36,
        tintColor: '#16244f',
        heroGlow: 'rgba(192,218,255,0.46)',
      },
    },
    snow: {
      dawn: {
        stops: ['#6da2cc', '#9fd0ea', '#dff3fc', '#eef9ff'],
        mistFar: 'rgba(222,242,255,0.38)',
        mistMid: 'rgba(222,242,255,0.30)',
        mistNear: 'rgba(235,248,255,0.26)',
        ray: 'rgba(232,246,255,0.22)',
        cap: '#eef8ff',
        capShadow: '#bed8e8',
        rim: 'rgba(255,255,255,0.78)',
        ao: 'rgba(68,96,118,0.26)',
        vignette: 'rgba(28,54,78,0.12)',
        starsAlpha: 0,
        mote: 'rgba(255,255,255,0.94)',
        moteGlow: 'rgba(220,244,255,0.6)',
        moteSize: 3.4,
        cloudAlpha: 0.92,
        veil: 'rgba(230,246,255,0.04)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(220,244,255,0.56)',
      },
      sunset: {
        stops: ['#4f6496', '#9b8fb8', '#e8b5b8', '#fce0d4'],
        mistFar: 'rgba(246,204,204,0.36)',
        mistMid: 'rgba(242,196,198,0.28)',
        mistNear: 'rgba(250,214,210,0.24)',
        ray: 'rgba(255,222,212,0.20)',
        cap: '#e6d8e0',
        capShadow: '#b5a2b2',
        rim: 'rgba(255,232,226,0.66)',
        ao: 'rgba(66,46,66,0.28)',
        vignette: 'rgba(42,26,48,0.20)',
        starsAlpha: 0.25,
        mote: 'rgba(255,248,244,0.92)',
        moteGlow: 'rgba(255,212,200,0.55)',
        moteSize: 3.4,
        cloudAlpha: 0.86,
        veil: 'rgba(236,162,158,0.12)',
        tintAlpha: 0.12,
        tintColor: '#d87e88',
        heroGlow: 'rgba(255,218,210,0.52)',
      },
      night: {
        stops: ['#0d1a33', '#1d3557', '#345278', '#4d6e96'],
        mistFar: 'rgba(148,186,232,0.24)',
        mistMid: 'rgba(132,172,222,0.20)',
        mistNear: 'rgba(156,196,240,0.16)',
        ray: 'rgba(206,228,255,0.13)',
        cap: '#8ca6be',
        capShadow: '#647e98',
        rim: 'rgba(218,236,255,0.46)',
        ao: 'rgba(10,20,40,0.38)',
        vignette: 'rgba(6,12,28,0.34)',
        starsAlpha: 0.96,
        mote: 'rgba(240,248,255,0.9)',
        moteGlow: 'rgba(196,224,255,0.6)',
        moteSize: 3.4,
        cloudAlpha: 0.44,
        veil: 'rgba(16,34,68,0.32)',
        tintAlpha: 0.28,
        tintColor: '#1b3564',
        heroGlow: 'rgba(200,228,255,0.50)',
      },
    },
    autumn: {
      dawn: {
        stops: ['#9dd8f5', '#d8eff9', '#ffe8cc', '#ffd7ad'],
        mistFar: 'rgba(255,222,182,0.36)',
        mistMid: 'rgba(255,212,162,0.28)',
        mistNear: 'rgba(255,214,154,0.22)',
        ray: 'rgba(255,224,164,0.22)',
        cap: '#e4bc82',
        capShadow: '#bd8b52',
        rim: 'rgba(255,228,172,0.56)',
        ao: 'rgba(105,58,28,0.28)',
        vignette: 'rgba(48,30,20,0.14)',
        starsAlpha: 0,
        mote: '#f08a35',
        moteGlow: 'rgba(240,146,54,0.4)',
        moteSize: 4.5,
        cloudAlpha: 0.9,
        veil: 'rgba(255,214,162,0.03)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,212,148,0.48)',
      },
      sunset: {
        stops: ['#5d5c9a', '#c67c8a', '#f29d63', '#ffc98b'],
        mistFar: 'rgba(255,186,138,0.40)',
        mistMid: 'rgba(255,176,122,0.32)',
        mistNear: 'rgba(255,182,120,0.26)',
        ray: 'rgba(255,190,124,0.22)',
        cap: '#d69d64',
        capShadow: '#ab713c',
        rim: 'rgba(255,204,142,0.52)',
        ao: 'rgba(72,34,18,0.32)',
        vignette: 'rgba(48,20,24,0.24)',
        starsAlpha: 0.28,
        mote: '#f49548',
        moteGlow: 'rgba(244,148,68,0.5)',
        moteSize: 4.5,
        cloudAlpha: 0.84,
        veil: 'rgba(255,148,88,0.15)',
        tintAlpha: 0.14,
        tintColor: '#df7138',
        heroGlow: 'rgba(255,178,108,0.52)',
      },
      night: {
        stops: ['#101630', '#1d284f', '#313d64', '#4b4f72'],
        mistFar: 'rgba(134,152,216,0.24)',
        mistMid: 'rgba(116,132,196,0.20)',
        mistNear: 'rgba(136,148,204,0.16)',
        ray: 'rgba(202,208,255,0.11)',
        cap: '#6f5c4e',
        capShadow: '#4f4036',
        rim: 'rgba(206,204,255,0.30)',
        ao: 'rgba(10,14,32,0.40)',
        vignette: 'rgba(8,10,26,0.38)',
        starsAlpha: 0.96,
        mote: 'rgba(235,152,78,0.78)',
        moteGlow: 'rgba(235,152,78,0.42)',
        moteSize: 4.0,
        cloudAlpha: 0.4,
        veil: 'rgba(20,26,64,0.42)',
        tintAlpha: 0.38,
        tintColor: '#1b2350',
        heroGlow: 'rgba(202,202,255,0.46)',
      },
    },
  };

  const PARALLAX_ASSETS = {
    cloudRidge: 'assets/world/bg-cloud-layer.png',
    mountains: 'assets/world/bg-mountains.png',
    hillsLarge: 'assets/world/bg-hills-large.png',
    forest: 'assets/world/bg-forest.png',
    desertFar: 'assets/biomes/desert/bg-far.png',
    snowFar: 'assets/biomes/snow/bg-far.png',
    autumnFar: 'assets/biomes/autumn/bg-far.png',
  };

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, camX, worldWidth) {
    let d = mod(worldX - camX, worldWidth);
    if (d > worldWidth * 0.5) d -= worldWidth;
    return d;
  }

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
      ctx.globalAlpha = rayPulse * (weather === 'rain' ? 0.35 : 1);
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
        weather === 'windy' ? 1.95 : weather === 'rain' ? 1.25 : weather === 'mist' ? 0.55 : 1.0;
      const cloudSpan = Math.max(vw + 420, 1800);
      ctx.save();
      ctx.globalAlpha = theme.cloudAlpha * (weather === 'rain' ? 0.78 : 1);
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
      const ridgeDrift = elapsed * 4.5 * cloudSpeedMult;
      drawTiledStrip(
        getImage(PARALLAX_ASSETS.cloudRidge),
        -(camX * 0.06 + ridgeDrift),
        baseGroundY - 120,
        614,
        240,
        240,
        isNight ? 0.34 : 0.84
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
        drawTiledStrip(
          getTintedStrip(PARALLAX_ASSETS.desertFar, '', 0.52),
          -camX * 0.14,
          baseGroundY + 64,
          560,
          560,
          520,
          isNight ? 0.56 : 0.9
        );
      } else if (biome === 'snow') {
        drawTiledStrip(
          getImage(PARALLAX_ASSETS.snowFar),
          -camX * 0.14,
          baseGroundY + 8,
          973,
          380,
          380,
          isNight ? 0.62 : 0.88
        );
      } else if (biome === 'autumn') {
        drawTiledStrip(
          getTintedStrip(PARALLAX_ASSETS.autumnFar, '', 0.5),
          -camX * 0.14,
          baseGroundY + 8,
          560,
          560,
          520,
          isNight ? 0.54 : 0.88
        );
      }

      drawSoftMistBand(baseGroundY - 12, 110, theme.mistMid);

      // Wind sway multiplier so trees, bushes & flowers breathe gently in every weather
      const windSwayMult =
        weather === 'windy' ? 2.6 : weather === 'rain' ? 1.65 : weather === 'mist' ? 0.85 : 1.0;
      const windFreq =
        weather === 'windy' ? 2.4 : weather === 'rain' ? 1.8 : 1.25;

      // 8. Far Trees (0.64x depth parallax) with gentle canopy sway
      const farCam = mod(camX * 0.64, worldWidth);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.48 : 0.78;
      for (let i = 0; i < farTrees.length; i++) {
        const t = farTrees[i];
        const dx = wrappedDelta(t.x, farCam, worldWidth);
        const sx = anchorX + dx - t.w * 0.5;
        if (sx + t.w < -40 || sx > vw + 40) continue;
        const src = biomePropAssets[t.kind] && biomePropAssets[t.kind][biome];
        const img = getImage(src);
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

      drawSoftMistBand(baseGroundY + 18, 90, theme.mistNear);

      // Subtle atmospheric tint wash behind foreground props for aerial depth
      if (theme.tintAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = theme.tintAlpha * 0.5;
        ctx.fillStyle = theme.tintColor;
        ctx.fillRect(0, 0, vw, baseGroundY + 20);
        ctx.restore();
      }

      // 9. Mid-Ground Props (trees, bushes, flowers) with soft ground AO & wind sway
      for (let i = 0; i < midProps.length; i++) {
        const p = midProps[i];
        const dx = wrappedDelta(p.x, camX, worldWidth);
        const sx = anchorX + dx - p.w * 0.5;
        if (sx + p.w < -60 || sx > vw + 60) continue;
        const py = getBlockHeightAt(p.x, biome);
        const bottomY = baseGroundY - py + 3;
        drawShadowEllipse(sx + p.w * 0.5, bottomY - 1, p.w * 0.34, 6, theme.ao, 0.8);
        const src = biomePropAssets[p.kind] && biomePropAssets[p.kind][biome];
        const img = getImage(src);
        if (!img) continue;
        const phase = p.x * 0.021 + i * 1.1;
        const isSoft = p.kind === 'flower' || p.kind === 'bush';
        const amp = isSoft ? 0.055 : 0.032;
        const freq = isSoft ? windFreq * 1.35 : windFreq;
        const sway = (Math.sin(elapsed * freq + phase) + 0.35 * Math.sin(elapsed * freq * 1.9 + phase * 0.7)) * amp * windSwayMult;
        ctx.save();
        ctx.translate(sx + p.w * 0.5, bottomY);
        ctx.transform(1, 0, sway, 1, 0, 0);
        drawSpriteContain(img, -p.w * 0.5, 0, p.w, p.h);
        ctx.restore();
      }

      // 10. Curved Rolling Mountain / Hill Ground (CanvasPattern + AO + Cap + Rim)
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

      // 11. One-Way Floating Ledges
      for (let i = 0; i < ledges.length; i++) {
        const l = ledges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX, worldWidth);
        const sx = anchorX + dx - l.w * 0.5;
        if (sx + l.w < -40 || sx > vw + 40) continue;
        const sy = baseGroundY - l.y;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.beginPath();
        ctx.roundRect(sx + 4, sy + 6, l.w - 8, 22, 10);
        ctx.fill();
        ctx.fillStyle = theme.capShadow;
        ctx.beginPath();
        ctx.roundRect(sx, sy + 6, l.w, 20, 10);
        ctx.fill();
        ctx.fillStyle = theme.cap;
        ctx.beginPath();
        ctx.roundRect(sx, sy, l.w, 16, 8);
        ctx.fill();
        ctx.strokeStyle = theme.rim;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx + 10, sy + 1.5);
        ctx.lineTo(sx + l.w - 10, sy + 1.5);
        ctx.stroke();
        ctx.restore();
      }

      // 12. Gentle Thorns
      for (let i = 0; i < thorns.length; i++) {
        const th = thorns[i];
        const center = th.x + th.w * 0.5;
        const dx = wrappedDelta(center, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -60 || sx > vw + 60) continue;
        const sy = baseGroundY - th.baseY + 4;
        const angle = (getSlopeAngleDeg(center, biome) * Math.PI) / 180;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(angle);
        ctx.fillStyle = isNight ? '#58443d' : '#7b5546';
        const spikes = 3;
        const sw = th.w / spikes;
        for (let s = 0; s < spikes; s++) {
          const lx = -th.w * 0.5 + s * sw;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx + sw * 0.5, -13);
          ctx.lineTo(lx + sw, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 13. Wooden Signposts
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
        drawSpriteContain(getImage(signAsset), sx, bottomY, 78, 86);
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
        const npcImg = getTintedStrip(
          npcSrc,
          npc.type === 'rest'
            ? 'hue-rotate(56deg) saturate(0.95) brightness(1.04)'
            : npc.type === 'guide'
              ? 'hue-rotate(155deg) saturate(0.85) brightness(1.05)'
              : 'hue-rotate(-32deg) saturate(0.95) brightness(1.05)',
          0
        ) || getImage(npcSrc);
        ctx.save();
        ctx.translate(sx, bottomY);
        ctx.scale(npc.facing || 1, 1);
        if (npcImg) {
          ctx.globalAlpha = isNight ? 0.78 : 0.94;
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

      const pImg = getImage(playerAssets[player.sprite] || playerAssets.idle);
      if (pImg) {
        drawSpriteContain(pImg, -52, 2, 104, 156);
      }

      // Subtle resting 'z'
      if (player.resting) {
        ctx.scale(player.facing, 1);
        const zOff = (elapsed * 16) % 24;
        ctx.globalAlpha = Math.max(0, 1 - zOff / 24);
        ctx.fillStyle = isNight ? '#dfeaff' : '#4a6070';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText('z', 22, -108 - zOff);
      }
      ctx.restore();

      // 18. Ambient Motes (pollen / fireflies / snow / autumn leaves)
      // Always gently animated so fireflies & particles never freeze as static dots
      // even when OS "Reduce Motion" is enabled.
      ctx.save();
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const isSnowOrLeaf = biome === 'snow' || biome === 'autumn';
        if (isSnowOrLeaf) {
          m.y += m.speedY * 1.45 * dt;
          m.x += (m.driftX + Math.sin(elapsed * 0.9 + m.phase) * 0.014) * dt;
        } else {
          // Organic meandering flight for fireflies and pollen
          m.y += (-m.speedY * 0.75 + Math.cos(elapsed * 0.85 + m.phase * 1.3) * 0.016) * dt;
          m.x += (m.driftX * 1.2 + Math.sin(elapsed * 0.95 + m.phase) * 0.02) * dt;
        }
        if (m.y < -0.02) m.y = 1.02;
        if (m.y > 1.02) m.y = -0.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;

        const mx = m.x * vw;
        const my = m.y * vh;
        const pulseSpeed = isNight ? 2.6 : 1.9;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * pulseSpeed + m.phase));
        const glowRadius = theme.moteSize * m.scale * (isNight ? 2.8 : 2.1);
        ctx.globalAlpha = m.alpha * pulse;
        if (isNight || biome === 'meadow') {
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
    };
  }

  window.createWorldCanvasRenderer = createWorldCanvasRenderer;
})();
