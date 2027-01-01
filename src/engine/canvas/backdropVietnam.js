import { mod } from './fxAndIcons.js';

// Locally bundled 2D artwork for Hội An Ancient Town.
let hoianLantern;
function getHoianLantern() {
  if (!hoianLantern) {
    hoianLantern = new Image();
    hoianLantern.src = 'assets/vietnam/paper-lantern.svg';
  }
  return hoianLantern.complete && hoianLantern.naturalWidth ? hoianLantern : null;
}

const hoianSpriteCache = new Map();
const hoianTintCache = new Map();

function getHoianSprite(key, src) {
  let img = hoianSpriteCache.get(key);
  if (!img) {
    img = new Image();
    img.src = src;
    hoianSpriteCache.set(key, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

function getTintedHoianSprite(key, src, time) {
  const img = getHoianSprite(key, src);
  if (!img) return null;
  if (time === 'dawn') return img;
  const cacheKey = `${key}:${time}`;
  const cached = hoianTintCache.get(cacheKey);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const octx = off.getContext('2d');
  if (!octx) return img;
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = 'source-atop';
  if (time === 'night') {
    octx.fillStyle = 'rgba(26, 26, 56, 0.46)';
  } else {
    // warm golden-rose dusk wash
    octx.fillStyle = 'rgba(180, 92, 62, 0.24)';
  }
  octx.fillRect(0, 0, off.width, off.height);
  hoianTintCache.set(cacheKey, off);
  return off;
}

const HOIAN_HOUSE_DEFS = [
  {
    key: 'merchant',
    src: 'assets/vietnam/hoian-house-merchant.png',
    w: 176,
    h: 100,
    glows: [
      { rx: 0.36, ry: 0.46, r: 16 },
      { rx: 0.50, ry: 0.46, r: 17 },
      { rx: 0.64, ry: 0.46, r: 16 },
      { rx: 0.50, ry: 0.72, r: 24 },
    ],
  },
  {
    key: 'shophouse',
    src: 'assets/vietnam/hoian-house-shophouse.png',
    w: 120,
    h: 146,
    glows: [
      { rx: 0.30, ry: 0.39, r: 16 },
      { rx: 0.69, ry: 0.39, r: 16 },
      { rx: 0.50, ry: 0.80, r: 24 },
    ],
  },
  {
    key: 'tube',
    src: 'assets/vietnam/hoian-house-tube.png',
    w: 102,
    h: 174,
    glows: [
      { rx: 0.20, ry: 0.68, r: 12 },
      { rx: 0.50, ry: 0.68, r: 12 },
      { rx: 0.80, ry: 0.68, r: 12 },
      { rx: 0.68, ry: 0.80, r: 20 },
    ],
  },
];

const HOIAN_STREET_PATTERN = [
  { type: 0, dx: 0 },
  { type: 1, dx: 178 },
  { type: 2, dx: 300 },
  { type: 0, dx: 404 },
  // gap for Chùa Cầu focal view
  { type: 1, dx: 636 },
  { type: 2, dx: 758 },
  { type: 0, dx: 862 },
  { type: 1, dx: 1040 },
  { type: 2, dx: 1162 },
];
const HOIAN_SPAN = 1272;

function drawHalongBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const horizonY = baseGroundY - 94;

  // Emerald sea expanse
  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, baseGroundY + 26);
  if (isNight) {
    seaGrad.addColorStop(0, '#163142');
    seaGrad.addColorStop(0.55, '#0f2836');
    seaGrad.addColorStop(1, '#091b26');
  } else if (isSunset) {
    seaGrad.addColorStop(0, '#d88878');
    seaGrad.addColorStop(0.45, '#5b727d');
    seaGrad.addColorStop(1, '#2d4d58');
  } else {
    seaGrad.addColorStop(0, '#8ad2cc');
    seaGrad.addColorStop(0.5, '#4da3a1');
    seaGrad.addColorStop(1, '#2b7779');
  }
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizonY, vw, baseGroundY - horizonY + 34);

  // Far misty karst silhouette band (0.06x parallax)
  ctx.save();
  const farKarsts = [
    { x: 110, w: 96, h: 122 },
    { x: 260, w: 128, h: 158 },
    { x: 470, w: 82, h: 98 },
    { x: 640, w: 144, h: 174 },
    { x: 850, w: 108, h: 132 },
    { x: 1060, w: 136, h: 152 },
    { x: 1290, w: 92, h: 112 },
  ];
  const farSpan = 1480;
  ctx.fillStyle = isNight ? 'rgba(24,44,62,0.72)' : isSunset ? 'rgba(104,74,94,0.52)' : 'rgba(96,144,148,0.44)';
  for (let i = 0; i < farKarsts.length; i++) {
    const k = farKarsts[i];
    const kx = mod(k.x - camX * 0.06, farSpan) - 140;
    if (kx < -200 || kx > vw + 200) continue;
    ctx.beginPath();
    ctx.moveTo(kx - k.w * 0.56, horizonY + 6);
    ctx.quadraticCurveTo(kx - k.w * 0.42, horizonY - k.h * 0.65, kx - k.w * 0.14, horizonY - k.h);
    ctx.quadraticCurveTo(kx + k.w * 0.06, horizonY - k.h * 1.06, kx + k.w * 0.22, horizonY - k.h * 0.88);
    ctx.quadraticCurveTo(kx + k.w * 0.46, horizonY - k.h * 0.5, kx + k.w * 0.56, horizonY + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Subtle distant Bai Chay cable-stayed bridge hint
  const brX = mod(960 - camX * 0.09, 1700) - 220;
  if (brX > -260 && brX < vw + 260) {
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(196,216,232,0.28)' : isSunset ? 'rgba(255,214,180,0.44)' : 'rgba(240,250,252,0.62)';
    ctx.lineWidth = 2;
    const deckY = horizonY - 22;
    ctx.beginPath();
    ctx.moveTo(brX - 150, deckY);
    ctx.lineTo(brX + 150, deckY);
    ctx.stroke();
    // Two slender pylons + harp cables
    [-56, 56].forEach((px) => {
      const tx = brX + px;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx, horizonY + 2);
      ctx.lineTo(tx, deckY - 54);
      ctx.stroke();
      ctx.lineWidth = 0.8;
      for (let c = 1; c <= 4; c++) {
        ctx.beginPath();
        ctx.moveTo(tx, deckY - 52 + c * 6);
        ctx.lineTo(tx - c * 15, deckY);
        ctx.moveTo(tx, deckY - 52 + c * 6);
        ctx.lineTo(tx + c * 15, deckY);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // Soft sunlit shimmer strip on water
  const shimmerX = vw * (isNight ? 0.82 : isSunset ? 0.78 : 0.84);
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sy = horizonY + 12 + i * 13;
    const sw = 44 + i * 18 + Math.sin(elapsed * 1.4 + i) * 14;
    ctx.fillStyle = isNight
      ? `rgba(214,236,255,${0.12 - i * 0.012})`
      : isSunset
        ? `rgba(255,204,136,${0.26 - i * 0.025})`
        : `rgba(244,255,250,${0.24 - i * 0.022})`;
    ctx.beginPath();
    ctx.roundRect(shimmerX - sw * 0.5, sy, sw, 2.8, 2);
    ctx.fill();
  }
  ctx.restore();

  // Mid limestone karsts with lush cap foliage (0.14x parallax)
  const midKarsts = [
    { x: 180, w: 112, h: 128 },
    { x: 560, w: 132, h: 148 },
    { x: 1180, w: 118, h: 136 },
  ];
  const karstBody = isNight ? '#1b313a' : isSunset ? '#4f4052' : '#4a726d';
  const karstCap = isNight ? '#162f2c' : isSunset ? '#3f4944' : '#3d7d62';
  for (let i = 0; i < midKarsts.length; i++) {
    const k = midKarsts[i];
    const kx = mod(k.x - camX * 0.14, 1560) - 180;
    if (kx < -200 || kx > vw + 200) continue;
    ctx.save();
    ctx.fillStyle = karstBody;
    ctx.beginPath();
    ctx.moveTo(kx - k.w * 0.5, horizonY + 26);
    ctx.quadraticCurveTo(kx - k.w * 0.44, horizonY - k.h * 0.52, kx - k.w * 0.18, horizonY - k.h);
    ctx.quadraticCurveTo(kx + k.w * 0.04, horizonY - k.h * 1.08, kx + k.w * 0.24, horizonY - k.h * 0.86);
    ctx.quadraticCurveTo(kx + k.w * 0.48, horizonY - k.h * 0.44, kx + k.w * 0.52, horizonY + 26);
    ctx.closePath();
    ctx.fill();
    // Verdant top cap
    ctx.fillStyle = karstCap;
    ctx.beginPath();
    ctx.ellipse(kx + k.w * 0.02, horizonY - k.h * 0.9, k.w * 0.26, 12, -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Soft mist hugging base
    ctx.fillStyle = isNight ? 'rgba(176,204,224,0.12)' : 'rgba(244,252,250,0.28)';
    ctx.beginPath();
    ctx.ellipse(kx, horizonY + 22, k.w * 0.62, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Iconic Hòn Trống Mái (Kissing Rocks / Fighting Cocks Islet)
  const kmX = mod(820 - camX * 0.16, 1560) - 160;
  if (kmX > -160 && kmX < vw + 160) {
    const baseY = horizonY + 34;
    ctx.save();
    ctx.fillStyle = isNight ? '#192b36' : isSunset ? '#493848' : '#3f625f';
    // Left leaning rock
    ctx.beginPath();
    ctx.moveTo(kmX - 28, baseY);
    ctx.quadraticCurveTo(kmX - 36, baseY - 28, kmX - 42, baseY - 52);
    ctx.quadraticCurveTo(kmX - 18, baseY - 62, kmX - 6, baseY - 40);
    ctx.quadraticCurveTo(kmX - 10, baseY - 18, kmX - 4, baseY);
    ctx.closePath();
    ctx.fill();
    // Right leaning rock
    ctx.beginPath();
    ctx.moveTo(kmX + 4, baseY);
    ctx.quadraticCurveTo(kmX + 10, baseY - 24, kmX + 6, baseY - 44);
    ctx.quadraticCurveTo(kmX + 20, baseY - 68, kmX + 40, baseY - 54);
    ctx.quadraticCurveTo(kmX + 34, baseY - 24, kmX + 26, baseY);
    ctx.closePath();
    ctx.fill();
    // Soft water reflection ring
    ctx.strokeStyle = isNight ? 'rgba(182,216,236,0.22)' : 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(kmX, baseY + 2, 42, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Traditional wooden junk boats with ribbed terracotta sails gliding on the bay
  const boats = [
    { x: 320, y: horizonY + 46, scale: 1.0, speed: 9 },
    { x: 1020, y: horizonY + 26, scale: 0.72, speed: -7 },
  ];
  boats.forEach((b, idx) => {
    const bx = mod(b.x + elapsed * b.speed - camX * 0.18, vw + 260) - 130;
    const by = b.y + Math.sin(elapsed * 1.6 + idx * 2.1) * 2.4;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(b.speed < 0 ? -b.scale : b.scale, b.scale);
    // Hull
    ctx.fillStyle = isNight ? '#2a2222' : '#5e3c2c';
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.lineTo(28, -2);
    ctx.lineTo(18, 9);
    ctx.lineTo(-18, 9);
    ctx.closePath();
    ctx.fill();
    // Warm cabin lantern dot at sunset/night
    if (isNight || isSunset) {
      ctx.fillStyle = 'rgba(255,214,126,0.88)';
      ctx.beginPath();
      ctx.arc(0, -5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ribbed terracotta junk sails
    const sailCol = isNight ? '#6e3a32' : isSunset ? '#c96244' : '#be5d3f';
    ctx.fillStyle = sailCol;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-8, -42);
    ctx.quadraticCurveTo(14, -36, 16, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(-20, -28);
    ctx.quadraticCurveTo(-8, -24, -6, -5);
    ctx.closePath();
    ctx.fill();
    // Sail battens
    ctx.strokeStyle = isNight ? 'rgba(30,18,18,0.45)' : 'rgba(90,34,20,0.34)';
    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
      const ry = -4 - r * 7.5;
      ctx.beginPath();
      ctx.moveTo(-8, ry);
      ctx.lineTo(14 - r * 1.4, ry - 1.5);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Gentle layered wave crests near shore
  ctx.save();
  ctx.fillStyle = isNight ? 'rgba(24,62,80,0.46)' : isSunset ? 'rgba(138,108,118,0.34)' : 'rgba(138,218,210,0.38)';
  ctx.beginPath();
  ctx.moveTo(0, baseGroundY + 26);
  for (let x = 0; x <= vw + 28; x += 28) {
    const wx = x + camX * 0.24;
    const wy = baseGroundY - 14 + Math.sin(wx * 0.018 + elapsed * 1.3) * 4;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(vw, baseGroundY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Seabirds gliding near karsts
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(202,226,242,0.48)' : 'rgba(255,252,246,0.82)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const gx = mod(160 + i * 240 + elapsed * (16 + i * 3), vw + 160) - 80;
    const gy = horizonY - 46 - (i % 3) * 18 + Math.sin(elapsed * 1.8 + i * 1.5) * 6;
    const wing = Math.sin(elapsed * 4.2 + i) * 3.8;
    ctx.beginPath();
    ctx.moveTo(gx - 7, gy - wing);
    ctx.quadraticCurveTo(gx - 3, gy - 2.5, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 2.5, gx + 7, gy - wing);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHoianBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const riverY = baseGroundY - 66;

  // Thu Bồn River reflecting heritage town lights
  const riverGrad = ctx.createLinearGradient(0, riverY, 0, baseGroundY + 26);
  if (isNight) {
    riverGrad.addColorStop(0, '#1e2038');
    riverGrad.addColorStop(1, '#121526');
  } else if (isSunset) {
    riverGrad.addColorStop(0, '#c87e62');
    riverGrad.addColorStop(1, '#5e4350');
  } else {
    riverGrad.addColorStop(0, '#8cc2c6');
    riverGrad.addColorStop(1, '#4f8892');
  }
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, riverY, vw, baseGroundY - riverY + 34);

  // Distant heritage ochre shophouse skyline (0.14x parallax) using 2D illustrated Hoi An houses
  // Subtle stone embankment ledge along the Thu Bồn riverfront
  ctx.fillStyle = isNight ? '#24202c' : isSunset ? '#734f46' : '#8d7564';
  ctx.fillRect(0, riverY - 2, vw, 6);

  for (let i = 0; i < HOIAN_STREET_PATTERN.length; i++) {
    const slot = HOIAN_STREET_PATTERN[i];
    const def = HOIAN_HOUSE_DEFS[slot.type];
    const hx = mod(slot.dx - camX * 0.14, HOIAN_SPAN) - 180;
    if (hx < -def.w - 40 || hx > vw + 40) continue;
    const hy = riverY - def.h + 3;
    const sprite = getTintedHoianSprite(def.key, def.src, time);

    ctx.save();
    if (sprite) {
      ctx.drawImage(sprite, hx, hy, def.w, def.h);
      if (isNight || isSunset) {
        const strength = isNight ? 0.42 : 0.24;
        for (let gIdx = 0; gIdx < def.glows.length; gIdx++) {
          const gl = def.glows[gIdx];
          const gx = hx + def.w * gl.rx;
          const gy = hy + def.h * gl.ry;
          const rg = ctx.createRadialGradient(gx, gy, 1, gx, gy, gl.r);
          rg.addColorStop(0, `rgba(255, 206, 122, ${strength})`);
          rg.addColorStop(1, 'rgba(255, 192, 96, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(gx, gy, gl.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Minimal placeholder while image decodes
      const housePalette = isNight ? ['#3d3228', '#332922'] : ['#e8c46a', '#dfb85c'];
      ctx.fillStyle = housePalette[i % housePalette.length];
      ctx.fillRect(hx, hy + 20, def.w, def.h - 20);
      const lantern = getHoianLantern();
      if (lantern) ctx.drawImage(lantern, hx + def.w * 0.5 - 4, hy + 24, 8, 12);
    }
    ctx.restore();
  }

  // Soft reflected shimmer of the old town lights on Thu Bồn River
  if (isNight || isSunset) {
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const rx = mod(i * 134 - camX * 0.14 + Math.sin(elapsed * 0.9 + i) * 6, HOIAN_SPAN) - 120;
      if (rx < -60 || rx > vw + 60) continue;
      const rg = ctx.createRadialGradient(rx, riverY + 12, 2, rx, riverY + 12, 26);
      rg.addColorStop(0, isNight ? 'rgba(255, 196, 108, 0.18)' : 'rgba(255, 206, 130, 0.24)');
      rg.addColorStop(1, 'rgba(255, 192, 96, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(rx, riverY + 14, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Iconic Chùa Cầu (Japanese Covered Bridge) arching over the river
  const bcX = mod(560 - camX * 0.18, HOIAN_SPAN) - 160;
  const bridgeSprite = getTintedHoianSprite('chua-cau', 'assets/vietnam/hoian-chua-cau.png', time);
  const bw = 224;
  const bh = 99;
  if (bcX > -bw && bcX < vw + bw) {
    ctx.save();
    if (bridgeSprite) {
      const bx = bcX - bw * 0.5;
      const by = riverY - bh + 22;
      ctx.drawImage(bridgeSprite, bx, by, bw, bh);
      if (isNight || isSunset) {
        const s = isNight ? 0.36 : 0.22;
        for (const rx of [0.22, 0.32, 0.42, 0.58, 0.68, 0.78]) {
          const gx = bx + bw * rx;
          const gy = by + bh * 0.54;
          const rg = ctx.createRadialGradient(gx, gy, 1, gx, gy, 14);
          rg.addColorStop(0, `rgba(255, 212, 128, ${s})`);
          rg.addColorStop(1, 'rgba(255, 196, 104, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(gx, gy, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.translate(bcX, riverY + 6);
      ctx.fillStyle = isNight ? '#58292c' : '#bd5242';
      ctx.fillRect(-68, -28, 136, 22);
    }
    ctx.restore();
  }

  // Drifting Hoa Đăng (glowing paper river lanterns) on Thu Bồn River
  const lanternCols = ['#ff9f5a', '#ffd166', '#ff7b9c', '#ffbc6b'];
  for (let i = 0; i < 8; i++) {
    const fx = mod(i * 190 + elapsed * (10 + (i % 3) * 2) - camX * 0.24, vw + 160) - 80;
    const fy = riverY + 22 + (i % 3) * 14 + Math.sin(elapsed * 1.4 + i) * 2;
    ctx.save();
    if (isNight || isSunset) {
      const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
      glow.addColorStop(0, 'rgba(255,198,102,0.58)');
      glow.addColorStop(1, 'rgba(255,198,102,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lanternCols[i % lanternCols.length];
    ctx.beginPath();
    ctx.ellipse(fx, fy, 5.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,214,0.92)';
    ctx.beginPath();
    ctx.arc(fx, fy - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHanoiBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  const lakeY = baseGroundY - 68;

  // Soft distant Old Quarter & Ba Vì misty ridge
  ctx.save();
  ctx.fillStyle = isNight ? '#1c2438' : isSunset ? '#684e62' : '#8aa2a6';
  ctx.beginPath();
  ctx.moveTo(0, lakeY + 8);
  for (let x = 0; x <= vw + 40; x += 40) {
    const wx = x + camX * 0.08;
    const y = lakeY - 48 - Math.sin(wx * 0.0048) * 22 - Math.cos(wx * 0.009) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(vw, lakeY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Calm Hoan Kiem Lake emerald water
  const lakeGrad = ctx.createLinearGradient(0, lakeY, 0, baseGroundY + 26);
  if (isNight) {
    lakeGrad.addColorStop(0, '#182b3a');
    lakeGrad.addColorStop(1, '#101f2b');
  } else if (isSunset) {
    lakeGrad.addColorStop(0, '#b88276');
    lakeGrad.addColorStop(1, '#4c5e62');
  } else {
    lakeGrad.addColorStop(0, '#7ab8a8');
    lakeGrad.addColorStop(1, '#468276');
  }
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, lakeY, vw, baseGroundY - lakeY + 34);

  // Subtle horizontal lake ripples
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(182,216,226,0.16)' : 'rgba(255,255,248,0.28)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const rx = mod(i * 220 + elapsed * 6 - camX * 0.16, vw + 160) - 80;
    const ry = lakeY + 14 + (i % 3) * 15;
    ctx.beginPath();
    ctx.moveTo(rx - 28, ry);
    ctx.lineTo(rx + 28, ry);
    ctx.stroke();
  }
  ctx.restore();

  // Iconic Tháp Rùa (Turtle Tower) on its grassy islet
  const ttX = mod(420 - camX * 0.14, 1520) - 160;
  if (ttX > -160 && ttX < vw + 160) {
    const iy = lakeY + 26;
    ctx.save();
    // Mossy islet
    ctx.fillStyle = isNight ? '#1e352d' : isSunset ? '#4f5a44' : '#588a5c';
    ctx.beginPath();
    ctx.ellipse(ttX, iy, 68, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Aged cream-moss tower tiers
    const stoneCol = isNight ? '#444652' : isSunset ? '#b89f82' : '#d2c2a2';
    ctx.fillStyle = stoneCol;
    ctx.fillRect(ttX - 24, iy - 42, 48, 36);
    ctx.fillRect(ttX - 18, iy - 66, 36, 26);
    ctx.fillRect(ttX - 12, iy - 84, 24, 18);
    // Curved tiny roof eaves
    ctx.fillStyle = isNight ? '#2a2b36' : '#7b6852';
    ctx.beginPath();
    ctx.moveTo(ttX - 28, iy - 40);
    ctx.quadraticCurveTo(ttX, iy - 48, ttX + 28, iy - 40);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ttX - 21, iy - 64);
    ctx.quadraticCurveTo(ttX, iy - 72, ttX + 21, iy - 64);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ttX - 15, iy - 82);
    ctx.quadraticCurveTo(ttX, iy - 94, ttX + 15, iy - 82);
    ctx.closePath();
    ctx.fill();
    // Arched glowing windows
    ctx.fillStyle = isNight || isSunset ? 'rgba(255,216,132,0.82)' : 'rgba(62,56,48,0.52)';
    [-10, 0, 10].forEach((ox) => {
      ctx.beginPath();
      ctx.roundRect(ttX + ox - 3, iy - 28, 6, 12, [4, 4, 0, 0]);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.roundRect(ttX - 3, iy - 58, 6, 10, [4, 4, 0, 0]);
    ctx.fill();
    ctx.restore();
  }

  // Cầu Thê Húc (arched vermilion bridge)
  const thX = mod(760 - camX * 0.18, 1520) - 160;
  if (thX > -160 && thX < vw + 160) {
    ctx.save();
    const by = lakeY + 22;
    ctx.strokeStyle = isNight ? '#7a2c30' : isSunset ? '#c2463a' : '#d24c3e';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(thX - 68, by);
    ctx.quadraticCurveTo(thX, by - 26, thX + 68, by);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(thX - 64, by - 9);
    ctx.quadraticCurveTo(thX, by - 35, thX + 64, by - 9);
    ctx.stroke();
    for (let p = -44; p <= 44; p += 22) {
      const py = by - 22 + (p * p) / 210;
      ctx.beginPath();
      ctx.moveTo(thX + p, py);
      ctx.lineTo(thX + p, py + 11);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Iconic Chùa Một Cột (One Pillar Pagoda) over lotus pond
  const opX = mod(1140 - camX * 0.16, 1520) - 160;
  if (opX > -160 && opX < vw + 160) {
    const py = lakeY + 24;
    ctx.save();
    // Single stone pillar
    ctx.fillStyle = isNight ? '#3c3e4c' : '#8a8274';
    ctx.fillRect(opX - 5, py - 32, 10, 34);
    // Supporting wooden struts
    ctx.strokeStyle = isNight ? '#2e2220' : '#6c4232';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(opX - 4, py - 18);
    ctx.lineTo(opX - 24, py - 34);
    ctx.moveTo(opX + 4, py - 18);
    ctx.lineTo(opX + 24, py - 34);
    ctx.stroke();
    // Wooden shrine chamber
    ctx.fillStyle = isNight ? '#4f2826' : '#964234';
    ctx.fillRect(opX - 22, py - 52, 44, 20);
    // Graceful upturned tiled roof
    ctx.fillStyle = isNight ? '#1f1b26' : '#583d38';
    ctx.beginPath();
    ctx.moveTo(opX - 36, py - 48);
    ctx.quadraticCurveTo(opX, py - 74, opX + 36, py - 48);
    ctx.lineTo(opX + 28, py - 44);
    ctx.quadraticCurveTo(opX, py - 66, opX - 28, py - 44);
    ctx.closePath();
    ctx.fill();
    // Floating pink lotuses beneath the pillar
    [-26, -12, 14, 28].forEach((ox) => {
      ctx.fillStyle = isNight ? '#24463c' : '#4f8c56';
      ctx.beginPath();
      ctx.ellipse(opX + ox, py + 4, 8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isNight ? '#a86e8c' : '#ffb8d0';
      ctx.beginPath();
      ctx.arc(opX + ox, py + 2, 3.2, Math.PI, 0);
      ctx.fill();
    });
    ctx.restore();
  }
}

function drawSapaBackdrop(ctx, time, elapsed, vw, vh, baseGroundY, camX) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';

  // Towering Fansipan summit in the distance
  const pkX = vw * 0.56 - (camX * 0.04) % 140;
  const pkBaseY = baseGroundY - 36;
  const pkTopY = pkBaseY - 224;
  ctx.save();
  ctx.fillStyle = isNight ? '#1f2842' : isSunset ? '#5e4460' : '#6c88a2';
  ctx.beginPath();
  ctx.moveTo(pkX - 310, pkBaseY);
  ctx.quadraticCurveTo(pkX - 110, pkBaseY - 120, pkX - 24, pkTopY);
  ctx.lineTo(pkX + 18, pkTopY + 8);
  ctx.quadraticCurveTo(pkX + 120, pkBaseY - 110, pkX + 320, pkBaseY);
  ctx.closePath();
  ctx.fill();
  // Tiny Fansipan summit spire/pagoda silhouette
  ctx.fillStyle = isNight ? '#384664' : isSunset ? '#8e6274' : '#4e687e';
  ctx.fillRect(pkX - 6, pkTopY - 14, 12, 16);
  ctx.beginPath();
  ctx.moveTo(pkX - 12, pkTopY - 12);
  ctx.lineTo(pkX, pkTopY - 24);
  ctx.lineTo(pkX + 12, pkTopY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Drifting valley Sea of Clouds (Biển mây Sa Pa)
  ctx.save();
  const cloudShift = Math.sin(elapsed * 0.22) * 26;
  ctx.fillStyle = isNight ? 'rgba(176,196,226,0.16)' : isSunset ? 'rgba(255,212,184,0.34)' : 'rgba(252,254,255,0.52)';
  ctx.beginPath();
  ctx.ellipse(pkX - 110 + cloudShift, pkTopY + 120, 148, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(pkX + 96 - cloudShift * 0.6, pkTopY + 142, 162, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Multi-layered iconic Sa Pa / Mù Cang Chải curved Rice Terraces
  const terraceColors = isNight
    ? ['#1d3030', '#243b34', '#2b473a', '#325240']
    : isSunset
      ? ['#685a3a', '#8c723e', '#b48c42', '#d2a648']
      : ['#527d4a', '#689950', '#84b554', '#a2ca5e'];

  for (let layer = 0; layer < 4; layer++) {
    const baseY = baseGroundY - 118 + layer * 28;
    const parallax = 0.08 + layer * 0.04;
    ctx.save();
    ctx.fillStyle = terraceColors[layer];
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let x = 0; x <= vw + 32; x += 32) {
      const wx = x + camX * parallax;
      const y =
        baseY +
        Math.sin(wx * 0.0046 + layer * 1.1) * 24 +
        Math.cos(wx * 0.011 + layer * 0.7) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlit terrace rim lip mirroring sky
    ctx.strokeStyle = isNight
      ? 'rgba(174,212,198,0.18)'
      : isSunset
        ? 'rgba(255,222,152,0.42)'
        : 'rgba(232,248,196,0.46)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= vw + 32; x += 32) {
      const wx = x + camX * parallax;
      const y =
        baseY +
        Math.sin(wx * 0.0046 + layer * 1.1) * 24 +
        Math.cos(wx * 0.011 + layer * 0.7) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Subtle wooden stilt-house silhouette nestled in terraces
  const hutX = mod(360 - camX * 0.16, 1480) - 120;
  if (hutX > -100 && hutX < vw + 100) {
    const hy = baseGroundY - 62;
    ctx.save();
    ctx.fillStyle = isNight ? '#241e22' : isSunset ? '#583e32' : '#6b4e3c';
    ctx.fillRect(hutX - 18, hy - 14, 36, 16);
    ctx.fillRect(hutX - 14, hy, 3, 10);
    ctx.fillRect(hutX + 11, hy, 3, 10);
    ctx.fillStyle = isNight ? '#1b161a' : '#4a362a';
    ctx.beginPath();
    ctx.moveTo(hutX - 24, hy - 12);
    ctx.lineTo(hutX, hy - 28);
    ctx.lineTo(hutX + 24, hy - 12);
    ctx.closePath();
    ctx.fill();
    if (isNight || isSunset) {
      ctx.fillStyle = 'rgba(255,212,124,0.85)';
      ctx.fillRect(hutX - 4, hy - 9, 8, 6);
    }
    ctx.restore();
  }

  // Shimmering distant mountain waterfall
  const wfX = mod(980 - camX * 0.15, 1600) - 120;
  if (wfX > -60 && wfX < vw + 60) {
    const wfTop = baseGroundY - 118;
    const wfH = 74;
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(182,212,238,0.34)' : 'rgba(234,248,255,0.62)';
    ctx.fillRect(wfX, wfTop, 10, wfH);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * 0.85 + i * 0.25) % 1;
      ctx.globalAlpha = 0.65 * Math.sin(p * Math.PI);
      ctx.fillRect(wfX + 2 + (i % 2) * 3.5, wfTop + p * (wfH - 12), 2.2, 10);
    }
    ctx.restore();
  }
}

export const VIETNAM_BACKDROP_DRAWERS = {
  halong: drawHalongBackdrop,
  hoian: drawHoianBackdrop,
  hanoi: drawHanoiBackdrop,
  sapa: drawSapaBackdrop,
};
