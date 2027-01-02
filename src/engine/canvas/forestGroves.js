import { mod, wrappedDelta } from './fxAndIcons.js';
import { drawSpriteContain } from './assetCache.js';
import { composeWeatherFilter, drawTreeRainDrips } from './weatherEffects.js';

// Dense, intertwined natural forest groves & companion tree rows for uninhabited
// or wooded areas. Trees are grouped into organic overlapping clusters separated
// by scenic vista clearings so the distant painted backdrop, sky, and landmarks
// remain clearly visible behind them.

const FOREST_GROVE_CONFIGS = {
  forest: {
    backSpacing: 260,
    backParallax: 0.44,
    backAlpha: 0.52,
    backScale: 0.88,
    midClusters: [
      // Dense overlapping clusters framing clearings around signposts/NPCs/ledges
      { x: 140, trees: [{ ox: -46, h: 178, kind: 'pine' }, { ox: 0, h: 214, kind: 'tree', flip: true }, { ox: 52, h: 168, kind: 'pine', flip: true }], shrub: true },
      { x: 520, trees: [{ ox: -44, h: 186, kind: 'tree' }, { ox: 12, h: 204, kind: 'pine' }, { ox: 60, h: 158, kind: 'pine', flip: true }], shrub: true },
      { x: 930, trees: [{ ox: -36, h: 192, kind: 'pine', flip: true }, { ox: 26, h: 172, kind: 'tree' }], shrub: true },
      { x: 1560, trees: [{ ox: -52, h: 176, kind: 'pine' }, { ox: -4, h: 218, kind: 'tree', flip: true }, { ox: 48, h: 194, kind: 'pine' }, { ox: 92, h: 156, kind: 'tree' }], shrub: true },
      { x: 1990, trees: [{ ox: -42, h: 188, kind: 'pine', flip: true }, { ox: 16, h: 206, kind: 'tree' }, { ox: 64, h: 164, kind: 'pine' }], shrub: true },
      { x: 2560, trees: [{ ox: -48, h: 198, kind: 'tree', flip: true }, { ox: 6, h: 172, kind: 'pine' }, { ox: 54, h: 190, kind: 'pine', flip: true }], shrub: true },
      { x: 3020, trees: [{ ox: -44, h: 182, kind: 'pine' }, { ox: 14, h: 216, kind: 'tree' }, { ox: 68, h: 168, kind: 'pine', flip: true }], shrub: true },
      { x: 3420, trees: [{ ox: -36, h: 194, kind: 'tree', flip: true }, { ox: 24, h: 174, kind: 'pine' }], shrub: true },
    ],
  },
  autumn: {
    backSpacing: 340,
    backParallax: 0.42,
    backAlpha: 0.44,
    backScale: 0.8,
    midClusters: [
      { x: 180, trees: [{ ox: -34, h: 166, kind: 'tree', flip: true }, { ox: 26, h: 188, kind: 'tree' }], shrub: true },
      { x: 1080, trees: [{ ox: -40, h: 172, kind: 'tree' }, { ox: 18, h: 154, kind: 'tree', flip: true }], shrub: true },
      { x: 1640, trees: [{ ox: -46, h: 178, kind: 'tree', flip: true }, { ox: 14, h: 192, kind: 'tree' }, { ox: 62, h: 148, kind: 'tree' }], shrub: true },
      { x: 2740, trees: [{ ox: -38, h: 168, kind: 'tree' }, { ox: 24, h: 186, kind: 'tree', flip: true }], shrub: true },
      { x: 3450, trees: [{ ox: -34, h: 162, kind: 'tree', flip: true }, { ox: 22, h: 176, kind: 'tree' }], shrub: true },
    ],
  },
  snow: {
    backSpacing: 340,
    backParallax: 0.42,
    backAlpha: 0.46,
    backScale: 0.8,
    midClusters: [
      { x: 210, trees: [{ ox: -36, h: 176, kind: 'tree' }, { ox: 22, h: 152, kind: 'tree', flip: true }], shrub: false },
      { x: 1580, trees: [{ ox: -46, h: 188, kind: 'tree', flip: true }, { ox: 10, h: 162, kind: 'tree' }, { ox: 56, h: 146, kind: 'tree', flip: true }], shrub: false },
      { x: 2560, trees: [{ ox: -38, h: 178, kind: 'tree' }, { ox: 24, h: 156, kind: 'tree', flip: true }], shrub: false },
      { x: 3440, trees: [{ ox: -32, h: 168, kind: 'tree', flip: true }, { ox: 24, h: 148, kind: 'tree' }], shrub: false },
    ],
  },
  sapa: {
    backSpacing: 360,
    backParallax: 0.4,
    backAlpha: 0.4,
    backScale: 0.78,
    midClusters: [
      { x: 240, trees: [{ ox: -32, h: 162, kind: 'tree' }, { ox: 28, h: 146, kind: 'tree', flip: true }], shrub: true },
      { x: 1520, trees: [{ ox: -40, h: 174, kind: 'tree', flip: true }, { ox: 18, h: 156, kind: 'tree' }], shrub: true },
      { x: 2740, trees: [{ ox: -36, h: 168, kind: 'tree' }, { ox: 26, h: 148, kind: 'tree', flip: true }], shrub: true },
      { x: 3360, trees: [{ ox: -30, h: 158, kind: 'tree', flip: true }, { ox: 24, h: 144, kind: 'tree' }], shrub: true },
    ],
  },
  asia: {
    backSpacing: 390,
    backParallax: 0.4,
    backAlpha: 0.36,
    backScale: 0.76,
    midClusters: [
      { x: 220, trees: [{ ox: -30, h: 156, kind: 'tree' }, { ox: 28, h: 138, kind: 'tree', flip: true }], shrub: true },
      { x: 1560, trees: [{ ox: -38, h: 168, kind: 'tree', flip: true }, { ox: 20, h: 150, kind: 'tree' }], shrub: true },
      { x: 2980, trees: [{ ox: -34, h: 162, kind: 'tree' }, { ox: 24, h: 142, kind: 'tree', flip: true }], shrub: true },
    ],
  },
  coast: {
    backSpacing: 380,
    backParallax: 0.42,
    backAlpha: 0.34,
    backScale: 0.72,
    midClusters: [
      { x: 160, trees: [{ ox: -38, h: 176, kind: 'tree', flip: true }, { ox: 26, h: 204, kind: 'tree' }], shrub: true },
      { x: 760, trees: [{ ox: -34, h: 164, kind: 'tree' }, { ox: 30, h: 188, kind: 'tree', flip: true }], shrub: true },
      { x: 1360, trees: [{ ox: -42, h: 182, kind: 'tree', flip: true }, { ox: 18, h: 212, kind: 'tree' }, { ox: 68, h: 158, kind: 'tree', flip: true }], shrub: true },
      { x: 1960, trees: [{ ox: -36, h: 174, kind: 'tree' }, { ox: 28, h: 198, kind: 'tree', flip: true }], shrub: true },
      { x: 2560, trees: [{ ox: -44, h: 184, kind: 'tree', flip: true }, { ox: 16, h: 208, kind: 'tree' }, { ox: 66, h: 162, kind: 'tree' }], shrub: true },
      { x: 3120, trees: [{ ox: -34, h: 170, kind: 'tree' }, { ox: 30, h: 194, kind: 'tree', flip: true }], shrub: true },
    ],
  },
  meadow: {
    backSpacing: 460,
    backParallax: 0.4,
    backAlpha: 0.32,
    backScale: 0.74,
    midClusters: [
      { x: 150, trees: [{ ox: -30, h: 152, kind: 'tree' }, { ox: 28, h: 134, kind: 'tree', flip: true }], shrub: true },
      { x: 1460, trees: [{ ox: -38, h: 164, kind: 'tree', flip: true }, { ox: 18, h: 146, kind: 'tree' }], shrub: true },
      { x: 2760, trees: [{ ox: -34, h: 158, kind: 'tree' }, { ox: 24, h: 140, kind: 'tree', flip: true }], shrub: true },
    ],
  },
};

function getGroveFilter(time, isBack) {
  if (isBack) {
    if (time === 'night') return 'brightness(0.42) saturate(0.55) hue-rotate(8deg)';
    if (time === 'sunset') return 'sepia(0.32) brightness(0.76) saturate(0.76)';
    return 'brightness(0.92) saturate(0.68)';
  }
  if (time === 'night') return 'brightness(0.48) saturate(0.68) hue-rotate(6deg)';
  if (time === 'sunset') return 'sepia(0.28) brightness(0.84) saturate(0.88) hue-rotate(-6deg)';
  return 'saturate(0.92) brightness(0.96)';
}

function resolveTreeSrc(kind, biome, biomePropAssets) {
  if (kind === 'pine' && biome === 'forest') return 'assets/painted-props/pine-vinish.webp';
  if (kind === 'tree' && biome === 'forest') return 'assets/painted-props/oak.webp';
  return (biomePropAssets.tree && (biomePropAssets.tree[biome] || biomePropAssets.tree.meadow))
    || 'assets/painted-props/oak.webp';
}

function drawBackGroveRow(ctx, { biome, time, weather = 'clear', elapsed, vw, baseGroundY, camX, cfg, windFreq, windSwayMult, windLean = 0, biomePropAssets, cache }) {
  const scroll = camX * cfg.backParallax;
  const spacing = cfg.backSpacing;
  const first = Math.floor(scroll / spacing) - 1;
  const last = Math.ceil((scroll + vw) / spacing) + 1;
  const filter = composeWeatherFilter(getGroveFilter(time, true), weather, 'tree');

  ctx.save();
  ctx.globalAlpha = time === 'night' ? cfg.backAlpha * 0.78 : cfg.backAlpha;
  for (let i = first; i <= last; i++) {
    const cx = i * spacing - scroll;
    // Leave every 3rd slot as a softer clearing so the distant valley & horizon breathe
    if (mod(i, 3) === 2) continue;

    const variant = mod(i, 4);
    const baseH = (108 + variant * 12) * cfg.backScale;
    const members = variant % 2 === 0
      ? [{ ox: -28, h: baseH * 0.88, kind: 'pine', flip: variant === 0 }, { ox: 22, h: baseH, kind: 'tree', flip: variant === 2 }]
      : [{ ox: -24, h: baseH * 1.04, kind: 'tree', flip: true }, { ox: 30, h: baseH * 0.8, kind: 'pine', flip: false }];

    for (let m = 0; m < members.length; m++) {
      const mem = members[m];
      const src = resolveTreeSrc(mem.kind, biome, biomePropAssets);
      const img = (filter ? cache.getTintedStrip(src, filter, 0) : null) || cache.getImage(src);
      if (!img) continue;
      const boxW = mem.kind === 'pine' ? mem.h * 0.56 : mem.h * 0.92;
      const sway = Math.sin(elapsed * (windFreq * 0.65) + i * 1.3 + m) * 0.016 * windSwayMult + windLean * 0.65;
      ctx.save();
      ctx.translate(cx + mem.ox, baseGroundY - 12);
      ctx.transform(1, 0, sway, 1, 0, 0);
      if (mem.flip) ctx.scale(-1, 1);
      drawSpriteContain(ctx, img, -boxW * 0.5, 0, boxW, mem.h);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawMidGroveClusters(ctx, { biome, time, weather = 'clear', weatherProfile, elapsed, vw, baseGroundY, camX, worldWidth, anchorX, cfg, windFreq, windSwayMult, windLean = 0, biomePropAssets, getBlockHeightAt, cache }) {
  const filter = composeWeatherFilter(getGroveFilter(time, false), weather, 'tree');
  const shrubSrc = (biomePropAssets.bush && biomePropAssets.bush[biome]) || 'assets/painted-props/shrub.webp';
  const shrubImg = (filter ? cache.getTintedStrip(shrubSrc, filter, 0) : null) || cache.getImage(shrubSrc);
  const groveCam = mod(camX * 0.88, worldWidth);
  const isNight = time === 'night';

  ctx.save();
  for (let c = 0; c < cfg.midClusters.length; c++) {
    const cluster = cfg.midClusters[c];
    const dx = wrappedDelta(cluster.x, groveCam, worldWidth);
    const sx = anchorX + dx;
    if (sx < -220 || sx > vw + 220) continue;

    const py = getBlockHeightAt(cluster.x, biome);
    const bottomY = baseGroundY - py + 5;

    for (let t = 0; t < cluster.trees.length; t++) {
      const tree = cluster.trees[t];
      const src = resolveTreeSrc(tree.kind, biome, biomePropAssets);
      const img = (filter ? cache.getTintedStrip(src, filter, 0) : null) || cache.getImage(src);
      if (!img) continue;

      const boxW = tree.kind === 'pine' ? tree.h * 0.56 : tree.h * 0.96;
      const sway = Math.sin(elapsed * (windFreq * 0.9) + c * 1.7 + t * 0.9) * 0.024 * windSwayMult + windLean * 0.9;
      const lean = ((t % 2 === 0 ? -1 : 1) * 0.018);
      ctx.save();
      ctx.globalAlpha = t === 0 ? 0.78 : t === 1 ? 0.92 : 0.84;
      ctx.translate(sx + tree.ox, bottomY);
      ctx.transform(1, 0, sway + lean, 1, 0, 0);
      if (tree.flip) ctx.scale(-1, 1);
      drawSpriteContain(ctx, img, -boxW * 0.5, 0, boxW, tree.h);
      ctx.restore();
      if (weatherProfile && weatherProfile.isRain && t % 2 === 1) {
        drawTreeRainDrips(ctx, sx + tree.ox, bottomY, boxW * 0.78, tree.h, c + t, elapsed, weatherProfile, isNight);
      }
    }

    if (cluster.shrub && shrubImg) {
      ctx.save();
      ctx.globalAlpha = 0.86;
      drawSpriteContain(ctx, shrubImg, sx - 52, bottomY + 4, 104, 52);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawForestGroves(ctx, params) {
  const cfg = FOREST_GROVE_CONFIGS[params.biome];
  if (!cfg) return;
  drawBackGroveRow(ctx, { ...params, cfg });
  drawMidGroveClusters(ctx, { ...params, cfg });
}

export { FOREST_GROVE_CONFIGS, drawForestGroves };
