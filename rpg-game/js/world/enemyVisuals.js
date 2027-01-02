/* =========================================================================
 * Enemy Visuals — Cached dark-ink + crimson silhouette outlines, color
 * separation filters, hostile ground markers, and always-visible overhead
 * health bars (with smooth damage trail) for "Hồi Âm Con Đường".
 *
 * Outlines are baked once into LRU-cached padded offscreen canvases so
 * every live enemy & boss renders with crisp figure-ground contrast in a
 * single `drawImage` call at 60 FPS (no slow per-frame Canvas blur filters).
 * ========================================================================= */

import { clamp } from './terrainMath.js';

const OUTLINE_CACHE_MAX = 96;
const outlineCache = new Map();

const DIRS_12 = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI * 2) / 12;
  return [Math.cos(a), Math.sin(a)];
});

const DIRS_8 = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI * 2) / 8;
  return [Math.cos(a), Math.sin(a)];
});

const VARIANT_STYLES = {
  enemy: {
    ink: '#1a070b',
    rim: '#e8343c',
    glow: 'rgba(220, 32, 42, 0.55)',
    inkPx: 3.1,
    rimPx: 1.5,
    glowBlur: 5,
    baseBoost: 'contrast(1.16) saturate(1.24) brightness(0.92)',
  },
  enemyWindup: {
    ink: '#210608',
    rim: '#ff6e36',
    glow: 'rgba(255, 84, 38, 0.8)',
    inkPx: 3.8,
    rimPx: 2.1,
    glowBlur: 8,
    baseBoost: 'contrast(1.22) saturate(1.32) brightness(1.02)',
  },
  bossP1: {
    ink: '#16060a',
    rim: '#d92f3b',
    glow: 'rgba(205, 32, 48, 0.62)',
    inkPx: 3.8,
    rimPx: 1.9,
    glowBlur: 8,
    baseBoost: 'contrast(1.16) saturate(1.22) brightness(0.91)',
  },
  bossP2: {
    ink: '#18040e',
    rim: '#ff367b',
    glow: 'rgba(255, 48, 122, 0.78)',
    inkPx: 4.2,
    rimPx: 2.3,
    glowBlur: 10,
    baseBoost: 'contrast(1.22) saturate(1.32) brightness(0.98)',
  },
  bossWindup: {
    ink: '#220608',
    rim: '#ff7d38',
    glow: 'rgba(255, 96, 42, 0.85)',
    inkPx: 4.4,
    rimPx: 2.5,
    glowBlur: 11,
    baseBoost: 'contrast(1.24) saturate(1.36) brightness(1.04)',
  },
};

function makeOffscreen(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function makeSolidSilhouette(img, nw, nh, color) {
  const c = makeOffscreen(nw, nh);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, nw, nh);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, nw, nh);
  return c;
}

function touchCache(key, entry) {
  outlineCache.delete(key);
  outlineCache.set(key, entry);
  if (outlineCache.size > OUTLINE_CACHE_MAX) {
    const oldest = outlineCache.keys().next().value;
    if (oldest !== undefined) outlineCache.delete(oldest);
  }
}

/**
 * Compute & LRU-cache a padded offscreen sprite with:
 *   1. Soft dark-crimson outer glow
 *   2. Crisp deep dark-ink border ("bôi đen" contour separating from scenery)
 *   3. Vivid crimson inner rim ("viền đỏ" hostile signifier)
 *   4. Contrast-boosted watercolor sprite aligned at exact (pad, pad)
 */
function getOutlinedSprite(rawImg, key, variant, filterStr, scale) {
  if (!rawImg || typeof document === 'undefined') return null;
  const nw = rawImg.naturalWidth || rawImg.width;
  const nh = rawImg.naturalHeight || rawImg.height;
  if (!nw || !nh || rawImg.complete === false) return null;

  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.enemy;
  const safeScale = clamp(scale || 0.25, 0.08, 1.5);
  // Rasterize in display-proportional working resolution so outline thickness
  // is super crisp without allocating oversized 1024px canvases for small creeps.
  const maxWorkDim = variant.startsWith('boss') ? 380 : 180;
  const workScale = Math.min(1, maxWorkDim / Math.max(nw, nh));
  const ww = Math.max(12, Math.round(nw * workScale));
  const wh = Math.max(12, Math.round(nh * workScale));

  const pxToWork = workScale / safeScale;
  const inkR = clamp(Math.round(style.inkPx * pxToWork), 2, 10);
  const rimR = clamp(Math.round(style.rimPx * pxToWork), 1, Math.max(1, inkR - 1));
  const blurPad = Math.max(4, Math.round(style.glowBlur * pxToWork * 0.75));
  const pad = inkR + blurPad;

  const combinedFilter = [style.baseBoost, filterStr || ''].filter(Boolean).join(' ');
  const cacheKey = `${key}|${variant}|${inkR}|${combinedFilter}`;
  if (outlineCache.has(cacheKey)) {
    const hit = outlineCache.get(cacheKey);
    touchCache(cacheKey, hit);
    return hit;
  }

  const out = makeOffscreen(ww + pad * 2, wh + pad * 2);
  if (!out) return null;
  const octx = out.getContext('2d');
  if (!octx) return null;

  const inkSil = makeSolidSilhouette(rawImg, ww, wh, style.ink);
  const rimSil = makeSolidSilhouette(rawImg, ww, wh, style.rim);
  if (!inkSil || !rimSil) return null;

  // 1. Soft crimson halo behind the dark contour (visible on dark/night scenes)
  octx.save();
  octx.shadowColor = style.glow;
  octx.shadowBlur = clamp(style.glowBlur * pxToWork * 0.7, 3, 14);
  octx.drawImage(inkSil, pad, pad);
  octx.restore();

  // 2. Bold dark-ink contour (12-angle ring + mid fill so corners never gap)
  for (let i = 0; i < DIRS_12.length; i++) {
    const [dx, dy] = DIRS_12[i];
    octx.drawImage(inkSil, pad + dx * inkR, pad + dy * inkR);
  }
  if (inkR >= 4) {
    const midR = inkR * 0.58;
    for (let i = 0; i < DIRS_8.length; i++) {
      const [dx, dy] = DIRS_8[i];
      octx.drawImage(inkSil, pad + dx * midR, pad + dy * midR);
    }
  }

  // 3. Vivid crimson inner rim directly hugging the sprite contour
  for (let i = 0; i < DIRS_8.length; i++) {
    const [dx, dy] = DIRS_8[i];
    octx.drawImage(rimSil, pad + dx * rimR, pad + dy * rimR);
  }

  // 4. Slightly darkened, contrast-boosted watercolor sprite inside the rim
  octx.save();
  try {
    octx.filter = combinedFilter;
  } catch {
    octx.filter = 'none';
  }
  octx.drawImage(rawImg, pad, pad, ww, wh);
  octx.restore();

  const entry = {
    canvas: out,
    nw,
    nh,
    ww,
    wh,
    pad,
    padFracX: pad / ww,
    padFracY: pad / wh,
  };
  touchCache(cacheKey, entry);
  return entry;
}

/**
 * Draw an enemy or boss sprite with baked dark-ink + crimson outline,
 * aligned pixel-for-pixel with standard `drawContain`.
 */
export function drawOutlinedContain(ctx, rawImg, key, x, bottomY, boxW, boxH, opts = {}) {
  if (!rawImg) return false;
  const nw = rawImg.naturalWidth || rawImg.width;
  const nh = rawImg.naturalHeight || rawImg.height;
  if (!nw || !nh) return false;

  const s = Math.min(boxW / nw, boxH / nh);
  const dstW = nw * s;
  const dstH = nh * s;
  const dstX = x + (boxW - dstW) * 0.5;
  const dstY = bottomY - dstH;

  const entry = getOutlinedSprite(rawImg, key || rawImg.src || '', opts.variant || 'enemy', opts.filter || '', s);
  if (entry) {
    const padX = dstW * entry.padFracX;
    const padY = dstH * entry.padFracY;
    ctx.drawImage(entry.canvas, dstX - padX, dstY - padY, dstW + padX * 2, dstH + padY * 2);
    return true;
  }
  ctx.drawImage(rawImg, dstX, dstY, dstW, dstH);
  return true;
}

/**
 * Draw a crisp dark-backed crimson ring beneath every monster/boss to ground
 * it on the terrain and separate it instantly from the hero & peaceful NPCs.
 */
export function drawEnemyGroundMarker(ctx, cx, cy, rx, ry, opts = {}) {
  const { isBoss = false, isWindup = false, isPhase2 = false, elapsed = 0, reducedMotion = false } = opts;
  const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * (isWindup ? 14 : isPhase2 ? 6.5 : 3.2)) * (isWindup ? 0.08 : 0.035);
  const rxP = Math.max(10, rx * pulse);
  const ryP = Math.max(4, ry * pulse);

  ctx.save();
  // Darkened backing ring for legibility on bright meadow/sand/snow
  ctx.strokeStyle = 'rgba(18, 5, 9, 0.78)';
  ctx.lineWidth = isBoss ? 5.5 : 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rxP, ryP, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Hostile crimson inner ring
  ctx.strokeStyle = isWindup
    ? 'rgba(255, 118, 54, 0.94)'
    : isPhase2
      ? 'rgba(255, 68, 134, 0.92)'
      : 'rgba(235, 52, 60, 0.82)';
  ctx.lineWidth = isBoss ? 2.8 : 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rxP, ryP, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Always-visible overhead HP bar for regular enemies (even at 100% HP),
 * featuring dark ink framing, damage ghost trail, and windup warning hue.
 */
export function drawEnemyHpBar(ctx, enemy, cx, topY, bodyW, isWindup) {
  if (!enemy) return false;
  const hp = enemy.hp ?? 0;
  const maxHp = enemy.maxHp ?? 1;
  if (maxHp <= 0 || hp <= 0) return false;

  const targetRatio = clamp(hp / maxHp, 0, 1);
  if (typeof enemy._hpTrail !== 'number' || enemy._hpTrail < targetRatio) {
    enemy._hpTrail = targetRatio;
  } else if (enemy._hpTrail > targetRatio) {
    enemy._hpTrail = Math.max(targetRatio, enemy._hpTrail - Math.max(0.008, (enemy._hpTrail - targetRatio) * 0.14));
  }

  const bw = clamp(bodyW * 0.84, 52, 88);
  const bh = 7;
  const bx = Math.round(cx - bw * 0.5);
  const by = Math.round(topY - 14);
  const r = 3.5;

  ctx.save();
  // Soft drop backing for contrast over leaves/sky
  ctx.fillStyle = 'rgba(12, 4, 8, 0.86)';
  ctx.beginPath();
  ctx.roundRect(bx - 1.5, by - 1.5, bw + 3, bh + 3, r + 1.5);
  ctx.fill();

  // Crisp subtle rim (warns orange-red during windup)
  ctx.strokeStyle = isWindup ? 'rgba(255, 162, 92, 0.95)' : 'rgba(255, 214, 206, 0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, r + 1);
  ctx.stroke();

  // Delayed cream-gold damage ghost trail
  if (enemy._hpTrail > targetRatio + 0.005) {
    ctx.fillStyle = 'rgba(255, 232, 178, 0.86)';
    ctx.beginPath();
    ctx.roundRect(bx, by, Math.max(2, bw * enemy._hpTrail), bh, r);
    ctx.fill();
  }

  // Active HP fill gradient
  const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
  if (isWindup) {
    grad.addColorStop(0, '#ffc45e');
    grad.addColorStop(1, '#e83e22');
  } else {
    grad.addColorStop(0, '#ff6d66');
    grad.addColorStop(1, '#c41f2f');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(bx, by, Math.max(2, bw * targetRatio), bh, r);
  ctx.fill();

  // Top sheen for crisp separation
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.roundRect(bx + 1, by + 1, Math.max(1, bw * targetRatio - 2), 2, 1.5);
  ctx.fill();
  ctx.restore();
  return true;
}

/**
 * Overhead HP bar for bosses (complements the top HUD Boss bar so EVERY
 * hostile unit displays an immediate HP bar above its head).
 */
export function drawBossHpBar(ctx, boss, cx, topY, bodyW, isPhase2, isWindup) {
  if (!boss) return false;
  const hp = boss.hp ?? 0;
  const maxHp = boss.maxHp ?? 1;
  if (maxHp <= 0 || hp <= 0) return false;

  const targetRatio = clamp(hp / maxHp, 0, 1);
  if (typeof boss._hpTrail !== 'number' || boss._hpTrail < targetRatio) {
    boss._hpTrail = targetRatio;
  } else if (boss._hpTrail > targetRatio) {
    boss._hpTrail = Math.max(targetRatio, boss._hpTrail - Math.max(0.006, (boss._hpTrail - targetRatio) * 0.12));
  }

  const bw = clamp(bodyW * 0.68, 128, 196);
  const bh = 10;
  const bx = Math.round(cx - bw * 0.5);
  const by = Math.round(topY - 22);
  const r = 5;

  ctx.save();
  // Deep ink frame
  ctx.fillStyle = 'rgba(14, 4, 10, 0.9)';
  ctx.beginPath();
  ctx.roundRect(bx - 2, by - 2, bw + 4, bh + 4, r + 2);
  ctx.fill();

  ctx.strokeStyle = isPhase2
    ? 'rgba(255, 118, 172, 0.9)'
    : isWindup
      ? 'rgba(255, 176, 92, 0.92)'
      : 'rgba(255, 224, 176, 0.68)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx - 1.5, by - 1.5, bw + 3, bh + 3, r + 1.5);
  ctx.stroke();

  if (boss._hpTrail > targetRatio + 0.004) {
    ctx.fillStyle = 'rgba(255, 236, 186, 0.88)';
    ctx.beginPath();
    ctx.roundRect(bx, by, Math.max(3, bw * boss._hpTrail), bh, r);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
  if (isPhase2) {
    grad.addColorStop(0, '#ff68a8');
    grad.addColorStop(1, '#b8174f');
  } else if (isWindup) {
    grad.addColorStop(0, '#ffcb62');
    grad.addColorStop(1, '#e03924');
  } else {
    grad.addColorStop(0, '#ff6f60');
    grad.addColorStop(1, '#b91c2c');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(bx, by, Math.max(3, bw * targetRatio), bh, r);
  ctx.fill();

  // Top gloss sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + 1.5, Math.max(1, bw * targetRatio - 4), 2.5, 1.5);
  ctx.fill();

  // 50% Phase-2 transition notch tick
  const midX = Math.round(bx + bw * 0.5) + 0.5;
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(midX, by - 1);
  ctx.lineTo(midX, by + bh + 1);
  ctx.stroke();
  ctx.restore();
  return true;
}
