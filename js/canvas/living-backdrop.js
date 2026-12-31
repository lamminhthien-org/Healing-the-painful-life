(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  const { mod, drawCottageWithSmoke, drawPineSilhouette } = CC;

  function drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    if (biome === 'meadow') {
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
    } else if (biome === 'desert') {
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
    } else if (biome === 'snow') {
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
    } else if (biome === 'autumn') {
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
    } else if (biome === 'forest') {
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
    } else if (biome === 'coast') {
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
    } else if (biome === 'asia') {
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
    } else if (biome === 'storm') {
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
    } else if (biome === 'ruins') {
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
    } else if (biome === 'gale') {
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
  }

  CC.drawBiomeLivingBackdrop = drawBiomeLivingBackdrop;
})();
