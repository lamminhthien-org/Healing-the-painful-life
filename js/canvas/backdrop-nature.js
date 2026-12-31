(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});
  const drawers = (CC.BACKDROP_DRAWERS = CC.BACKDROP_DRAWERS || {});

  const { mod, drawCottageWithSmoke, drawPineSilhouette } = CC;

  function drawMeadowBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Distant cozy windmill perched cleanly atop a rolling far hill + grazing sheep
    const wmPeriod = 1400;
    const wmX = mod(540 - camX * 0.16, wmPeriod) - 160;
    if (wmX > -140 && wmX < vw + 140) {
      const hillY = baseGroundY - 94;
      ctx.save();
      // Soft distant hillside mound supporting the windmill
      ctx.fillStyle = isNight ? '#1b3048' : isSunset ? '#725c5a' : '#79a868';
      ctx.beginPath();
      ctx.ellipse(wmX + 6, hillY + 52, 130, 38, 0, Math.PI, 0);
      ctx.fill();

      ctx.translate(wmX, hillY);
      const wmColor = isNight ? '#1c2b48' : isSunset ? '#5e4554' : '#6c8d67';
      ctx.fillStyle = wmColor;
      // Tower
      ctx.beginPath();
      ctx.moveTo(-11, 24);
      ctx.lineTo(-7, -28);
      ctx.lineTo(7, -28);
      ctx.lineTo(11, 24);
      ctx.closePath();
      ctx.fill();
      // Dome cap
      ctx.beginPath();
      ctx.arc(0, -28, 7.5, Math.PI, 0);
      ctx.fill();
      // Tiny warm window at night/sunset
      if (isNight || isSunset) {
        ctx.fillStyle = isNight ? 'rgba(255,214,122,0.86)' : 'rgba(255,220,148,0.72)';
        ctx.fillRect(-2.5, -14, 5, 6);
      }
      // Slowly spinning blades
      ctx.translate(0, -26);
      ctx.rotate(elapsed * 0.36);
      ctx.strokeStyle = wmColor;
      ctx.lineWidth = 2.2;
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI * 0.5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -28);
        ctx.stroke();
        ctx.fillStyle = isNight ? 'rgba(136,162,196,0.45)' : 'rgba(245,240,224,0.68)';
        ctx.fillRect(1.5, -26, 6, 18);
      }
      ctx.restore();
    }

    // Distant cozy sheep grazing quietly on a rolling green hill
    const sheepBaseX = mod(980 - camX * 0.19, 1400) - 140;
    if (sheepBaseX > -120 && sheepBaseX < vw + 120) {
      ctx.save();
      for (let s = 0; s < 3; s++) {
        const sx = sheepBaseX + s * 28;
        const sy = baseGroundY - 62 - (s % 2) * 5;
        const graze = Math.sin(elapsed * 1.4 + s * 2.1) * 1.2;
        ctx.fillStyle = isNight ? 'rgba(176,196,216,0.58)' : isSunset ? 'rgba(255,232,208,0.82)' : 'rgba(252,250,244,0.88)';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 4, 7.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? '#1b2638' : '#584e48';
        ctx.beginPath();
        ctx.arc(sx + 6.5, sy - 3 + graze, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Occasional cute hopping rabbit silhouette along distant hill ridge
    const rabbitCycle = 11.5;
    const rt = (elapsed * 0.85) % rabbitCycle;
    if (rt < 6.5) {
      const p = rt / 6.5;
      const rx = mod(320 - camX * 0.22 + p * 260, vw + 160) - 80;
      const hopPhase = (rt * 3.4) % 1;
      const hopY = Math.abs(Math.sin(hopPhase * Math.PI)) * 6;
      const ry = baseGroundY - 26 - hopY;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.fillStyle = isNight ? 'rgba(18,28,46,0.72)' : isSunset ? 'rgba(72,46,48,0.65)' : 'rgba(62,88,52,0.58)';
      ctx.beginPath();
      ctx.ellipse(0, -4, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -7, 3.2, 2.8, -0.1, 0, Math.PI * 2);
      ctx.ellipse(4.4, -12, 1.3, 4.2, -0.25, 0, Math.PI * 2);
      ctx.ellipse(6.2, -11.5, 1.2, 3.8, 0.15, 0, Math.PI * 2);
      ctx.arc(-5.6, -4.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDesertBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Soft Milky Way stardust band in the clear desert night sky
    if (isNight) {
      ctx.save();
      ctx.translate(vw * 0.45, vh * 0.24);
      ctx.rotate(-0.28);
      const mw = ctx.createLinearGradient(0, -64, 0, 64);
      mw.addColorStop(0, 'rgba(164,196,255,0)');
      mw.addColorStop(0.5, 'rgba(176,204,255,0.12)');
      mw.addColorStop(1, 'rgba(164,196,255,0)');
      ctx.fillStyle = mw;
      ctx.fillRect(-vw * 0.7, -64, vw * 1.4, 128);
      ctx.restore();
    }

    // Serene palm-fringed Oasis Pool reflecting sky & moonlight in mid-far valley
    const oasisX = mod(760 - camX * 0.16, 1500) - 180;
    if (oasisX > -160 && oasisX < vw + 160) {
      const oy = baseGroundY - 30;
      ctx.save();
      const poolG = ctx.createLinearGradient(oasisX - 95, oy, oasisX + 95, oy);
      poolG.addColorStop(0, isNight ? 'rgba(42,88,128,0)' : 'rgba(92,174,204,0)');
      poolG.addColorStop(0.25, isNight ? 'rgba(62,118,162,0.72)' : isSunset ? 'rgba(186,136,158,0.76)' : 'rgba(92,182,214,0.76)');
      poolG.addColorStop(0.75, isNight ? 'rgba(62,118,162,0.72)' : isSunset ? 'rgba(232,164,132,0.76)' : 'rgba(116,202,226,0.76)');
      poolG.addColorStop(1, isNight ? 'rgba(42,88,128,0)' : 'rgba(92,174,204,0)');
      ctx.fillStyle = poolG;
      ctx.beginPath();
      ctx.ellipse(oasisX, oy, 98, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Shimmering reflection line
      ctx.strokeStyle = isNight ? 'rgba(220,236,255,0.45)' : 'rgba(255,244,206,0.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(oasisX - 28 + Math.sin(elapsed * 1.4) * 6, oy);
      ctx.lineTo(oasisX + 26 + Math.sin(elapsed * 1.4) * 6, oy);
      ctx.stroke();
      // Warm camp lantern near oasis at sunset/night
      if (isNight || isSunset) {
        const lg = ctx.createRadialGradient(oasisX + 54, oy - 8, 1, oasisX + 54, oy - 8, 26);
        lg.addColorStop(0, 'rgba(255,224,142,0.92)');
        lg.addColorStop(1, 'rgba(255,180,96,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(oasisX + 54, oy - 8, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Distant camel caravan silhouette slowly walking across horizon dune ridge
    const caravanBase = mod(-camX * 0.08 + elapsed * 7.5, vw + 420) - 210;
    const caravanY = baseGroundY - 48;
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(18,24,48,0.75)' : isSunset ? 'rgba(76,38,28,0.68)' : 'rgba(116,78,46,0.56)';
    for (let c = 0; c < 3; c++) {
      const cx = caravanBase - c * 28;
      const stride = Math.sin(elapsed * 2.2 + c * 1.1) * 1.8;
      const sc = c === 1 ? 0.92 : c === 2 ? 0.84 : 1;
      ctx.save();
      ctx.translate(cx, caravanY + Math.sin(elapsed * 2.2 + c) * 0.6);
      ctx.scale(sc, sc);
      // Body + hump
      ctx.beginPath();
      ctx.ellipse(0, -10, 8, 4.2, 0, 0, Math.PI * 2);
      ctx.arc(-1, -13.5, 4.2, Math.PI, 0);
      ctx.fill();
      // Neck + head
      ctx.beginPath();
      ctx.moveTo(6, -11);
      ctx.quadraticCurveTo(10, -16, 12.5, -18.5);
      ctx.lineTo(14.5, -17.5);
      ctx.quadraticCurveTo(11, -12, 7.5, -8.5);
      ctx.closePath();
      ctx.fill();
      // Legs
      ctx.fillRect(-5 + stride * 0.6, -7, 1.8, 7);
      ctx.fillRect(-1 - stride * 0.6, -7, 1.8, 7);
      ctx.fillRect(3 + stride * 0.6, -7, 1.8, 7);
      ctx.fillRect(6 - stride * 0.6, -7, 1.8, 7);
      ctx.restore();
    }
    ctx.restore();

    // Circling desert hawk high in the daytime sky
    if (!isNight) {
      const hx = vw * 0.34 + Math.cos(elapsed * 0.28) * 110;
      const hy = vh * 0.22 + Math.sin(elapsed * 0.56) * 18;
      const bank = Math.sin(elapsed * 0.28) * 0.24;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(bank);
      ctx.strokeStyle = isSunset ? 'rgba(68,36,28,0.58)' : 'rgba(92,66,44,0.52)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(-6, -7, 0, 0);
      ctx.quadraticCurveTo(6, -7, 14, -2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSnowBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Shimmering translucent aurora borealis curtain ribbon at night
    if (isNight) {
      ctx.save();
      for (let band = 0; band < 2; band++) {
        const baseY = vh * (0.16 + band * 0.08);
        const grad = ctx.createLinearGradient(0, baseY - 50, 0, baseY + 60);
        grad.addColorStop(0, 'rgba(90,235,190,0)');
        grad.addColorStop(0.42, band === 0 ? 'rgba(96,232,196,0.22)' : 'rgba(138,186,255,0.18)');
        grad.addColorStop(0.75, band === 0 ? 'rgba(128,176,255,0.14)' : 'rgba(182,138,242,0.12)');
        grad.addColorStop(1, 'rgba(90,235,190,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        const steps = 20;
        ctx.moveTo(0, baseY + 58);
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * vw;
          const wave = Math.sin(i * 0.55 + elapsed * (0.45 + band * 0.15) + band * 2.1) * 18;
          ctx.lineTo(x, baseY - 38 + wave);
        }
        ctx.lineTo(vw, baseY + 58);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft mountain peak with blowing snow plume / spindrift
    const peakX = mod(460 - camX * 0.1, vw + 500) - 180;
    const peakY = baseGroundY - 175;
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(34,54,84,0.82)' : isSunset ? 'rgba(126,112,138,0.68)' : 'rgba(156,192,218,0.62)';
    ctx.beginPath();
    ctx.moveTo(peakX - 180, baseGroundY + 10);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(peakX + 190, baseGroundY + 10);
    ctx.closePath();
    ctx.fill();
    // Snow cap
    ctx.fillStyle = isNight ? 'rgba(176,204,232,0.44)' : 'rgba(244,250,255,0.72)';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX - 58, peakY + 60);
    ctx.lineTo(peakX - 18, peakY + 46);
    ctx.lineTo(peakX + 14, peakY + 64);
    ctx.lineTo(peakX + 62, peakY + 58);
    ctx.closePath();
    ctx.fill();
    // Blowing spindrift plume streaming off peak
    for (let i = 0; i < 6; i++) {
      const p = (elapsed * 0.42 + i * 0.165) % 1;
      const sx = peakX + p * 110;
      const sy = peakY + 4 + Math.sin(p * Math.PI * 2 + i) * 5 - p * 8;
      ctx.globalAlpha = Math.sin(p * Math.PI) * (isNight ? 0.36 : 0.56);
      ctx.fillStyle = '#f2f8ff';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 14 + p * 22, 2.5 + p * 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Cozy steaming natural Hot Spring (Onsen) pool nestled in snow
    const onsenX = mod(1140 - camX * 0.2, 1500) - 160;
    if (onsenX > -120 && onsenX < vw + 120) {
      const oy = baseGroundY - 18;
      ctx.save();
      ctx.fillStyle = isNight ? '#3a4a60' : '#6e7c8c';
      ctx.beginPath();
      ctx.ellipse(onsenX, oy + 2, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isNight ? 'rgba(116,184,218,0.72)' : 'rgba(156,222,238,0.82)';
      ctx.beginPath();
      ctx.ellipse(onsenX, oy, 40, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * 0.26 + i * 0.25) % 1;
        const sx = onsenX - 18 + i * 12 + Math.sin(p * Math.PI * 2 + i) * 5;
        const sy = oy - 6 - p * 34;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.45;
        ctx.fillStyle = '#f2f8ff';
        ctx.beginPath();
        ctx.arc(sx, sy, 4 + p * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Cozy distant wooden cabin with rising chimney smoke
    const cabX = mod(820 - camX * 0.18, 1500) - 180;
    if (cabX > -120 && cabX < vw + 120) {
      drawCottageWithSmoke(
        ctx,
        cabX,
        baseGroundY - 26,
        0.98,
        isNight ? '#24344e' : isSunset ? '#5e4a5a' : '#6e7e92',
        isNight ? 'rgba(255,214,126,0.92)' : 'rgba(255,222,148,0.78)',
        'rgba(240,248,255,0.85)',
        elapsed,
        0.3
      );
    }

    // Occasional hopping snow hare across far snowdrift
    const hareCycle = 12;
    const ht = (elapsed * 0.9 + 3) % hareCycle;
    if (ht < 6) {
      const p = ht / 6;
      const hx = mod(120 - camX * 0.24 + p * 280, vw + 160) - 80;
      const hopY = Math.abs(Math.sin(ht * 3.6 * Math.PI)) * 6;
      ctx.save();
      ctx.translate(hx, baseGroundY - 12 - hopY);
      ctx.fillStyle = isNight ? 'rgba(196,220,244,0.72)' : 'rgba(255,255,255,0.86)';
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 5, 3.6, 0, 0, Math.PI * 2);
      ctx.ellipse(4.5, -6.5, 2.8, 2.4, 0, 0, Math.PI * 2);
      ctx.ellipse(4, -10.5, 1.1, 3.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawAutumnBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Migrating V-formation bird flock gliding gently across sky
    if (!isNight) {
      const fx = mod(elapsed * 22 + 120, vw + 260) - 130;
      const fy = vh * (isSunset ? 0.22 : 0.18) + Math.sin(elapsed * 0.6) * 10;
      ctx.save();
      ctx.strokeStyle = isSunset ? 'rgba(66,34,42,0.58)' : 'rgba(72,56,48,0.48)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      const offsets = [
        [0, 0],
        [-16, -9],
        [-16, 9],
        [-32, -18],
        [-32, 18],
        [-48, -26],
      ];
      for (let i = 0; i < offsets.length; i++) {
        const [ox, oy] = offsets[i];
        const flap = Math.sin(elapsed * 4.5 + i * 0.7) * 3;
        ctx.beginPath();
        ctx.moveTo(fx + ox - 5.5, fy + oy - flap);
        ctx.quadraticCurveTo(fx + ox - 2, fy + oy - 2, fx + ox, fy + oy);
        ctx.quadraticCurveTo(fx + ox + 2, fy + oy - 2, fx + ox + 5.5, fy + oy - flap);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Distant cottage with warm chimney smoke
    const cotX = mod(680 - camX * 0.17, 1500) - 160;
    if (cotX > -120 && cotX < vw + 120) {
      drawCottageWithSmoke(
        ctx,
        cotX,
        baseGroundY - 24,
        0.95,
        isNight ? '#24223a' : isSunset ? '#583834' : '#7b5542',
        isNight ? 'rgba(255,204,116,0.92)' : 'rgba(255,218,142,0.72)',
        'rgba(255,236,216,0.75)',
        elapsed,
        0.7
      );
    }

    // Distant graceful deer silhouette pausing and gently nodding on a ridge
    const deerX = mod(300 - camX * 0.21, 1400) - 140;
    if (deerX > -100 && deerX < vw + 100) {
      const nod = Math.max(0, Math.sin(elapsed * 0.7)) * 0.28;
      ctx.save();
      ctx.translate(deerX, baseGroundY - 28);
      ctx.fillStyle = isNight ? 'rgba(20,22,42,0.76)' : isSunset ? 'rgba(66,34,26,0.72)' : 'rgba(84,52,32,0.62)';
      // Legs
      ctx.fillRect(-7, -14, 1.8, 14);
      ctx.fillRect(-3.5, -14, 1.8, 14);
      ctx.fillRect(3.5, -14, 1.8, 14);
      ctx.fillRect(6.5, -14, 1.8, 14);
      // Body
      ctx.beginPath();
      ctx.ellipse(0, -15, 9.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Neck & head (gentle nod)
      ctx.save();
      ctx.translate(7.5, -16);
      ctx.rotate(nod);
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.lineTo(1.5, -10);
      ctx.lineTo(4, -9.5);
      ctx.lineTo(2, 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(4.5, -10.5, 4, 2.3, 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Antlers
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(2.5, -12);
      ctx.lineTo(0, -18.5);
      ctx.moveTo(1.2, -15);
      ctx.lineTo(4, -17.5);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
  }

  function drawForestBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Multi-depth rolling mossy cliffs & pine silhouettes
    const farHillColor = isNight ? '#0f2332' : isSunset ? '#493c54' : '#3a6c5a';
    const midHillColor = isNight ? '#132c36' : isSunset ? '#3b3c46' : '#2f5d47';
    const pineFarColor = isNight ? '#0d1f2b' : isSunset ? '#352b3d' : '#285240';
    const pineMidColor = isNight ? '#091822' : isSunset ? '#272630' : '#1e4231';

    // Far rolling cliff ridge
    ctx.save();
    ctx.fillStyle = farHillColor;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let x = 0; x <= vw + 40; x += 40) {
      const wx = x + camX * 0.1;
      const y = baseGroundY - 110 - Math.sin(wx * 0.0042) * 34 - Math.cos(wx * 0.009) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // Far pine row
    for (let i = 0; i < 18; i++) {
      const px = mod(i * 112 - camX * 0.18, 18 * 112) - 100;
      if (px < -60 || px > vw + 60) continue;
      const ph = 78 + (i % 4) * 20;
      const baseY = baseGroundY - 62 - Math.sin((i * 112) * 0.0042) * 22;
      drawPineSilhouette(ctx, px, baseY + ph * 0.45, ph * 0.52, ph, pineFarColor);
    }

    // Soft mist wisp band between far and mid pines
    ctx.fillStyle = theme.mistFar;
    for (let i = 0; i < 4; i++) {
      const mx = mod(i * 380 + elapsed * (10 + i * 3) - camX * 0.2, vw + 520) - 260;
      const my = baseGroundY - 78 - (i % 2) * 26;
      ctx.beginPath();
      ctx.ellipse(mx, my, 170, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mid rolling ridge
    ctx.fillStyle = midHillColor;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let x = 0; x <= vw + 40; x += 40) {
      const wx = x + camX * 0.2;
      const y = baseGroundY - 46 - Math.sin(wx * 0.0065 + 1.2) * 24 - Math.cos(wx * 0.013) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // Mid pine row
    for (let i = 0; i < 14; i++) {
      const px = mod(i * 145 - camX * 0.28, 14 * 145) - 120;
      if (px < -80 || px > vw + 80) continue;
      const ph = 112 + (i % 3) * 26;
      drawPineSilhouette(ctx, px, baseGroundY + 12, ph * 0.52, ph, pineMidColor);
    }

    // Occasional leaping deer silhouette behind far trees
    const leapCycle = 10.5;
    const lt = (elapsed * 0.9) % leapCycle;
    if (lt < 2.2) {
      const p = lt / 2.2;
      const lx = mod(420 - camX * 0.22 + p * 180, vw + 200) - 100;
      const ly = baseGroundY - 44 - Math.sin(p * Math.PI) * 34;
      const pitch = (p - 0.5) * 0.55;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(pitch);
      ctx.fillStyle = isNight ? 'rgba(10,20,30,0.85)' : 'rgba(26,44,32,0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head + ears
      ctx.beginPath();
      ctx.ellipse(11, -5, 4.2, 2.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(9.5, -8.5, 1.3, 3.2, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Extended leaping legs
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 2);
      ctx.lineTo(14, 7);
      ctx.moveTo(-7, 2);
      ctx.lineTo(-16, 6);
      ctx.stroke();
      ctx.restore();
    }

    // Distant gliding owl silhouette at night
    if (isNight) {
      const ox = mod(elapsed * 26 + 80, vw + 220) - 110;
      const oy = vh * 0.25 + Math.sin(elapsed * 1.1) * 14;
      const wing = Math.sin(elapsed * 3.8) * 6;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.strokeStyle = 'rgba(14,24,38,0.78)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, -wing);
      ctx.quadraticCurveTo(-7, -wing * 0.4 - 4, 0, 0);
      ctx.quadraticCurveTo(7, -wing * 0.4 - 4, 16, -wing);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  Object.assign(drawers, {
    meadow: drawMeadowBackdrop,
    desert: drawDesertBackdrop,
    snow: drawSnowBackdrop,
    autumn: drawAutumnBackdrop,
    forest: drawForestBackdrop,
  });
})();
