import { mod } from './fxAndIcons.js';

// Detailed locally bundled terrain textures, selected by the existing biome map.
const TERRAIN_TEXTURES = {
  'assets/world/tile-dirt.png': 'assets/terrain/soil.png',
  'assets/biomes/desert/tile-fill.png': 'assets/terrain/sand.png',
  'assets/biomes/snow/tile-fill.png': 'assets/terrain/snow.png',
  'assets/biomes/autumn/tile-fill.png': 'assets/terrain/autumn.png',
};


function createAssetCache(ctx) {
  // Load images on demand and share them across render layers.
  const imgCache = new Map();
  const patternCache = new Map();
  const tintedCache = new Map();

  function getImage(src) {
    if (!src) return null;
    let rec = imgCache.get(src);
    if (!rec) {
      const img = new Image();
      img.decoding = 'async';
      rec = { img, loaded: false };
      img.onload = () => {
        rec.loaded = true;
        patternCache.delete(src);
      };
      img.src = src;
      imgCache.set(src, rec);
    }
    return rec.loaded && rec.img.naturalWidth > 0 ? rec.img : null;
  }

  function getTintedStrip(src, filterStr, fadeTopRatio) {
    const key = `${src}|${filterStr}|${fadeTopRatio}`;
    if (tintedCache.has(key)) return tintedCache.get(key);
    const img = getImage(src);
    if (!img) return null;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (filterStr) octx.filter = filterStr;
    octx.drawImage(img, 0, 0, w, h);
    octx.filter = 'none';
    if (fadeTopRatio > 0) {
      octx.globalCompositeOperation = 'destination-in';
      const g = octx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(fadeTopRatio * 0.65, 'rgba(0,0,0,0)');
      g.addColorStop(fadeTopRatio, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,1)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, w, h);
      octx.globalCompositeOperation = 'source-over';
    }
    tintedCache.set(key, off);
    return off;
  }

  function getPattern(src) {
    src = TERRAIN_TEXTURES[src] || src;
    if (patternCache.has(src)) return patternCache.get(src);
    const img = getImage(src);
    if (!img) return null;
    const off = document.createElement('canvas');
    off.width = 192;
    off.height = 192;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, 192, 192);
    const pat = ctx.createPattern(off, 'repeat');
    if (pat) patternCache.set(src, pat);
    return pat;
  }

  function warmupAssets(assets) {
    const {
      parallaxAssets,
      biomeGroundAssets,
      biomePropAssets,
      critterAssets,
      playerAssets,
      starAsset,
      signAsset,
    } = assets;
    Object.values(parallaxAssets).forEach(getImage);
    Object.values(biomeGroundAssets).forEach(getImage);
    Object.values(TERRAIN_TEXTURES).forEach(getImage);
    Object.values(biomePropAssets).forEach((map) => Object.values(map).forEach(getImage));
    Object.values(critterAssets).forEach((arr) => arr.forEach(getImage));
    Object.values(playerAssets).forEach(getImage);
    getImage(starAsset);
    getImage(signAsset);
    getImage('assets/world/prop-cloud-1.png');
    getImage('assets/world/prop-cloud-2.png');
    getImage('assets/atmosphere/cloud-bank.png');
    getImage('assets/atmosphere/sky-cirrus.png');
    getImage('assets/atmosphere/sky-cumulus.png');
  }

  return {
    getImage,
    getTintedStrip,
    getPattern,
    warmupAssets,
  };
}

function drawTiledStrip(ctx, vw, img, offsetX, bottomY, tileW, tileH, clipHeight, alpha) {
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const topY = bottomY - clipHeight;
  ctx.beginPath();
  ctx.rect(0, topY, vw, clipHeight);
  ctx.clip();

  const drawY = bottomY - tileH;
  let startX = -mod(-offsetX, tileW);
  if (startX > 0) startX -= tileW;
  let x = startX;
  while (x < vw + tileW) {
    const x0 = Math.round(x);
    const x1 = Math.round(x + tileW);
    ctx.drawImage(img, x0, drawY, x1 - x0, tileH);
    x += tileW;
  }
  ctx.restore();
}

function drawSoftMistBand(ctx, vw, bottomY, height, color) {
  const grad = ctx.createLinearGradient(0, bottomY - height, 0, bottomY);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, bottomY - height, vw, height);
}

function drawSpriteContain(ctx, img, x, bottomY, boxW, boxH) {
  if (!img) return;
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return;
  const scale = Math.min(boxW / natW, boxH / natH);
  const dw = natW * scale;
  const dh = natH * scale;
  const dx = x + (boxW - dw) * 0.5;
  const dy = bottomY - dh;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawShadowEllipse(ctx, cx, cy, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


export {
  createAssetCache,
  drawTiledStrip,
  drawSoftMistBand,
  drawSpriteContain,
  drawShadowEllipse,
};
