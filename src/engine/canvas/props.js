import { drawSpriteContain } from './assetCache.js';

function getPropTimeFilter(time) {
  if (time === 'night') return 'brightness(0.46) saturate(0.74) hue-rotate(8deg)';
  if (time === 'sunset') return 'sepia(0.38) brightness(0.86) saturate(0.92) hue-rotate(-8deg)';
  return '';
}

// Place small, existing biome sprites along the sampled collision surface.
function drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult, cache, biomePropAssets) {
  const src = biomePropAssets.flower[biome] || biomePropAssets.flower.meadow;
  const img = cache.getImage(src);
  if (!img) return;
  ctx.save();
  ctx.filter = getPropTimeFilter(time) || 'none';
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const wx = Math.round((camX + p.x - anchorX) / 28);
    const hash = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
    if (hash < 0.78) continue;
    const size = 10 + hash * 6;
    ctx.save();
    ctx.translate(p.x, p.y + 1);
    ctx.transform(1, 0, Math.sin(elapsed * 1.9 + wx * 0.7) * 0.04 * windSwayMult, 1, 0, 0);
    drawSpriteContain(ctx, img, -size / 2, 0, size, size);
    ctx.restore();
  }
  ctx.restore();
}

// The image is stretched to the platform collision width and remains grounded at sy.
function drawBiomeLedge(ctx, sx, sy, w, biome, theme, isNight, cache, groundAssets) {
  const img = cache.getImage(groundAssets[biome] || groundAssets.meadow);
  if (!img) return;
  const topSrc = biome === 'snow' || biome === 'storm' ? 'assets/biomes/snow/tile-top.png'
    : biome === 'desert' || biome === 'coast' || biome === 'gale' || biome === 'halong' ? 'assets/biomes/desert/tile-top.png'
    : biome === 'autumn' || biome === 'ruins' || biome === 'hoian' ? 'assets/biomes/autumn/tile-top.png'
    : 'assets/world/tile-grass-top.png';
  const top = cache.getImage(topSrc);
  ctx.save();
  if (isNight) ctx.filter = 'brightness(0.55)';
  ctx.drawImage(img, sx, sy, w, 24);
  if (top) ctx.drawImage(top, sx, sy, w, 9);
  ctx.restore();
}

function drawBiomeThorn(ctx, sx, sy, w, angle, biome, isNight, cache) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  if (biome === 'desert' || biome === 'coast') {
    // Soft rounded little prickly-pear / sea-thistle cushion
    ctx.fillStyle = isNight ? '#355848' : '#4f8a5e';
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.ellipse(k * 10, -6 - (k === 0 ? 3 : 0), 6.5, 9, k * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isNight ? '#b8828c' : '#f49ca4';
    ctx.beginPath();
    ctx.arc(0, -16, 3, 0, Math.PI * 2);
    ctx.fill();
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
