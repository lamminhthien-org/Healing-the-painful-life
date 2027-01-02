import { mod, wrappedDelta, drawSignIcon, drawEmotionFx } from './fxAndIcons.js';
import { drawSpriteContain, drawShadowEllipse } from './assetCache.js';
import { getBiomeNpcVariant } from '../../data/biomeNpcs.js';
import { composeWeatherFilter, drawTreeRainDrips } from './weatherEffects.js';

function drawFarTrees(ctx, params) {
  const {
    farTrees,
    camX,
    worldWidth,
    anchorX,
    vw,
    baseGroundY,
    biome,
    time,
    weather = 'clear',
    elapsed,
    isNight,
    windFreq,
    windSwayMult,
    windLean = 0,
    propTimeFilter,
    biomePropAssets,
    cache,
  } = params;

  const farCam = mod(camX * 0.64, worldWidth);
  const farTreeFilter = composeWeatherFilter(propTimeFilter, weather, 'tree');
  ctx.save();
  ctx.globalAlpha = isNight ? 0.62 : 0.82;
  for (let i = 0; i < farTrees.length; i++) {
    const t = farTrees[i];
    const dx = wrappedDelta(t.x, farCam, worldWidth);
    const sx = anchorX + dx - t.w * 0.5;
    if (sx + t.w < -40 || sx > vw + 40) continue;
    const phase = t.x * 0.017 + i * 0.9;
    const skew = Math.sin(elapsed * (windFreq * 0.82) + phase) * 0.024 * windSwayMult + windLean * 0.72;
    const bottomY = baseGroundY + 4;
    const propMap = biomePropAssets[t.kind];
    const src = propMap && (propMap[biome] || propMap.meadow);
    const img = (farTreeFilter ? cache.getTintedStrip(src, farTreeFilter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    ctx.save();
    ctx.translate(sx + t.w * 0.5, bottomY);
    ctx.transform(1, 0, skew, 1, 0, 0);
    drawSpriteContain(ctx, img, -t.w * 0.5, 0, t.w, t.h);
    ctx.restore();
  }
  ctx.restore();
}

function drawMidProps(ctx, params) {
  const {
    midProps,
    camX,
    worldWidth,
    anchorX,
    vw,
    baseGroundY,
    biome,
    time,
    weather = 'clear',
    weatherProfile,
    elapsed,
    theme,
    windFreq,
    windSwayMult,
    windLean = 0,
    propTimeFilter,
    biomePropAssets,
    getBlockHeightAt,
    cache,
  } = params;

  const isNight = time === 'night';
  const treeFilter = composeWeatherFilter(propTimeFilter, weather, 'tree');
  const propFilter = composeWeatherFilter(propTimeFilter, weather, 'prop');

  for (let i = 0; i < midProps.length; i++) {
    const p = midProps[i];
    const dx = wrappedDelta(p.x, camX, worldWidth);
    const sx = anchorX + dx - p.w * 0.5;
    if (sx + p.w < -60 || sx > vw + 60) continue;
    const py = getBlockHeightAt(p.x, biome);
    const bottomY = baseGroundY - py + 3;
    drawShadowEllipse(ctx, sx + p.w * 0.5, bottomY - 1, p.w * 0.34, 6, theme.ao, 0.8);

    const propMap = biomePropAssets[p.kind];
    const src = propMap && (propMap[biome] || propMap.meadow);
    const activeFilter = p.kind === 'tree' ? treeFilter : propFilter;
    const img = (activeFilter ? cache.getTintedStrip(src, activeFilter, 0) : null) || cache.getImage(src);
    if (!img) continue;
    const phase = p.x * 0.021 + i * 1.1;
    const isSoft = p.kind === 'flower' || p.kind === 'bush';
    const amp = isSoft ? 0.055 : 0.036;
    const freq = isSoft ? windFreq * 1.35 : windFreq;
    const sway = (Math.sin(elapsed * freq + phase) + 0.35 * Math.sin(elapsed * freq * 1.9 + phase * 0.7)) * amp * windSwayMult + windLean * (isSoft ? 1.0 : 0.85);
    // Broad canopies need a wider box than the old narrow vector trees.
    const artWidth = p.kind === 'tree' ? p.w * 1.65 : p.w;

    ctx.save();
    ctx.translate(sx + p.w * 0.5, bottomY);
    ctx.transform(1, 0, sway, 1, 0, 0);
    drawSpriteContain(ctx, img, -artWidth * 0.5, 0, artWidth, p.h);
    ctx.restore();

    if (p.kind === 'tree' && weatherProfile && weatherProfile.isRain) {
      drawTreeRainDrips(ctx, sx + p.w * 0.5, bottomY, artWidth * 0.72, p.h, i + 1, elapsed, weatherProfile, isNight);
    }
  }
}

const TERRAIN_RIMS = {
  meadow: 'grass', forest: 'grass', asia: 'grass', hanoi: 'grass', sapa: 'grass',
  desert: 'sand', coast: 'sand', halong: 'sand', snow: 'snow', autumn: 'autumn', hoian: 'autumn',
};

// Visible bounds of the bundled rim artwork, measured once when the assets were prepared.
const TERRAIN_CAPS = {
  grass: { shadow: '#465e36', cap: '#728c54', rim: '#b7cb89' },
  sand: { shadow: '#ae8c64', cap: '#d9c29a', rim: '#f0dfba' },
  snow: { shadow: '#7895a5', cap: '#bed2db', rim: '#eef8fa' },
  autumn: { shadow: '#755538', cap: '#a78050', rim: '#d5b277' },
};

const TERRAIN_RIM_BOUNDS = {
  grass: { y: 150 / 320, h: 49 / 320 },
  sand: { y: 138 / 320, h: 64 / 320 },
  snow: { y: 142 / 320, h: 63 / 320 },
  autumn: { y: 129 / 320, h: 71 / 320 },
};

// Cached soft radial glow canvases keyed by inner CSS color to avoid per-frame createRadialGradient allocations
const unitGlowCache = new Map();
function getUnitGlowCanvas(color) {
  if (unitGlowCache.has(color)) return unitGlowCache.get(color);
  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 128;
  const octx = off.getContext('2d');
  if (octx) {
    const grad = octx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 128, 128);
  }
  unitGlowCache.set(color, off);
  return off;
}

function drawGlowHalo(ctx, cx, cy, radius, color, alpha = 1) {
  const glow = getUnitGlowCanvas(color);
  const prevAlpha = ctx.globalAlpha;
  if (alpha !== 1) ctx.globalAlpha = prevAlpha * alpha;
  ctx.drawImage(glow, cx - radius, cy - radius, radius * 2, radius * 2);
  if (alpha !== 1) ctx.globalAlpha = prevAlpha;
}

// Place small repeating artwork along the actual terrain curve; collision stays unchanged.
function drawTerrainRim(ctx, { vw, camX, anchorX, biome, time, weather = 'clear', baseGroundY, getBlockHeightAt, isNight, cache }) {
  const kind = TERRAIN_RIMS[biome] || 'grass';
  const wetRimSrc = weather === 'rain' && kind === 'grass' ? 'assets/terrain/rim-grass-wet.webp' : '';
  const drySrc = `assets/terrain/rim-${kind}.webp`;
  const src = (wetRimSrc && cache.getImage(wetRimSrc)) ? wetRimSrc : drySrc;
  const raw = cache.getImage(src);
  if (!raw) return;
  const rimFilter = isNight
    ? 'brightness(0.48) saturate(0.7)'
    : time === 'sunset'
      ? 'sepia(0.26) brightness(0.86) saturate(0.95)'
      : '';
  const image = (rimFilter && cache.getTintedStrip(src, rimFilter, 0)) || raw;
  const bounds = src === wetRimSrc ? { y: 0, h: 1 } : TERRAIN_RIM_BOUNDS[kind];
  const width = 96;
  const height = src === wetRimSrc ? 24 : 22;
  const offset = -mod(camX - anchorX, width) - width;
  for (let x = offset; x < vw + width; x += width) {
    const wx = camX + x - anchorX;
    const y = baseGroundY - getBlockHeightAt(wx, biome);
    const nextY = baseGroundY - getBlockHeightAt(wx + width, biome);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(nextY - y, width));
    const imageWidth = image.naturalWidth || image.width;
    const imageHeight = image.naturalHeight || image.height;
    ctx.drawImage(image, 0, imageHeight * bounds.y, imageWidth, imageHeight * bounds.h, 0, -height * 0.68, width + 1, height);
    ctx.restore();
  }
}

function drawRollingGround(ctx, params) {
  const {
    vw,
    vh,
    camX,
    anchorX,
    baseGroundY,
    biome,
    time,
    weather = 'clear',
    theme,
    isNight,
    biomeGroundAssets,
    getBlockHeightAt,
    cache,
  } = params;

  const step = 28;
  const pts = [];
  for (let sx = -step; sx <= vw + step * 2; sx += step) {
    const wx = camX + (sx - anchorX);
    pts.push({ x: sx, y: baseGroundY - getBlockHeightAt(wx, biome) });
  }

  const baseGroundSrc = biomeGroundAssets[biome] || biomeGroundAssets.meadow;
  const rimKind = TERRAIN_RIMS[biome] || 'grass';
  const useWetSoil = weather === 'rain' && rimKind === 'grass';
  const wetSoilPat = useWetSoil ? cache.getPattern('assets/terrain/soil-wet.webp') : null;
  const groundPat = wetSoilPat || cache.getPattern(baseGroundSrc);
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
    const tileShiftX = -mod(camX - anchorX, 192);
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


  // Muted cap colors blend the texture into the biome-specific edge artwork.
  const cap = TERRAIN_CAPS[TERRAIN_RIMS[biome] || 'grass'];
  ctx.globalAlpha = isNight ? 0.62 : 0.9;
  // Cap shadow stroke
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y + 11);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 11);
  ctx.strokeStyle = cap.shadow;
  ctx.lineWidth = 12;
  ctx.stroke();

  // Main grass/sand/snow/autumn cap stroke
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y + 6);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 6);
  ctx.strokeStyle = cap.cap;
  ctx.lineWidth = 9;
  ctx.stroke();

  // Top rim highlight
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.strokeStyle = cap.rim;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawTerrainRim(ctx, { vw, camX, anchorX, biome, time, weather, baseGroundY, getBlockHeightAt, isNight, cache });
  ctx.restore();

  return pts;
}

function drawSignposts(ctx, params) {
  const {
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
  } = params;

  const signImg = (propTimeFilter ? cache.getTintedStrip(signAsset, propTimeFilter, 0) : null) || cache.getImage(signAsset);
  for (let i = 0; i < signposts.length; i++) {
    const s = signposts[i];
    const dx = wrappedDelta(s.x, camX, worldWidth);
    const sx = anchorX + dx - 39;
    if (sx < -90 || sx > vw + 90) continue;
    const sy = getBlockHeightAt(s.x, biome);
    const bottomY = baseGroundY - sy + 3;
    drawShadowEllipse(ctx, sx + 39, bottomY - 1, 22, 5, theme.ao, 0.8);
    if (i === activeSignIdx) {
      drawGlowHalo(ctx, sx + 39, bottomY - 40, 52, 'rgba(255,232,150,0.45)');
    }
    drawSpriteContain(ctx, signImg, sx, bottomY, 78, 86);
    // Subtle carved-wood icon on the signpost board
    drawSignIcon(ctx, biome, sx + 39, bottomY - 52, isNight);
  }
}

function drawNpcs(ctx, params) {
  const {
    npcs,
    camX,
    worldWidth,
    anchorX,
    vw,
    baseGroundY,
    biome,
    theme,
    time,
    weather = 'clear',
    weatherProfile,
    elapsed = 0,
    isNight,
    playerAssets,
    getBlockHeightAt,
    getSlopeAngleDeg,
    cache,
  } = params;

  const isRain = weather === 'rain';
  const isWindy = weather === 'windy';
  const npcSrcByType = {
    rest: (isRain && playerAssets.npcRestRain) || playerAssets.npcRest || playerAssets.rest,
    guide: (isRain && playerAssets.npcGuideRain) || playerAssets.npcGuide || playerAssets.idle,
    outlook: (isRain && playerAssets.npcOutlookRain) || playerAssets.npcOutlook || playerAssets.idle,
  };
  // Per-NPC box size, bottom sink (to seat 3/4-view paws firmly inside shadow), and foot center X offset
  const npcMetaByType = {
    rest: { w: 72, h: 78, sinkY: 8, footOffsetX: -0.04, shadowRx: 25 },
    guide: { w: 92, h: 96, sinkY: 7, footOffsetX: -0.08, shadowRx: 22 },
    outlook: { w: 84, h: 90, sinkY: 7, footOffsetX: -0.09, shadowRx: 24 },
  };
  const baseTodNpcFilter =
    isNight
      ? 'brightness(0.74) saturate(0.84)'
      : time === 'sunset'
        ? 'sepia(0.2) brightness(0.92) saturate(1.02)'
        : '';
  const todNpcFilter = composeWeatherFilter(baseTodNpcFilter, weather, 'character');

  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    const dx = wrappedDelta(npc.x, camX, worldWidth);
    const sx = anchorX + dx;
    if (sx < -90 || sx > vw + 90) continue;
    const liveY = typeof getBlockHeightAt === 'function' ? getBlockHeightAt(npc.x, biome) : npc.baseY;
    const slopeRad = typeof getSlopeAngleDeg === 'function' ? (getSlopeAngleDeg(npc.x, biome) * Math.PI) / 180 : 0;
    const meta = npcMetaByType[npc.type] || { w: 84, h: 90, sinkY: 7, footOffsetX: 0, shadowRx: 24 };
    const facing = npc.facing || 1;
    const bottomY = baseGroundY - liveY + 3;
    const variant = getBiomeNpcVariant(biome, npc.type);
    const vScale = variant.scale || 1;
    const drawW = meta.w * vScale;
    const drawH = meta.h * vScale;
    const footScreenX = sx + facing * meta.footOffsetX * drawW;

    ctx.save();
    ctx.translate(footScreenX, bottomY + 1);
    ctx.rotate(slopeRad * 0.75);
    drawShadowEllipse(ctx, 0, 0, meta.shadowRx * vScale, 6.5, theme.ao, 0.84);
    ctx.restore();

    drawGlowHalo(ctx, sx, bottomY - drawH * 0.45, 52 * vScale, variant.glow);

    // Fallback gracefully to dry sprite if rain cutout is still decoding
    const rawRainSrc = npcSrcByType[npc.type];
    const drySrc = npc.type === 'rest'
      ? (playerAssets.npcRest || playerAssets.rest)
      : npc.type === 'guide'
        ? (playerAssets.npcGuide || playerAssets.idle)
        : (playerAssets.npcOutlook || playerAssets.idle);
    const preferredSrc = variant.sprite || rawRainSrc || drySrc;
    const resolvedSrc = cache.getImage(preferredSrc) ? preferredSrc : drySrc;
    const combinedFilter = [variant.tint, todNpcFilter].filter(Boolean).join(' ');
    const npcImg = (combinedFilter ? cache.getTintedStrip(resolvedSrc, combinedFilter, 0) : null) || cache.getImage(resolvedSrc);
    const breathe = 1 + Math.sin(elapsed * (isWindy ? 3.2 : 2.1) + i * 1.7) * (isWindy ? 0.022 : 0.015);
    const windTilt = weatherProfile && isWindy
      ? (weatherProfile.windLean * 0.35 * facing)
      : weatherProfile && isRain
        ? (weatherProfile.windLean * 0.2 * facing)
        : 0;
    ctx.save();
    ctx.translate(sx, bottomY);
    ctx.rotate(slopeRad * 0.3 + windTilt);
    ctx.scale(facing, breathe);
    if (npcImg) {
      ctx.globalAlpha = isNight ? 0.88 : 0.98;
      // Anchor feet/paws snugly inside the contact shadow ellipse
      drawSpriteContain(ctx, npcImg, -drawW * 0.5, meta.sinkY * vScale, drawW, drawH);
    }
    if (npc.type === 'guide') {
      const pulse = 0.24 + 0.1 * Math.sin(elapsed * 3.1 + i);
      const lx = drawW * 0.34;
      const ly = -drawH * 0.34;
      const weatherBoost = weatherProfile ? weatherProfile.lanternWarmBoost : 0;
      const lanternR = (isNight || isRain ? 46 : 28) * vScale;
      const lanternAlpha = Math.min(0.85, (isNight ? pulse + 0.24 : pulse) + weatherBoost);
      drawGlowHalo(ctx, lx, ly, lanternR, 'rgba(255,222,140,1)', lanternAlpha);
    }
    ctx.restore();
  }
}

function drawCritters(ctx, params) {
  const {
    biome,
    weather = 'clear',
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
  } = params;

  if (biome !== 'meadow' && biome !== 'autumn') return;
  const isRain = weather === 'rain';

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
    drawSpriteContain(ctx, cache.getImage(critterAssets.snail[s.frameIdx || 0]), -s.size * 0.5, 0, s.size, s.size);
    ctx.restore();
  }
  if (!isRain) for (let i = 0; i < bees.length; i++) {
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
    drawSpriteContain(ctx, cache.getImage(critterAssets.bee[b.frameIdx || 0]), -b.size * 0.5, b.size * 0.5, b.size, b.size);
    ctx.restore();
  }
  for (let i = 0; i < frogs.length; i++) {
    const f = frogs[i];
    const dx = wrappedDelta(f.x, camX, worldWidth);
    const sx = anchorX + dx;
    if (sx < -50 || sx > vw + 50) continue;
    const groundY = getBlockHeightAt(f.x, biome);
    const aoScale = Math.max(0.45, 1 - f.y / 90);
    drawShadowEllipse(ctx, sx, baseGroundY - groundY + 1, 16 * aoScale, 4 * aoScale, theme.ao, Math.max(0.18, 0.8 - f.y / 65));
    const by = baseGroundY - (groundY + f.y) + 2;
    drawSpriteContain(ctx, cache.getImage(critterAssets.frog[f.frameIdx || 0]), sx - f.size * 0.5, by, f.size, f.size);
  }
}

function drawCollectibleStars(ctx, params) {
  const {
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
  } = params;

  for (let i = 0; i < stars.length; i++) {
    const st = stars[i];
    if (st.collected) continue;
    const dx = wrappedDelta(st.x, camX, worldWidth);
    const sx = anchorX + dx;
    if (sx < -60 || sx > vw + 60) continue;
    const bob = Math.sin(elapsed * 2.4 + st.phase) * 8;
    const groundAtStar = getBlockHeightAt(st.x, biome);
    const sy = baseGroundY - (Math.max(st.y, groundAtStar + 52) + bob);
    drawGlowHalo(ctx, sx, sy, 28, 'rgba(255,228,112,0.58)');
    drawSpriteContain(ctx, cache.getImage(starAsset), sx - 20, sy + 20, 40, 40);
  }
}

function drawPlayer(ctx, params) {
  const {
    player,
    anchorX,
    baseGroundY,
    theme,
    time,
    weather = 'clear',
    weatherProfile,
    elapsed,
    isNight,
    breathAura = 0,
    breathScale = 1,
    playerAssets,
    cache,
  } = params;

  const isRain = weather === 'rain';
  const isWindy = weather === 'windy';
  const shadowBaseY = baseGroundY - player.shadowBaseY;
  const heightAbove = Math.max(0, player.y - player.shadowBaseY);
  const shadowScale = Math.max(0.38, 1 - heightAbove / 180);
  const shadowAlpha = Math.max(0.14, 0.9 - heightAbove / 160);
  ctx.save();
  ctx.translate(anchorX, shadowBaseY + 2);
  ctx.rotate((player.shadowSlopeDeg * Math.PI) / 180);
  drawShadowEllipse(ctx, 0, 0, 32 * shadowScale, 7.5, theme.ao, shadowAlpha);
  ctx.restore();

  const py = baseGroundY - player.y;
  const isWalking = player.sprite === 'walk-1' || player.sprite === 'walk-2';
  const isJumping = player.sprite === 'jump';
  const basePFilter =
    isNight
      ? 'brightness(0.76) saturate(0.86)'
      : time === 'sunset'
        ? 'sepia(0.18) brightness(0.92) saturate(1.04)'
        : '';
  const pFilter = composeWeatherFilter(basePFilter, weather, 'character');

  const getCharImg = (src) =>
    src ? (pFilter ? cache.getTintedStrip(src, pFilter, 0) : null) || cache.getImage(src) : null;

  const windLean = weatherProfile && isWindy ? weatherProfile.windLean * 0.35 * player.facing : 0;
  ctx.save();
  ctx.translate(anchorX, py);
  ctx.rotate((player.slopeDeg * Math.PI) / 180 + windLean);
  ctx.scale(player.scaleX * player.facing, player.scaleY);

  // Soft warm/moonlight rim halo behind hero (cached radial glow, gently synced with guided breathing)
  const auraBoost = Math.max(0, Math.min(1, breathAura));
  const safeBreathScale = Number.isFinite(breathScale) ? Math.max(0.75, Math.min(1.6, breathScale)) : 1;
  const haloR = 62 * (1 + auraBoost * (safeBreathScale - 1) * 0.65 + auraBoost * 0.16);
  drawGlowHalo(ctx, 0, -52, haloR, theme.heroGlow, 0.78 + auraBoost * 0.22);
  if (auraBoost > 0.02) {
    drawGlowHalo(ctx, 0, -52, haloR * 1.28, theme.heroGlow, auraBoost * 0.36);
  }

  const preferredBodySrc = isRain && playerAssets.bodyRain && cache.getImage(playerAssets.bodyRain)
    ? playerAssets.bodyRain
    : playerAssets.body;
  const bodyImg = !player.resting ? getCharImg(preferredBodySrc) : null;
  const legBackImg = !player.resting ? getCharImg(playerAssets.legBack) : null;
  const legFrontImg = !player.resting ? getCharImg(playerAssets.legFront) : null;

  if (bodyImg && legBackImg && legFrontImg) {
    // Articulated watercolor rig: 169x320 source mapped to 57x108 grounded tightly in the shadow
    const scale = 108 / 320;
    const drawW = 169 * scale;
    const drawH = 108;
    const leftX = -drawW * 0.5;
    const groundBottomY = 4; // sinks sole snugly into contact shadow ellipse
    const topY = groundBottomY - drawH;

    const cycle = elapsed * 10.5;
    const backSwing = isWalking ? Math.sin(cycle) * 0.44 : isJumping ? -0.36 : 0;
    const frontSwing = isWalking ? -Math.sin(cycle) * 0.44 : isJumping ? 0.34 : 0;
    const backLift = isWalking ? Math.max(0, Math.cos(cycle)) * 3.0 : isJumping ? 4.5 : 0;
    const frontLift = isWalking ? Math.max(0, -Math.cos(cycle)) * 3.0 : isJumping ? 5.5 : 0;

    // Gentle body bounce ONLY compresses downward slightly on step contact — never floats!
    const torsoBobY = isWalking
      ? (1 - Math.abs(Math.sin(cycle))) * 2.4
      : isJumping
        ? -2.0
        : Math.sin(elapsed * 2.4) * 1.1;
    const torsoTilt = isWalking
      ? 0.045 + Math.sin(cycle * 2) * 0.015
      : isJumping
        ? 0.07
        : Math.sin(elapsed * (isWindy ? 2.9 : 1.7)) * (isWindy ? 0.028 : 0.012);

    const hipTopY = topY + 0.8156 * drawH;
    const pivotOffsetY = 5.5;

    const drawLeg = (img, hipNormX, wPx, hPx, swing, liftY) => {
      const hipX = leftX + hipNormX * drawW;
      const lw = wPx * scale;
      const lh = hPx * scale;
      ctx.save();
      ctx.translate(hipX, hipTopY + pivotOffsetY - liftY);
      ctx.rotate(swing);
      ctx.drawImage(img, -lw * 0.5, -pivotOffsetY, lw, lh);
      ctx.restore();
    };

    // Draw both swinging watercolor boots BEHIND the tunic hem so thigh stubs stay seamlessly tucked
    drawLeg(legBackImg, 0.4349, 40, 56, backSwing, backLift);
    drawLeg(legFrontImg, 0.6479, 43, 52, frontSwing, frontLift);

    // Draw upper body pivoting softly near waist
    ctx.save();
    ctx.translate(0, torsoBobY);
    ctx.translate(0, -24);
    ctx.rotate(torsoTilt);
    ctx.translate(0, 24);
    ctx.drawImage(bodyImg, leftX, topY, drawW, drawH);
    ctx.restore();
  } else {
    // Dedicated seated rest pose (raincoat variant in rain) or fallback
    const rawRest = isRain && playerAssets.restRain && cache.getImage(playerAssets.restRain)
      ? playerAssets.restRain
      : playerAssets.rest;
    const pSrc = player.resting ? rawRest : (playerAssets[player.sprite] || playerAssets.idle);
    const pImg = getCharImg(pSrc);
    const spriteH = player.resting ? 92 : 108;
    const spriteW = 84;
    const breathe = player.resting ? 1 + Math.sin(elapsed * 2.0) * 0.015 : 1;
    ctx.save();
    ctx.scale(1, breathe);
    if (pImg) {
      drawSpriteContain(ctx, pImg, -spriteW * 0.5, 6, spriteW, spriteH);
    }
    ctx.restore();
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
    ctx.fillText('z', 22, -92 - zOff);
  }
  ctx.restore();
}


export {
  drawFarTrees,
  drawMidProps,
  drawRollingGround,
  drawSignposts,
  drawNpcs,
  drawCritters,
  drawCollectibleStars,
  drawPlayer,
};
