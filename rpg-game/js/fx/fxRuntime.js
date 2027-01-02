/* =========================================================================
 * Agent Sprite Forge FX Runtime (fx.v1 + 3-phase additive watercolor FX)
 * - White Core Rule + globalCompositeOperation = 'lighter' additive glow
 * - Reuses 4 emitter presets from ./vfxPresets.js:
 *   sparks, smoke, shockwave, slashArc
 * - Phase 1 (spawnCharge), Phase 2 (spawnExplosion/Slash/Pillar),
 *   Phase 3 (spawnScorch/spawnAsh) + parabolic damage numbers
 * - Runs on its own presentation clock so FX stay fluid during hit-stop!
 * ========================================================================= */

import { clamp, lerp, getGroundHeightAt } from '../world/terrainMath.js';
import {
  resolveRamp, degToRad, hash32, sampleRamp,
  buildSparksPreset, buildSmokePreset, buildShockwavePreset, buildSlashArcPreset,
  buildChargePreset, buildScorchPreset, buildAshPreset,
  drawCrescentArc, drawStarBurst, drawScorches, drawCharges, drawSmoke, drawAsh,
} from './vfxPresets.js';

export function createFxManager(loader) {
  const slashes = [], sparks = [], rings = [], flashes = [], dust = [], smoke = [];
  const pillars = [], afterimages = [], petals = [], texts = [], telegraphs = [];
  const hitWaves = [], charges = [], scorches = [], ash = [];
  let nextSeed = 101;
  let fxClock = 0;

  const allocSeed = (s) => (typeof s === 'number' && Number.isFinite(s) ? s | 0 : (nextSeed = (nextSeed + 7919) | 0));
  const spawnSlash = (o = {}) => slashes.push(buildSlashArcPreset(o, allocSeed));
  const spawnSparks = (o = {}) => sparks.push(...buildSparksPreset(o, allocSeed));
  const spawnSmoke = (o = {}) => smoke.push(...buildSmokePreset(o, allocSeed));
  const spawnRing = (o = {}) => rings.push(buildShockwavePreset(o));
  const spawnCharge = (o = {}) => charges.push(buildChargePreset(o, allocSeed));
  const spawnScorch = (o = {}) => scorches.push(buildScorchPreset(o));
  const spawnAsh = (o = {}) => ash.push(...buildAshPreset(o, allocSeed));

  function spawnFlash(o = {}) {
    flashes.push({
      x: o.x || 0, y: o.y ?? 54,
      radius: o.radius ?? 24, rays: o.rays ?? 6, rayLength: o.rayLength ?? 58,
      lifeMs: Math.max(40, o.lifeMs ?? 160), ramp: resolveRamp(o.ramp),
      isCoreOrb: Boolean(o.isCoreOrb),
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
      isEnemy: Boolean(o.isEnemy), w: o.w ?? null, h: o.h ?? null,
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
    const isCrit = Boolean(o.isCrit);
    const h = hash32(allocSeed(), 10, texts.length) - 0.5;
    const baseSize = isCrit ? Math.max(o.size ?? 29, 29) : (o.size ?? 19);
    // Support +y upward world impulse; invert legacy negative screen-space vy if passed
    const initVy = o.vy !== undefined ? (o.vy < 0 ? -o.vy * 2.85 : o.vy) : (isCrit ? 228 : 176);
    texts.push({
      x: (o.x || 0) + h * 18,
      y: o.y ?? 86,
      vx: o.vx !== undefined ? o.vx : h * (isCrit ? 115 : 88),
      vy: initVy,
      gravity: o.gravity ?? (isCrit ? 520 : 490),
      text: String(o.text ?? ''),
      color: o.color || (isCrit ? '#ffe169' : '#fff8e2'),
      size: baseSize,
      lifeMs: Math.max(240, o.lifeMs ?? (isCrit ? 1050 : 880)),
      isCrit,
      ageMs: 0,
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

  // ---------- Phase 2 Multi-Layer White-Core Explosion ----------
  function spawnExplosion({
    x = 0,
    y = 40,
    radius = 92,
    ramp = 'fire',
    intensity = 1,
    withScorch = true,
    withSmoke = true,
    withShockwave = true,
  } = {}) {
    const resolved = resolveRamp(ramp);
    const k = clamp(intensity, 0.4, 2.5);
    // (1) Bright white flash orb for 2-3 frames (~55ms) + lingering star-burst halo
    spawnFlash({ x, y, radius: radius * 0.56 * k, rays: 8, rayLength: radius * 0.65 * k, lifeMs: 65, ramp: resolved, isCoreOrb: true });
    spawnFlash({ x, y, radius: radius * 0.36 * k, rays: 6, rayLength: radius * 0.72 * k, lifeMs: 210, ramp: resolved });

    // (2) Fast expanding shockwave ring (white inner core + saturated outer band)
    if (withShockwave) {
      spawnRing({
        x, y: Math.max(4, y * 0.25),
        radiusFrom: 12 * k, radiusTo: radius * 1.48 * k,
        widthFrom: 14 * k, widthTo: 1.4,
        squash: 0.36, lifeMs: Math.round(340 * Math.sqrt(k)), ramp: resolved,
      });
      spawnRing({
        x, y,
        radiusFrom: 8 * k, radiusTo: radius * 0.98 * k,
        widthFrom: 8 * k, widthTo: 1.0,
        squash: 0.92, lifeMs: Math.round(240 * Math.sqrt(k)), ramp: resolved,
      });
    }

    // (3) Gravity + friction sparks flying outward
    spawnSparks({
      x, y,
      count: Math.round(clamp(16 * k, 8, 42)),
      angleDeg: -90, spreadDeg: 340,
      speed: 250 * Math.sqrt(k),
      gravity: 420, drag: 0.94,
      length: 22 * Math.sqrt(k), width: 3.4,
      lifeMs: Math.round(420 * Math.sqrt(k)),
      ramp: resolved,
    });

    // (4) Slowly rising soft smoke puffs
    if (withSmoke) {
      spawnSmoke({
        x, y: Math.max(10, y * 0.6),
        count: Math.round(clamp(7 * k, 4, 16)),
        spread: radius * 0.56, rise: 46 * Math.sqrt(k),
        lifeMs: 1050, scale: Math.max(0.85, (radius / 92) * 0.95),
        color: '#3f363f',
      });
    }

    // (5) Phase 3 scorch mark + radial ground glow + drifting ash embers
    if (withScorch) {
      spawnScorch({ x, y: 0, radius: radius * 0.68, lifeMs: 3400, color: '#1e1618', glowRamp: resolved });
      spawnAsh({ x, y: 12, count: Math.round(clamp(10 * k, 6, 22)), spread: radius * 0.72, lifeMs: 2800, color: resolved[1] || '#f7be7c' });
    }
  }

  // ---------- Creep / Boss Death Burst ----------
  function spawnDeathBurst({ x = 0, y = 48, color = '#7c5d8a', ramp = 'jade', count = 16, isBoss = false } = {}) {
    const resolved = resolveRamp(ramp);
    if (isBoss) {
      spawnExplosion({ x, y, radius: 155, ramp: 'gold', intensity: 1.55, withScorch: true, withSmoke: true, withShockwave: true });
      spawnExplosion({ x: x - 48, y: y + 18, radius: 96, ramp: resolved, intensity: 1.0, withScorch: false, withSmoke: true, withShockwave: true });
      spawnExplosion({ x: x + 48, y: y + 14, radius: 96, ramp: 'fire', intensity: 1.0, withScorch: false, withSmoke: true, withShockwave: false });
      spawnSparks({ x, y, count: Math.max(count, 28), angleDeg: -90, spreadDeg: 360, speed: 340, gravity: 380, drag: 0.95, lifeMs: 680, ramp: 'gold', length: 28, width: 4 });
      return;
    }
    spawnFlash({ x, y, radius: 34, rays: 7, rayLength: 52, lifeMs: 140, ramp: resolved, isCoreOrb: true });
    spawnRing({ x, y: Math.max(6, y * 0.2), radiusFrom: 12, radiusTo: 92, widthFrom: 10, widthTo: 1.2, lifeMs: 340, ramp: resolved });
    spawnSparks({ x, y, count, angleDeg: -90, spreadDeg: 340, speed: 225, gravity: 360, drag: 0.94, lifeMs: 420, ramp: resolved, length: 19, width: 3.2 });
    spawnSmoke({ x, y: Math.max(10, y * 0.5), count: 7, spread: 42, rise: 40, lifeMs: 920, color, scale: 0.92 });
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
    const dragStep = dt * 60;
    fxClock += dt;
    updateList(slashes, dtMs);
    updateList(rings, dtMs);
    updateList(flashes, dtMs);
    updateList(pillars, dtMs);
    updateList(afterimages, dtMs);
    updateList(telegraphs, dtMs);
    updateList(hitWaves, dtMs);
    updateList(charges, dtMs);
    updateList(scorches, dtMs);
    updateList(sparks, dtMs, (s) => {
      const d = Math.pow(s.drag ?? 0.96, dragStep);
      s.vx *= d;
      s.vy = s.vy * d - s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    });
    updateList(dust, dtMs, (d) => {
      if (d.ageMs < d.delayMs) return;
      d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.94; d.vy *= 0.94;
    });
    updateList(smoke, dtMs, (sm) => {
      if (sm.ageMs < sm.delayMs) return;
      sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.vx *= 0.96; sm.vy *= 0.975;
    });
    updateList(ash, dtMs, (a) => {
      if (a.ageMs < a.delayMs) return;
      a.x += (a.vx + Math.sin(fxClock * 2.6 + a.phase) * 16) * dt;
      a.y += a.vy * dt;
    });
    updateList(petals, dtMs, (p) => {
      p.vy -= 130 * dt; p.vx *= 0.97;
      p.x += (p.vx + Math.sin(fxClock * 4.5 + p.rot) * 18) * dt;
      p.y += p.vy * dt; p.rot += p.rotSpeed * dt;
    });
    // Parabolic damage numbers: launch upward (+y) with vx, pulled down by gravity
    updateList(texts, dtMs, (t) => {
      t.vy -= t.gravity * dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vx *= Math.pow(0.985, dragStep);
    });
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

    // 0. Phase 3 Aftermath: ground scorch marks & pulsing radial glow
    drawScorches(ctx, scorches, toSX, toSY, vw, elapsed, reducedMotion);

    // 1. Telegraphs (expanding center->edge inner fill on top of translucent outer zone)
    for (let i = 0; i < telegraphs.length; i++) {
      const tg = telegraphs[i];
      const p = clamp(tg.ageMs / tg.durationMs, 0, 1);
      const sx = toSX(tg.x);
      if (sx < -260 || sx > vw + 260) continue;
      const pulse = reducedMotion ? 0.72 : 0.68 + 0.24 * Math.sin(elapsed * 12);
      ctx.save();
      ctx.translate(sx, toSY(tg.x, tg.y));
      if (tg.kind === 'line') {
        ctx.rotate(tg.angle);
        ctx.fillStyle = tg.color;
        ctx.globalAlpha = (0.18 + p * 0.22) * pulse;
        ctx.fillRect(0, -tg.height * 0.5, tg.width, tg.height);
        ctx.globalAlpha = 0.52 + p * 0.42;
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
        ctx.globalAlpha = 0.16 + p * 0.18; ctx.fill();
        ctx.globalAlpha = (0.62 + p * 0.34) * pulse; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, Math.max(4, rx * p), Math.max(2, ry * p), 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.34 + p * 0.4; ctx.fill();
      }
      ctx.restore();
    }

    // 1.5 Phase 1 Anticipation: rotating rune circles + converging energy motes
    drawCharges(ctx, charges, toSX, toSY, vw, reducedMotion);

    // 2. Ground Shockwave Rings (white inner core + saturated outer band, additive glow)
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      const t = clamp(r.ageMs / r.lifeMs, 0, 1);
      const sx = toSX(r.x);
      if (sx < -260 || sx > vw + 260) continue;
      const sy = toSY(r.x, r.y);
      const rad = lerp(r.radiusFrom, r.radiusTo, 1 - Math.pow(1 - t, 2.35));
      const lw = lerp(r.widthFrom, r.widthTo, t);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Saturated outer band
      ctx.globalAlpha = (1 - t) * 0.78;
      ctx.strokeStyle = r.ramp[2] || sampleRamp(r.ramp, t);
      ctx.lineWidth = lw * 1.45;
      ctx.beginPath(); ctx.ellipse(sx, sy, rad, Math.max(3, rad * r.squash), 0, 0, Math.PI * 2); ctx.stroke();
      // Mid hue band
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = sampleRamp(r.ramp, t);
      ctx.lineWidth = lw * 0.92;
      ctx.beginPath(); ctx.ellipse(sx, sy, rad, Math.max(3, rad * r.squash), 0, 0, Math.PI * 2); ctx.stroke();
      // Pure white inner core ring
      ctx.globalAlpha = (1 - t) * 0.95;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, lw * 0.42);
      ctx.beginPath(); ctx.ellipse(sx, sy, rad, Math.max(3, rad * r.squash), 0, 0, Math.PI * 2); ctx.stroke();
      if (circleImg && t < 0.72) {
        ctx.globalAlpha = (1 - t / 0.72) * 0.36;
        ctx.drawImage(circleImg, sx - rad, sy - rad * r.squash, rad * 2, rad * 2 * r.squash);
      }
      ctx.globalCompositeOperation = 'source-over';
      if (r.fxSprite === 'sanctuarySeal' && rpgSealImg) {
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.9);
        ctx.globalAlpha = Math.max(0, 1 - t * 0.9) * 0.95;
        ctx.drawImage(rpgSealImg, -rad * 0.98, -rad * r.squash * 1.15, rad * 1.96, rad * r.squash * 2.3);
        ctx.restore();
      } else if (r.fxSprite === 'tempestVortex' && rpgTempestImg) {
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 4.2);
        ctx.globalAlpha = Math.max(0, 1 - t * 0.85) * 0.92;
        ctx.drawImage(rpgTempestImg, -rad * 1.08, -rad * r.squash * 1.35, rad * 2.16, rad * r.squash * 2.7);
        ctx.restore();
      }
      ctx.restore();
    }

    for (let i = 0; i < hitWaves.length; i++) {
      const hw = hitWaves[i];
      const t = clamp(hw.ageMs / hw.lifeMs, 0, 1);
      const sx = toSX(hw.x), sy = toSY(hw.x, hw.y);
      const w = hw.width * (0.45 + t * 0.85), h = hw.height * (0.65 + (1 - t) * 0.55);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - t) * 0.65;
      if (traceImg) ctx.drawImage(traceImg, sx - w * 0.5, sy - h * 0.5, w, h);
      else { ctx.fillStyle = hw.color; ctx.beginPath(); ctx.ellipse(sx, sy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // 3. Celestial Pillars / Beams (additive + pure white core)
    for (let i = 0; i < pillars.length; i++) {
      const pl = pillars[i];
      if (pl.ageMs < pl.delayMs) continue;
      const t = clamp((pl.ageMs - pl.delayMs) / pl.lifeMs, 0, 1);
      const sx = toSX(pl.x);
      if (sx < -240 || sx > vw + 240) continue;
      const sy = toSY(pl.x, pl.y);
      const swell = t < 0.14 ? t / 0.14 : Math.max(0, 1 - (t - 0.14) / 0.86);
      const wOuter = pl.width * (0.65 + swell * 0.55), wCore = pl.width * 0.36 * swell;
      const alpha = reducedMotion ? swell * 0.65 : swell * 0.94;
      const topY = sy - pl.height;
      const makeBeamGrad = (hex, bottomAlpha = 1) => {
        const g = ctx.createLinearGradient(0, topY, 0, sy + 12);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.28, hex); g.addColorStop(0.92, hex);
        g.addColorStop(1, bottomAlpha < 1 ? 'rgba(255,255,255,0)' : hex);
        return g;
      };
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.48; ctx.fillStyle = makeBeamGrad(pl.ramp[2] || pl.ramp[0], 0);
      ctx.fillRect(sx - wOuter * 0.5, topY, wOuter, pl.height + 12);
      ctx.globalAlpha = alpha * 0.72; ctx.fillStyle = makeBeamGrad(pl.ramp[1] || pl.ramp[0], 0);
      ctx.fillRect(sx - wOuter * 0.28, topY, wOuter * 0.56, pl.height + 8);
      ctx.globalAlpha = alpha * 0.96; ctx.fillStyle = makeBeamGrad('#ffffff', 0.92);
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
      const src = ai.src || (ai.isRain ? 'assets/rpg/characters/hero-rain.webp' : 'assets/rpg/characters/hero-idle.webp');
      const img = loader ? loader.getTinted(src, 'brightness(1.45) saturate(0.55) opacity(0.85)') || loader.getImage(src) : null;
      ctx.save();
      ctx.translate(sx, toSY(ai.x, ai.y));
      ctx.rotate((ai.slopeDeg * Math.PI) / 180);
      const faceScale = ai.isEnemy ? (ai.facing === 1 ? -1 : 1) : ai.facing;
      ctx.scale(ai.scaleX * faceScale, ai.scaleY);
      ctx.globalAlpha = (1 - t) * (ai.isEnemy ? 0.36 : 0.42);
      if (img) {
        const isAtk = src.includes('hero-attack');
        const dh = ai.h || (isAtk ? 116 : 114);
        const dw = ai.w || (isAtk ? 196 : 122);
        const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
        const s = Math.min(dw / nw, dh / nh);
        const anchorOffset = ai.isEnemy ? -dw * 0.5 : -dw * 0.45;
        ctx.drawImage(img, anchorOffset + (dw - nw * s) * 0.5, (ai.isEnemy ? 8 : 6) - nh * s, nw * s, nh * s);
      } else { ctx.fillStyle = ai.color; ctx.beginPath(); ctx.ellipse(0, -48, 20, 44, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // 5. Crescent Slash Arcs (multi-hue crescent + bright white core edge + additive glow)
    for (let i = 0; i < slashes.length; i++) {
      const sl = slashes[i];
      const sx = toSX(sl.x);
      if (sx < -240 || sx > vw + 240) continue;
      const sweepP = clamp(sl.ageMs / sl.impactMs, 0, 1);
      const fadeP = sl.ageMs <= sl.impactMs ? 0 : clamp((sl.ageMs - sl.impactMs) / Math.max(20, sl.durationMs - sl.impactMs), 0, 1);
      const headDeg = lerp(sl.fromDeg, sl.toDeg, 1 - Math.pow(1 - sweepP, 1.85));
      const tailLag = (sl.toDeg - sl.fromDeg) * sl.trail;
      const rawTailDeg = sl.ageMs <= sl.impactMs ? headDeg - tailLag * sweepP : lerp(sl.toDeg - tailLag, sl.toDeg, Math.pow(fadeP, 1.15));
      const aStart = degToRad(rawTailDeg), aEnd = degToRad(headDeg);
      const w = sl.width * (sl.ageMs <= sl.impactMs ? 0.74 + sweepP * 0.34 : Math.max(0, 1 - fadeP));
      const alpha = (1 - fadeP * 0.92) * 0.96;
      ctx.save();
      ctx.translate(sx, toSY(sl.x, sl.y));
      ctx.scale(sl.facing, 1);
      ctx.globalCompositeOperation = 'lighter';
      if (sl.ramp.length >= 4) drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 1.38, sl.squash, sl.ramp[3], alpha * 0.42);
      if (sl.ramp.length >= 3) drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 1.08, sl.squash, sl.ramp[2], alpha * 0.65);
      if (sl.ramp.length >= 2) drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 0.72, sl.squash, sl.ramp[1], alpha * 0.88);
      drawCrescentArc(ctx, sl.radius, aStart, aEnd, w * 0.34, sl.squash, '#ffffff', alpha);
      ctx.globalCompositeOperation = 'source-over';
      if (rpgSlashImg) {
        ctx.save(); ctx.globalAlpha = Math.min(1, alpha * 0.85);
        ctx.rotate((headDeg * Math.PI) / 180 * 0.25);
        const sSz = sl.radius * 2.25;
        ctx.drawImage(rpgSlashImg, -sSz * 0.42, -sSz * 0.54, sSz, sSz);
        ctx.restore();
      }
      if (traceImg && sweepP > 0.35 && fadeP < 0.75) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * 0.46;
        ctx.drawImage(traceImg, Math.cos(aEnd) * sl.radius - 32, Math.sin(aEnd) * sl.radius * sl.squash - 32, 64, 64);
      }
      ctx.restore();
    }

    // 6. Soft Smoke Puffs (drawn before additive bright core so explosions stay vivid)
    drawSmoke(ctx, smoke, toSX, toSY, vw);

    // 7. Dust Puffs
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

    // 8. Star-burst Hit Flashes & Pure White Core Orbs (additive)
    for (let i = 0; i < flashes.length; i++) {
      const fl = flashes[i];
      const t = clamp(fl.ageMs / fl.lifeMs, 0, 1);
      const sx = toSX(fl.x);
      if (sx < -220 || sx > vw + 220) continue;
      const sy = toSY(fl.x, fl.y);
      const scale = fl.isCoreOrb ? lerp(1.0, 1.38, t) : Math.max(0, 1 - t * 0.86);
      const alpha = (reducedMotion ? 0.65 : 1.0) * (1 - t);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (lightImg) {
        const gR = (fl.radius + fl.rayLength * 0.65) * (0.88 + t * 0.35);
        ctx.globalAlpha = alpha * 0.72;
        ctx.drawImage(lightImg, sx - gR, sy - gR, gR * 2, gR * 2);
      }
      if (fl.isCoreOrb) {
        const outerG = ctx.createRadialGradient(sx, sy, 2, sx, sy, fl.radius * scale * 1.45);
        outerG.addColorStop(0, '#ffffff');
        outerG.addColorStop(0.45, fl.ramp[1] || fl.ramp[0]);
        outerG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha * 0.92; ctx.fillStyle = outerG;
        ctx.beginPath(); ctx.arc(sx, sy, fl.radius * scale * 1.45, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = Math.min(1, alpha * 1.15); ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(sx, sy, fl.radius * scale * 0.72, 0, Math.PI * 2); ctx.fill();
      }
      drawStarBurst(ctx, sx, sy, fl.radius * scale, fl.rays, fl.rayLength * scale, fl.rotation, fl.ramp[1] || fl.ramp[0], alpha * 0.76);
      drawStarBurst(ctx, sx, sy, fl.radius * 0.56 * scale, fl.rays, fl.rayLength * 0.62 * scale, fl.rotation + Math.PI / fl.rays, '#ffffff', alpha);
      ctx.restore();
    }

    // 9. Additive White-Core Sparks (gravity + friction streaks)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const t = clamp(s.ageMs / s.lifeMs, 0, 1);
      const sx = toSX(s.x);
      if (sx < -60 || sx > vw + 60) continue;
      const sy = toSY(s.x, s.y);
      const spd = Math.hypot(s.vx, s.vy) || 1;
      const len = s.length * (1 - t * 0.62);
      const tx = sx - (s.vx / spd) * len, ty = sy - (-s.vy / spd) * len;
      ctx.strokeStyle = sampleRamp(s.ramp, Math.min(0.95, 0.25 + t * 0.75));
      ctx.lineWidth = Math.max(1.4, s.width * 1.5 * (1 - t * 0.5));
      ctx.globalAlpha = (1 - t * 0.85) * 0.82;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(0.8, s.width * 0.58 * (1 - t * 0.55));
      ctx.globalAlpha = 1 - t * 0.88;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lerp(sx, tx, 0.68), lerp(sy, ty, 0.68)); ctx.stroke();
    }
    ctx.restore();

    // 10. Phase 3 Drifting Ash / Ember Motes
    drawAsh(ctx, ash, toSX, toSY, vw, elapsed);

    // 11. Sprite Petal Bursts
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

    // 12. Parabolic Floating Combat Numbers (1.5x gold-to-crimson crits with pop scale)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < texts.length; i++) {
      const ft = texts[i];
      const t = clamp(ft.ageMs / ft.lifeMs, 0, 1);
      const pop = ft.isCrit && t < 0.16 && !reducedMotion ? lerp(1.48, 1.0, t / 0.16) : 1.0;
      const fontSize = Math.round(ft.size * pop);
      ctx.globalAlpha = t < 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);
      ctx.font = `${ft.isCrit ? '900' : '700'} ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.lineWidth = ft.isCrit ? 5.6 : 3.6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ft.isCrit ? 'rgba(38, 10, 18, 0.94)' : 'rgba(26, 20, 28, 0.84)';
      const sx = toSX(ft.x), sy = toSY(ft.x, ft.y);
      ctx.strokeText(ft.text, sx, sy);
      if (ft.isCrit) {
        const g = ctx.createLinearGradient(0, sy - fontSize * 0.55, 0, sy + fontSize * 0.55);
        g.addColorStop(0, '#fff7a8');
        g.addColorStop(0.52, '#ffe169');
        g.addColorStop(1, '#e63946');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = ft.color;
      }
      ctx.fillText(ft.text, sx, sy);
    }
    ctx.restore();
  }

  function clear() {
    slashes.length = sparks.length = rings.length = flashes.length = 0;
    dust.length = smoke.length = pillars.length = afterimages.length = 0;
    petals.length = texts.length = telegraphs.length = hitWaves.length = 0;
    charges.length = scorches.length = ash.length = 0;
  }

  return {
    spawnSlash, spawnSparks, spawnRing, spawnFlash, spawnDust, spawnSmoke,
    spawnPillar, spawnAfterimage, spawnPetalBurst, spawnFloatingText,
    spawnTelegraph, spawnHitWave, spawnCharge, spawnScorch, spawnAsh,
    spawnExplosion, spawnDeathBurst, update, drawWorldFx, clear,
  };
}
