import { mod } from './fxAndIcons.js';

// All visual forms come from bundled artwork; this module only animates it.
const images = {};
for (const [key, src] of Object.entries({
  butterfly: 'assets/effects/butterfly.svg',
  leaf: 'assets/effects/maple-leaf.svg',
  blossom: 'assets/effects/blossom.svg',
  lizard: 'assets/effects/lizard.svg',
  trace: 'assets/effects/trace_01.png',
  light: 'assets/effects/light.png',
  bamboo: 'assets/vietnam/bamboo-green.svg',
  lantern: 'assets/vietnam/paper-lantern.svg',
})) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  images[key] = image;
}

function sprite(ctx, key, x, y, width, height, angle = 0, alpha = 1) {
  const image = images[key];
  if (!image.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (key === 'trace' || key === 'light') ctx.globalCompositeOperation = 'screen';
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, groundY, camX) {
  const isNight = time === 'night';
  if (biome === 'meadow') {
    for (let i = 0; i < 4; i++) {
      const x = mod(i * 290 + 120 - camX * 0.72 + Math.sin(elapsed * 0.9 + i * 1.7) * 38, vw + 160) - 80;
      const y = groundY - 38 - (i % 3) * 18 + Math.sin(elapsed * 2.6 + i * 2.2) * 12;
      const flap = 0.5 + 0.5 * Math.abs(Math.sin(elapsed * 11 + i * 1.4));
      sprite(ctx, 'butterfly', x, y, 15 * flap, 13, 0, isNight ? 0.55 : 0.9);
    }
    for (let i = 0; i < 5; i++) {
      const p = (elapsed * 0.045 + i * 0.21) % 1;
      const x = mod(p * (vw + 160) - camX * 0.4, vw + 160) - 80;
      const y = groundY - 36 - (i % 3) * 28 + Math.sin(elapsed * 1.4 + i) * 14;
      sprite(ctx, 'light', x, y, 9, 9, 0, 0.6);
    }
  } else if (biome === 'desert' || biome === 'storm') {
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * (biome === 'storm' ? 0.28 + i * 0.05 : 0.14 + i * 0.03) + i * 0.26) % 1;
      const x = biome === 'storm' ? vw + 220 - p * (vw + 440) : -180 + p * (vw + 360);
      const y = groundY - 12 - (i % 3) * 20;
      sprite(ctx, 'trace', x, y, 18, 180, Math.PI / 2, isNight ? 0.26 : 0.35);
    }
    if (biome === 'desert' && !isNight) {
      const x = mod(480 - camX * 0.85, vw + 260) - 130;
      const scurry = Math.sin(elapsed * 0.65) > 0.7 ? (elapsed * 40) % 28 : 0;
      sprite(ctx, 'lizard', x + scurry, groundY - 3, 28, 12, 0, 0.48);
    }
  } else if (biome === 'autumn') {
    const center = mod(540 - camX * 0.68, vw + 240) - 120;
    for (let i = 0; i < 6; i++) {
      const angle = elapsed * 2.2 + i * Math.PI / 3;
      const radius = 18 + (i % 3) * 11;
      sprite(ctx, 'leaf', center + Math.cos(angle) * radius, groundY - 28 + Math.sin(angle) * radius * 0.32 - Math.abs(Math.sin(elapsed * 1.5 + i)) * 18, 11, 11, angle + elapsed, isNight ? 0.56 : 0.86);
    }
  } else if (biome === 'forest') {
    for (let i = 0; i < 3; i++) {
      const x = mod(190 + i * 310 - camX * 0.35 + Math.sin(elapsed * 0.4 + i) * 26, vw + 260) - 130;
      sprite(ctx, 'trace', x, groundY * 0.45, 90, groundY, 0.28 + i * 0.04, isNight ? 0.12 : 0.2);
    }
  } else if (biome === 'asia') {
    for (let i = 0; i < 8; i++) {
      const x = mod(i * 150 + 40 - camX * 0.38, 1200) - 120;
      if (x < -80 || x > vw + 80) continue;
      const height = 115 + (i % 3) * 32;
      sprite(ctx, 'bamboo', x, groundY - height / 2 + 6, height * 0.55, height, Math.sin(elapsed * 1.15 + i * 0.9) * 0.035, isNight ? 0.55 : 0.7);
    }
  } else if (biome === 'ruins' || biome === 'gale') {
    for (let i = 0; i < 10; i++) {
      const p = (elapsed * (0.22 + (i % 4) * 0.06) + i * 0.13) % 1;
      const x = vw + 40 - p * (vw + 80);
      const y = groundY - 14 - ((i * 37) % 140) - Math.sin(p * Math.PI * 3 + i) * 18;
      sprite(ctx, 'light', x, y, 8, 8, 0, (1 - Math.abs(p - 0.5) * 1.8) * 0.86);
    }
  } else if (biome === 'hoian') {
    for (let s = 0; s < 3; s++) {
      const x1 = mod(s * 420 - camX * 0.48, 1260) - 180;
      const yTop = Math.max(105, groundY - 220);
      for (let k = 1; k <= 5; k++) {
        const t = k / 6;
        const x = x1 + 320 * t;
        const y = yTop + 4 * t * (1 - t) * 44 + 8 + Math.sin(elapsed * 2.1 + k + s) * 2;
        if (isNight || time === 'sunset') sprite(ctx, 'light', x, y, 36, 36, 0, 0.55);
        sprite(ctx, 'lantern', x, y, 14, 20, Math.sin(elapsed * 2.1 + k + s) * 0.05);
      }
    }
  } else if (biome === 'sapa' || biome === 'hanoi') {
    const isSapa = biome === 'sapa';
    for (let i = 0; i < (isSapa ? 8 : 6); i++) {
      const x = mod(i * 200 + elapsed * (14 + (i % 3) * 5) - camX * 0.45, vw + 120) - 60;
      const y = mod(i * 85 + elapsed * 17 + Math.sin(elapsed * 1.3 + i) * 16, groundY + 12);
      sprite(ctx, isSapa ? 'blossom' : 'leaf', x, y, 9, 9, elapsed * 0.8 + i, isNight ? 0.5 : 0.8);
    }
  }
}

export { drawBiomeLivingMidground };
