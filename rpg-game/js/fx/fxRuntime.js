/* =========================================================================
 * Agent Sprite Forge FX Runtime (fx.v1 + watercolor asset blending)
 * - Deterministic 32-bit hash particles, hot-to-cold ramps
 * - Crescent slash arcs whose head reaches `toDeg` exactly at `impactMs`
 * - Ground rings, star-burst flashes, dust puffs, pillars, telegraphs,
 *   dash afterimages, sprite petal bursts, and floating combat numbers
 * - Runs on its own presentation clock so FX stay fluid during hit-stop!
 * ========================================================================= */

import { clamp, lerp, getGroundHeightAt } from '../world/terrainMath.js';

const RAMP_PRESETS = {
  gold: ['#fffdf0', '#ffe492', '#f3a652', '#b95a3c'],
  jade: ['#f4fff9', '#9cf2d6', '#4ab89b', '#22695e'],
  blade: ['#ffffff', '#e6f7ff', '#9cd2f0', '#4876a8'],
  fire: ['#fffbe0', '#ffd06b', '#ef7a48', '#a33245'],
  ice: ['#ffffff', '#d6f5ff', '#7ac7ef', '#386da8'],
  sakura: ['#fff7fa', '#ffd0e2', '#ee8cb5', '#9e4770'],
  shadow: ['#f0e6ff', '#b98ef2', '#6a48a3', '#2e1d4a'],
  violet: ['#faf2ff', '#d6a4ff', '#8b58d9', '#422875'],
  water: ['#f2fcff', '#a8e6f5', '#4fa7cc', '#255a80'],
  healing: ['#fafff4', '#c5f5b0', '#70c97e', '#347d58'],
};

const resolveRamp = (r) => (Array.isArray(r) && r.length ? r : RAMP_PRESETS[r] || RAMP_PRESETS.gold);
const degToRad = (deg) => (deg * Math.PI) / 180;

// Deterministic 32-bit hash matching Agent Sprite Forge FX specification
function hash32(seed, primIdx, idx) {
  let h = (seed | 0) ^ Math.imul((primIdx | 0) + 1, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ ((idx | 0) + 0x7f4a7c15), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function sampleRamp(ramp, t) {
  const list = resolveRamp(ramp);
  return list[clamp(Math.floor(clamp(t, 0, 0.9999) * list.length), 0, list.length - 1)];
}

function drawCrescentArc(ctx, radius, aStart, aEnd, width, squash, color, alpha) {
  const steps = 16;
  const da = aEnd - aStart;
  if (Math.abs(da) < 0.015 || width <= 0.3 || alpha <= 0.01) return;
  ctx.save();
  ctx.scale(1, squash);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = aStart + da * u;
    const r = radius + width * 0.5 * Math.sin(Math.pow(u, 0.65) * Math.PI);
    if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
    else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  for (let i = steps; i >= 0; i--) {
    const u = i / steps;
    const ang = aStart + da * u;
    const r = Math.max(2, radius - width * 0.5 * Math.sin(Math.pow(u, 0.65) * Math.PI));
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarBurst(ctx, cx, cy, radius, rays, rayLength, rotation, color, alpha) {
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

export function createFxManager(loader) {
  const slashes = [];
  const sparks = [];
  const rings = [];
  const flashes = [];
  const dust = [];
  const pillars = [];
  const afterimages = [];
  const petals = [];
  const texts = [];
  const telegraphs = [];
  const hitWaves = [];
  let nextSeed = 101;
  let fxClock = 0;

  const allocSeed = (s) => (typeof s === 'number' && Number.isFinite(s) ? s | 0 : (nextSeed = (nextSeed + 7919) | 0));

  function spawnSlash(o = {}) {
    slashes.push({
      x: o.x || 0, y: o.y ?? 52, facing: o.facing === -1 ? -1 : 1,
      radius: o.radius ?? 92, fromDeg: o.fromDeg ?? -135, toDeg: o.toDeg ?? 35,
      width: o.width ?? 20, squash: o.squash ?? 0.72, trail: o.trail ?? 0.62,
      durationMs: Math.max(60, o.durationMs ?? 280), impactMs: Math.max(20, o.impactMs ?? 95),
      ramp: resolveRamp(o.ramp), seed: allocSeed(o.seed), ageMs: 0,
    });
  }

  function spawnSparks(o = {}) {
    const count = clamp(Math.round(o.count ?? 12), 1, 48);
    const seed = allocSeed(o.seed);
    const angleDeg = o.angleDeg ?? -90;
    const spreadDeg = o.spreadDeg ?? 160;
    const baseSpeed = o.speed ?? 210;
    const baseLife = Math.max(60, o.lifeMs ?? 300);
    const gravity = o.gravity ?? 260;
    const ramp = resolveRamp(o.ramp);
    const width = o.width ?? 3;
    const length = o.length ?? 18;
    for (let i = 0; i < count; i++) {
      const h0 = hash32(seed, 1, i * 3);
      const h1 = hash32(seed, 2, i * 3 + 1);
      const h2 = hash32(seed, 3, i * 3 + 2);
      const ang = degToRad(angleDeg + (h0 - 0.5) * spreadDeg);
      const spd = baseSpeed * (0.55 + h1 * 0.85);
      // Screen-space angleDeg (-90 = up) converts cleanly to +vy altitude upward
      sparks.push({
        x: o.x || 0, y: o.y ?? 48,
        vx: Math.cos(ang) * spd, vy: -Math.sin(ang) * spd,
        lifeMs: baseLife * (0.68 + h2 * 0.54), ageMs: 0,
        gravity, length: length * (0.65 + h1 * 0.7), width, ramp,
      });
    }
  }

  function spawnRing(o = {}) {
    rings.push({
      x: o.x || 0, y: o.y ?? 6,
      radiusFrom: o.radiusFrom ?? 14, radiusTo: o.radiusTo ?? 104,
      widthFrom: o.widthFrom ?? 9, widthTo: o.widthTo ?? 1.2,
      squash: o.squash ?? 0.34, lifeMs: Math.max(80, o.lifeMs ?? 380),
      ramp: resolveRamp(o.ramp), ageMs: 0,
    });
  }

  function spawnFlash(o = {}) {
    flashes.push({
      x: o.x || 0, y: o.y ?? 54,
      radius: o.radius ?? 24, rays: o.rays ?? 6, rayLength: o.rayLength ?? 58,
      lifeMs: Math.max(60, o.lifeMs ?? 160), ramp: resolveRamp(o.ramp),
      rotation: o.rotation ?? (allocSeed() % 360) * (Math.PI / 180), ageMs: 0,
    });
  }

  function spawnDust(o = {}) {
    const count = clamp(Math.round(o.count ?? 6), 1, 24);
    const seed = allocSeed(o.seed);
    const spread = o.spread ?? 44;
    const rise = o.rise ?? 22;
    const baseLife = Math.max(120, o.lifeMs ?? 480);
    for (let i = 0; i < count; i++) {
      const h0 = hash32(seed, 4, i);
      const h1 = hash32(seed, 5, i + 11);
      const h2 = hash32(seed, 6, i + 23);
      dust.push({
        x: (o.x || 0) + (h0 - 0.5) * spread, y: (o.y ?? 4) + h1 * 6,
        vx: (h0 - 0.5) * spread * 1.45, vy: rise * (0.6 + h2 * 0.8),
        rFrom: 5 + h1 * 4, rTo: 13 + h2 * 10,
        delayMs: i * 18, lifeMs: baseLife * (0.72 + h2 * 0.45), ageMs: 0,
        color: o.color || '#dccdb4',
      });
    }
  }

  function spawnPillar(o = {}) {
    pillars.push({
      x: o.x || 0, y: o.y ?? 0, width: o.width ?? 82, height: o.height ?? 560,
      lifeMs: Math.max(160, o.lifeMs ?? 720), delayMs: Math.max(0, o.delayMs ?? 0),
      ramp: resolveRamp(o.ramp), ageMs: 0,
    });
  }

  function spawnAfterimage(o = {}) {
    afterimages.push({
      x: o.x || 0, y: o.y ?? 0, facing: o.facing === -1 ? -1 : 1,
      scaleX: o.scaleX ?? 1, scaleY: o.scaleY ?? 1, slopeDeg: o.slopeDeg ?? 0,
      isRain: Boolean(o.isRain), lifeMs: Math.max(60, o.lifeMs ?? 240),
      color: o.color || '#9df2d6', src: o.src || null, ageMs: 0,
    });
  }

  function spawnPetalBurst(o = {}) {
    const count = clamp(Math.round(o.count ?? 10), 1, 36);
    const seed = allocSeed(o.seed);
    const speed = o.speed ?? 140;
    const baseLife = Math.max(240, o.lifeMs ?? 920);
    for (let i = 0; i < count; i++) {
      const h0 = hash32(seed, 7, i);
      const h1 = hash32(seed, 8, i + 7);
      const h2 = hash32(seed, 9, i + 19);
      const ang = h0 * Math.PI * 2;
      const spd = speed * (0.45 + h1 * 0.9);
      petals.push({
        x: o.x || 0, y: o.y ?? 48,
        vx: Math.cos(ang) * spd, vy: Math.abs(Math.sin(ang)) * spd * 0.8 + 40,
        rot: h2 * Math.PI * 2, rotSpeed: (h0 - 0.5) * 6.4,
        size: 14 + h1 * 12, spriteSrc: o.spriteSrc || 'assets/effects/blossom.svg',
        lifeMs: baseLife * (0.72 + h2 * 0.5), ageMs: 0,
      });
    }
  }

  function spawnFloatingText(o = {}) {
    texts.push({
      x: (o.x || 0) + (hash32(allocSeed(), 10, texts.length) - 0.5) * 18,
      y: o.y ?? 86, text: String(o.text ?? ''),
      color: o.color || '#fff8e2', size: o.size ?? (o.isCrit ? 26 : 19),
      lifeMs: Math.max(220, o.lifeMs ?? 920), isCrit: Boolean(o.isCrit),
      vy: o.vy ?? (o.isCrit ? -78 : -58), ageMs: 0,
    });
  }

  function spawnTelegraph(o = {}) {
    telegraphs.push({
      x: o.x || 0, y: o.y ?? 0, radius: o.radius ?? 76,
      rx: o.rx ?? null, ry: o.ry ?? null,
      width: o.width ?? 220, height: o.height ?? 34, angle: o.angle ?? 0,
      durationMs: Math.max(120, o.durationMs ?? 720),
      color: o.color || '#e96858', kind: o.kind || 'circle', ageMs: 0,
    });
  }

  function spawnHitWave(o = {}) {
    hitWaves.push({
      x: o.x || 0, y: o.y ?? 10, width: o.width ?? 128, height: o.height ?? 30,
      lifeMs: Math.max(80, o.lifeMs ?? 300), color: o.color || '#fff1c8', ageMs: 0,
    });
  }

  function updateList(list, dtMs, stepFn) {
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i];
      item.ageMs += dtMs;
      if (item.ageMs >= (item.lifeMs ?? item.durationMs ?? 0) + (item.delayMs || 0)) list.splice(i, 1);
      else if (stepFn) stepFn(item);
    }
  }

  function update(dtSec) {
    const dt = clamp(Number(dtSec) || 0, 0, 0.1);
    const dtMs = dt * 1000;
    fxClock += dt;
    updateList(slashes, dtMs);
    updateList(rings, dtMs);
    updateList(flashes, dtMs);
    updateList(pillars, dtMs);
    updateList(afterimages, dtMs);
    updateList(telegraphs, dtMs);
    updateList(hitWaves, dtMs);
    updateList(sparks, dtMs, (s) => { s.vy -= s.gravity * dt; s.x += s.vx * dt; s.y += s.vy * dt; });
    updateList(dust, dtMs, (d) => {
      if (d.ageMs < d.delayMs) return;
      d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.94; d.vy *= 0.94;
    });
    updateList(petals, dtMs, (p) => {
      p.vy -= 130 * dt; p.vx *= 0.97;
      p.x += (p.vx + Math.sin(fxClock * 4.5 + p.rot) * 18) * dt;
      p.y += p.vy * dt; p.rot += p.rotSpeed * dt;
    });
    updateList(texts, dtMs, (t) => { t.y -= t.vy * dt; t.vy *= 0.94; });
  }

  function drawWorldFx(ctx, camX, baseGroundY, vw, vh, biome, elapsed = fxClock, opts = {}) {
    const anchorX = opts.anchorX || 0;
    const worldWidth = opts.worldWidth || 3400;
    const reducedMotion = Boolean(opts.reducedMotion);
    const toSX = (wx) => anchorX + (wx - camX);
    const toSY = (wx, wy) => baseGroundY - getGroundHeightAt(wx, biome, worldWidth) - wy;

    const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
    const traceImg = loader ? loader.getAlphaSprite('assets/effects/trace_01.png') : null;
    const circleImg = loader ? loader.getAlphaSprite('assets/effects/circle_02.png') : null;
    const rpgSlashImg = loader ? loader.getImage('assets/rpg/fx/fx-slash-arc.webp') : null;
    const rpgTempestImg = loader ? loader.getImage('assets/rpg/fx/fx-tempest-vortex.webp') : null;
    const rpgSealImg = loader ? loader.getImage('assets/rpg/fx/fx-sanctuary-seal.webp') : null;

    // 1. Telegraphs
    for (let i = 0; i < telegraphs.length; i++) {
      const tg = telegraphs[i];
      const p = clamp(tg.ageMs / tg.durationMs, 0, 1);
      const sx = toSX(tg.x);
      if (sx < -260 || sx > vw + 260) continue;
      const pulse = reducedMotion ? 0.72 : 0.62 + 0.25 * Math.sin(elapsed * 12);
      ctx.save();
      ctx.translate(sx, toSY(tg.x, tg.y));
      if (tg.kind === 'line') {
        ctx.rotate(tg.angle);
        ctx.fillStyle = tg.color;
        ctx.globalAlpha = (0.18 + p * 0.28) * pulse;
        ctx.fillRect(0, -tg.height * 0.5, tg.width, tg.height);
        ctx.globalAlpha = 0.55 + p * 0.4;
        ctx.fillRect(0, -tg.height * 0.5, tg.width * p, tg.height);
        ctx.strokeStyle = tg.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(0, -tg.height * 0.5, tg.width, tg.height);
      } else {
        const rx = tg.rx ?? tg.radius;
        const ry = tg.ry ?? tg.radius * 0.28;
        ctx.fillStyle = tg.color;
        ctx.strokeStyle = tg.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.16 + p * 0.2; ctx.fill();
        ctx.globalAlpha = (0.58 + p * 0.36) * pulse; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, Math.max(4, rx * p), Math.max(2, ry * p), 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.32 + p * 0.34; ctx.fill();
      }
      ctx.restore();
    }

    // 2. Ground rings & hit waves
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      const t = clamp(r.ageMs / r.lifeMs, 0, 1);
      const sx = toSX(r.x);
      if (sx < -220 || sx > vw + 220) continue;
      const sy = toSY(r.x, r.y);
      const rad = lerp(r.radiusFrom, r.radiusTo, 1 - Math.pow(1 - t, 2.2));
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.92;
      ctx.strokeStyle = sampleRamp(r.ramp, t);
      ctx.lineWidth = lerp(r.widthFrom, r.widthTo, t);
      ctx.beginPath(); ctx.ellipse(sx, sy, rad, Math.max(3, rad * r.squash), 0, 0, Math.PI * 2); ctx.stroke();
      if (circleImg && t < 0.72) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - t / 0.72) * 0.36;
        ctx.drawImage(circleImg, sx - rad, sy - rad * r.squash, rad * 2, rad * 2 * r.squash);
      }
      // Composite dedicated painted watercolor FX rings (tempest cyclone / sanctuary golden mandala)
      const isGoldSeal = r.ramp && r.ramp[1] && (r.ramp[1].toLowerCase().includes('fff3') || r.ramp[1].toLowerCase().includes('ffe9') || r.ramp[1].toLowerCase().includes('f7c9'));
      const isJadeCyclone = r.ramp && r.ramp[1] && (r.ramp[1].toLowerCase().includes('69d4') || r.ramp[1].toLowerCase().includes('d8ff') || r.ramp[1].toLowerCase().includes('9df2'));
      if (isGoldSeal && rpgSealImg && r.radiusTo >= 140) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(t * 0.9);
        ctx.globalAlpha = (1 - t) * 0.88;
        ctx.drawImage(rpgSealImg, -rad * 0.95, -rad * r.squash * 0.95, rad * 1.9, rad * r.squash * 1.9);
        ctx.restore();
      } else if (isJadeCyclone && rpgTempestImg && r.radiusTo >= 120) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(t * 3.8);
        ctx.globalAlpha = (1 - t) * 0.86;
        ctx.drawImage(rpgTempestImg, -rad * 1.05, -rad * r.squash * 1.15, rad * 2.1, rad * r.squash * 2.3);
        ctx.restore();
      }
      ctx.restore();
    }

    for (let i = 0; i < hitWaves.length; i++) {
      const hw = hitWaves[i];
      const t = clamp(hw.ageMs / hw.lifeMs, 0, 1);
      const sx = toSX(hw.x);
      const sy = toSY(hw.x, hw.y);
      const w = hw.width * (0.45 + t * 0.85);
      const h = hw.height * (0.65 + (1 - t) * 0.55);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - t) * 0.65;
      if (traceImg) ctx.drawImage(traceImg, sx - w * 0.5, sy - h * 0.5, w, h);
      else { ctx.fillStyle = hw.color; ctx.beginPath(); ctx.ellipse(sx, sy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // 3. Celestial Pillars / Boss Meteors (soft sky-feathered fade)
    for (let i = 0; i < pillars.length; i++) {
      const pl = pillars[i];
      if (pl.ageMs < pl.delayMs) continue;
      const t = clamp((pl.ageMs - pl.delayMs) / pl.lifeMs, 0, 1);
      const sx = toSX(pl.x);
      if (sx < -240 || sx > vw + 240) continue;
      const sy = toSY(pl.x, pl.y);
      const swell = t < 0.14 ? t / 0.14 : Math.max(0, 1 - (t - 0.14) / 0.86);
      const wOuter = pl.width * (0.65 + swell * 0.55);
      const wCore = pl.width * 0.42 * swell;
      const alpha = reducedMotion ? swell * 0.65 : swell * 0.9;
      const topY = sy - pl.height;
      const makeBeamGrad = (hex, bottomAlpha = 1) => {
        const g = ctx.createLinearGradient(0, topY, 0, sy + 12);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.28, hex);
        g.addColorStop(0.92, hex);
        g.addColorStop(1, bottomAlpha < 1 ? 'rgba(255,255,255,0)' : hex);
        return g;
      };
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.44;
      ctx.fillStyle = makeBeamGrad(pl.ramp[2] || pl.ramp[0], 0);
      ctx.fillRect(sx - wOuter * 0.5, topY, wOuter, pl.height + 12);
      ctx.globalAlpha = alpha * 0.68;
      ctx.fillStyle = makeBeamGrad(pl.ramp[1] || pl.ramp[0], 0);
      ctx.fillRect(sx - wOuter * 0.28, topY, wOuter * 0.56, pl.height + 8);
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = makeBeamGrad(pl.ramp[0], 0.9);
      ctx.fillRect(sx - wCore * 0.5, topY, wCore, pl.height + 4);
      if (lightImg) {
        const gR = pl.width * (1.3 + swell * 0.85);
        ctx.globalAlpha = alpha * 0.72;
        ctx.drawImage(lightImg, sx - gR, sy - gR * 0.45, gR * 2, gR * 0.9);
      }
      ctx.restore();
    }

    // 4. Dash Afterimages
    for (let i = 0; i < afterimages.length; i++) {
      const ai = afterimages[i];
      const t = clamp(ai.ageMs / ai.lifeMs, 0, 1);
      const sx = toSX(ai.x);
      if (sx < -100 || sx > vw + 100) continue;
      const src = ai.src || (ai.isRain ? 'assets/characters/player-body-rain.webp' : 'assets/characters/player-body.webp');
      const img = loader ? loader.getTinted(src, 'brightness(1.65) saturate(0.45) opacity(0.85)') || loader.getImage(src) : null;
      ctx.save();
      ctx.translate(sx, toSY(ai.x, ai.y));
      ctx.rotate((ai.slopeDeg * Math.PI) / 180);
      ctx.scale(ai.scaleX * ai.facing, ai.scaleY);
      ctx.globalAlpha = (1 - t) * 0.44;
      if (img) { const dw = 169 * (108 / 320); ctx.drawImage(img, -dw * 0.5, 4 - 108, dw, 108); }
      else { ctx.fillStyle = ai.color; ctx.beginPath(); ctx.ellipse(0, -48, 20, 44, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // 5. Crescent Slash Arcs (head reaches `toDeg` exactly at `impactMs`)
    for (let i = 0; i < slashes.length; i++) {
      const sl = slashes[i];
      const sx = toSX(sl.x);
      if (sx < -240 || sx > vw + 240) continue;
      const sweepP = clamp(sl.ageMs / sl.impactMs, 0, 1);
      const fadeP = sl.ageMs <= sl.impactMs ? 0 : clamp((sl.ageMs - sl.impactMs) / Math.max(20, sl.durationMs - sl.impactMs), 0, 1);
      const headDeg = lerp(sl.fromDeg, sl.toDeg, 1 - Math.pow(1 - sweepP, 1.85));
      const tailLag = (sl.toDeg - sl.fromDeg) * sl.trail;
      const rawTailDeg = sl.ageMs <= sl.impactMs ? headDeg - tailLag * sweepP : lerp(sl.toDeg - tailLag, sl.toDeg, Math.pow(fadeP, 1.15));
      const aStart = degToRad(rawTailDeg);
      const aEnd = degToRad(headDeg);
      const w = sl.width * (sl.ageMs <= sl.impactMs ? 0.72 + sweepP * 0.32 : Math.max(0, 1 - fadeP));
      const alpha = (1 - fadeP * 0.92) * 0.95;
      ctx.save();
      ctx.translate(sx, toSY(sl.x, sl.y));
      ctx.scale(sl.facing, 1);
      if (sl.ramp.length >= 3) drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 1.18, sl.squash, sl.ramp[2], alpha * 0.56);
      if (sl.ramp.length >= 2) drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 0.78, sl.squash, sl.ramp[1], alpha * 0.85);
      drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 0.38, sl.squash, sl.ramp[0], alpha);
      if (rpgSlashImg) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 0.94);
        ctx.rotate((headDeg * Math.PI) / 180 * 0.25);
        const sSz = sl.radius * 2.25;
        ctx.drawImage(rpgSlashImg, -sSz * 0.42, -sSz * 0.54, sSz, sSz);
        ctx.restore();
      }
      if (traceImg && sweepP > 0.35 && fadeP < 0.75) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.42;
        ctx.drawImage(traceImg, Math.cos(aEnd) * sl.radius - 32, Math.sin(aEnd) * sl.radius * sl.squash - 32, 64, 64);
      }
      ctx.restore();
    }

    // 6. Star-burst Hit Flashes
    for (let i = 0; i < flashes.length; i++) {
      const fl = flashes[i];
      const t = clamp(fl.ageMs / fl.lifeMs, 0, 1);
      const sx = toSX(fl.x);
      if (sx < -160 || sx > vw + 160) continue;
      const sy = toSY(fl.x, fl.y);
      const scale = Math.max(0, 1 - t * 0.86);
      const alpha = reducedMotion ? (1 - t) * 0.58 : (1 - t) * 0.92;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (lightImg) {
        const gR = (fl.radius + fl.rayLength * 0.65) * (0.85 + t * 0.35);
        ctx.globalAlpha = alpha * 0.72;
        ctx.drawImage(lightImg, sx - gR, sy - gR, gR * 2, gR * 2);
      }
      drawStarBurst(ctx, sx, sy, fl.radius * scale, fl.rays, fl.rayLength * scale, fl.rotation, fl.ramp[1] || fl.ramp[0], alpha * 0.7);
      drawStarBurst(ctx, sx, sy, fl.radius * 0.56 * scale, fl.rays, fl.rayLength * 0.6 * scale, fl.rotation + Math.PI / fl.rays, fl.ramp[0], alpha);
      ctx.restore();
    }

    // 7. Sparks
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const t = clamp(s.ageMs / s.lifeMs, 0, 1);
      const sx = toSX(s.x);
      if (sx < -60 || sx > vw + 60) continue;
      const sy = toSY(s.x, s.y);
      const spd = Math.hypot(s.vx, s.vy) || 1;
      const len = s.length * (1 - t * 0.65);
      ctx.strokeStyle = sampleRamp(s.ramp, t);
      ctx.lineWidth = Math.max(1, s.width * (1 - t * 0.55));
      ctx.globalAlpha = 1 - t * 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - (s.vx / spd) * len, sy - (-s.vy / spd) * len);
      ctx.stroke();
    }
    ctx.restore();

    // 8. Dust Puffs
    ctx.save();
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      if (d.ageMs < d.delayMs) continue;
      const t = clamp((d.ageMs - d.delayMs) / d.lifeMs, 0, 1);
      const sx = toSX(d.x);
      if (sx < -80 || sx > vw + 80) continue;
      ctx.globalAlpha = (1 - t) * 0.42;
      ctx.fillStyle = d.color;
      ctx.beginPath(); ctx.arc(sx, toSY(d.x, d.y), lerp(d.rFrom, d.rTo, Math.pow(t, 0.72)), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 9. Sprite Petal Bursts
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const t = clamp(p.ageMs / p.lifeMs, 0, 1);
      const sx = toSX(p.x);
      if (sx < -60 || sx > vw + 60) continue;
      const isLuma = p.spriteSrc.endsWith('star.png') || p.spriteSrc.endsWith('light.png');
      const img = loader ? (isLuma ? loader.getAlphaSprite(p.spriteSrc) : loader.getImage(p.spriteSrc)) : null;
      if (!img) continue;
      ctx.save();
      ctx.translate(sx, toSY(p.x, p.y));
      ctx.rotate(p.rot);
      ctx.globalAlpha = (1 - Math.pow(t, 1.8)) * 0.92;
      if (isLuma) ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(img, -p.size * 0.5, -p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    // 10. Floating Combat Numbers
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < texts.length; i++) {
      const ft = texts[i];
      const t = clamp(ft.ageMs / ft.lifeMs, 0, 1);
      const pop = ft.isCrit && t < 0.16 && !reducedMotion ? lerp(1.38, 1.0, t / 0.16) : 1.0;
      ctx.globalAlpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      ctx.font = `${ft.isCrit ? '800' : '700'} ${Math.round(ft.size * pop)}px system-ui, -apple-system, sans-serif`;
      ctx.lineWidth = ft.isCrit ? 4.5 : 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(26, 20, 28, 0.82)';
      const sx = toSX(ft.x);
      const sy = toSY(ft.x, ft.y);
      ctx.strokeText(ft.text, sx, sy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sx, sy);
    }
    ctx.restore();
  }

  function clear() {
    slashes.length = sparks.length = rings.length = flashes.length = 0;
    dust.length = pillars.length = afterimages.length = petals.length = 0;
    texts.length = telegraphs.length = hitWaves.length = 0;
  }

  return {
    spawnSlash, spawnSparks, spawnRing, spawnFlash, spawnDust, spawnPillar,
    spawnAfterimage, spawnPetalBurst, spawnFloatingText, spawnTelegraph,
    spawnHitWave, update, drawWorldFx, clear,
  };
}
