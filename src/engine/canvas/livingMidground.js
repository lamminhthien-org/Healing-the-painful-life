import { mod } from './fxAndIcons.js';

// Bundled artwork is loaded once; scene code only positions and animates it.
const midgroundImages = {};
for (const [key, src] of Object.entries({
  butterfly: 'assets/effects/butterfly.svg',
  leaf: 'assets/effects/maple-leaf.svg',
  bamboo: 'assets/vietnam/bamboo-green.svg',
  lantern: 'assets/vietnam/paper-lantern.svg',
})) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  midgroundImages[key] = image;
}

function drawMidgroundImage(ctx, key, x, y, width, height, angle = 0) {
  const image = midgroundImages[key];
  if (!image.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';

  if (biome === 'meadow') {
    // Small, image-backed butterflies retain the original drifting motion.
    for (let i = 0; i < 4; i++) {
      const bx = mod(i * 290 + 120 - camX * 0.72 + Math.sin(elapsed * 0.9 + i * 1.7) * 38, vw + 160) - 80;
      const by = baseGroundY - 38 - (i % 3) * 18 + Math.sin(elapsed * 2.6 + i * 2.2) * 12;
      const flap = 0.5 + 0.5 * Math.abs(Math.sin(elapsed * 11 + i * 1.4));
      ctx.save();
      ctx.globalAlpha = isNight ? 0.55 : 0.9;
      drawMidgroundImage(ctx, 'butterfly', bx, by, 15 * flap, 13);
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(220,236,255,0.42)' : 'rgba(255,252,240,0.68)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const p = (elapsed * 0.045 + i * 0.21) % 1;
      const dx = mod(p * (vw + 160) - camX * 0.4, vw + 160) - 80;
      const dy = baseGroundY - 36 - (i % 3) * 28 + Math.sin(elapsed * 1.4 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + 1, dy + 6);
      ctx.moveTo(dx - 3, dy - 2);
      ctx.lineTo(dx, dy);
      ctx.lineTo(dx + 3, dy - 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (biome === 'desert') {
    // Subtle horizontal sand-wisp ribbons skimming above dune crests
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * (0.14 + i * 0.03) + i * 0.26) % 1;
      const wx = -180 + p * (vw + 360);
      const wy = baseGroundY - 12 - (i % 3) * 20;
      const wg = ctx.createLinearGradient(wx, wy, wx + 130, wy);
      wg.addColorStop(0, 'rgba(255,232,188,0)');
      wg.addColorStop(0.5, isNight ? 'rgba(182,168,148,0.22)' : 'rgba(255,226,174,0.34)');
      wg.addColorStop(1, 'rgba(255,232,188,0)');
      ctx.strokeStyle = wg;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 65, wy - 4, wx + 130, wy);
      ctx.stroke();
    }
    // Occasional tiny desert lizard silhouette + shimmering heat wave lines during day
    if (!isNight) {
      const hzX = mod(480 - camX * 0.85, vw + 260) - 130;
      const scurry = Math.sin(elapsed * 0.65) > 0.7 ? (elapsed * 40) % 28 : 0;
      ctx.fillStyle = isSunset ? 'rgba(72,38,24,0.52)' : 'rgba(104,68,38,0.48)';
      ctx.save();
      ctx.translate(hzX + scurry, baseGroundY + 2);
      ctx.beginPath();
      ctx.ellipse(0, -2, 5.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.quadraticCurveTo(-9, -3 + Math.sin(elapsed * 8) * 1.5, -13, -1.5);
      ctx.stroke();
      ctx.restore();

      // Subtle heat-wave shimmer strokes
      ctx.strokeStyle = 'rgba(255,246,214,0.16)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const hx = (i * 0.32 + 0.14) * vw;
        const hy = baseGroundY - 26 - ((elapsed * 16 + i * 24) % 28);
        ctx.beginPath();
        ctx.moveTo(hx - 24, hy);
        ctx.quadraticCurveTo(hx, hy - 3 * Math.sin(elapsed * 4 + i), hx + 24, hy);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (biome === 'autumn') {
    const vortexX = mod(540 - camX * 0.68, vw + 240) - 120;
    for (let i = 0; i < 6; i++) {
      const angle = elapsed * 2.2 + (i * Math.PI * 2) / 6;
      const radius = 18 + (i % 3) * 11;
      const x = vortexX + Math.cos(angle) * radius;
      const y = baseGroundY - 28 + Math.sin(angle) * radius * 0.32 - Math.abs(Math.sin(elapsed * 1.5 + i)) * 18;
      ctx.save();
      ctx.globalAlpha = isNight ? 0.56 : 0.86;
      drawMidgroundImage(ctx, 'leaf', x, y, 11, 11, angle + elapsed);
      ctx.restore();
    }
  } else if (biome === 'forest') {
    // Shifting dappled sunlight/moonlight shafts through the canopy
    ctx.save();
    const shaftColor = isNight ? 'rgba(176,226,228,0.08)' : isSunset ? 'rgba(255,194,124,0.12)' : 'rgba(255,248,186,0.14)';
    for (let i = 0; i < 3; i++) {
      const sx = mod(190 + i * 310 - camX * 0.35 + Math.sin(elapsed * 0.4 + i) * 26, vw + 260) - 130;
      ctx.save();
      ctx.translate(sx, -10);
      ctx.rotate(0.28 + i * 0.04);
      const sg = ctx.createLinearGradient(-34, 0, 34, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, shaftColor);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-34, 0, 68, baseGroundY + 40);
      ctx.restore();
    }
    ctx.restore();
  } else if (biome === 'asia') {
    for (let i = 0; i < 8; i++) {
      const x = mod(i * 150 + 40 - camX * 0.38, 1200) - 120;
      if (x < -80 || x > vw + 80) continue;
      const height = 115 + (i % 3) * 32;
      ctx.save();
      ctx.globalAlpha = isNight ? 0.55 : 0.7;
      drawMidgroundImage(ctx, 'bamboo', x, baseGroundY - height / 2 + 6, height * 0.55, height, Math.sin(elapsed * 1.15 + i * 0.9) * 0.035);
      ctx.restore();
    }
  } else if (biome === 'storm') {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * (0.28 + i * 0.05) + i * 0.25) % 1;
      const wx = vw + 220 - p * (vw + 440);
      const wy = baseGroundY - 20 - (i % 3) * 28;
      const wg = ctx.createLinearGradient(wx - 160, wy, wx, wy);
      wg.addColorStop(0, 'rgba(182,208,236,0)');
      wg.addColorStop(0.5, 'rgba(182,208,236,0.22)');
      wg.addColorStop(1, 'rgba(182,208,236,0)');
      ctx.strokeStyle = wg;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wx - 160, wy + 10);
      ctx.lineTo(wx, wy - 4);
      ctx.stroke();
    }
    ctx.restore();
  } else if (biome === 'ruins') {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const px = mod(i * 220 + 90 - camX * 0.65 + Math.sin(elapsed * 0.8 + i) * 18, vw + 120) - 60;
      const py = ((elapsed * 18 + i * 95) % (baseGroundY + 20));
      ctx.fillStyle = isNight ? 'rgba(202,212,226,0.48)' : 'rgba(232,226,230,0.68)';
      ctx.beginPath();
      ctx.ellipse(px, py, 3.2, 1.8, Math.sin(elapsed * 1.6 + i) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (biome === 'gale') {
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const p = (elapsed * (0.22 + (i % 4) * 0.06) + i * 0.13) % 1;
      const ex = vw + 40 - p * (vw + 80);
      const ey = baseGroundY - 14 - ((i * 37) % 140) - Math.sin(p * Math.PI * 3 + i) * 18;
      ctx.globalAlpha = (1 - Math.abs(p - 0.5) * 1.8) * 0.86;
      ctx.fillStyle = i % 2 === 0 ? '#ffb35c' : '#ff7b4a';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.6 + (i % 2) * 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (biome === 'hoian') {
    // Festive overhead silk lantern strings swaying gently across the ancient town
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const x1 = mod(s * 420 - camX * 0.48, 1260) - 180;
      const x2 = x1 + 320;
      if (x2 < -40 || x1 > vw + 40) continue;
      const yTop = Math.max(105, baseGroundY - 220);
      ctx.strokeStyle = isNight ? 'rgba(62,48,44,0.68)' : 'rgba(92,66,48,0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, yTop);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, yTop + 44, x2, yTop);
      ctx.stroke();
      for (let k = 1; k <= 5; k++) {
        const t = k / 6;
        const lx = x1 + (x2 - x1) * t;
        const ly = yTop + 4 * t * (1 - t) * 44 + 8 + Math.sin(elapsed * 2.1 + k + s) * 2;
        if (isNight || isSunset) {
          const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 22);
          g.addColorStop(0, 'rgba(255,204,118,0.52)');
          g.addColorStop(1, 'rgba(255,204,118,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        drawMidgroundImage(ctx, 'lantern', lx, ly, 14, 20, Math.sin(elapsed * 2.1 + k + s) * 0.05);
      }
    }
    ctx.restore();
  } else if (biome === 'sapa') {
    // Drifting wild highland peach blossom petals (Hoa đào Sa Pa)
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const px = mod(i * 180 + elapsed * (22 + (i % 3) * 6) - camX * 0.4, vw + 120) - 60;
      const py = mod(i * 90 + elapsed * 18 + Math.sin(elapsed * 1.4 + i) * 18, baseGroundY + 12);
      ctx.fillStyle = isNight ? 'rgba(218,162,188,0.5)' : 'rgba(255,192,212,0.82)';
      ctx.beginPath();
      ctx.ellipse(px, py, 3.8, 2.2, elapsed * 0.8 + i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (biome === 'hanoi') {
    for (let i = 0; i < 6; i++) {
      const px = mod(i * 220 + elapsed * (14 + (i % 3) * 4) - camX * 0.5, vw + 120) - 60;
      const py = mod(i * 80 + elapsed * 16 + Math.sin(elapsed * 1.2 + i) * 14, baseGroundY + 8);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.46 : 0.78;
      drawMidgroundImage(ctx, 'leaf', px, py, 9, 9, Math.sin(elapsed + i) * 0.8);
      ctx.restore();
    }
  }
}


export { drawBiomeLivingMidground };
