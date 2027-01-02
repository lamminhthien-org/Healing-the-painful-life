/* =========================================================================
 * enemyRigDrawer.js — Articulated 2D cutout skeletal rigs & serpentine
 * strip animation for RPG monsters and bosses ("Hồi Âm Con Đường").
 *
 * Slices the LRU-cached outlined watercolor sprite (`getOutlinedSprite`)
 * into soft-overlapping anatomical parts (wings, legs, arms, weapons,
 * capes, halos) using exact UV coordinates measured from the artwork.
 *
 * Design rule (zero white gaps!):
 *   - Cut joints include generous overlap + dark-bark/stone/armor backing
 *     drawn underneath moving limbs so rotating joints ALWAYS stay sealed.
 *   - Weapons pivot strictly at the hand grip (never slicing chest/legs).
 * ========================================================================= */

import { clamp } from './terrainMath.js';
import { getOutlinedSprite } from './enemyVisuals.js';

const RIG_CACHE_MAX = 48;
const rigCache = new Map();

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function tracePoly(ctx, pts, pad, ww, wh) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const px = pad + pts[i][0] * ww;
    const py = pad + pts[i][1] * wh;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function cropPart(entry, polyPts) {
  const { canvas: src, ww, wh, pad } = entry;
  const c = makeCanvas(src.width, src.height);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.save();
  tracePoly(ctx, polyPts, pad, ww, wh);
  ctx.clip();
  ctx.drawImage(src, 0, 0);
  ctx.restore();
  return c;
}

function cropBodyWithout(entry, cutPolys, jointColor = null, socketDots = null) {
  const { canvas: src, ww, wh, pad } = entry;
  const c = makeCanvas(src.width, src.height);
  if (!c) return { body: null, back: null };
  const ctx = c.getContext('2d');
  if (!ctx) return { body: null, back: null };
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  for (let i = 0; i < cutPolys.length; i++) {
    tracePoly(ctx, cutPolys[i], pad, ww, wh);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // Paint ONLY tiny dark joint sockets inside hips/shoulders (never full-limb ghost silhouettes!)
  if (jointColor && Array.isArray(socketDots) && socketDots.length) {
    const back = makeCanvas(src.width, src.height);
    const bctx = back?.getContext('2d');
    if (bctx) {
      bctx.fillStyle = jointColor;
      for (let i = 0; i < socketDots.length; i++) {
        const [u, v, rx, ry] = socketDots[i];
        bctx.beginPath();
        bctx.ellipse(pad + u * ww, pad + v * wh, rx * ww, ry * wh, 0, 0, Math.PI * 2);
        bctx.fill();
      }
      return { body: c, back };
    }
  }
  return { body: c, back: null };
}

function drawPartPivoted(ctx, partCanvas, entry, dstX, dstY, dstW, dstH, pivU, pivV, rotRad, sx = 1, sy = 1, offX = 0, offY = 0) {
  if (!partCanvas) return;
  const padX = dstW * entry.padFracX;
  const padY = dstH * entry.padFracY;
  const fullW = dstW + padX * 2;
  const fullH = dstH + padY * 2;
  const px = dstX + pivU * dstW;
  const py = dstY + pivV * dstH;
  ctx.save();
  ctx.translate(px + offX, py + offY);
  if (rotRad) ctx.rotate(rotRad);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  ctx.drawImage(partCanvas, -(padX + pivU * dstW), -(padY + pivV * dstH), fullW, fullH);
  ctx.restore();
}

function detectRigKind(spriteSrc = '') {
  if (spriteSrc.includes('amber-wasp')) return 'wasp';
  if (spriteSrc.includes('thorn-imp')) return 'imp';
  if (spriteSrc.includes('dune-beetle')) return 'beetle';
  if (spriteSrc.includes('stone-snail')) return 'snail';
  if (spriteSrc.includes('boss-oak-guardian')) return 'oak';
  if (spriteSrc.includes('boss-crimson-oni')) return 'oni';
  if (spriteSrc.includes('boss-dune-colossus')) return 'colossus';
  if (spriteSrc.includes('boss-lantern-dragon')) return 'dragon';
  return null;
}

// Measured UV polygons from scratch/grid_sheet.png
const RIG_SPECS = {
  wasp: {
    jointColor: null,
    cuts: [
      [[0.29, -0.15], [1.15, -0.15], [1.15, 0.36], [0.76, 0.38], [0.54, 0.43], [0.39, 0.39], [0.30, 0.25]],
    ],
    parts: {
      wing: [[0.29, -0.15], [1.15, -0.15], [1.15, 0.38], [0.76, 0.41], [0.54, 0.46], [0.39, 0.42], [0.29, 0.25]],
    },
  },
  imp: {
    jointColor: '#4c3424',
    socketDots: [[0.56, 0.44, 0.045, 0.045], [0.36, 0.72, 0.055, 0.04], [0.58, 0.72, 0.055, 0.04]],
    cuts: [
      [[0.55, -0.12], [1.15, -0.12], [1.15, 0.46], [0.64, 0.48], [0.55, 0.42]],
      [[0.12, 0.74], [0.50, 0.74], [0.50, 1.15], [0.12, 1.15]],
      [[0.50, 0.74], [0.95, 0.74], [0.95, 1.15], [0.50, 1.15]],
    ],
    parts: {
      club: [[0.51, -0.12], [1.15, -0.12], [1.15, 0.49], [0.63, 0.51], [0.51, 0.44]],
      legL: [[0.10, 0.66], [0.51, 0.66], [0.51, 1.15], [0.10, 1.15]],
      legR: [[0.49, 0.66], [0.96, 0.66], [0.96, 1.15], [0.49, 1.15]],
    },
  },
  beetle: {
    jointColor: '#4d361d',
    socketDots: null,
    cuts: [
      [[0.08, 0.69], [1.05, 0.69], [1.05, 1.15], [0.08, 1.15]],
    ],
    parts: {
      leg1: [[0.08, 0.56], [0.31, 0.56], [0.31, 1.15], [0.08, 1.15]],
      leg2: [[0.28, 0.56], [0.47, 0.56], [0.47, 1.15], [0.28, 1.15]],
      leg3: [[0.44, 0.56], [0.61, 0.56], [0.61, 1.15], [0.44, 1.15]],
      leg4: [[0.58, 0.56], [0.76, 0.56], [0.76, 1.15], [0.58, 1.15]],
      leg5: [[0.73, 0.56], [1.06, 0.56], [1.06, 1.15], [0.73, 1.15]],
    },
  },
  snail: {
    jointColor: '#484936',
    socketDots: [[0.32, 0.72, 0.08, 0.04], [0.64, 0.72, 0.08, 0.04]],
    cuts: [
      [[0.00, 0.74], [0.46, 0.74], [0.46, 1.15], [0.00, 1.15]],
      [[0.46, 0.74], [0.92, 0.74], [0.92, 1.15], [0.46, 1.15]],
    ],
    parts: {
      legL: [[-0.08, 0.60], [0.47, 0.60], [0.47, 1.15], [-0.08, 1.15]],
      legR: [[0.45, 0.60], [0.96, 0.60], [0.96, 1.15], [0.45, 1.15]],
    },
  },
  // Oak Guardian: keep trunk/torso solid, seal shoulder/hip sockets!
  oak: {
    jointColor: '#3a3022',
    socketDots: [[0.20, 0.45, 0.085, 0.075], [0.34, 0.78, 0.08, 0.04], [0.59, 0.78, 0.08, 0.04]],
    cuts: [
      [[-0.12, 0.45], [0.175, 0.44], [0.20, 0.85], [-0.12, 0.85]],
      [[0.16, 0.80], [0.47, 0.80], [0.47, 1.15], [0.16, 1.15]],
      [[0.47, 0.80], [0.74, 0.80], [0.74, 1.15], [0.47, 1.15]],
      [[0.70, 0.48], [1.15, 0.48], [1.15, 1.12], [0.70, 1.12]],
    ],
    parts: {
      armL: [[-0.12, 0.36], [0.22, 0.36], [0.24, 0.86], [-0.12, 0.86]],
      legL: [[0.10, 0.72], [0.48, 0.72], [0.48, 1.15], [0.10, 1.15]],
      legR: [[0.46, 0.72], [0.78, 0.72], [0.78, 1.15], [0.46, 1.15]],
      cloak: [[0.64, 0.42], [1.15, 0.42], [1.15, 1.15], [0.64, 1.15]],
    },
  },
  // Crimson Oni: keep red armor & legs 100% solid; weapon pivots strictly around LEFT grip x<=0.165!
  oni: {
    jointColor: '#382226',
    socketDots: [[0.16, 0.45, 0.04, 0.05], [0.31, 0.82, 0.06, 0.035], [0.48, 0.82, 0.06, 0.035]],
    cuts: [
      [[-0.15, -0.15], [0.165, -0.15], [0.165, 1.05], [-0.15, 1.05]],
      [[0.58, 0.28], [1.15, 0.28], [1.15, 0.94], [0.58, 0.94]],
      [[0.21, 0.83], [0.39, 0.83], [0.39, 1.15], [0.21, 1.15]],
      [[0.39, 0.83], [0.60, 0.83], [0.60, 1.15], [0.39, 1.15]],
    ],
    parts: {
      glaive: [[-0.15, -0.15], [0.185, -0.15], [0.185, 1.08], [-0.15, 1.08]],
      cape: [[0.52, 0.25], [1.15, 0.25], [1.15, 0.96], [0.52, 0.96]],
      legL: [[0.19, 0.76], [0.40, 0.76], [0.40, 1.15], [0.19, 1.15]],
      legR: [[0.38, 0.76], [0.62, 0.76], [0.62, 1.15], [0.38, 1.15]],
    },
  },
  // Dune Colossus: solid sandstone waist/chest; seal shoulder & hip sockets!
  colossus: {
    jointColor: '#5c432d',
    socketDots: [[0.22, 0.47, 0.08, 0.075], [0.29, 0.70, 0.08, 0.04], [0.56, 0.70, 0.08, 0.04]],
    cuts: [
      [[0.22, -0.15], [0.60, -0.15], [0.60, 0.21], [0.22, 0.21]],
      [[-0.15, 0.46], [0.195, 0.46], [0.20, 0.84], [-0.15, 0.84]],
      [[0.68, 0.25], [1.15, 0.25], [1.15, 0.72], [0.68, 0.72]],
      [[-0.08, 0.71], [0.42, 0.71], [0.42, 1.15], [-0.08, 1.15]],
      [[0.42, 0.71], [0.84, 0.71], [0.84, 1.15], [0.42, 1.15]],
    ],
    parts: {
      halo: [[0.20, -0.15], [0.62, -0.15], [0.62, 0.23], [0.20, 0.23]],
      armL: [[-0.15, 0.39], [0.24, 0.39], [0.24, 0.86], [-0.15, 0.86]],
      cape: [[0.61, 0.21], [1.15, 0.21], [1.15, 0.75], [0.61, 0.75]],
      legL: [[-0.08, 0.62], [0.43, 0.62], [0.43, 1.15], [-0.08, 1.15]],
      legR: [[0.41, 0.62], [0.86, 0.62], [0.86, 1.15], [0.41, 1.15]],
    },
  },
};

function getRigBundle(entry, rigKind, cacheKey) {
  if (!entry || !rigKind || rigKind === 'dragon') return null;
  if (rigCache.has(cacheKey)) {
    const hit = rigCache.get(cacheKey);
    rigCache.delete(cacheKey);
    rigCache.set(cacheKey, hit);
    return hit;
  }
  const spec = RIG_SPECS[rigKind];
  if (!spec) return null;
  const parts = {};
  for (const [k, poly] of Object.entries(spec.parts)) {
    parts[k] = cropPart(entry, poly);
  }
  const { body, back } = cropBodyWithout(entry, spec.cuts, spec.jointColor, spec.socketDots);
  const bundle = { entry, body, back, parts };
  rigCache.set(cacheKey, bundle);
  if (rigCache.size > RIG_CACHE_MAX) {
    const oldest = rigCache.keys().next().value;
    if (oldest !== undefined) rigCache.delete(oldest);
  }
  return bundle;
}

/**
 * Render an articulated enemy or boss sprite directly in local entity space
 * (feet anchored at (0, 0), facing LEFT by default).
 */
export function drawRiggedSprite(ctx, entity, rawImg, spriteSrc, x, bottomY, boxW, boxH, opts = {}) {
  const rigKind = detectRigKind(spriteSrc);
  if (!rigKind || !rawImg) return false;
  const nw = rawImg.naturalWidth || rawImg.width;
  const nh = rawImg.naturalHeight || rawImg.height;
  if (!nw || !nh) return false;

  const s = Math.min(boxW / nw, boxH / nh);
  const dstW = nw * s;
  const dstH = nh * s;
  const dstX = x + (boxW - dstW) * 0.5;
  const dstY = bottomY - dstH;

  const variant = opts.variant || 'enemy';
  const filter = opts.filter || '';
  const elapsed = opts.elapsed || 0;
  const reducedMotion = Boolean(opts.reducedMotion);
  const entry = getOutlinedSprite(rawImg, spriteSrc || rawImg.src || '', variant, filter, s);
  if (!entry) return false;

  // Serpentine dragon: 14 overlapping vertical strips waving head -> tail!
  if (rigKind === 'dragon') {
    const padX = dstW * entry.padFracX;
    const padY = dstH * entry.padFracY;
    const fullW = dstW + padX * 2;
    const fullH = dstH + padY * 2;
    const strips = 14;
    const srcW = entry.canvas.width;
    const srcH = entry.canvas.height;
    const isP2 = (entity.phase || 1) >= 2;
    const isAtk = entity.state === 'attack';
    const amp = reducedMotion ? 2 : (isAtk ? 14 : isP2 ? 12 : 9);
    const freq = isP2 ? 6.2 : isAtk ? 7.4 : 4.5;
    for (let i = 0; i < strips; i++) {
      const u0 = i / strips;
      const u1 = (i + 1) / strips;
      const sx0 = u0 * srcW;
      const sw = (u1 - u0) * srcW + 1.5;
      const dx0 = dstX - padX + u0 * fullW;
      const dw = (u1 - u0) * fullW + 1.5;
      const env = Math.min(1, Math.pow(u0 * 1.18, 0.85));
      const waveY = Math.sin(elapsed * freq + (entity.randomOffset || 0) - u0 * 5.2) * amp * env;
      ctx.drawImage(entry.canvas, sx0, 0, Math.min(sw, srcW - sx0), srcH, dx0, dstY - padY + waveY, dw, fullH);
    }
    return true;
  }

  const rigKey = `${spriteSrc}|${variant}|${filter}|${entry.ww}`;
  const bundle = getRigBundle(entry, rigKind, rigKey);
  if (!bundle || !bundle.body) return false;
  const { body, back, parts } = bundle;

  const off = entity.randomOffset || 0;
  const speed = Math.abs(entity.vx || 0);
  const isMoving = speed > 18;
  const isAir = !entity.grounded && (entity.y || 0) > 8 && !entity.isFlying && !entity.isFlyingBoss;
  const isTele = entity.state === 'telegraph' || entity.state === 'windup';
  const isAtk = entity.state === 'attack';
  const isRecover = Boolean(entity.recovering || entity.state === 'recover' || entity.state === 'staggered');
  const stride = (entity.stridePhase || 0) * Math.PI * 2;
  const walkAmp = isMoving ? clamp(speed / 120, 0.35, 1.35) : 0;
  const m = reducedMotion ? 0.35 : 1;

  // ---------- WASP (Dual flapping wings + swept dive-sting wings!) ----------
  if (rigKind === 'wasp') {
    const isDiving = isAtk && entity.swoopPhase === 'dive';
    const flapSpeed = isDiving ? 52 : isTele ? 44 : 29;
    const flap = Math.sin(elapsed * flapSpeed + off);
    const backWingAngle = isDiving ? 0.85 : (-0.34 + flap * 0.56) * m;
    const frontWingAngle = isDiving ? 0.72 : (-0.18 + Math.sin(elapsed * flapSpeed + off + 0.55) * 0.62) * m;
    const wingSy = isDiving ? 0.52 : (0.48 + Math.abs(flap) * 0.58);

    ctx.save();
    ctx.globalAlpha *= 0.68;
    drawPartPivoted(ctx, parts.wing, entry, dstX, dstY, dstW, dstH, 0.41, 0.40, backWingAngle, 0.94, wingSy, 4, -2);
    ctx.restore();
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.5, 0.5, 0);
    drawPartPivoted(ctx, parts.wing, entry, dstX, dstY, dstW, dstH, 0.41, 0.40, frontWingAngle, 1.0, wingSy);
    return true;
  }

  // ---------- THORN IMP (Stepping legs + swinging spiked club!) ----------
  if (rigKind === 'imp') {
    const legSw = isAir ? 0.32 : isMoving ? Math.sin(stride * 1.1) * 0.30 * walkAmp * m : Math.sin(elapsed * 2.1 + off) * 0.04 * m;
    const bodyBob = isMoving && !isAir ? Math.abs(Math.cos(stride * 1.1)) * -3.5 * m : 0;
    let clubRot = Math.sin(elapsed * 2.4 + off) * 0.08 * m + (isMoving ? Math.sin(stride * 1.1) * 0.18 * m : 0);
    if (isTele) clubRot = 0.52 * m;
    else if (isAtk) clubRot = -0.88 * m;
    else if (isAir) clubRot = 0.38 * m;

    if (back) drawPartPivoted(ctx, back, entry, dstX, dstY, dstW, dstH, 0.5, 0.5, 0, 1, 1, 0, bodyBob * 0.5);
    drawPartPivoted(ctx, parts.legR, entry, dstX, dstY, dstW, dstH, 0.60, 0.72, -legSw);
    drawPartPivoted(ctx, parts.legL, entry, dstX, dstY, dstW, dstH, 0.36, 0.72, legSw);
    drawPartPivoted(ctx, parts.club, entry, dstX, dstY, dstW, dstH, 0.57, 0.44, clubRot, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.5, 0.5, 0, 1, 1, 0, bodyBob);
    return true;
  }

  // ---------- DUNE BEETLE (6-leg alternating tripod scuttle!) ----------
  if (rigKind === 'beetle') {
    const scuttleFreq = isAtk ? 34 : isMoving ? 20 : 0;
    const bodyBob = isMoving ? Math.abs(Math.sin(elapsed * scuttleFreq + off)) * -2.5 * m : 0;
    const legNames = ['leg1', 'leg2', 'leg3', 'leg4', 'leg5'];
    for (let i = 0; i < legNames.length; i++) {
      const phase = elapsed * (scuttleFreq || 2) + off + (i % 2 === 0 ? 0 : Math.PI);
      const rot = isMoving ? Math.sin(phase) * (isAtk ? 0.32 : 0.22) * m : Math.sin(phase) * 0.03 * m;
      const lift = isMoving ? Math.max(0, Math.cos(phase)) * -3 * m : 0;
      drawPartPivoted(ctx, parts[legNames[i]], entry, dstX, dstY, dstW, dstH, 0.20 + i * 0.15, 0.62, rot, 1, 1, 0, lift);
    }
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.5, 0.5, isTele ? -0.07 * m : isAtk ? 0.09 * m : 0, 1, 1, 0, bodyBob);
    return true;
  }

  // ---------- STONE SNAIL (Heavy stepping legs + gentle rocking shell!) ----------
  if (rigKind === 'snail') {
    const legSw = isMoving ? Math.sin(stride * 0.85) * 0.18 * walkAmp * m : 0;
    const bodyRock = isMoving ? Math.sin(stride * 0.85) * 0.035 * m : Math.sin(elapsed * 1.8 + off) * 0.015 * m;
    const bodyBob = isMoving ? Math.abs(Math.sin(stride * 0.85)) * -2 * m : 0;
    if (back) drawPartPivoted(ctx, back, entry, dstX, dstY, dstW, dstH, 0.5, 0.65, 0, 1, 1, 0, bodyBob * 0.5);
    drawPartPivoted(ctx, parts.legR, entry, dstX, dstY, dstW, dstH, 0.64, 0.68, -legSw);
    drawPartPivoted(ctx, parts.legL, entry, dstX, dstY, dstW, dstH, 0.32, 0.68, legSw);
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.5, 0.65, isTele ? 0.07 * m : isAtk ? -0.08 * m : bodyRock, 1, 1, 0, bodyBob);
    return true;
  }

  // ---------- OAK GUARDIAN BOSS (Root legs, leaf cloak, swinging outer arm!) ----------
  if (rigKind === 'oak') {
    const pat = entity.attackPattern;
    const legSw = isAir ? 0.18 : isMoving ? Math.sin(stride * 0.85) * 0.16 * walkAmp * m : Math.sin(elapsed * 1.4 + off) * 0.02 * m;
    const cloakSway = (isMoving ? 0.11 : 0.04) * m + Math.sin(elapsed * 2.5 + off) * 0.05 * m;
    const bodyBob = isMoving && !isAir ? Math.abs(Math.sin(stride * 0.85)) * -4.5 * m : 0;
    let armLRot = isMoving ? -legSw * 1.35 : Math.sin(elapsed * 1.9 + off) * 0.06 * m;
    if (isTele && (pat === 'slam' || pat === 'leap' || pat === 'meteor')) armLRot = 0.52 * m;
    else if (isAtk && (pat === 'slam' || pat === 'leap')) armLRot = isAir ? 0.64 * m : -0.46 * m;
    else if (isTele && pat === 'charge') armLRot = -0.28 * m;
    else if (isRecover) armLRot = -0.14 * m;

    if (back) drawPartPivoted(ctx, back, entry, dstX, dstY, dstW, dstH, 0.5, 0.6, 0, 1, 1, 0, bodyBob * 0.5);
    drawPartPivoted(ctx, parts.cloak, entry, dstX, dstY, dstW, dstH, 0.68, 0.48, cloakSway, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.legR, entry, dstX, dstY, dstW, dstH, 0.59, 0.76, -legSw);
    drawPartPivoted(ctx, parts.legL, entry, dstX, dstY, dstW, dstH, 0.34, 0.76, legSw);
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.5, 0.6, 0, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.armL, entry, dstX, dstY, dstW, dstH, 0.21, 0.42, armLRot, 1, 1, 0, bodyBob);
    return true;
  }

  // ---------- CRIMSON ONI BOSS (Solid torso, striding legs, billowing cape, slashing glaive!) ----------
  if (rigKind === 'oni') {
    const pat = entity.attackPattern;
    const legSw = isAir ? 0.2 : isMoving ? Math.sin(stride * 0.95) * 0.17 * walkAmp * m : Math.sin(elapsed * 1.6 + off) * 0.02 * m;
    const capeWave = (isMoving || isAtk ? 0.12 : 0.04) * m + Math.sin(elapsed * (isAtk ? 7.5 : 3.2) + off) * 0.08 * m;
    const bodyBob = isMoving && !isAir ? Math.abs(Math.sin(stride * 0.95)) * -4 * m : 0;
    let glaiveRot = Math.sin(elapsed * 2.1 + off) * 0.04 * m + (isMoving ? Math.sin(stride * 0.95) * 0.12 * m : 0);
    if (isTele && pat === 'charge') glaiveRot = 0.24 * m;
    else if (isTele && (pat === 'slam' || pat === 'leap' || pat === 'meteor')) glaiveRot = 0.32 * m;
    else if (isAtk && pat === 'charge') glaiveRot = -0.34 * m;
    else if (isAtk && (pat === 'slam' || pat === 'leap')) glaiveRot = isAir ? 0.3 * m : -0.36 * m;
    else if (isAtk && pat === 'barrage') glaiveRot = -0.22 * m;
    else if (isRecover) glaiveRot = -0.14 * m;

    if (back) drawPartPivoted(ctx, back, entry, dstX, dstY, dstW, dstH, 0.44, 0.65, 0, 1, 1, 0, bodyBob * 0.5);
    drawPartPivoted(ctx, parts.cape, entry, dstX, dstY, dstW, dstH, 0.55, 0.32, capeWave, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.legR, entry, dstX, dstY, dstW, dstH, 0.48, 0.80, -legSw);
    drawPartPivoted(ctx, parts.legL, entry, dstX, dstY, dstW, dstH, 0.31, 0.80, legSw);
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.44, 0.65, 0, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.glaive, entry, dstX, dstY, dstW, dstH, 0.15, 0.44, glaiveRot, 1, 1, 0, bodyBob);
    return true;
  }

  // ---------- DUNE COLOSSUS BOSS (Stomping legs, swinging fist, spinning sun halo!) ----------
  if (rigKind === 'colossus') {
    const pat = entity.attackPattern;
    const legSw = isAir ? 0.18 : isMoving ? Math.sin(stride * 0.85) * 0.16 * walkAmp * m : Math.sin(elapsed * 1.4 + off) * 0.02 * m;
    const haloRot = reducedMotion ? 0 : elapsed * ((entity.phase || 1) >= 2 ? 1.8 : 0.75);
    const capeWave = (isMoving ? 0.12 : 0.04) * m + Math.sin(elapsed * 3.1 + off) * 0.07 * m;
    const bodyBob = isMoving && !isAir ? Math.abs(Math.sin(stride * 0.85)) * -4.5 * m : 0;
    let armLRot = isMoving ? -legSw * 1.3 : Math.sin(elapsed * 1.7 + off) * 0.05 * m;
    if (isTele && (pat === 'slam' || pat === 'leap' || pat === 'meteor')) armLRot = 0.54 * m;
    else if (isAtk && (pat === 'slam' || pat === 'leap')) armLRot = isAir ? 0.62 * m : -0.42 * m;
    else if (isTele && pat === 'charge') armLRot = -0.26 * m;
    else if (isAtk && pat === 'charge') armLRot = 0.36 * m;
    else if (isRecover) armLRot = -0.14 * m;

    if (back) drawPartPivoted(ctx, back, entry, dstX, dstY, dstW, dstH, 0.48, 0.6, 0, 1, 1, 0, bodyBob * 0.5);
    drawPartPivoted(ctx, parts.halo, entry, dstX, dstY, dstW, dstH, 0.42, 0.11, haloRot, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.cape, entry, dstX, dstY, dstW, dstH, 0.65, 0.28, capeWave, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.legR, entry, dstX, dstY, dstW, dstH, 0.56, 0.68, -legSw);
    drawPartPivoted(ctx, parts.legL, entry, dstX, dstY, dstW, dstH, 0.29, 0.68, legSw);
    drawPartPivoted(ctx, body, entry, dstX, dstY, dstW, dstH, 0.48, 0.6, 0, 1, 1, 0, bodyBob);
    drawPartPivoted(ctx, parts.armL, entry, dstX, dstY, dstW, dstH, 0.23, 0.45, armLRot, 1, 1, 0, bodyBob);
    return true;
  }

  return false;
}
