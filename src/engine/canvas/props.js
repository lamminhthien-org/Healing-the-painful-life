import { drawSpriteContain } from './assetCache.js';
import { composeWeatherFilter } from './weatherEffects.js';

function getPropTimeFilter(time) {
  if (time === 'night') return 'brightness(0.46) saturate(0.74) hue-rotate(8deg)';
  if (time === 'sunset') return 'sepia(0.38) brightness(0.86) saturate(0.92) hue-rotate(-8deg)';
  return '';
}

// Place small, existing biome sprites along the sampled collision surface.
function drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult, cache, biomePropAssets, weather = 'clear', windLean = 0) {
  const src = biomePropAssets.flower[biome] || biomePropAssets.flower.meadow;
  const filter = composeWeatherFilter(getPropTimeFilter(time), weather, 'rim');
  const img = (filter && cache.getTintedStrip(src, filter, 0)) || cache.getImage(src);
  if (!img) return;
  const isCoast = biome === 'coast';
  const threshold = isCoast ? 0.46 : 0.78;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const wx = Math.round((camX + p.x - anchorX) / 28);
    const hash = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
    if (hash < threshold) continue;
    const size = isCoast ? 14 + (hash - threshold) * 32 : 10 + hash * 6;
    ctx.save();
    ctx.translate(p.x, p.y + (isCoast ? 3 : 1));
    ctx.transform(1, 0, Math.sin(elapsed * 1.9 + wx * 0.7) * 0.04 * windSwayMult + windLean * 0.85, 1, 0, 0);
    drawSpriteContain(ctx, img, -size / 2, 0, size, size * (isCoast ? 0.72 : 1));
    ctx.restore();
  }
}

const LEDGE_RIMS = {
  meadow: { kind: 'grass', y: 150 / 320, h: 49 / 320, cap: '#6e8c50', rim: '#b9ce8d', shadow: '#425932' },
  forest: { kind: 'grass', y: 150 / 320, h: 49 / 320, cap: '#5a7846', rim: '#9eb87a', shadow: '#364a2a' },
  asia: { kind: 'grass', y: 150 / 320, h: 49 / 320, cap: '#6e8c50', rim: '#b9ce8d', shadow: '#425932' },
  hanoi: { kind: 'grass', y: 150 / 320, h: 49 / 320, cap: '#68864e', rim: '#b0c686', shadow: '#3e5430' },
  sapa: { kind: 'grass', y: 150 / 320, h: 49 / 320, cap: '#6a8850', rim: '#b2c888', shadow: '#405632' },
  desert: { kind: 'sand', y: 138 / 320, h: 64 / 320, cap: '#d9c29a', rim: '#f0dfba', shadow: '#a28058' },
  coast: { kind: 'sand', y: 138 / 320, h: 64 / 320, cap: '#d9c29a', rim: '#f0dfba', shadow: '#a28058' },
  halong: { kind: 'sand', y: 138 / 320, h: 64 / 320, cap: '#d2bb94', rim: '#ecdbb6', shadow: '#9c7b56' },
  snow: { kind: 'snow', y: 142 / 320, h: 63 / 320, cap: '#bed2db', rim: '#eef8fa', shadow: '#7692a2' },
  autumn: { kind: 'autumn', y: 129 / 320, h: 71 / 320, cap: '#a78050', rim: '#d5b277', shadow: '#6e4e34' },
  hoian: { kind: 'autumn', y: 129 / 320, h: 71 / 320, cap: '#a78050', rim: '#d5b277', shadow: '#6e4e34' },
};

// Organic floating grassy/earthy island ledge using the new painted terrain textures & rim art.
function drawBiomeLedge(ctx, sx, sy, w, biome, theme, isNight, cache, groundAssets) {
  const baseSrc = groundAssets[biome] || groundAssets.meadow;
  const filter = isNight ? 'brightness(0.48) saturate(0.72)' : '';
  const bodyImg = (filter && cache.getTintedStrip(baseSrc, filter, 0)) || cache.getImage(baseSrc);
  const meta = LEDGE_RIMS[biome] || LEDGE_RIMS.meadow;
  const rimSrc = `assets/terrain/rim-${meta.kind}.webp`;
  const rimImg = (filter && cache.getTintedStrip(rimSrc, filter, 0)) || cache.getImage(rimSrc);

  const depth = 28;
  const r = 12;

  ctx.save();
  // Soft ambient shadow beneath the floating mound
  const shadowGrad = ctx.createRadialGradient(
    sx + w * 0.5,
    sy + depth + 4,
    w * 0.08,
    sx + w * 0.5,
    sy + depth + 4,
    w * 0.5
  );
  shadowGrad.addColorStop(0, isNight ? 'rgba(6,10,18,0.34)' : 'rgba(28,36,28,0.22)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(sx + w * 0.5, sy + depth + 3, w * 0.48, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Organic rounded island underside path
  ctx.beginPath();
  ctx.moveTo(sx + r, sy + 2);
  ctx.lineTo(sx + w - r, sy + 2);
  ctx.quadraticCurveTo(sx + w + 2, sy + 2, sx + w, sy + 12);
  ctx.quadraticCurveTo(sx + w - 4, sy + depth, sx + w * 0.72, sy + depth - 1);
  ctx.quadraticCurveTo(sx + w * 0.5, sy + depth + 4, sx + w * 0.28, sy + depth - 1);
  ctx.quadraticCurveTo(sx + 4, sy + depth, sx, sy + 12);
  ctx.quadraticCurveTo(sx - 2, sy + 2, sx + r, sy + 2);
  ctx.closePath();

  ctx.save();
  ctx.clip();
  if (bodyImg) {
    ctx.drawImage(bodyImg, sx - 2, sy, w + 4, depth + 6);
  } else {
    ctx.fillStyle = meta.shadow;
    ctx.fill();
  }
  // Subtle curved bottom shading so it reads like a floating watercolor earthen mound
  const shade = ctx.createLinearGradient(0, sy, 0, sy + depth + 4);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(0.55, 'rgba(22,18,16,0.12)');
  shade.addColorStop(1, isNight ? 'rgba(6,10,18,0.48)' : 'rgba(28,22,18,0.38)');
  ctx.fillStyle = shade;
  ctx.fillRect(sx - 2, sy, w + 4, depth + 6);
  ctx.restore();

  // Soft painterly top turf lip & rim highlight
  ctx.beginPath();
  ctx.moveTo(sx + 4, sy + 5);
  ctx.quadraticCurveTo(sx + w * 0.5, sy - 1, sx + w - 4, sy + 5);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.strokeStyle = isNight ? meta.shadow : meta.cap;
  ctx.globalAlpha = isNight ? 0.75 : 0.92;
  ctx.stroke();

  if (rimImg) {
    const rw = rimImg.naturalWidth || rimImg.width;
    const rh = rimImg.naturalHeight || rimImg.height;
    ctx.globalAlpha = isNight ? 0.65 : 0.94;
    ctx.drawImage(rimImg, 0, rh * meta.y, rw, rh * meta.h, sx - 2, sy - 9, w + 4, 18);
  }
  ctx.restore();
}

function drawBiomeThorn(ctx, sx, sy, w, angle, biome, isNight, cache) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  if (biome === 'desert' || biome === 'coast') {
    const src = 'assets/painted-props/cactus.webp';
    const cactus = (isNight && cache.getTintedStrip(src, 'brightness(0.46) saturate(0.74)', 0)) || cache.getImage(src);
    if (cactus) drawSpriteContain(ctx, cactus, -w * 0.55, 0, w * 1.1, w * 0.95);
  } else if (biome === 'snow') {
    const spikes = cache.getImage('assets/sourced-hazards/spikes.png');
    if (spikes) ctx.drawImage(spikes, -w / 2, -w, w, w);
  } else {
    // Soft curved natural bramble tuft with tiny berry/blossom accents
    ctx.strokeStyle = isNight ? '#463836' : '#6e4e42';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.moveTo(s * 10, 0);
      ctx.quadraticCurveTo(s * 14, -9, s * 8, -13);
      ctx.stroke();
    }
    ctx.fillStyle = isNight ? '#82464e' : '#d6686e';
    ctx.beginPath();
    ctx.arc(-6, -10, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -11, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export { getPropTimeFilter, drawGroundRimDetails, drawBiomeLedge, drawBiomeThorn };
