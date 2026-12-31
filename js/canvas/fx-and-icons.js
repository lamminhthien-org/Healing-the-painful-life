(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, camX, worldWidth) {
    let d = mod(worldX - camX, worldWidth);
    if (d > worldWidth * 0.5) d -= worldWidth;
    return d;
  }

  function drawFourPointStar(ctx, x, y, r) {
    const ir = r * 0.34;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + ir * 0.4, y - ir * 0.4, x + r, y);
    ctx.quadraticCurveTo(x + ir * 0.4, y + ir * 0.4, x, y + r);
    ctx.quadraticCurveTo(x - ir * 0.4, y + ir * 0.4, x - r, y);
    ctx.quadraticCurveTo(x - ir * 0.4, y - ir * 0.4, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  function drawEmotionFx(ctx, emotion, elapsed, isNight) {
    const mood = emotion || 'calm';
    ctx.save();
    if (mood === 'calm') {
      // Gentle 4-6 breathing radial aura (soft halo instead of a hard UI ring)
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.25);
      const outerR = 62 + pulse * 14;
      const g = ctx.createRadialGradient(0, -64, 8, 0, -64, outerR);
      if (isNight) {
        g.addColorStop(0, `rgba(184, 224, 255, ${(0.16 + pulse * 0.08).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(156, 206, 255, ${(0.08 + pulse * 0.05).toFixed(3)})`);
        g.addColorStop(1, 'rgba(156, 206, 255, 0)');
      } else {
        g.addColorStop(0, `rgba(255, 248, 214, ${(0.20 + pulse * 0.09).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(255, 236, 178, ${(0.09 + pulse * 0.05).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 236, 178, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -64, outerR, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 0.55 + i * 2.09;
        const dist = 36 + pulse * 8;
        const mx = Math.cos(a) * dist;
        const my = -72 + Math.sin(a * 1.3) * 16;
        ctx.globalAlpha = 0.36 + 0.28 * Math.sin(elapsed * 1.8 + i * 1.7);
        ctx.fillStyle = isNight ? '#cde8ff' : '#fff6cc';
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (i % 2) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mood === 'happy') {
      const sparkleColors = ['#ffe27a', '#fff7cc', '#ffd1a8', '#fff29c'];
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * 0.55 + i * 0.25) % 1;
        const angle = -2.2 + i * 1.45;
        const sx = Math.sin(angle + elapsed * 0.8) * (24 + i * 5);
        const sy = -112 - p * 34 + (i % 2) * 8;
        const alpha = Math.sin(p * Math.PI);
        const sz = (3.5 + (i % 2) * 1.6) * (0.65 + 0.35 * Math.sin(elapsed * 5 + i * 2));
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = sparkleColors[i];
        drawFourPointStar(ctx, sx, sy, sz);
      }
    } else if (mood === 'sad') {
      const p = (elapsed * 0.45) % 1;
      const sx = 28 + Math.sin(p * Math.PI) * 5;
      const sy = -104 + p * 32;
      const alpha = Math.sin(p * Math.PI) * 0.88;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = isNight ? '#9dc8f4' : '#7ab4e6';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6.5);
      ctx.bezierCurveTo(sx + 5, sy - 1, sx + 5.2, sy + 5.5, sx, sy + 6);
      ctx.bezierCurveTo(sx - 5.2, sy + 5.5, sx - 5, sy - 1, sx, sy - 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(sx - 1.4, sy + 1.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'angry') {
      // Cute pulsing red-coral cross-pop mark
      const beat = 1 + 0.16 * Math.abs(Math.sin(elapsed * 7.5));
      ctx.save();
      ctx.translate(26, -120);
      ctx.scale(beat, beat);
      ctx.strokeStyle = '#ef5f5f';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 2 + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(3.5, -2.5);
        ctx.quadraticCurveTo(3.8, -6.8, 8.2, -7.2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      // Tiny white puff of steam rising gently
      for (let s = 0; s < 2; s++) {
        const sp = (elapsed * 0.72 + s * 0.5) % 1;
        ctx.globalAlpha = (1 - sp) * 0.72;
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.arc(-20 - sp * 10, -110 - sp * 22, 3.2 + sp * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mood === 'crying') {
      // Delicate alternating light-blue teardrops from near eyes
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 2; k++) {
          const p = (elapsed * 0.85 + (side === -1 ? 0 : 0.45) + k * 0.5) % 1;
          const tx = side * (9 + p * 6);
          const ty = -88 + p * 28;
          ctx.globalAlpha = (1 - p) * 0.88;
          ctx.fillStyle = isNight ? '#a8dbff' : '#76c2f5';
          ctx.beginPath();
          ctx.moveTo(tx, ty - 3.6);
          ctx.bezierCurveTo(tx + 2.8, ty, tx + 2.8, ty + 3.2, tx, ty + 3.4);
          ctx.bezierCurveTo(tx - 2.8, ty + 3.2, tx - 2.8, ty, tx, ty - 3.6);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawSignIcon(ctx, biome, cx, cy, isNight) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.7;

    const passes = [
      { ox: 0, oy: 1, stroke: 'rgba(255,232,198,0.22)' },
      { ox: 0, oy: 0, stroke: isNight ? 'rgba(62,42,28,0.82)' : 'rgba(92,56,28,0.74)' },
    ];

    for (let p = 0; p < passes.length; p++) {
      const pass = passes[p];
      ctx.strokeStyle = pass.stroke;
      ctx.fillStyle = pass.stroke;
      const x = cx + pass.ox;
      const y = cy + pass.oy;

      if (biome === 'meadow') {
        // Tiny leaf
        ctx.beginPath();
        ctx.moveTo(x - 6, y + 4);
        ctx.quadraticCurveTo(x - 5, y - 5, x + 6, y - 4);
        ctx.quadraticCurveTo(x + 5, y + 5, x - 6, y + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 3);
        ctx.lineTo(x + 3, y - 2);
        ctx.stroke();
      } else if (biome === 'desert') {
        // Tiny sun / star
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * 5.2, y + Math.sin(a) * 5.2);
          ctx.lineTo(x + Math.cos(a) * 7.2, y + Math.sin(a) * 7.2);
          ctx.stroke();
        }
      } else if (biome === 'snow') {
        // Tiny snowflake
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * 6.5, y - Math.sin(a) * 6.5);
          ctx.lineTo(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5);
          ctx.stroke();
        }
      } else if (biome === 'autumn') {
        // Tiny arrow / path marker
        ctx.beginPath();
        ctx.moveTo(x - 7, y);
        ctx.lineTo(x + 6, y);
        ctx.moveTo(x + 2, y - 4);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x + 2, y + 4);
        ctx.stroke();
      } else if (biome === 'forest') {
        // Tiny pine tree
        ctx.beginPath();
        ctx.moveTo(x, y - 6.5);
        ctx.lineTo(x - 5, y - 1);
        ctx.lineTo(x + 5, y - 1);
        ctx.closePath();
        ctx.moveTo(x, y - 2.5);
        ctx.lineTo(x - 6, y + 3.5);
        ctx.lineTo(x + 6, y + 3.5);
        ctx.closePath();
        ctx.moveTo(x, y + 3.5);
        ctx.lineTo(x, y + 6.5);
        ctx.stroke();
      } else if (biome === 'coast') {
        // Tiny ocean wave
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 2);
        ctx.quadraticCurveTo(x - 4, y - 5.5, x, y - 2);
        ctx.quadraticCurveTo(x + 4, y + 1.5, x + 8, y - 2);
        ctx.moveTo(x - 7, y + 3);
        ctx.quadraticCurveTo(x - 3, y - 0.5, x + 1, y + 3);
        ctx.quadraticCurveTo(x + 5, y + 6, x + 7.5, y + 3);
        ctx.stroke();
      } else if (biome === 'asia') {
        // Tiny mountain peak
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 4.5);
        ctx.lineTo(x - 2, y - 4.5);
        ctx.lineTo(x + 1.5, y + 0.5);
        ctx.lineTo(x + 3.5, y - 2.5);
        ctx.lineTo(x + 8, y + 4.5);
        ctx.stroke();
      } else if (biome === 'storm') {
        // Tiny lightning bolt
        ctx.beginPath();
        ctx.moveTo(x + 1.5, y - 7);
        ctx.lineTo(x - 4.5, y + 0.5);
        ctx.lineTo(x + 0.5, y + 0.5);
        ctx.lineTo(x - 1.5, y + 7);
        ctx.lineTo(x + 4.5, y - 0.5);
        ctx.lineTo(x - 0.5, y - 0.5);
        ctx.closePath();
        ctx.stroke();
      } else if (biome === 'ruins') {
        // Tiny broken archway
        ctx.beginPath();
        ctx.moveTo(x - 6.5, y + 5.5);
        ctx.lineTo(x - 6.5, y - 1);
        ctx.arc(x, y - 1, 6.5, Math.PI, Math.PI * 1.62);
        ctx.moveTo(x + 6.5, y + 5.5);
        ctx.lineTo(x + 6.5, y + 1);
        ctx.stroke();
      } else if (biome === 'gale') {
        // Tiny gale wind / cliff flag
        ctx.beginPath();
        ctx.moveTo(x - 5.5, y + 6.5);
        ctx.lineTo(x - 5.5, y - 6.5);
        ctx.moveTo(x - 5.5, y - 5.5);
        ctx.quadraticCurveTo(x, y - 7.5, x + 6.5, y - 3.5);
        ctx.quadraticCurveTo(x + 1, y - 1, x - 5.5, y - 1);
        ctx.stroke();
      } else {
        // Fallback star
        drawFourPointStar(ctx, x, y, 5.5);
      }
    }
    ctx.restore();
  }

  function drawPineSilhouette(ctx, x, bottomY, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.08, bottomY - h * 0.16, w * 0.16, h * 0.16);
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const topY = bottomY - h * (1 - t * 0.24);
      const botY = bottomY - h * (0.58 - t * 0.24);
      const hw = w * (0.34 + t * 0.11);
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x - hw, botY);
      ctx.lineTo(x + hw, botY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCottageWithSmoke(ctx, x, bottomY, scale, color, windowColor, smokeColor, elapsed, phase) {
    ctx.save();
    ctx.translate(x, bottomY);
    ctx.scale(scale, scale);

    // Rising soft chimney smoke puffs
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * 0.24 + i * 0.25 + phase) % 1;
      const sx = 12 + Math.sin(p * Math.PI * 2 + phase) * 5 + p * 12;
      const sy = -38 - p * 34;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.5;
      ctx.fillStyle = smokeColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2 + p * 6.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    // Chimney
    ctx.fillRect(9, -36, 5.5, 13);
    // Body
    ctx.fillRect(-16, -20, 32, 20);
    // Pitched roof
    ctx.beginPath();
    ctx.moveTo(-21, -19);
    ctx.lineTo(0, -35);
    ctx.lineTo(21, -19);
    ctx.closePath();
    ctx.fill();
    // Warm lit window
    ctx.fillStyle = windowColor;
    ctx.fillRect(-6, -13, 6.5, 6.5);
    ctx.fillRect(3, -13, 5, 6.5);
    ctx.restore();
  }

  Object.assign(CC, {
    mod,
    wrappedDelta,
    drawFourPointStar,
    drawEmotionFx,
    drawSignIcon,
    drawPineSilhouette,
    drawCottageWithSmoke,
  });
})();
