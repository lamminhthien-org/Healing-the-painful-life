/* =========================================================================
 * Agent Sprite Forge VFX Presets & Additive Watercolor Helpers
 * - Pure #ffffff white-core ramps with saturated outer hues
 * - 4 reusable emitter presets: sparks, smoke, shockwave, slashArc
 * - Phase 1 (charge rune + motes), Phase 3 (scorch + ash)
 * ========================================================================= */

import { clamp, lerp } from '../world/terrainMath.js';

export const RAMP_PRESETS = {
  gold: ['#ffffff', '#fff08a', '#ffaa2b', '#b84b20'],
  jade: ['#ffffff', '#a8ffdf', '#32cf9d', '#156958'],
  blade: ['#ffffff', '#d8f6ff', '#6cc8ff', '#2e6fb3'],
  fire: ['#ffffff', '#fff07c', '#ff7b24', '#c92434'],
  ice: ['#ffffff', '#bdf4ff', '#32b5ff', '#1c56a8'],
  bolt: ['#ffffff', '#ccf8ff', '#45d0ff', '#2154b8'],
  sakura: ['#ffffff', '#ffd4e8', '#ff6ca8', '#a62f64'],
  shadow: ['#ffffff', '#dfadff', '#7b3fd1', '#2d1452'],
  violet: ['#ffffff', '#ff9df0', '#9d5cff', '#442080'],
  magic: ['#ffffff', '#ff9df0', '#9d5cff', '#442080'],
  water: ['#ffffff', '#b8f0ff', '#2aa4de', '#18548a'],
  healing: ['#ffffff', '#d0ffbe', '#58e07c', '#1e8052'],
};

export const resolveRamp = (r) => (Array.isArray(r) && r.length ? r : RAMP_PRESETS[r] || RAMP_PRESETS.gold);
export const degToRad = (deg) => (deg * Math.PI) / 180;

export function hash32(seed, primIdx, idx) {
  let h = (seed | 0) ^ Math.imul((primIdx | 0) + 1, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ ((idx | 0) + 0x7f4a7c15), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function sampleRamp(ramp, t) {
  const list = resolveRamp(ramp);
  return list[clamp(Math.floor(clamp(t, 0, 0.9999) * list.length), 0, list.length - 1)];
}

// Preset 1: Sparks (gravity + friction + white core + additive streak)
export function buildSparksPreset(o = {}, allocSeed) {
  const count = clamp(Math.round(o.count ?? 12), 1, 56);
  const seed = allocSeed(o.seed);
  const angleDeg = o.angleDeg ?? -90, spreadDeg = o.spreadDeg ?? 160;
  const baseSpeed = o.speed ?? 210, baseLife = Math.max(60, o.lifeMs ?? 300);
  const gravity = o.gravity ?? 320, drag = o.drag ?? 0.96;
  const ramp = resolveRamp(o.ramp), width = o.width ?? 3.2, length = o.length ?? 20;
  const out = [];
  for (let i = 0; i < count; i++) {
    const h0 = hash32(seed, 1, i * 3), h1 = hash32(seed, 2, i * 3 + 1), h2 = hash32(seed, 3, i * 3 + 2);
    const ang = degToRad(angleDeg + (h0 - 0.5) * spreadDeg);
    const spd = baseSpeed * (0.52 + h1 * 0.92);
    out.push({
      x: o.x || 0, y: o.y ?? 48, vx: Math.cos(ang) * spd, vy: -Math.sin(ang) * spd,
      lifeMs: baseLife * (0.68 + h2 * 0.54), ageMs: 0, gravity, drag,
      length: length * (0.65 + h1 * 0.72), width, ramp,
    });
  }
  return out;
}

// Preset 2: Smoke (slowly expanding & rising soft watercolor puffs)
export function buildSmokePreset(o = {}, allocSeed) {
  const count = clamp(Math.round(o.count ?? 7), 1, 32);
  const seed = allocSeed(o.seed);
  const spread = o.spread ?? 44, rise = o.rise ?? 42, scale = o.scale ?? 1;
  const baseLife = Math.max(240, o.lifeMs ?? 950), color = o.color || '#4d444d';
  const out = [];
  for (let i = 0; i < count; i++) {
    const h0 = hash32(seed, 13, i * 3), h1 = hash32(seed, 14, i * 3 + 1), h2 = hash32(seed, 15, i * 3 + 2);
    out.push({
      x: (o.x || 0) + (h0 - 0.5) * spread, y: (o.y ?? 8) + h1 * 14 * scale,
      vx: (h0 - 0.5) * spread * 1.15, vy: rise * (0.65 + h2 * 0.78),
      rFrom: (11 + h1 * 9) * scale, rTo: (34 + h2 * 24) * scale,
      delayMs: i * 26, lifeMs: baseLife * (0.76 + h2 * 0.48), ageMs: 0,
      color, tintAlpha: 0.28 + h1 * 0.16,
    });
  }
  return out;
}

// Preset 3: Shockwave (fast expanding concentric ring, white inner core)
export function buildShockwavePreset(o = {}) {
  return {
    x: o.x || 0, y: o.y ?? 6,
    radiusFrom: o.radiusFrom ?? 14, radiusTo: o.radiusTo ?? 120,
    widthFrom: o.widthFrom ?? 12, widthTo: o.widthTo ?? 1.4,
    squash: o.squash ?? 0.34, lifeMs: Math.max(80, o.lifeMs ?? 380),
    ramp: resolveRamp(o.ramp), fxSprite: o.fxSprite || null,
    isShockwave: true, ageMs: 0,
  };
}

// Preset 4: SlashArc (multi-hue crescent with bright white core edge)
export function buildSlashArcPreset(o = {}, allocSeed) {
  return {
    x: o.x || 0, y: o.y ?? 52, facing: o.facing === -1 ? -1 : 1,
    radius: o.radius ?? 92, fromDeg: o.fromDeg ?? -135, toDeg: o.toDeg ?? 35,
    width: o.width ?? 22, squash: o.squash ?? 0.72, trail: o.trail ?? 0.62,
    durationMs: Math.max(60, o.durationMs ?? 280), impactMs: Math.max(20, o.impactMs ?? 95),
    ramp: resolveRamp(o.ramp), seed: allocSeed(o.seed), ageMs: 0,
  };
}

// Phase 1 Anticipation: Charge Rune Circle + Converging Motes
export function buildChargePreset(o = {}, allocSeed) {
  const count = clamp(Math.round(o.count ?? 12), 4, 28);
  const seed = allocSeed(o.seed);
  const radius = o.radius ?? 64, durationMs = Math.max(100, o.durationMs ?? 180);
  const ramp = resolveRamp(o.ramp ?? 'violet'), motes = [];
  for (let i = 0; i < count; i++) {
    const h0 = hash32(seed, 19, i), h1 = hash32(seed, 20, i + 5);
    motes.push({
      ang: (i / count) * Math.PI * 2 + (h0 - 0.5) * 0.45,
      dist: radius * (0.75 + h1 * 0.58), yOffset: (h0 - 0.35) * 34, size: 2.8 + h1 * 3.0,
    });
  }
  return { x: o.x || 0, y: o.y ?? 2, radius, durationMs, lifeMs: durationMs, ramp, seed, motes, ageMs: 0 };
}

// Phase 3 Aftermath: Scorch Ground Mark + Pulsing Radial Glow
export function buildScorchPreset(o = {}) {
  return {
    x: o.x || 0, y: o.y ?? 0, radius: o.radius ?? 56,
    lifeMs: clamp(o.lifeMs ?? 3200, 1200, 6000), color: o.color || '#1e1618',
    glowRamp: resolveRamp(o.glowRamp ?? 'fire'),
    seed: ((o.x || 0) * 17 + (o.radius || 56) * 31) | 0, ageMs: 0,
  };
}

// Phase 3 Aftermath: Drifting Ash / Ember Motes
export function buildAshPreset(o = {}, allocSeed) {
  const count = clamp(Math.round(o.count ?? 10), 1, 36);
  const seed = allocSeed(o.seed);
  const spread = o.spread ?? 56, baseLife = Math.max(800, o.lifeMs ?? 2600);
  const color = o.color || '#f7be7c', out = [];
  for (let i = 0; i < count; i++) {
    const h0 = hash32(seed, 23, i), h1 = hash32(seed, 24, i + 9), h2 = hash32(seed, 25, i + 17);
    out.push({
      x: (o.x || 0) + (h0 - 0.5) * spread * 1.4, y: (o.y ?? 12) + h1 * 18,
      vx: (h0 - 0.5) * 26, vy: 18 + h2 * 32, phase: h1 * Math.PI * 2,
      size: 2.0 + h2 * 2.8, delayMs: i * 55, lifeMs: baseLife * (0.7 + h2 * 0.5), ageMs: 0, color,
    });
  }
  return out;
}

export const VFX_PRESETS = {
  sparks: buildSparksPreset, smoke: buildSmokePreset,
  shockwave: buildShockwavePreset, slashArc: buildSlashArcPreset,
};

export function drawCrescentArc(ctx, radius, aStart, aEnd, width, squash, color, alpha) {
  const steps = 16, da = aEnd - aStart;
  if (Math.abs(da) < 0.015 || width <= 0.3 || alpha <= 0.01) return;
  ctx.save();
  ctx.scale(1, squash);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, ang = aStart + da * u;
    const r = radius + width * 0.5 * Math.sin(Math.pow(u, 0.65) * Math.PI);
    if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
    else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  for (let i = steps; i >= 0; i--) {
    const u = i / steps, ang = aStart + da * u;
    const r = Math.max(2, radius - width * 0.5 * Math.sin(Math.pow(u, 0.65) * Math.PI));
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawStarBurst(ctx, cx, cy, radius, rays, rayLength, rotation, color, alpha) {
  if (alpha <= 0.01 || rays < 2) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const total = rays * 2;
  for (let i = 0; i < total; i++) {
    const ang = (i / total) * Math.PI * 2;
    const r = i % 2 === 0 ? radius + rayLength : Math.max(2, radius * 0.42);
    if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
    else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawScorches(ctx, scorches, toSX, toSY, vw, elapsed, reducedMotion) {
  for (let i = 0; i < scorches.length; i++) {
    const sc = scorches[i], t = clamp(sc.ageMs / sc.lifeMs, 0, 1), sx = toSX(sc.x);
    if (sx < -220 || sx > vw + 220) continue;
    const sy = toSY(sc.x, sc.y), fade = Math.pow(1 - t, 1.35);
    const pulse = reducedMotion ? 0.55 : 0.45 + 0.35 * Math.sin(elapsed * 5.2 + sc.seed * 0.05);
    const rx = sc.radius, ry = sc.radius * 0.28;
    ctx.save();
    ctx.globalAlpha = fade * 0.58; ctx.fillStyle = sc.color;
    ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sc.color; ctx.lineWidth = 2; ctx.globalAlpha = fade * 0.65;
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + hash32(sc.seed, 29, k) * 0.5;
      const len = 0.65 + hash32(sc.seed, 30, k) * 0.55;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(ang) * rx * 0.14, sy + Math.sin(ang) * ry * 0.14);
      ctx.lineTo(sx + Math.cos(ang) * rx * len, sy + Math.sin(ang) * ry * len);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, rx * 0.92);
    glow.addColorStop(0, sc.glowRamp[1] || sc.glowRamp[0]);
    glow.addColorStop(0.45, sc.glowRamp[2] || sc.glowRamp[1]);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = fade * pulse * 0.46; ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(sx, sy, rx * 0.92, ry * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawCharges(ctx, charges, toSX, toSY, vw, reducedMotion) {
  for (let i = 0; i < charges.length; i++) {
    const ch = charges[i], t = clamp(ch.ageMs / ch.durationMs, 0, 1), sx = toSX(ch.x);
    if (sx < -220 || sx > vw + 220) continue;
    const sy = toSY(ch.x, ch.y), rot = reducedMotion ? 0 : t * Math.PI * 1.9;
    const squash = 0.32, outerR = ch.radius * lerp(1.18, 0.72, t);
    const alpha = Math.sin(t * Math.PI) * 0.95 + 0.12 * (1 - t);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(sx, sy);
    ctx.save();
    ctx.scale(1, squash); ctx.rotate(rot);
    ctx.globalAlpha = alpha * 0.72; ctx.strokeStyle = ch.ramp[2] || ch.ramp[1]; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, outerR, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = alpha * 0.92; ctx.strokeStyle = ch.ramp[1] || ch.ramp[0]; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, outerR * 0.76, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.globalAlpha = alpha * 0.75;
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let v = 0; v < 3; v++) {
        const a = (v / 3) * Math.PI * 2 + s * (Math.PI / 3);
        const px = Math.cos(a) * outerR * 0.9, py = Math.sin(a) * outerR * 0.9;
        if (v === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    const pull = 1 - Math.pow(t, 1.45);
    const pullPrev = 1 - Math.pow(Math.max(0, t - 0.14), 1.45);
    for (let m = 0; m < ch.motes.length; m++) {
      const mt = ch.motes[m], ang = mt.ang + (reducedMotion ? 0 : t * 2.2);
      const angPrev = mt.ang + (reducedMotion ? 0 : Math.max(0, t - 0.14) * 2.2);
      const mx = Math.cos(ang) * mt.dist * pull;
      const my = Math.sin(ang) * mt.dist * squash * pull - (mt.yOffset * pull + 28 * (1 - pull));
      const px = Math.cos(angPrev) * mt.dist * pullPrev;
      const py = Math.sin(angPrev) * mt.dist * squash * pullPrev - (mt.yOffset * pullPrev + 28 * (1 - pullPrev));
      const sz = Math.max(1.8, mt.size * 0.52 * lerp(0.75, 1.15, t));
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = ch.ramp[2] || ch.ramp[1];
      ctx.lineWidth = sz * 1.4;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * 0.68;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(mx, my); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = sz * 0.55;
      ctx.globalAlpha = alpha * 0.9;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(mx, my); ctx.stroke();
      ctx.globalAlpha = alpha * 0.92; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(mx, my, sz * 0.68, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

export function drawSmoke(ctx, smoke, toSX, toSY, vw) {
  ctx.save();
  for (let i = 0; i < smoke.length; i++) {
    const sm = smoke[i];
    if (sm.ageMs < sm.delayMs) continue;
    const t = clamp((sm.ageMs - sm.delayMs) / sm.lifeMs, 0, 1), sx = toSX(sm.x);
    if (sx < -140 || sx > vw + 140) continue;
    const r = lerp(sm.rFrom, sm.rTo, Math.pow(t, 0.68));
    ctx.globalAlpha = sm.tintAlpha * Math.min(1, t / 0.14) * Math.pow(1 - t, 1.35);
    ctx.fillStyle = sm.color;
    ctx.beginPath(); ctx.arc(sx, toSY(sm.x, sm.y), r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawAsh(ctx, ash, toSX, toSY, vw, elapsed) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < ash.length; i++) {
    const a = ash[i];
    if (a.ageMs < a.delayMs) continue;
    const t = clamp((a.ageMs - a.delayMs) / a.lifeMs, 0, 1), sx = toSX(a.x);
    if (sx < -40 || sx > vw + 40) continue;
    const sy = toSY(a.x, a.y), fade = Math.sin(t * Math.PI);
    const flicker = 0.6 + 0.4 * Math.sin(elapsed * 9 + a.phase);
    ctx.globalAlpha = fade * flicker * 0.72; ctx.fillStyle = a.color;
    ctx.beginPath(); ctx.arc(sx, sy, a.size * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fade * flicker * 0.9; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, a.size * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
