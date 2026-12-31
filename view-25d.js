(function () {
  'use strict';

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, camX, worldWidth) {
    let dx = mod(worldX - camX, worldWidth);
    if (dx > worldWidth * 0.5) dx -= worldWidth;
    return dx;
  }

  // Slight per-biome palette tuning for the 3D ribbon footpath & cliff bevel
  // Slight per-biome palette tuning for the 3D ribbon footpath & cliff bevel (deckTop/deck are 100% opaque)
  const RIBBON_PALETTES = {
    meadow: { deckTop: '#8ed666', deck: '#66b144', path: 'rgba(222, 198, 150, 0.62)', dash: 'rgba(255, 250, 224, 0.16)', frontShade: 'rgba(28, 44, 18, 0.36)', lip: '#9ee073', backRim: 'rgba(218, 248, 196, 0.72)' },
    forest: { deckTop: '#66a66b', deck: '#477f4c', path: 'rgba(162, 134, 98, 0.56)', dash: 'rgba(224, 240, 210, 0.14)', frontShade: 'rgba(16, 30, 18, 0.44)', lip: '#78b87c', backRim: 'rgba(190, 228, 194, 0.56)' },
    desert: { deckTop: '#edd095', deck: '#d9aa64', path: 'rgba(250, 228, 184, 0.56)', dash: 'rgba(255, 246, 218, 0.16)', frontShade: 'rgba(104, 62, 26, 0.34)', lip: '#f4d399', backRim: 'rgba(255, 242, 212, 0.68)' },
    snow: { deckTop: '#f3f9fd', deck: '#d8e8f5', path: 'rgba(182, 210, 232, 0.56)', dash: 'rgba(255, 255, 255, 0.28)', frontShade: 'rgba(56, 84, 118, 0.28)', lip: '#ffffff', backRim: 'rgba(255, 255, 255, 0.92)' },
    autumn: { deckTop: '#e0985c', deck: '#c9743e', path: 'rgba(236, 184, 122, 0.54)', dash: 'rgba(255, 228, 186, 0.16)', frontShade: 'rgba(78, 36, 18, 0.38)', lip: '#eb9f66', backRim: 'rgba(255, 228, 194, 0.62)' },
    coast: { deckTop: '#f0dfaf', deck: '#dec68f', path: 'rgba(252, 244, 218, 0.6)', dash: 'rgba(255, 255, 255, 0.22)', frontShade: 'rgba(78, 68, 44, 0.3)', lip: '#f7e8c2', backRim: 'rgba(255, 252, 240, 0.78)' },
    asia: { deckTop: '#a3bf8a', deck: '#81a068', path: 'rgba(220, 210, 192, 0.64)', dash: 'rgba(255, 246, 248, 0.16)', frontShade: 'rgba(42, 48, 36, 0.36)', lip: '#b2cc9a', backRim: 'rgba(255, 228, 236, 0.62)' },
    storm: { deckTop: '#697b89', deck: '#4d5c69', path: 'rgba(116, 130, 144, 0.46)', dash: 'rgba(196, 214, 230, 0.14)', frontShade: 'rgba(18, 24, 32, 0.5)', lip: '#768999', backRim: 'rgba(184, 206, 224, 0.46)' },
  };

  function createView25D() {
    // Smoothly damped Sonic Rivals-inspired camera state
    const cam = {
      zoom: 1,
      lookAheadX: 0,
      tiltRad: 0,
      liftY: 0,
      blend: 0,
      initialized: false,
    };

    // Pre-seeded foreground framing slots (reuses biome 2D prop PNGs)
    const fgSlots = [];
    for (let i = 0; i < 14; i++) {
      fgSlots.push({
        offsetFactor: (i + 0.35 + ((i * 37) % 10) * 0.045) / 14,
        scale: 1.05 + ((i * 29) % 10) * 0.06,
        kind: i % 3 === 0 ? 'bush' : i % 3 === 1 ? 'flower' : 'bush',
        alpha: 0.72 + ((i * 13) % 5) * 0.05,
        phase: i * 1.4,
      });
    }

    function updateCamera(dt, frame, helpers) {
      const { player, camX, biome } = frame;
      const vx = typeof frame.playerVx === 'number' ? frame.playerVx : 0;
      const speedRatio = Math.min(1, Math.abs(vx) / 310);
      const facing = player.facing || 1;
      const heightOff = Math.max(0, (player.y || 0) - (player.shadowBaseY || 0));

      // Gentle Sonic Rivals framing: pull back on jog/jump, cozy zoom-in on rest
      const targetZoom = player.resting
        ? 1.055
        : Math.max(0.94, 1.02 - speedRatio * 0.045 - Math.min(0.035, heightOff / 3600));

      // Look ahead slightly in facing/velocity direction
      const targetLookAhead = player.resting ? facing * 12 : facing * (28 + speedRatio * 34);

      // Very subtle slope tilt (kept calm for a healing game: max ~1.25 deg)
      const slopeDeg = helpers.getSlopeAngleDeg(camX, biome);
      const clampedDeg = Math.max(-1.25, Math.min(1.25, slopeDeg * 0.11));
      const targetTiltRad = player.resting ? 0 : (clampedDeg * Math.PI) / 180;

      // Slight vertical lift when airborne
      const targetLiftY = Math.min(18, heightOff * 0.08);

      const lerp = cam.initialized ? Math.min(1, dt * 4.2) : 1;
      cam.zoom += (targetZoom - cam.zoom) * lerp;
      cam.lookAheadX += (targetLookAhead - cam.lookAheadX) * Math.min(1, dt * 3.0);
      cam.tiltRad += (targetTiltRad - cam.tiltRad) * Math.min(1, dt * 3.2);
      cam.liftY += (targetLiftY - cam.liftY) * Math.min(1, dt * 4.0);
      cam.blend += (1 - cam.blend) * Math.min(1, dt * 5.0);
      cam.initialized = true;
    }

    function applyCameraTransform(ctx, vw, vh, anchorX, baseGroundY) {
      const pivotX = vw * 0.5;
      const pivotY = Math.min(vh * 0.72, baseGroundY - 24);
      // Slight overscale (1.035) prevents edge clipping when tilted
      const effectiveZoom = cam.zoom * 1.035;
      ctx.translate(pivotX - cam.lookAheadX, pivotY + cam.liftY);
      ctx.rotate(cam.tiltRad);
      ctx.scale(effectiveZoom, effectiveZoom);
      ctx.translate(-pivotX, -pivotY);
    }

    const DECK_BACK_OFFSET = 42;
    const DECK_FRONT_OFFSET = 12;

    // Back Z-lane of the exact same midProps, strictly grounded to the deck shoulder underneath sx
    function drawMidPropsBackLayer(ctx, opts) {
      const {
        midProps,
        camX,
        worldWidth,
        anchorX,
        vw,
        baseGroundY,
        biome,
        elapsed,
        windFreq,
        windSwayMult,
        theme,
        biomePropAssets,
        getImage,
        getBlockHeightAt,
        drawSpriteContain,
        drawShadowEllipse,
      } = opts;

      const backParallax = 0.88;
      const backScale = 0.74;

      ctx.save();
      for (let i = 0; i < midProps.length; i++) {
        const p = midProps[i];
        const shiftedX = p.x + 170;
        const dx = wrappedDelta(shiftedX, camX * backParallax, worldWidth);
        const sx = anchorX + dx;
        const w = p.w * backScale;
        const h = p.h * backScale;
        if (sx + w * 0.5 < -80 || sx - w * 0.5 > vw + 80) continue;

        // CRITICAL: sample terrain height at the ACTUAL screen X beneath the trunk so props NEVER float
        const terrainX = camX + (sx - anchorX);
        const groundYHere = baseGroundY - getBlockHeightAt(terrainX, biome);
        // Tuck trunk base 8px below the rear deck rim so every tree/palm roots solidly behind the track
        const bottomY = groundYHere - DECK_BACK_OFFSET + 8;

        const propMap = biomePropAssets[p.kind];
        const src = propMap && (propMap[biome] || propMap.meadow);
        const img = getImage(src);
        if (!img) continue;

        drawShadowEllipse(sx, bottomY - 1, w * 0.34, 4.5, theme.ao, 0.32);

        const phase = shiftedX * 0.017 + i * 0.9;
        const sway =
          (Math.sin(elapsed * windFreq * 0.85 + phase) + 0.3 * Math.sin(elapsed * windFreq * 1.6 + phase)) *
          (p.kind === 'flower' || p.kind === 'bush' ? 0.04 : 0.022) *
          windSwayMult;

        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(sx, bottomY);
        ctx.transform(1, 0, sway, 1, 0, 0);
        drawSpriteContain(img, -w * 0.5, 0, w, h);
        ctx.restore();
      }
      ctx.restore();
    }

    // Sonic Rivals-inspired 3/4 oblique 3D ribbon terrain (reuses existing groundPat!)
    function drawRibbonTerrain(ctx, opts) {
      const {
        vw,
        vh,
        camX,
        anchorX,
        baseGroundY,
        biome,
        isNight,
        theme,
        groundPat,
        getBlockHeightAt,
      } = opts;

      const palette = RIBBON_PALETTES[biome] || RIBBON_PALETTES.meadow;
      const step = 24;
      const deckBackOffset = DECK_BACK_OFFSET; // depth of the top walking plane receding into Z
      const deckFrontOffset = DECK_FRONT_OFFSET; // chunky forward skirt
      const pts = [];
      for (let sx = -step * 2; sx <= vw + step * 3; sx += step) {
        const wx = camX + (sx - anchorX);
        pts.push({ x: sx, y: baseGroundY - getBlockHeightAt(wx, biome) });
      }

      // 1. Perspective Top Walking Plane (receding behind the runner)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y - deckBackOffset);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y - deckBackOffset);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + deckFrontOffset);
      ctx.closePath();

      // Solid opaque gradient from lighter far horizon edge to richer near edge (no see-through glass deck)
      const deckGrad = ctx.createLinearGradient(0, baseGroundY - 110, 0, baseGroundY + 30);
      deckGrad.addColorStop(0, palette.deckTop || palette.deck);
      deckGrad.addColorStop(1, palette.deck);
      ctx.fillStyle = deckGrad;
      ctx.fill();

      if (theme.tintAlpha > 0.01) {
        ctx.fillStyle = theme.tintColor;
        ctx.globalAlpha = theme.tintAlpha * (isNight ? 0.55 : 0.25);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Clip inside top deck to draw perspective footpath & slanted Z-depth stripes
      ctx.save();
      ctx.clip();

      // Worn center walking footpath ribbon along the rolling hill
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y - 18);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y - 18);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + 2);
      ctx.closePath();
      ctx.fillStyle = palette.path;
      ctx.fill();

      // Subtle receding Z-perspective lines (skewed slightly from screen center vanishing point!)
      const vanishX = vw * 0.5;
      const lineSpacing = 76;
      const worldShift = mod(camX - anchorX, lineSpacing);
      ctx.strokeStyle = palette.dash;
      ctx.lineWidth = 2;
      for (let sx = -worldShift - lineSpacing; sx <= vw + lineSpacing * 2; sx += lineSpacing) {
        const wx = camX + (sx - anchorX);
        const yFront = baseGroundY - getBlockHeightAt(wx, biome) + deckFrontOffset;
        const yBack = baseGroundY - getBlockHeightAt(wx, biome) - deckBackOffset;
        const skew = (sx - vanishX) * 0.11;
        ctx.beginPath();
        ctx.moveTo(sx, yFront);
        ctx.lineTo(sx - skew, yBack);
        ctx.stroke();
      }
      ctx.restore();

      // Back horizon lip rim
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y - deckBackOffset);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y - deckBackOffset);
      ctx.strokeStyle = palette.backRim;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Subtle contact glow band under player plane
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 2);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 2);
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // 2. Front Vertical Cliff Face (reuses exact 2D groundPat CC0 texture!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + deckFrontOffset);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + deckFrontOffset);
      ctx.lineTo(pts[pts.length - 1].x, vh + 80);
      ctx.lineTo(pts[0].x, vh + 80);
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
        ctx.globalAlpha = theme.tintAlpha * 0.72;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Vertical depth shadow gradient down the cliff face
      const cliffGrad = ctx.createLinearGradient(0, baseGroundY, 0, vh + 40);
      cliffGrad.addColorStop(0, palette.frontShade);
      cliffGrad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
      cliffGrad.addColorStop(1, 'rgba(0,0,0,0.44)');
      ctx.fillStyle = cliffGrad;
      ctx.fill();

      // Subtle cast drop shadow directly beneath the 3D overhanging lip onto the cliff wall
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + deckFrontOffset + 10);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + deckFrontOffset + 10);
      ctx.strokeStyle = 'rgba(0,0,0,0.34)';
      ctx.lineWidth = 18;
      ctx.stroke();

      // Front beveled overhang lip
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + deckFrontOffset + 5);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + deckFrontOffset + 5);
      ctx.strokeStyle = theme.capShadow;
      ctx.lineWidth = 13;
      ctx.stroke();

      // Iconic Sonic-style subtle alternating 3D bevel blocks along the front edge
      const curbStep = 56;
      const curbShift = mod(camX - anchorX, curbStep * 2);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'butt';
      for (let sx = -curbShift - curbStep * 2; sx <= vw + curbStep * 2; sx += curbStep * 2) {
        const wx0 = camX + (sx - anchorX);
        const wx1 = camX + (sx + curbStep - anchorX);
        const y0 = baseGroundY - getBlockHeightAt(wx0, biome) + deckFrontOffset + 1;
        const y1 = baseGroundY - getBlockHeightAt(wx1, biome) + deckFrontOffset + 1;
        ctx.beginPath();
        ctx.moveTo(sx, y0);
        ctx.lineTo(sx + curbStep, y1);
        ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + deckFrontOffset);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + deckFrontOffset);
      ctx.strokeStyle = palette.lip;
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.restore();
    }

    // 3D Extruded Beveled Ledge with true pseudo-3D perspective top & side face
    function drawLedge3D(ctx, opts) {
      const { sx, sy, w, vw, theme, groundOffsetY } = opts;
      const centerX = sx + w * 0.5;
      const depthBack = 14;
      const perspShift = ((centerX - vw * 0.5) / Math.max(1, vw * 0.5)) * 11;
      const wallH = 20;

      ctx.save();

      // Soft projected drop shadow down onto the track
      if (typeof groundOffsetY === 'number') {
        const dropDist = Math.max(0, groundOffsetY - sy);
        const sScale = Math.max(0.35, 1 - dropDist / 260);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.beginPath();
        ctx.ellipse(centerX, groundOffsetY - 4, w * 0.44 * sScale, 6 * sScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Front face (chunky 3D thickness)
      ctx.fillStyle = theme.capShadow;
      ctx.beginPath();
      ctx.roundRect(sx, sy + 2, w, wallH, [4, 4, 9, 9]);
      ctx.fill();

      // Slanted perspective top walking surface
      ctx.fillStyle = theme.cap;
      ctx.beginPath();
      ctx.moveTo(sx + 2, sy + 4);
      ctx.lineTo(sx + w - 2, sy + 4);
      ctx.lineTo(sx + w - 5 - perspShift * 0.55, sy - depthBack);
      ctx.lineTo(sx + 5 - perspShift * 0.55, sy - depthBack);
      ctx.closePath();
      ctx.fill();

      // Side face extrusion (left or right side visible depending on position vs center)
      if (Math.abs(perspShift) > 1.2) {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        if (perspShift > 0) {
          // Ledge is right of center -> show left edge slightly
          ctx.moveTo(sx, sy + 4);
          ctx.lineTo(sx, sy + wallH);
          ctx.lineTo(sx + 5 - perspShift * 0.55, sy - depthBack + wallH - 6);
          ctx.lineTo(sx + 5 - perspShift * 0.55, sy - depthBack);
        } else {
          // Ledge is left of center -> show right edge slightly
          ctx.moveTo(sx + w, sy + 4);
          ctx.lineTo(sx + w, sy + wallH);
          ctx.lineTo(sx + w - 5 - perspShift * 0.55, sy - depthBack + wallH - 6);
          ctx.lineTo(sx + w - 5 - perspShift * 0.55, sy - depthBack);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Crisp top rim highlight
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 5 - perspShift * 0.55, sy - depthBack + 1);
      ctx.lineTo(sx + w - 5 - perspShift * 0.55, sy - depthBack + 1);
      ctx.stroke();

      ctx.restore();
    }

    // Fast-scrolling foreground silhouettes (reuses existing biome bush/flower PNGs)
    function drawForegroundLayer(ctx, opts) {
      const {
        vw,
        vh,
        camX,
        biome,
        elapsed,
        windFreq,
        windSwayMult,
        biomePropAssets,
        getImage,
        drawSpriteContain,
      } = opts;

      const span = vw + 520;
      const fgSpeed = 1.42;
      ctx.save();
      for (let i = 0; i < fgSlots.length; i++) {
        const slot = fgSlots[i];
        const rawX = slot.offsetFactor * span - camX * fgSpeed;
        const sx = mod(rawX, span) - 260;
        if (sx < -220 || sx > vw + 220) continue;

        const propMap = biomePropAssets[slot.kind];
        const src = propMap && (propMap[biome] || propMap.meadow);
        const img = getImage(src);
        if (!img) continue;

        const w = (slot.kind === 'bush' ? 128 : 66) * slot.scale;
        const h = (slot.kind === 'bush' ? 92 : 68) * slot.scale;
        const bottomY = vh + 38;
        const sway = Math.sin(elapsed * windFreq * 1.45 + slot.phase) * 0.045 * windSwayMult;

        ctx.save();
        ctx.globalAlpha = slot.alpha * 0.52;
        ctx.translate(sx, bottomY);
        ctx.transform(1, 0, sway, 1, 0, 0);
        drawSpriteContain(img, -w * 0.5, 0, w, h);
        ctx.restore();
      }
      ctx.restore();
    }

    function drawDepthOverlay(ctx, vw, vh) {
      // Soft bottom foreground AO band to anchor the 2.5D cliff edge
      const bottomAo = ctx.createLinearGradient(0, vh - 96, 0, vh);
      bottomAo.addColorStop(0, 'rgba(10, 16, 22, 0)');
      bottomAo.addColorStop(1, 'rgba(10, 16, 22, 0.24)');
      ctx.save();
      ctx.fillStyle = bottomAo;
      ctx.fillRect(0, vh - 96, vw, 96);
      ctx.restore();
    }

    return {
      updateCamera,
      applyCameraTransform,
      drawMidPropsBackLayer,
      drawRibbonTerrain,
      drawLedge3D,
      drawForegroundLayer,
      drawDepthOverlay,
    };
  }

  window.createView25D = createView25D;
})();
