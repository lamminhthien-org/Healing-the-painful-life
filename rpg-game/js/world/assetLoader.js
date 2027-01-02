/* =========================================================================
 * Asset Loader — Self-contained image, alpha-extraction, tint, pattern,
 * and cached radial-glow loader for "Hồi Âm Con Đường" (Echoes of the Path).
 *
 * - Normalizes relative `assets/...` paths to `./assets/...` so dev,
 *   production builds (`dist/game.html`), and GitHub Pages all resolve.
 * - Luminance-to-alpha extraction converts black-background luminous FX
 *   (`light.png`, `trace_01.png`, `circle_02.png`, `star.png`) into clean
 *   transparent glow sprites so they never render opaque black rectangles.
 * - LRU-caches tinted offscreen canvases (max 140 entries).
 * ========================================================================= */

const MAX_TINTED_ENTRIES = 140;

const COMMON_WEATHER_AND_FX_ASSETS = [
  'assets/celestial/sun.png',
  'assets/celestial/moon.png',
  'assets/atmosphere/sky-cirrus.webp',
  'assets/atmosphere/sky-cumulus.webp',
  'assets/atmosphere/cloud-bank.webp',
  'assets/atmosphere/cloud-storm.webp',
  'assets/atmosphere/sailboat.webp',
  'assets/weather/rain-sheet.webp',
  'assets/weather/water-ripple.webp',
  'assets/weather/wind-gust.webp',
  'assets/terrain/soil-wet.webp',
  'assets/terrain/rim-grass-wet.webp',
  'assets/effects/light.png',
  'assets/effects/trace_01.png',
  'assets/effects/circle_02.png',
  'assets/effects/star.png',
  'assets/effects/blossom.svg',
  'assets/effects/maple-leaf.svg',
  'assets/effects/butterfly.svg',
  'assets/vietnam/paper-lantern.svg',
  'assets/backdrops/world-sprites/torii.png',
  // Dedicated RPG assets
  'assets/rpg/characters/hero-idle.webp',
  'assets/rpg/characters/hero-run-1.webp',
  'assets/rpg/characters/hero-run-2.webp',
  'assets/rpg/characters/hero-jump.webp',
  'assets/rpg/characters/hero-attack.webp',
  'assets/rpg/characters/hero-rain.webp',
  'assets/rpg/enemies/moss-slime.webp',
  'assets/rpg/enemies/thorn-imp.webp',
  'assets/rpg/enemies/lantern-wraith.webp',
  'assets/rpg/enemies/stone-snail.webp',
  'assets/rpg/enemies/amber-wasp.webp',
  'assets/rpg/enemies/dune-beetle.webp',
  'assets/rpg/bosses/boss-oak-guardian.webp',
  'assets/rpg/bosses/boss-lantern-dragon.webp',
  'assets/rpg/bosses/boss-dune-colossus.webp',
  'assets/rpg/bosses/boss-crimson-oni.webp',
  'assets/rpg/items/potion-hp.webp',
  'assets/rpg/items/potion-mp.webp',
  'assets/rpg/items/gold-coin.webp',
  'assets/rpg/items/sword-spirit.webp',
  'assets/rpg/equipment/relic-blade.webp',
  'assets/rpg/equipment/relic-spirit.webp',
  'assets/rpg/equipment/relic-vitality.webp',
  'assets/rpg/equipment/relic-boots.webp',
  'assets/rpg/fx/fx-slash-arc.webp',
  'assets/rpg/fx/fx-star-bolt.webp',
  'assets/rpg/fx/fx-tempest-vortex.webp',
  'assets/rpg/fx/fx-sanctuary-seal.webp',
];

function normalizeSrc(src) {
  if (!src || typeof src !== 'string') return '';
  if (
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('./')
  ) {
    return src;
  }
  const clean = src.replace(/^\/+/, '');
  return `./${clean}`;
}

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function extractLuminanceAlpha(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return img;

  const off = createCanvas(w, h);
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return img;
  octx.drawImage(img, 0, 0, w, h);

  let dataObj;
  try {
    dataObj = octx.getImageData(0, 0, w, h);
  } catch {
    return off;
  }

  const d = dataObj.data;
  // Inspect corners: if already transparent, keep original alpha intact.
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let darkOpaqueCorners = 0;
  for (let i = 0; i < corners.length; i++) {
    const idx = corners[i];
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const a = d[idx + 3];
    const maxCh = Math.max(r, g, b);
    if (a > 190 && maxCh < 48) darkOpaqueCorners++;
  }

  if (darkOpaqueCorners === 0) {
    return off;
  }

  // Smooth luminance-to-alpha conversion with mild un-premultiplication so
  // halos stay luminous and crisp on both bright dawn skies and dark nights.
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const srcA = d[i + 3] / 255;
    const maxCh = Math.max(r, g, b);
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const lum = maxCh * 0.62 + luma * 0.38;

    const norm = Math.max(0, Math.min(1, (lum - 6) / 242));
    // Soft rolloff kills near-black compression artifacts cleanly
    const alpha = Math.pow(norm, 0.92) * srcA;
    if (alpha <= 0.008) {
      d[i + 3] = 0;
      continue;
    }
    const lift = 1 / Math.max(0.28, alpha);
    d[i] = clampByte(Math.round(r * lift));
    d[i + 1] = clampByte(Math.round(g * lift));
    d[i + 2] = clampByte(Math.round(b * lift));
    d[i + 3] = clampByte(Math.round(alpha * 255));
  }

  octx.putImageData(dataObj, 0, 0);
  return off;
}

function collectStagePaths(stage, out) {
  if (!stage || typeof stage !== 'object') return;
  const add = (val) => {
    if (typeof val === 'string' && val) out.add(val);
    else if (Array.isArray(val)) val.forEach(add);
  };

  if (stage.backdrop && typeof stage.backdrop === 'object') {
    Object.values(stage.backdrop).forEach(add);
  }
  add(stage.terrainFill);
  add(stage.terrainFillWet);
  add(stage.terrainRim);
  add(stage.terrainRimWet);
  add(stage.leafEffect);
  add(stage.waterSprite);
  add(stage.portalSprite);

  const listKeys = ['buildings', 'props', 'trees', 'shrubs', 'lanterns', 'enemies'];
  for (const key of listKeys) {
    const arr = stage[key];
    if (!Array.isArray(arr)) continue;
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      add(item.src);
      add(item.srcRain);
      add(item.sprite);
      add(item.sprites);
      add(item.frame1);
      add(item.frame2);
    }
  }

  if (stage.boss && typeof stage.boss === 'object') {
    add(stage.boss.src);
    add(stage.boss.sprite);
    add(stage.boss.sprites);
    add(stage.boss.frame1);
    add(stage.boss.frame2);
  }
  if (stage.npc && typeof stage.npc === 'object') {
    add(stage.npc.src);
    add(stage.npc.srcRain);
    add(stage.npc.sprite);
  }
}

export function createAssetLoader() {
  const imgCache = new Map();
  const alphaCache = new Map();
  const tintedCache = new Map();
  const patternCache = new Map();
  const glowCache = new Map();

  function ensureRecord(src) {
    const key = normalizeSrc(src);
    if (!key) return null;
    let rec = imgCache.get(key);
    if (rec) return rec;

    const img = new Image();
    img.decoding = 'async';
    rec = {
      key,
      img,
      loaded: false,
      failed: false,
      promise: null,
    };

    rec.promise = new Promise((resolve) => {
      img.onload = () => {
        rec.loaded = true;
        patternCache.delete(key);
        alphaCache.delete(key);
        resolve(img.naturalWidth > 0 ? img : null);
      };
      img.onerror = () => {
        rec.failed = true;
        resolve(null);
      };
    });

    img.src = key;
    imgCache.set(key, rec);
    return rec;
  }

  function getImage(src) {
    const rec = ensureRecord(src);
    if (!rec || rec.failed || !rec.loaded) return null;
    return rec.img.naturalWidth > 0 ? rec.img : null;
  }

  function getAlphaSprite(src) {
    const key = normalizeSrc(src);
    if (!key) return null;
    if (alphaCache.has(key)) return alphaCache.get(key);

    const img = getImage(key);
    if (!img) return null;

    const extracted = extractLuminanceAlpha(img);
    alphaCache.set(key, extracted);
    return extracted;
  }

  function getTinted(src, filterStr) {
    const norm = normalizeSrc(src);
    if (!norm) return null;
    if (!filterStr) return getImage(norm);

    const key = `${norm}|${filterStr}`;
    if (tintedCache.has(key)) {
      const hit = tintedCache.get(key);
      // Refresh LRU order
      tintedCache.delete(key);
      tintedCache.set(key, hit);
      return hit;
    }

    const img = getImage(norm);
    if (!img) return null;

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return null;

    const off = createCanvas(w, h);
    const octx = off.getContext('2d');
    if (!octx) return img;
    try {
      octx.filter = filterStr;
    } catch {
      octx.filter = 'none';
    }
    octx.drawImage(img, 0, 0, w, h);
    octx.filter = 'none';

    if (tintedCache.size >= MAX_TINTED_ENTRIES) {
      const oldestKey = tintedCache.keys().next().value;
      if (oldestKey !== undefined) tintedCache.delete(oldestKey);
    }
    tintedCache.set(key, off);
    return off;
  }

  function getPattern(ctx, src) {
    const key = normalizeSrc(src);
    if (!key || !ctx) return null;
    if (patternCache.has(key)) return patternCache.get(key);

    const img = getImage(key);
    if (!img) return null;

    const tileSize = 192;
    const off = createCanvas(tileSize, tileSize);
    const octx = off.getContext('2d');
    if (!octx) return null;
    octx.drawImage(img, 0, 0, tileSize, tileSize);

    const pat = ctx.createPattern(off, 'repeat');
    if (pat) patternCache.set(key, pat);
    return pat || null;
  }

  function getGlowCanvas(key, innerRgba, outerRgba = 'rgba(255,255,255,0)') {
    const cacheKey = `${key}|${innerRgba}|${outerRgba}`;
    if (glowCache.has(cacheKey)) return glowCache.get(cacheKey);

    const size = 96;
    const half = size * 0.5;
    const off = createCanvas(size, size);
    const octx = off.getContext('2d');
    if (octx) {
      const grad = octx.createRadialGradient(half, half, 2, half, half, half);
      grad.addColorStop(0, innerRgba);
      grad.addColorStop(0.45, innerRgba);
      grad.addColorStop(1, outerRgba);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }
    glowCache.set(cacheKey, off);
    return off;
  }

  function preload(srcList) {
    if (!Array.isArray(srcList) || srcList.length === 0) {
      return Promise.resolve([]);
    }
    const seen = new Set();
    const tasks = [];
    for (let i = 0; i < srcList.length; i++) {
      const norm = normalizeSrc(srcList[i]);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      const rec = ensureRecord(norm);
      if (rec) tasks.push(rec.promise);
    }
    return Promise.all(tasks);
  }

  function preloadStage(stage) {
    const out = new Set(COMMON_WEATHER_AND_FX_ASSETS);
    collectStagePaths(stage, out);
    return preload(Array.from(out));
  }

  return {
    getImage,
    getAlphaSprite,
    getTinted,
    getPattern,
    getGlowCanvas,
    preload,
    preloadStage,
  };
}
