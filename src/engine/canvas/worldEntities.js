import { mod, wrappedDelta, drawSignIcon, drawEmotionFx } from './fxAndIcons.js';
import { resolveBiomePropSlot, getCustomPropEntry } from './props.js';
import { VIETNAM_PROP_TYPES, drawVietnamCustomProp } from './propsVietnam.js';
import { drawSpriteContain, drawShadowEllipse } from './assetCache.js';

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
    elapsed,
    isNight,
    windFreq,
    windSwayMult,
    propTimeFilter,
    biomePropAssets,
    cache,
  } = params;

  const farCam = mod(camX * 0.64, worldWidth);
  ctx.save();
  ctx.globalAlpha = isNight ? 0.62 : 0.82;
  for (let i = 0; i < farTrees.length; i++) {
    const t = farTrees[i];
    const dx = wrappedDelta(t.x, farCam, worldWidth);
    const sx = anchorX + dx - t.w * 0.5;
    if (sx + t.w < -40 || sx > vw + 40) continue;
    const slot = resolveBiomePropSlot(t.kind, biome, i);
    const phase = t.x * 0.017 + i * 0.9;
    const skew = Math.sin(elapsed * (windFreq * 0.82) + phase) * 0.022 * windSwayMult;
    const bottomY = baseGroundY + 4;
    if (slot.custom && VIETNAM_PROP_TYPES.has(slot.custom)) {
      ctx.save();
      ctx.translate(sx + t.w * 0.5, bottomY);
      ctx.transform(1, 0, skew, 1, 0, 0);
      drawVietnamCustomProp(ctx, slot.custom, t.w, t.h, time, elapsed, i * 1.3);
      ctx.restore();
      continue;
    }
    let img = null;
    if (slot.custom) {
      img = getCustomPropEntry(slot.custom, time).canvas;
    } else {
      const propMap = biomePropAssets[t.kind];
      const src = propMap && (propMap[biome] || (biome === 'forest' ? propMap.meadow : null));
      img = (propTimeFilter ? cache.getTintedStrip(src, propTimeFilter, 0) : null) || cache.getImage(src);
    }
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
    elapsed,
    theme,
    windFreq,
    windSwayMult,
    propTimeFilter,
    biomePropAssets,
    getBlockHeightAt,
    cache,
  } = params;

  for (let i = 0; i < midProps.length; i++) {
    const p = midProps[i];
    const dx = wrappedDelta(p.x, camX, worldWidth);
    const sx = anchorX + dx - p.w * 0.5;
    if (sx + p.w < -60 || sx > vw + 60) continue;
    const py = getBlockHeightAt(p.x, biome);
    const bottomY = baseGroundY - py + 3;
    drawShadowEllipse(ctx, sx + p.w * 0.5, bottomY - 1, p.w * 0.34, 6, theme.ao, 0.8);

    const slot = resolveBiomePropSlot(p.kind, biome, i);
    if (slot.custom && VIETNAM_PROP_TYPES.has(slot.custom)) {
      const vnW = p.kind === 'flower' ? 76 : p.w;
      const vnH = p.kind === 'flower' ? 86 : p.kind === 'bush' ? Math.max(p.h, 118) : p.h;
      const phase = p.x * 0.021 + i * 1.1;
      const isSoft = p.kind === 'flower' || p.kind === 'bush';
      const skew = Math.sin(elapsed * (isSoft ? windFreq * 1.25 : windFreq) + phase) * (isSoft ? 0.028 : 0.018) * windSwayMult;
      ctx.save();
      ctx.translate(sx + p.w * 0.5, bottomY);
      ctx.transform(1, 0, skew, 1, 0, 0);
      drawVietnamCustomProp(ctx, slot.custom, vnW, vnH, time, elapsed, i * 1.7);
      ctx.restore();
      continue;
    }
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
      img = (propTimeFilter ? cache.getTintedStrip(src, propTimeFilter, 0) : null) || cache.getImage(src);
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
    drawSpriteContain(ctx, img, -drawW * 0.5, 0, drawW, drawH);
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

  const groundPat = cache.getPattern(biomeGroundAssets[biome] || biomeGroundAssets.meadow);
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
      const glow = ctx.createRadialGradient(sx + 39, bottomY - 40, 6, sx + 39, bottomY - 40, 52);
      glow.addColorStop(0, 'rgba(255,232,150,0.45)');
      glow.addColorStop(1, 'rgba(255,232,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx + 39, bottomY - 40, 52, 0, Math.PI * 2);
      ctx.fill();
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
    theme,
    time,
    isNight,
    playerAssets,
    cache,
  } = params;

  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    const dx = wrappedDelta(npc.x, camX, worldWidth);
    const sx = anchorX + dx;
    if (sx < -90 || sx > vw + 90) continue;
    const bottomY = baseGroundY - npc.baseY + 2;
    drawShadowEllipse(ctx, sx, bottomY - 1, 26, 6, theme.ao, 0.85);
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
    const npcImg = cache.getTintedStrip(npcSrc, todNpcFilter, 0) || cache.getImage(npcSrc);
    ctx.save();
    ctx.translate(sx, bottomY);
    ctx.scale(npc.facing || 1, 1);
    if (npcImg) {
      ctx.globalAlpha = isNight ? 0.84 : 0.95;
      drawSpriteContain(ctx, npcImg, -46, 0, 92, 138);
    }
    ctx.restore();
  }
}

function drawCritters(ctx, params) {
  const {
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
  } = params;

  if (biome !== 'meadow' && biome !== 'autumn') return;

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
    const sGlow = ctx.createRadialGradient(sx, sy, 3, sx, sy, 28);
    sGlow.addColorStop(0, 'rgba(255,228,112,0.58)');
    sGlow.addColorStop(1, 'rgba(255,228,112,0)');
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();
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
    elapsed,
    isNight,
    playerAssets,
    cache,
  } = params;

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
  const pImg = (pFilter ? cache.getTintedStrip(pSrc, pFilter, 0) : null) || cache.getImage(pSrc);
  if (pImg) {
    drawSpriteContain(ctx, pImg, -52, 2, 104, 156);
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
