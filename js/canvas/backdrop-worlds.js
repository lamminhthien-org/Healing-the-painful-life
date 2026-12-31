(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});
  const drawers = (CC.BACKDROP_DRAWERS = CC.BACKDROP_DRAWERS || {});

  const { mod } = CC;

  function drawCoastBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    const horizonY = baseGroundY - 128;

    // Distant ocean gradient base
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, baseGroundY + 20);
    if (isNight) {
      seaGrad.addColorStop(0, '#143456');
      seaGrad.addColorStop(0.55, '#1b476e');
      seaGrad.addColorStop(1, '#265c7e');
    } else if (isSunset) {
      seaGrad.addColorStop(0, '#c8727c');
      seaGrad.addColorStop(0.45, '#7e6692');
      seaGrad.addColorStop(1, '#3d5a82');
    } else {
      seaGrad.addColorStop(0, '#58b4e0');
      seaGrad.addColorStop(0.55, '#3b96c6');
      seaGrad.addColorStop(1, '#2e7ba8');
    }
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, vw, baseGroundY - horizonY + 24);

    // Distant misty island silhouette on horizon
    const islX = mod(420 - camX * 0.08, 1700) - 220;
    if (islX > -220 && islX < vw + 220) {
      ctx.fillStyle = isNight ? 'rgba(20,38,62,0.72)' : isSunset ? 'rgba(104,74,102,0.58)' : 'rgba(84,142,172,0.52)';
      ctx.beginPath();
      ctx.moveTo(islX - 130, horizonY + 4);
      ctx.quadraticCurveTo(islX - 45, horizonY - 28, islX + 10, horizonY - 18);
      ctx.quadraticCurveTo(islX + 68, horizonY - 32, islX + 135, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    }

    // Sparkling sun/moon glitter reflection path across the water
    ctx.save();
    const reflColor = isNight ? 'rgba(220,240,255,0.52)' : isSunset ? 'rgba(255,212,148,0.58)' : 'rgba(255,250,214,0.56)';
    ctx.fillStyle = reflColor;
    for (let i = 0; i < 12; i++) {
      const frac = i / 11;
      const ry = horizonY + 8 + frac * (baseGroundY - horizonY - 22);
      const rw = 22 + frac * 76 + Math.sin(elapsed * 2.8 + i * 1.4) * 10;
      const rx = sunX + Math.sin(elapsed * 1.6 + i * 2.1) * 14;
      const shimmer = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 2.4 + i * 1.7));
      ctx.globalAlpha = shimmer * (0.48 - frac * 0.16);
      ctx.beginPath();
      ctx.roundRect(rx - rw * 0.5, ry, rw, 2.5 + frac * 1.5, 2);
      ctx.fill();
    }
    ctx.restore();

    // Distant headland & lighthouse with rotating beam at sunset/night
    const lhX = mod(920 - camX * 0.12, 1600) - 200;
    if (lhX > -140 && lhX < vw + 140) {
      ctx.save();
      // Headland cliff
      ctx.fillStyle = isNight ? '#1c2a3e' : isSunset ? '#5e4658' : '#5e7e8c';
      ctx.beginPath();
      ctx.moveTo(lhX - 95, horizonY + 8);
      ctx.quadraticCurveTo(lhX - 40, horizonY - 34, lhX + 26, horizonY - 26);
      ctx.lineTo(lhX + 75, horizonY + 8);
      ctx.closePath();
      ctx.fill();
      // Lighthouse tower
      const tx = lhX - 8;
      const ty = horizonY - 26;
      ctx.fillStyle = isNight ? '#c8d6e6' : '#f7f3eb';
      ctx.beginPath();
      ctx.moveTo(tx - 6.5, ty);
      ctx.lineTo(tx - 4, ty - 38);
      ctx.lineTo(tx + 4, ty - 38);
      ctx.lineTo(tx + 6.5, ty);
      ctx.closePath();
      ctx.fill();
      // Red stripe
      ctx.fillStyle = isNight ? '#823f48' : '#d85c54';
      ctx.fillRect(tx - 5.2, ty - 22, 10.4, 8);
      // Lantern roof
      ctx.fillStyle = isNight ? '#263448' : '#3a4a58';
      ctx.beginPath();
      ctx.moveTo(tx - 5.5, ty - 38);
      ctx.lineTo(tx, ty - 46);
      ctx.lineTo(tx + 5.5, ty - 38);
      ctx.closePath();
      ctx.fill();
      // Rotating translucent light cone during sunset & night
      if (isNight || isSunset) {
        const sweep = Math.sin(elapsed * 0.65);
        const coneLen = 190 * (0.35 + 0.65 * Math.abs(sweep));
        const dir = sweep >= 0 ? 1 : -1;
        const beamG = ctx.createLinearGradient(tx, ty - 38, tx + dir * coneLen, ty - 38);
        beamG.addColorStop(0, isNight ? 'rgba(255,244,186,0.55)' : 'rgba(255,232,162,0.34)');
        beamG.addColorStop(1, 'rgba(255,244,186,0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(tx, ty - 38);
        ctx.lineTo(tx + dir * coneLen, ty - 62);
        ctx.lineTo(tx + dir * coneLen, ty - 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Distant cozy sailboat gently rocking & drifting
    const boatX = mod(380 - camX * 0.1 + elapsed * 9, vw + 320) - 160;
    const boatY = horizonY + 34 + Math.sin(elapsed * 1.6) * 3;
    const rock = Math.sin(elapsed * 1.35) * 0.06;
    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(rock);
    ctx.fillStyle = isNight ? '#1a2c44' : isSunset ? '#543844' : '#7a5442';
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(18, -2);
    ctx.lineTo(12, 6);
    ctx.lineTo(-13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = isNight ? 'rgba(186,214,238,0.68)' : isSunset ? 'rgba(255,222,196,0.88)' : 'rgba(255,252,246,0.92)';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(14, -4);
    ctx.lineTo(0, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.lineTo(-12, -4);
    ctx.lineTo(-2, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3 layered animated rolling ocean waves with soft white foam crests
    const waveLayers = [
      { yOff: 46, amp: 5, freq: 0.014, speed: 0.9, color: isNight ? '#194366' : isSunset ? '#5c5b86' : '#338cbb', foam: 0.24 },
      { yOff: 76, amp: 7, freq: 0.018, speed: 1.35, color: isNight ? '#1f5074' : isSunset ? '#49527a' : '#2f82b0', foam: 0.34 },
      { yOff: 108, amp: 8, freq: 0.022, speed: 1.8, color: isNight ? '#285e82' : isSunset ? '#3b4e70' : '#409dc4', foam: 0.48 },
    ];
    for (let l = 0; l < waveLayers.length; l++) {
      const wl = waveLayers[l];
      const wy = horizonY + wl.yOff;
      ctx.beginPath();
      ctx.moveTo(0, baseGroundY + 24);
      for (let x = 0; x <= vw + 24; x += 24) {
        const wx = x + camX * (0.14 + l * 0.04);
        const y = wy + Math.sin(wx * wl.freq + elapsed * wl.speed + l) * wl.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, baseGroundY + 24);
      ctx.closePath();
      ctx.fillStyle = wl.color;
      ctx.fill();
      ctx.strokeStyle = isNight ? `rgba(210,236,255,${wl.foam * 0.7})` : `rgba(255,255,255,${wl.foam})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Gentle lapping turquoise-white seafoam shoreline meeting the sand
    const tideShift = Math.sin(elapsed * 0.95) * 7;
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(136,192,226,0.28)' : 'rgba(246,252,255,0.44)';
    ctx.beginPath();
    ctx.moveTo(0, baseGroundY + 24);
    for (let x = 0; x <= vw + 24; x += 24) {
      const wx = x + camX * 0.24;
      const y = baseGroundY - 12 + tideShift + Math.sin(wx * 0.02 + elapsed * 1.4) * 4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw, baseGroundY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Occasional jumping fish arc with tiny white splash ring
    const fishCycle = 9.5;
    const ft = elapsed % fishCycle;
    if (ft < 1.05) {
      const p = ft / 1.05;
      const fx = mod(240 - camX * 0.14 + p * 38, vw + 120) - 60;
      const seaY = horizonY + 66;
      const fy = seaY - Math.sin(p * Math.PI) * 28;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate((p - 0.5) * 2.1);
      ctx.fillStyle = isNight ? '#8fc6e8' : '#dff4ff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.3, 0, 0, Math.PI * 2);
      ctx.moveTo(-4, 0);
      ctx.lineTo(-8, -3.5);
      ctx.lineTo(-8, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (p < 0.25 || p > 0.78) {
        const rp = p < 0.25 ? p / 0.25 : (p - 0.78) / 0.22;
        ctx.save();
        ctx.globalAlpha = (1 - rp) * 0.65;
        ctx.strokeStyle = '#f2fbff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(fx, seaY + 2, 4 + rp * 12, 1.5 + rp * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Gliding seagulls near horizon
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(196,226,246,0.52)' : 'rgba(255,255,255,0.78)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const gx = mod(120 + i * 210 + elapsed * (18 + i * 4), vw + 160) - 80;
      const gy = horizonY - 22 - i * 16 + Math.sin(elapsed * 1.9 + i * 2) * 6;
      const wing = Math.sin(elapsed * 4.4 + i * 1.6) * 4;
      ctx.beginPath();
      ctx.moveTo(gx - 8, gy - wing);
      ctx.quadraticCurveTo(gx - 3, gy - 3, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 3, gx + 8, gy - wing);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAsiaBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Iconic distant snow-capped cone peak (Mt. Fuji vibe)
    const peakX = vw * 0.54 - (camX * 0.04) % 160;
    const peakBaseY = baseGroundY - 38;
    const peakTopY = peakBaseY - 210;
    ctx.save();
    ctx.fillStyle = isNight ? '#262448' : isSunset ? '#68486e' : '#7a8eb2';
    ctx.beginPath();
    ctx.moveTo(peakX - 280, peakBaseY);
    ctx.quadraticCurveTo(peakX - 88, peakBaseY - 72, peakX - 26, peakTopY);
    ctx.lineTo(peakX + 26, peakTopY);
    ctx.quadraticCurveTo(peakX + 88, peakBaseY - 72, peakX + 280, peakBaseY);
    ctx.closePath();
    ctx.fill();

    // Snow cap
    ctx.fillStyle = isNight ? 'rgba(202,208,236,0.52)' : isSunset ? 'rgba(255,222,206,0.82)' : 'rgba(252,250,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(peakX - 26, peakTopY);
    ctx.lineTo(peakX + 26, peakTopY);
    ctx.lineTo(peakX + 76, peakTopY + 72);
    ctx.lineTo(peakX + 38, peakTopY + 56);
    ctx.lineTo(peakX + 12, peakTopY + 76);
    ctx.lineTo(peakX - 18, peakTopY + 58);
    ctx.lineTo(peakX - 44, peakTopY + 72);
    ctx.lineTo(peakX - 78, peakTopY + 64);
    ctx.closePath();
    ctx.fill();

    // Curling cloud/mist ribbon drifting around mountain shoulder
    const cloudShift = Math.sin(elapsed * 0.25) * 24;
    ctx.fillStyle = isNight ? 'rgba(176,158,214,0.20)' : isSunset ? 'rgba(255,204,176,0.34)' : 'rgba(255,248,248,0.48)';
    ctx.beginPath();
    ctx.ellipse(peakX - 65 + cloudShift, peakTopY + 115, 118, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(peakX + 82 + cloudShift * 0.6, peakTopY + 128, 96, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant layered ridge
    ctx.save();
    ctx.fillStyle = isNight ? '#1d1936' : isSunset ? '#54324e' : '#586f6a';
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let x = 0; x <= vw + 40; x += 40) {
      const wx = x + camX * 0.14;
      const y = baseGroundY - 68 - Math.sin(wx * 0.0052) * 24 - Math.cos(wx * 0.011) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Serene reflecting Lotus Pond basin + arched red wooden bridge
    const pondY = baseGroundY - 34;
    const brX = mod(420 - camX * 0.18, 1500) - 180;
    if (brX > -320 && brX < vw + 320) {
      const pondGrad = ctx.createRadialGradient(brX, pondY + 12, 24, brX, pondY + 12, 260);
      if (isNight) {
        pondGrad.addColorStop(0, 'rgba(38,52,92,0.92)');
        pondGrad.addColorStop(0.75, 'rgba(28,38,68,0.75)');
        pondGrad.addColorStop(1, 'rgba(28,38,68,0)');
      } else if (isSunset) {
        pondGrad.addColorStop(0, 'rgba(186,118,128,0.90)');
        pondGrad.addColorStop(0.75, 'rgba(116,84,108,0.72)');
        pondGrad.addColorStop(1, 'rgba(116,84,108,0)');
      } else {
        pondGrad.addColorStop(0, 'rgba(128,194,212,0.90)');
        pondGrad.addColorStop(0.75, 'rgba(98,162,184,0.72)');
        pondGrad.addColorStop(1, 'rgba(98,162,184,0)');
      }
      ctx.fillStyle = pondGrad;
      ctx.beginPath();
      ctx.ellipse(brX, pondY + 14, 250, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle concentric water ripples & floating lotus blooms
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const lx = brX - 110 + i * 74;
        const ly = pondY + 14 + (i % 2) * 7;
        const rp = (elapsed * 0.35 + i * 0.25) % 1;
        ctx.strokeStyle = isNight ? `rgba(216,228,255,${(1 - rp) * 0.28})` : `rgba(255,255,255,${(1 - rp) * 0.42})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 10 + rp * 20, 2.5 + rp * 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isNight ? '#2c4c42' : '#588c58';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 10, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? '#a87898' : '#ffb8cc';
        ctx.beginPath();
        ctx.arc(lx, ly - 2.5, 3.8, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();

      // Arched vermilion garden bridge spanning the pond
      ctx.save();
      ctx.strokeStyle = isNight ? '#6e2c36' : isSunset ? '#a83c34' : '#be463c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(brX - 58, pondY + 12);
      ctx.quadraticCurveTo(brX, pondY - 22, brX + 58, pondY + 12);
      ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(brX - 54, pondY + 2);
      ctx.quadraticCurveTo(brX, pondY - 32, brX + 54, pondY + 2);
      ctx.stroke();
      for (let p = -36; p <= 36; p += 18) {
        const py = pondY - 12 + (p * p) / 140;
        ctx.beginPath();
        ctx.moveTo(brX + p, py);
        ctx.lineTo(brX + p, py + 11);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Softly shimmering distant waterfall ribbon on far cliff
    const wfX = mod(210 - camX * 0.16, 1600) - 180;
    if (wfX > -60 && wfX < vw + 60) {
      const wfTop = baseGroundY - 94;
      const wfH = 60;
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(174,204,232,0.36)' : 'rgba(232,248,255,0.62)';
      ctx.fillRect(wfX, wfTop, 11, wfH);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * 0.9 + i * 0.25) % 1;
        ctx.globalAlpha = 0.65 * Math.sin(p * Math.PI);
        ctx.fillRect(wfX + 2 + (i % 2) * 4, wfTop + p * (wfH - 12), 2.5, 10);
      }
      ctx.restore();
    }

    // Distant pagoda silhouette
    const pagX = mod(680 - camX * 0.16, 1500) - 160;
    if (pagX > -100 && pagX < vw + 100) {
      ctx.save();
      ctx.translate(pagX, baseGroundY - 62);
      const pagColor = isNight ? '#1b142e' : isSunset ? '#422230' : '#433840';
      ctx.fillStyle = pagColor;
      // 3 tiers
      for (let t = 0; t < 3; t++) {
        const ty = -18 - t * 18;
        const rw = 26 - t * 4.5;
        ctx.fillRect(-rw * 0.48, ty + 3, rw * 0.96, 15);
        ctx.beginPath();
        ctx.moveTo(-rw, ty + 5);
        ctx.quadraticCurveTo(0, ty - 5, rw, ty + 5);
        ctx.lineTo(rw * 0.72, ty + 8);
        ctx.lineTo(-rw * 0.72, ty + 8);
        ctx.closePath();
        ctx.fill();
        if (isNight || isSunset) {
          ctx.fillStyle = 'rgba(255,204,116,0.72)';
          ctx.fillRect(-3, ty + 7, 6, 5);
          ctx.fillStyle = pagColor;
        }
      }
      // Spire
      ctx.fillRect(-1.2, -74, 2.4, 22);
      ctx.restore();
    }

    // Distant vermilion torii gate silhouette
    const toriiX = mod(940 - camX * 0.2, 1500) - 160;
    if (toriiX > -100 && toriiX < vw + 100) {
      ctx.save();
      ctx.translate(toriiX, baseGroundY - 34);
      ctx.fillStyle = isNight ? '#7a2f3a' : isSunset ? '#b84238' : '#c84b40';
      // Pillars
      ctx.fillRect(-14, -36, 4.5, 36);
      ctx.fillRect(9.5, -36, 4.5, 36);
      // Lower beam (nuki)
      ctx.fillRect(-18, -28, 36, 3.6);
      // Top curved beam (kasagi)
      ctx.beginPath();
      ctx.moveTo(-24, -39);
      ctx.quadraticCurveTo(0, -34, 24, -39);
      ctx.lineTo(22, -34);
      ctx.quadraticCurveTo(0, -30, -22, -34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Graceful white crane silhouette gliding across the sky
    const craneX = mod(elapsed * 20 + 180, vw + 240) - 120;
    const craneY = vh * 0.23 + Math.sin(elapsed * 0.9) * 12;
    const cWing = Math.sin(elapsed * 3.1) * 6;
    ctx.save();
    ctx.translate(craneX, craneY);
    ctx.strokeStyle = isNight ? 'rgba(220,218,242,0.72)' : 'rgba(255,250,248,0.88)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(12, -1);
    ctx.moveTo(-4, -1);
    ctx.quadraticCurveTo(-8, -10 - cWing * 0.5, -18, -8 - cWing);
    ctx.moveTo(2, -1);
    ctx.quadraticCurveTo(0, -10 - cWing * 0.4, -10, -12 - cWing);
    ctx.stroke();
    ctx.restore();
  }

  function drawStormBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Soft hopeful golden-warm break along the far horizon
    const hGlow = ctx.createLinearGradient(0, baseGroundY - 120, 0, baseGroundY);
    hGlow.addColorStop(0, 'rgba(255,220,160,0)');
    hGlow.addColorStop(1, isNight ? 'rgba(146,184,228,0.12)' : 'rgba(255,212,148,0.16)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, baseGroundY - 120, vw, 120);

    // Storm Pass: jagged dark slate cliffs, windswept bare pines, distant lighthouse beacon
    const farPeak = isNight ? '#101828' : isSunset ? '#261e2e' : '#2c394a';
    const midPeak = isNight ? '#162034' : isSunset ? '#342636' : '#3a4a5c';
    const nearRidge = isNight ? '#1d293e' : isSunset ? '#402f3c' : '#46586b';

    ctx.fillStyle = farPeak;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 68) {
      const idx = Math.floor((x + camX * 0.08) / 68);
      const h = 110 + Math.abs(Math.sin(idx * 1.9 + 0.7)) * 120 + (idx % 3 === 0 ? 40 : 0);
      ctx.lineTo(x - ((camX * 0.08) % 68), baseGroundY - h);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = midPeak;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 84) {
      const idx = Math.floor((x + camX * 0.16) / 84);
      const h = 68 + Math.abs(Math.cos(idx * 1.5 + 1.2)) * 88;
      ctx.lineTo(x - ((camX * 0.16) % 84), baseGroundY - h);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    // Distant hopeful cliffside lighthouse with soft rotating golden beam
    const lhX = mod(940 - camX * 0.18, 1500) - 180;
    if (lhX > -180 && lhX < vw + 180) {
      const lhTopY = baseGroundY - 128;
      ctx.save();
      const beamAngle = Math.sin(elapsed * 0.55) * 0.18;
      ctx.translate(lhX, lhTopY + 12);
      ctx.rotate(beamAngle);
      const beamG = ctx.createLinearGradient(0, 0, 290, 0);
      beamG.addColorStop(0, 'rgba(255,228,156,0.44)');
      beamG.addColorStop(0.5, 'rgba(255,220,140,0.14)');
      beamG.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(290, -48);
      ctx.lineTo(290, 48);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = isNight ? '#1b2434' : '#303c4d';
      ctx.beginPath();
      ctx.moveTo(lhX - 9, baseGroundY - 58);
      ctx.lineTo(lhX - 5, lhTopY + 12);
      ctx.lineTo(lhX + 5, lhTopY + 12);
      ctx.lineTo(lhX + 9, baseGroundY - 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(lhX - 6, lhTopY + 4, 12, 8);
      const bGlow = ctx.createRadialGradient(lhX, lhTopY + 11, 2, lhX, lhTopY + 11, 34);
      bGlow.addColorStop(0, 'rgba(255,238,176,0.92)');
      bGlow.addColorStop(0.4, 'rgba(255,204,118,0.34)');
      bGlow.addColorStop(1, 'rgba(255,204,118,0)');
      ctx.fillStyle = bGlow;
      ctx.beginPath();
      ctx.arc(lhX, lhTopY + 11, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = nearRidge;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 60) {
      const idx = Math.floor((x + camX * 0.28) / 60);
      const h = 24 + Math.abs(Math.sin(idx * 1.1)) * 32;
      ctx.lineTo(x - ((camX * 0.28) % 60), baseGroundY - h);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isNight ? 'rgba(18,24,36,0.82)' : 'rgba(32,42,56,0.72)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const tx = mod(i * 240 + 80 - camX * 0.34, 1440) - 160;
      if (tx < -80 || tx > vw + 80) continue;
      const th = 72 + (i % 3) * 24;
      const lean = 14 + Math.sin(elapsed * 2.6 + i * 1.3) * 8;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(tx, baseGroundY + 2);
      ctx.quadraticCurveTo(tx + lean * 0.4, baseGroundY - th * 0.5, tx + lean, baseGroundY - th);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let b = 0; b < 3; b++) {
        const by = baseGroundY - th * (0.45 + b * 0.18);
        const bx = tx + lean * (0.35 + b * 0.2);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 18 + b * 3, by - 5 + Math.sin(elapsed * 3.8 + i + b) * 3);
        ctx.stroke();
      }
    }
  }

  function drawRuinsBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Quiet Ruins: misty rolling hills, ivy-draped broken stone arches, solitary warm streetlamp
    const hillFar = isNight ? '#1b202c' : isSunset ? '#4c4654' : '#6c7684';
    const hillNear = isNight ? '#242b3a' : isSunset ? '#5e5662' : '#58626e';
    const stoneCol = isNight ? '#2c3444' : isSunset ? '#4c4450' : '#4a525e';
    const ivyCol = isNight ? '#243c34' : isSunset ? '#3f5246' : '#4a6e54';

    ctx.fillStyle = hillFar;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 48) {
      const w = (x + camX * 0.12) * 0.0045;
      ctx.lineTo(x, baseGroundY - 64 - Math.sin(w) * 34 - Math.cos(w * 2.1) * 18);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hillNear;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 48) {
      const w = (x + camX * 0.22) * 0.0062;
      ctx.lineTo(x, baseGroundY - 26 - Math.sin(w + 1.4) * 20 - Math.cos(w * 1.7) * 10);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const ax = mod(i * 360 + 160 - camX * 0.28, 1440) - 180;
      if (ax < -140 || ax > vw + 140) continue;
      const pillarH = 92 + (i % 2) * 26;
      ctx.fillStyle = stoneCol;
      ctx.fillRect(ax - 38, baseGroundY - pillarH, 16, pillarH + 6);
      ctx.fillRect(ax - 42, baseGroundY - pillarH - 6, 24, 8);
      const rightH = pillarH * (0.58 + (i % 2) * 0.14);
      ctx.beginPath();
      ctx.moveTo(ax + 22, baseGroundY + 6);
      ctx.lineTo(ax + 22, baseGroundY - rightH);
      ctx.lineTo(ax + 30, baseGroundY - rightH - 8);
      ctx.lineTo(ax + 38, baseGroundY - rightH + 4);
      ctx.lineTo(ax + 38, baseGroundY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stoneCol;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(ax, baseGroundY - pillarH, 30, Math.PI, Math.PI * 1.56);
      ctx.stroke();

      // Hanging ivy & tiny resilient white blossom
      ctx.strokeStyle = ivyCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax - 24, baseGroundY - pillarH - 12);
      ctx.quadraticCurveTo(ax - 20, baseGroundY - pillarH + 14, ax - 24, baseGroundY - pillarH + 28);
      ctx.stroke();
      ctx.fillStyle = isNight ? 'rgba(220,214,238,0.62)' : 'rgba(248,236,242,0.88)';
      ctx.beginPath();
      ctx.arc(ax - 24, baseGroundY - pillarH + 12, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const lampX = mod(560 - camX * 0.36, 1360) - 140;
    if (lampX > -120 && lampX < vw + 120) {
      const lampTop = baseGroundY - 108;
      ctx.strokeStyle = isNight ? '#1c222e' : '#2e343e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(lampX, baseGroundY + 4);
      ctx.lineTo(lampX, lampTop);
      ctx.quadraticCurveTo(lampX, lampTop - 10, lampX + 12, lampTop - 10);
      ctx.stroke();
      const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.1);
      const lg = ctx.createRadialGradient(lampX + 12, lampTop - 5, 2, lampX + 12, lampTop - 5, 64 * pulse);
      lg.addColorStop(0, 'rgba(255,226,158,0.88)');
      lg.addColorStop(0.35, 'rgba(255,194,108,0.28)');
      lg.addColorStop(1, 'rgba(255,194,108,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lampX + 12, lampTop - 5, 64 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(lampX + 12, lampTop - 5, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGaleBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    // Soft golden horizon light peeking beneath the ridge clouds
    const gGlow = ctx.createLinearGradient(0, baseGroundY - 110, 0, baseGroundY);
    gGlow.addColorStop(0, 'rgba(255,180,118,0)');
    gGlow.addColorStop(1, isNight ? 'rgba(182,118,96,0.12)' : 'rgba(255,178,118,0.22)');
    ctx.fillStyle = gGlow;
    ctx.fillRect(0, baseGroundY - 110, vw, 110);

    // Headwind Ridge: steep layered cliffs, whipping prayer flags, sheltered campfire
    const farRidge = isNight ? '#1e1822' : isSunset ? '#422228' : '#4a3a3c';
    const midRidge = isNight ? '#281e28' : isSunset ? '#542a2c' : '#5a4440';

    ctx.fillStyle = farRidge;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 64) {
      const idx = Math.floor((x + camX * 0.1) / 64);
      const h = 88 + Math.abs(Math.sin(idx * 1.4 + 0.3)) * 106;
      ctx.lineTo(x - ((camX * 0.1) % 64), baseGroundY - h);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = midRidge;
    ctx.beginPath();
    ctx.moveTo(-40, baseGroundY + 40);
    for (let x = -40; x <= vw + 80; x += 72) {
      const idx = Math.floor((x + camX * 0.22) / 72);
      const h = 42 + Math.abs(Math.cos(idx * 1.2 + 0.8)) * 58;
      ctx.lineTo(x - ((camX * 0.22) % 72), baseGroundY - h);
    }
    ctx.lineTo(vw + 80, baseGroundY + 40);
    ctx.closePath();
    ctx.fill();

    const flagColors = ['#d9534f', '#e8a848', '#e6e1d6', '#5b8ea8', '#689e6c'];
    for (let i = 0; i < 3; i++) {
      const px = mod(i * 440 + 180 - camX * 0.32, 1320) - 160;
      if (px < -160 || px > vw + 160) continue;
      const postTop = baseGroundY - 78;
      ctx.strokeStyle = isNight ? '#1e161a' : '#2e2220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, baseGroundY + 4);
      ctx.lineTo(px, postTop);
      ctx.moveTo(px + 132, baseGroundY + 4);
      ctx.lineTo(px + 132, postTop + 12);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, postTop + 4);
      ctx.quadraticCurveTo(px + 66, postTop + 20, px + 132, postTop + 14);
      ctx.stroke();
      for (let f = 0; f < 5; f++) {
        const fx = px + 14 + f * 24;
        const fy = postTop + 8 + Math.sin((f / 4) * Math.PI) * 8;
        const whip = 8 + Math.sin(elapsed * 7.5 + f * 1.1 + i) * 5;
        ctx.fillStyle = flagColors[(f + i) % flagColors.length];
        ctx.globalAlpha = isNight ? 0.62 : 0.85;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + 14, fy + 2);
        ctx.lineTo(fx + 16 + whip * 0.5, fy + 16 + Math.sin(elapsed * 9 + f) * 3);
        ctx.lineTo(fx + whip * 0.35, fy + 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const fireX = mod(760 - camX * 0.38, 1400) - 140;
    if (fireX > -120 && fireX < vw + 120) {
      const flicker = 0.85 + 0.15 * Math.sin(elapsed * 9.5) + 0.08 * Math.sin(elapsed * 15.2);
      const fg = ctx.createRadialGradient(fireX, baseGroundY - 6, 2, fireX, baseGroundY - 6, 56 * flicker);
      fg.addColorStop(0, 'rgba(255,196,102,0.88)');
      fg.addColorStop(0.38, 'rgba(244,116,58,0.34)');
      fg.addColorStop(1, 'rgba(244,116,58,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fireX, baseGroundY - 6, 56 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffbc5a';
      ctx.beginPath();
      ctx.moveTo(fireX - 6, baseGroundY + 2);
      ctx.quadraticCurveTo(fireX + Math.sin(elapsed * 11) * 4, baseGroundY - 18 * flicker, fireX + 6, baseGroundY + 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  Object.assign(drawers, {
    coast: drawCoastBackdrop,
    asia: drawAsiaBackdrop,
    storm: drawStormBackdrop,
    ruins: drawRuinsBackdrop,
    gale: drawGaleBackdrop,
  });
})();
