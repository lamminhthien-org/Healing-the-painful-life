/* =========================================================================
 * enemyMotion.js — Unified spring-physics & procedural 2D animation rig
 * for RPG creeps and bosses ("Hồi Âm Con Đường").
 *
 * Single source of truth for visual transforms (no double-breathing between
 * AI and spriteDrawer!):
 *   - springScaleX / springScaleY : damped harmonic squash & stretch impulse
 *   - visualOffsetX / visualOffsetY : local bob, hop, recoil, shake (hitbox-safe)
 *   - visualShearX : feet-anchored dynamic skew (leans, coils, jiggle, stagger)
 *   - tiltAngle : rotation (waddle, stomp rock, bank, slump, collapse)
 *   - facingScale : smooth 2.5D card-flip when changing horizontal facing
 *   - renderScaleX / renderScaleY : composed final scale read by spriteDrawer
 * ========================================================================= */

import { clamp, lerp } from '../world/terrainMath.js';

export const FLYING_BOSS_IDS = new Set(['stormSovereign', 'lanternDragon', 'cloudMonarch']);

export function ensureMotionState(entity) {
  if (!entity) return;
  if (entity.randomOffset === undefined) entity.randomOffset = Math.random() * Math.PI * 2;
  if (entity.animRate === undefined) entity.animRate = 0.88 + Math.random() * 0.28;
  if (entity.animTime === undefined) entity.animTime = entity.randomOffset * 0.7;
  if (entity.springScaleX === undefined) entity.springScaleX = 1;
  if (entity.springScaleY === undefined) entity.springScaleY = 1;
  if (entity.springVelX === undefined) entity.springVelX = 0;
  if (entity.springVelY === undefined) entity.springVelY = 0;
  if (entity.lastExtScaleX === undefined) entity.lastExtScaleX = entity.scaleX ?? 1;
  if (entity.lastExtScaleY === undefined) entity.lastExtScaleY = entity.scaleY ?? 1;
  if (entity.visualOffsetX === undefined) entity.visualOffsetX = 0;
  if (entity.visualOffsetY === undefined) entity.visualOffsetY = 0;
  if (entity.visualShearX === undefined) entity.visualShearX = 0;
  if (entity.tiltAngle === undefined) entity.tiltAngle = 0;
  if (entity.facingScale === undefined) entity.facingScale = entity.facing === 1 ? -1 : 1;
  if (entity.renderScaleX === undefined) entity.renderScaleX = 1;
  if (entity.renderScaleY === undefined) entity.renderScaleY = 1;
  if (entity.recoilKick === undefined) entity.recoilKick = 0;
  if (entity.hitShake === undefined) entity.hitShake = 0;
  if (entity.deathProgress === undefined) entity.deathProgress = 0;
}

/**
 * Push a juicy squash/stretch impulse onto the spring rig.
 * Also syncs entity.scaleX/scaleY so legacy callers stay consistent.
 */
export function addSquashImpulse(entity, sx, sy, vx = 0, vy = 0) {
  if (!entity) return;
  ensureMotionState(entity);
  entity.springScaleX = clamp(sx, 0.35, 1.8);
  entity.springScaleY = clamp(sy, 0.35, 1.8);
  entity.springVelX += vx;
  entity.springVelY += vy;
  entity.scaleX = entity.lastExtScaleX = entity.springScaleX;
  entity.scaleY = entity.lastExtScaleY = entity.springScaleY;
}

/**
 * Absorb external writes (e.g. damageTarget setting target.scaleX = 0.82)
 * into our damped harmonic spring so hits visibly ring out instead of
 * being overwritten by breathing on the very next tick.
 */
function stepScaleSpring(entity, dt, stiffness = 175, damping = 13) {
  const extX = entity.scaleX ?? 1;
  const extY = entity.scaleY ?? 1;
  if (Math.abs(extX - entity.lastExtScaleX) > 0.015 || Math.abs(extY - entity.lastExtScaleY) > 0.015) {
    entity.springScaleX = clamp(extX, 0.38, 1.75);
    entity.springScaleY = clamp(extY, 0.38, 1.75);
    entity.springVelX = 0;
    entity.springVelY = 0;
    if (extX < 0.94 && extY > 1.06) {
      entity.hitShake = Math.max(entity.hitShake || 0, 1.0);
    }
  }

  const ax = (1 - entity.springScaleX) * stiffness - entity.springVelX * damping;
  const ay = (1 - entity.springScaleY) * stiffness - entity.springVelY * damping;
  entity.springVelX += ax * dt;
  entity.springVelY += ay * dt;
  entity.springScaleX = clamp(entity.springScaleX + entity.springVelX * dt, 0.42, 1.65);
  entity.springScaleY = clamp(entity.springScaleY + entity.springVelY * dt, 0.42, 1.65);

  entity.scaleX = entity.lastExtScaleX = entity.springScaleX;
  entity.scaleY = entity.lastExtScaleY = entity.springScaleY;
}

function stepTurnAndDecay(entity, dt, turnRate = 16) {
  // Base RPG monster/boss sprites face LEFT by default -> facing 1 flips to -1.
  const targetFace = entity.facing === 1 ? -1 : 1;
  entity.facingScale = lerp(entity.facingScale, targetFace, Math.min(1, dt * turnRate));
  // Avoid exact zero collapse so silhouettes stay readable mid-flip
  if (Math.abs(entity.facingScale) < 0.14) {
    entity.facingScale = targetFace * 0.14;
  }
  entity.recoilKick = lerp(entity.recoilKick || 0, 0, Math.min(1, dt * 11));
  entity.hitShake = Math.max(0, (entity.hitShake || 0) - dt * 4.8);
}

/**
 * Compute smooth, distinct procedural animation for each creep archetype.
 */
export function applyCreepMotion(e, dt, fx) {
  ensureMotionState(e);
  e.animTime += dt * e.animRate;
  const t = e.animTime;
  const off = e.randomOffset;
  const speed = Math.abs(e.vx || 0);
  const fDir = e.facing === 1 ? 1 : -1;

  stepScaleSpring(e, dt, e.ai === 'hopper' ? 195 : 165, e.ai === 'hopper' ? 11.5 : 13.5);
  stepTurnAndDecay(e, dt, e.ai === 'brute' ? 11 : 16);

  // Hitshake jitter (screen-safe horizontal vibration on impact)
  const shakeX = e.hitShake > 0.02 ? Math.sin(t * 68) * e.hitShake * 6.5 : 0;

  let baseSX = 1;
  let baseSY = 1;
  let targetOffX = e.recoilKick + shakeX;
  let targetOffY = 0;
  let targetShear = 0;
  let targetTilt = 0;

  const isHurt = (e.hurtTimer || 0) > 0;
  const isTele = e.state === 'telegraph';
  const isAtk = e.state === 'attack';
  const isAlert = e.state === 'alert';
  const isRecover = e.state === 'recover';

  if (e.isFlying) {
    const isLantern = e.typeId === 'lanternSpirit';
    const isSwoopActive = e.swoopSting && (e.swoopPhase === 'dive' || e.swoopPhase === 'pullup' || isTele);
    const bobFreq = isLantern ? 2.4 : 4.1;
    const hoverAmp = isLantern ? 18 : 13;
    const flutter = isLantern ? 0 : Math.sin(t * 19 + off) * 0.045;
    if (!isSwoopActive) {
      e.y = lerp(e.y, e.baseY + Math.sin(t * bobFreq + off) * hoverAmp + Math.sin(t * bobFreq * 0.5 + off) * 5, Math.min(1, dt * 6));
    }
    targetOffX += isSwoopActive ? 0 : Math.sin(t * (isLantern ? 1.45 : 2.35) + off) * (isLantern ? 14 : 7);
    targetOffY += isSwoopActive ? 0 : Math.sin(t * (isLantern ? 4.8 : 15.5) + off) * (isLantern ? 3 : 3.5);
    targetTilt = clamp((e.vx || 0) / 220, -1, 1) * 0.24 + Math.sin(t * 2.2 + off) * 0.05;
    targetShear = clamp((e.vx || 0) / 360, -0.14, 0.14);
    baseSX = 1 + Math.sin(t * 3.4 + off) * 0.055 + flutter;
    baseSY = 1 - Math.sin(t * 3.4 + off) * 0.06 - flutter * 0.8;

    if (isTele) {
      const pulse = Math.sin(t * 28) * 0.06;
      baseSX = 1.14 + pulse;
      baseSY = 0.88 - pulse;
      targetTilt = -0.32 * fDir;
      targetOffX += -fDir * 10;
    } else if (isAtk && e.swoopPhase === 'dive') {
      // Aggressive nose-down swoop sting pitch aligned with dive!
      baseSX = 1.16;
      baseSY = 0.84;
      targetTilt = clamp(Math.atan2(-(e.vy || -260), Math.abs(e.vx || 240)) * fDir * 0.72, -0.68, 0.68);
      targetShear = 0.18 * fDir;
    } else if (isAtk && e.swoopPhase === 'pullup') {
      baseSX = 0.94;
      baseSY = 1.08;
      targetTilt = -0.28 * fDir;
    } else if (isAtk) {
      baseSX = 0.92;
      baseSY = 1.1;
      targetTilt = 0.2 * fDir;
    } else if (isHurt) {
      targetTilt = -0.26 * fDir;
      targetShear = -0.16 * fDir;
    }
    if (isLantern && Math.random() < dt * (e.swoopPhase === 'dive' ? 9 : 2.6)) {
      fx?.spawnAsh?.({ x: e.x + (Math.random() - 0.5) * 28, y: e.y + 18, count: 1, spread: 14, lifeMs: 950, color: '#ffcf78' });
    }
  } else if (e.ai === 'hopper') {
    // Slimes: bouncy living jelly both on ground and airborne
    const breath = Math.sin(t * 3.8 + off);
    const jiggle = Math.sin(t * 5.2 + off) * (speed > 20 ? 0.06 : 0.045);
    if (!e.grounded) {
      const stretch = clamp((e.vy || 0) / 280, -0.18, 0.24);
      baseSX = 1 - stretch * 0.55;
      baseSY = 1 + stretch * 0.85;
      targetTilt = clamp((e.vx || 0) / 280, -0.24, 0.24);
      targetShear = clamp((e.vx || 0) / 360, -0.18, 0.18);
    } else {
      const hopBob = speed > 18 ? Math.abs(Math.sin(t * 8.5 + off)) * 5.5 : 0;
      targetOffY = hopBob;
      baseSX = 1 + breath * 0.075;
      baseSY = 1 - breath * 0.08;
      targetShear = jiggle + clamp((e.vx || 0) / 420, -0.12, 0.12);
      targetTilt = Math.sin(t * 2.8 + off) * 0.035;
    }
    if (isTele) {
      const vib = Math.sin(t * 36) * 0.06;
      baseSX = 1.24 + vib;
      baseSY = 0.76 - vib;
      targetOffX += -fDir * 6 + Math.sin(t * 48) * 3;
      targetShear = -0.16 * fDir;
    } else if (isAlert) {
      baseSX = 0.84;
      baseSY = 1.2;
      targetShear = 0.08 * fDir;
    } else if (isHurt) {
      targetShear = -0.22 * fDir;
      targetTilt = -0.18 * fDir;
    }
  } else if (e.ai === 'brute') {
    // Heavy inching/stomping stride (snails, treants, jade guardians)
    const breath = Math.sin(t * 2.2 + off);
    if (speed > 14 && e.grounded) {
      e.stridePhase = (e.stridePhase || 0) + (speed * dt) / 42;
      const cycle = e.stridePhase * Math.PI * 2;
      const inch = Math.sin(cycle);
      baseSX = 1 + inch * 0.095;
      baseSY = 1 - inch * 0.075;
      targetOffY = Math.abs(Math.cos(cycle)) * 4.5;
      targetTilt = Math.sin(cycle) * 0.085;
      targetShear = inch * 0.09 * fDir;
      e.stepDustTimer = (e.stepDustTimer || 0) - dt;
      if (e.stepDustTimer <= 0) {
        e.stepDustTimer = 0.34;
        fx?.spawnDust?.({ x: e.x - fDir * 14, y: 2, count: 2, spread: 24, rise: 13, lifeMs: 320, color: '#dfd0b8' });
      }
    } else {
      baseSX = 1 + breath * 0.055;
      baseSY = 1 - breath * 0.05;
      targetShear = Math.sin(t * 1.4 + off) * 0.03;
      targetTilt = Math.sin(t * 1.6 + off) * 0.025;
    }
    if (isTele) {
      const tremble = Math.sin(t * 30) * 0.04;
      baseSX = 1.12 + tremble;
      baseSY = 0.9 - tremble;
      targetShear = -0.18 * fDir;
      targetTilt = -0.1 * fDir;
      targetOffX += -fDir * 8;
    } else if (isAtk) {
      baseSX = 1.08;
      baseSY = 0.94;
      targetShear = 0.2 * fDir;
      targetTilt = 0.1 * fDir;
    } else if (isHurt) {
      targetShear = -0.18 * fDir;
      targetTilt = -0.12 * fDir;
    }
  } else if (e.ai === 'charger') {
    // Beetles: brisk skittering wobble + ferocious low charge
    const breath = Math.sin(t * 3.6 + off);
    if (speed > 20 && e.grounded) {
      e.stridePhase = (e.stridePhase || 0) + (speed * dt) / 36;
      const cycle = e.stridePhase * Math.PI * 2;
      const isCharging = isAtk;
      targetOffY = Math.abs(Math.sin(cycle)) * (isCharging ? 7.5 : 4.2);
      targetTilt = Math.sin(cycle) * (isCharging ? 0.11 : 0.075);
      targetShear = (isCharging ? 0.24 : 0.09) * fDir;
      baseSX = isCharging ? 1.14 : 1 + Math.sin(cycle * 2) * 0.05;
      baseSY = isCharging ? 0.86 : 1 - Math.sin(cycle * 2) * 0.05;
      e.stepDustTimer = (e.stepDustTimer || 0) - dt;
      if (e.stepDustTimer <= 0) {
        e.stepDustTimer = isCharging ? 0.07 : 0.24;
        fx?.spawnDust?.({ x: e.x - fDir * 22, y: 2, count: isCharging ? 4 : 2, spread: 28, rise: 15, lifeMs: 300, color: '#e6d3b2' });
      }
      if (isCharging) {
        e.afterimageTimer = (e.afterimageTimer || 0) - dt;
        if (e.afterimageTimer <= 0) {
          e.afterimageTimer = 0.075;
          fx?.spawnAfterimage?.({
            x: e.x, y: e.y, facing: e.facing, isEnemy: true,
            w: e.w, h: e.h, scaleX: e.renderScaleX, scaleY: e.renderScaleY,
            lifeMs: 200, color: e.auraColor || '#ffae66', src: e.sprite,
          });
        }
      }
    } else {
      baseSX = 1 + breath * 0.045;
      baseSY = 1 - breath * 0.045;
      targetShear = Math.sin(t * 2.1 + off) * 0.028;
    }
    if (isTele) {
      // Digging-in crouch kicking dust behind
      const vib = Math.sin(t * 42) * 3.5;
      baseSX = 1.2;
      baseSY = 0.78;
      targetShear = -0.2 * fDir;
      targetOffX += -fDir * 10 + vib;
      e.stepDustTimer = (e.stepDustTimer || 0) - dt;
      if (e.stepDustTimer <= 0) {
        e.stepDustTimer = 0.12;
        fx?.spawnDust?.({ x: e.x - fDir * 24, y: 2, count: 2, spread: 20, rise: 16, lifeMs: 240, color: '#e4cca0' });
      }
    } else if (isRecover) {
      targetShear = 0.15 * fDir;
      targetTilt = 0.08 * fDir;
    } else if (isHurt) {
      targetShear = -0.2 * fDir;
      targetTilt = -0.15 * fDir;
    }
  } else {
    // Turrets (thorn imps, cactus raiders, autumn shades): lively swaying spirits
    const sway = Math.sin(t * 2.9 + off);
    const breath = Math.sin(t * 3.4 + off);
    baseSX = 1 + breath * 0.06;
    baseSY = 1 - breath * 0.065;
    targetShear = sway * 0.095 + clamp((e.vx || 0) / 360, -0.12, 0.12);
    targetOffY = speed > 15 ? Math.abs(Math.sin(t * 9 + off)) * 6 : Math.abs(sway) * 2.5;
    targetTilt = sway * 0.06;
    if (isTele) {
      const pulse = Math.sin(t * 32) * 0.06;
      baseSX = 1.16 + pulse;
      baseSY = 0.84 - pulse;
      targetShear = -0.2 * fDir;
      targetOffX += -fDir * 7;
    } else if (isAtk) {
      targetShear = 0.22 * fDir;
      baseSX = 0.9;
      baseSY = 1.12;
    } else if (isHurt) {
      targetShear = -0.22 * fDir;
      targetTilt = -0.14 * fDir;
    }
  }

  e.visualOffsetX = lerp(e.visualOffsetX, targetOffX, Math.min(1, dt * 16));
  e.visualOffsetY = lerp(e.visualOffsetY, targetOffY, Math.min(1, dt * 14));
  e.visualShearX = lerp(e.visualShearX, targetShear, Math.min(1, dt * 13));
  e.tiltAngle = lerp(e.tiltAngle, targetTilt, Math.min(1, dt * 11));
  e.renderScaleX = baseSX * e.springScaleX;
  e.renderScaleY = baseSY * e.springScaleY;
}

/**
 * Compute smooth, expressive animation for creeps dying before splice.
 */
export function applyCreepDeathMotion(e, dt) {
  ensureMotionState(e);
  e.deathTimer = (e.deathTimer || 0) + dt;
  const p = clamp(e.deathTimer / 0.4, 0, 1);
  e.deathProgress = p;
  e.opacity = Math.max(0, 1 - Math.pow(p, 1.4));
  const fDir = e.facing === 1 ? 1 : -1;
  // Quick upward hop then flatten-vanish
  const arc = Math.sin(p * Math.PI) * 26;
  e.visualOffsetY = arc;
  e.visualOffsetX = -fDir * p * 22;
  e.tiltAngle = -fDir * p * 0.55;
  e.visualShearX = -fDir * p * 0.28;
  e.renderScaleX = lerp(1.12, 1.32, p);
  e.renderScaleY = lerp(0.92, 0.24, p);
}

/**
 * Compute heavy ground-boss stomp/roar/pattern choreography vs serpentine
 * flying-dragon glide/swoop choreography. Zero statue freezing!
 */
export function applyBossMotion(boss, dt, fx, engine) {
  ensureMotionState(boss);
  const isP2 = boss.phase === 2;
  const isDragon = Boolean(boss.isFlyingBoss || FLYING_BOSS_IDS.has(boss.bossId));
  boss.animTime += dt * (isP2 ? 1.24 : 1.0);
  const t = boss.animTime;
  const off = boss.randomOffset;
  const fDir = boss.facing === 1 ? 1 : -1;
  const speed = Math.abs(boss.vx || 0);

  stepScaleSpring(boss, dt, isDragon ? 155 : 135, isDragon ? 12 : 11);
  stepTurnAndDecay(boss, dt, isDragon ? 9 : 8);

  const shakeX = boss.hitShake > 0.02 ? Math.sin(t * 62) * boss.hitShake * 7.5 : 0;

  let baseSX = 1;
  let baseSY = 1;
  let targetOffX = boss.recoilKick + shakeX;
  let targetOffY = 0;
  let targetShear = 0;
  let targetTilt = 0;

  const breathRate = boss.recovering ? 1.65 : isP2 ? 3.2 : 2.15;
  const breathAmp = boss.recovering ? 0.068 : isP2 ? 0.062 : 0.048;
  const breath = Math.sin(t * breathRate + off);

  if (boss.dead) {
    const p = clamp((boss.deathTimer || 0) / 1.15, 0, 1);
    boss.deathProgress = p;
    boss.opacity = Math.max(0, 1 - Math.pow(p, 1.8));
    boss.visualOffsetX = Math.sin(t * 48) * (1 - p) * 10 - fDir * p * 26;
    boss.visualOffsetY = -p * 24;
    boss.tiltAngle = -fDir * p * 0.42;
    boss.visualShearX = -fDir * p * 0.25;
    boss.renderScaleX = lerp(1.0, 1.16, p);
    boss.renderScaleY = lerp(1.0, 0.48, p);
    return;
  }

  // Dragon hovering offset vs grounded boss firmly planted feet
  if (isDragon) {
    const hoverAmp = isP2 ? 24 : 18;
    const hoverSpeed = isP2 ? 3.1 : 2.3;
    targetOffY = Math.sin(t * hoverSpeed + off) * hoverAmp + Math.sin(t * 1.15 + off) * 7;
    targetOffX += Math.cos(t * hoverSpeed * 0.5 + off) * 14;
    // Wingbeat-like subtle rhythmic swell
    const flap = Math.sin(t * (isP2 ? 6.4 : 4.8) + off);
    baseSX = 1 + flap * 0.055;
    baseSY = 1 - flap * 0.068;
    targetTilt = clamp((boss.vx || 0) / 480, -0.22, 0.22) + Math.sin(t * 2.1 + off) * 0.065;
    targetShear = clamp((boss.vx || 0) / 680, -0.14, 0.14);
  } else {
    // Grounded colossal boss: feet stay planted, torso heaves dramatically
    baseSX = 1 + breath * breathAmp;
    baseSY = 1 - breath * breathAmp * 1.15;
    targetShear = Math.sin(t * (isP2 ? 2.2 : 1.45) + off) * (boss.recovering ? 0.055 : 0.04);
    targetTilt = Math.sin(t * (isP2 ? 2.0 : 1.35) + off) * (boss.recovering ? 0.045 : 0.025);

    if (speed > 24 && boss.grounded && boss.state !== 'telegraph') {
      const cycle = (boss.stridePhase || 0) * Math.PI * 1.65;
      const stompLift = Math.abs(Math.sin(cycle)) * (speed > 320 ? 15 : 10);
      targetOffY = stompLift;
      targetTilt = Math.sin(cycle) * (speed > 320 ? 0.1 : 0.075);
      targetShear = Math.sin(cycle) * 0.06 + clamp((boss.vx || 0) / 760, -0.16, 0.16);
      boss.stepDustTimer = (boss.stepDustTimer || 0) - dt;
      if (boss.stepDustTimer <= 0) {
        boss.stepDustTimer = speed > 320 ? 0.11 : 0.36;
        fx?.spawnDust?.({ x: boss.x - fDir * 24, y: 3, count: speed > 320 ? 5 : 4, spread: 48, rise: 20, lifeMs: 380, color: '#dfd0b8' });
        if (speed <= 320) engine?.addScreenShake?.(1.6, 0, -0.5);
      }
    }
  }

  // State-specific choreography overrides so every move reads unmistakably
  if (boss.state === 'intro') {
    const p = clamp(boss.introProgress ?? 0, 0, 1);
    if (p < 0.3) {
      // Dramatic drop / swoop landing
      const lp = p / 0.3;
      targetOffY += (1 - lp * lp) * (isDragon ? 140 : 165);
      baseSX = lerp(0.86, 1.24, lp);
      baseSY = lerp(1.22, 0.78, lp);
    } else if (p < 0.55) {
      // Deep coil-crouch gathering roar
      const cp = (p - 0.3) / 0.25;
      baseSX = lerp(1.24, 1.18, cp);
      baseSY = lerp(0.78, 0.82, cp);
      targetShear = -0.12 * fDir * cp;
    } else {
      // Towering roaring stretch + vibrate!
      const rp = (p - 0.55) / 0.45;
      const roarPulse = Math.sin(rp * Math.PI);
      baseSX = 1 - roarPulse * 0.12;
      baseSY = 1 + roarPulse * 0.2;
      targetOffX += Math.sin(t * 58) * roarPulse * 7;
      targetShear = -0.09 * fDir * roarPulse;
    }
  } else if ((boss.phaseTransitionTimer || 0) > 0) {
    // Invulnerable Phase 2 power-up: levitate, vibrate violently, pulse outward!
    const p = clamp(1 - boss.phaseTransitionTimer / 1.5, 0, 1);
    const lift = Math.sin(p * Math.PI) * 58;
    const pulse = Math.sin(t * 24) * 0.12;
    targetOffY += lift;
    targetOffX += Math.sin(t * 68) * 9 * (1 - p * 0.3);
    baseSX = 1 + pulse;
    baseSY = 1 - pulse * 0.85;
    targetTilt = Math.sin(t * 18) * 0.1;
  } else if (boss.state === 'staggered') {
    // Dizzy swaying + heavy panting slump
    const wobble = Math.sin(t * 5.8);
    targetShear = wobble * 0.18 + 0.08 * fDir;
    targetTilt = wobble * 0.13 + 0.06 * fDir;
    targetOffY += -6 + Math.abs(Math.sin(t * 3.1)) * 5;
    baseSX = 1.1 + Math.sin(t * 3.2) * 0.06;
    baseSY = 0.88 - Math.sin(t * 3.2) * 0.06;
  } else if (boss.state === 'telegraph') {
    const p = clamp(1 - (boss.telegraphTimer || 0) / Math.max(0.05, boss.telegraphDuration || 0.7), 0, 1);
    const vib = Math.sin(t * (32 + p * 26)) * (2.5 + p * 4.5);
    const pat = boss.attackPattern;
    if (pat === 'slam' || pat === 'leap') {
      baseSX = lerp(1.04, 1.28, p);
      baseSY = lerp(0.96, 0.74, p);
      targetOffX += vib;
      targetShear = -0.1 * fDir * p;
      targetTilt = -0.06 * fDir * p;
    } else if (pat === 'charge') {
      baseSX = lerp(1.0, 1.18, p);
      baseSY = lerp(1.0, 0.84, p);
      targetOffX += -fDir * p * 22 + vib;
      targetShear = -0.22 * fDir * p;
      targetTilt = -0.12 * fDir * p;
      boss.stepDustTimer = (boss.stepDustTimer || 0) - dt;
      if (boss.stepDustTimer <= 0) {
        boss.stepDustTimer = 0.11;
        fx?.spawnDust?.({ x: boss.x - fDir * 36, y: 3, count: 3, spread: 34, rise: 18, lifeMs: 280, color: '#e6d3b2' });
      }
    } else if (pat === 'barrage' || pat === 'meteor') {
      const swell = 1 + Math.sin(t * 26) * 0.05;
      baseSX = (1 - p * 0.08) * swell;
      baseSY = (1 + p * 0.18) / swell;
      targetOffY += p * (isDragon ? 28 : 16);
      targetShear = -0.16 * fDir * p;
      targetOffX += vib * 0.7;
    } else if (pat === 'summon') {
      targetOffY += p * 18 + Math.sin(t * 14) * 6;
      targetShear = Math.sin(t * 11) * 0.14;
      baseSX = 1 + Math.sin(t * 18) * 0.08;
      baseSY = 1 - Math.sin(t * 18) * 0.06;
    } else if (pat === 'teleport') {
      // Narrow vertical warp squeeze before vanish
      baseSX = lerp(1.0, 0.34, p);
      baseSY = lerp(1.0, 1.48, p);
      boss.opacity = lerp(1.0, 0.25, p);
    }
  } else if (boss.state === 'attack') {
    const pat = boss.attackPattern;
    if (pat === 'charge') {
      baseSX = 1.18;
      baseSY = 0.86;
      targetShear = 0.28 * fDir;
      targetTilt = 0.16 * fDir;
    } else if ((pat === 'slam' || pat === 'leap') && !boss.grounded) {
      const vyStretch = clamp((boss.vy || 0) / 520, -0.22, 0.28);
      baseSX = 1 - Math.abs(vyStretch) * 0.45;
      baseSY = 1 + Math.abs(vyStretch) * 0.7;
      targetTilt = clamp((boss.vx || 0) / 480, -0.24, 0.24) * (boss.vy < 0 ? -0.6 : 1);
      targetShear = clamp((boss.vx || 0) / 700, -0.2, 0.2);
    } else if (pat === 'barrage') {
      targetShear = -0.12 * fDir;
    } else if (pat === 'meteor') {
      targetOffY += isDragon ? 26 : 18 + Math.sin(t * 8) * 8;
      targetShear = Math.sin(t * 6.2) * 0.12;
    } else if (pat === 'teleport') {
      if (boss.teleported) {
        const tp = clamp((boss.patternTimer - 0.16) / 0.24, 0, 1);
        baseSX = lerp(0.38, 1.0, tp);
        baseSY = lerp(1.42, 1.0, tp);
        boss.opacity = lerp(0.35, 1.0, tp);
      } else {
        baseSX = 0.25;
        baseSY = 1.5;
      }
    }
  } else if (boss.state === 'recover' && boss.recovering) {
    // Exhausted heavy panting slump (clearly alive & vulnerable!)
    targetShear = 0.14 * fDir + Math.sin(t * 2.2) * 0.05;
    targetTilt = 0.095 * fDir;
    baseSX = 1.08 + breath * 0.055;
    baseSY = 0.9 - breath * 0.055;
  }

  // Smooth opacity back to 1 whenever not mid-teleport
  if (boss.attackPattern !== 'teleport' && boss.opacity < 1) {
    boss.opacity = lerp(boss.opacity, 1, Math.min(1, dt * 10));
  }

  boss.visualOffsetX = lerp(boss.visualOffsetX, targetOffX, Math.min(1, dt * 14));
  boss.visualOffsetY = lerp(boss.visualOffsetY, targetOffY, Math.min(1, dt * 11));
  boss.visualShearX = lerp(boss.visualShearX, targetShear, Math.min(1, dt * 11));
  boss.tiltAngle = lerp(boss.tiltAngle, targetTilt, Math.min(1, dt * 9));
  boss.renderScaleX = baseSX * boss.springScaleX;
  boss.renderScaleY = baseSY * boss.springScaleY;
}
