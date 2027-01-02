/* ---------- Echoes of the Path: 5-State Living Creep FSM ---------- */
/* Coordinate convention: x horizontal, y >= 0 altitude ABOVE ground (+y UP). */
import { clamp, lerp } from '../world/terrainMath.js';
import { createProjectile, rollDamage } from './entities.js';
import { ensureMotionState, addSquashImpulse, applyCreepMotion, applyCreepDeathMotion } from './enemyMotion.js';

const SEP_DIST = 68;
const SEP_FORCE = 175;

function pickDeathRamp(e) {
  if (e.ai === 'flyer') return 'gold';
  if (e.ai === 'turret') return 'violet';
  if (e.ai === 'charger') return 'fire';
  if (e.ai === 'brute') return 'jade';
  return 'jade';
}

function computeSeparation(e, enemies) {
  let push = 0;
  for (let j = 0; j < enemies.length; j++) {
    const o = enemies[j];
    if (!o || o === e || o.dead) continue;
    const d = e.x - o.x;
    const absD = Math.abs(d);
    if (absD > 0.01 && absD < SEP_DIST) {
      const strength = (SEP_DIST - absD) / SEP_DIST;
      push += (d > 0 ? 1 : -1) * strength * SEP_FORCE;
    } else if (absD <= 0.01) {
      push += (e.id > o.id ? 1 : -1) * SEP_FORCE * 0.6;
    }
  }
  return clamp(push, -220, 220);
}

/**
 * Update all living & dying creeps using the 5-state FSM + spring motion:
 *   1. wander  -> patrol around homeX ±175px (hoppers bounce, turrets sway & hop!)
 *   2. alert   -> '!' icon (0.7s), surprised jump & spring stretch -> chase
 *   3. chase   -> move toward player with Separation & active repositioning
 *   4. telegraph & attack -> windup pose + telegraph -> lunge/charge/fire + recoil
 *   5. hurt & death -> spring hitshake, hop-tilt-flatten death burst
 */
export function updateCreeps(enemies, dt, engine, opts = {}) {
  const worldWidth = opts.worldWidth ?? 3400;
  const gravity = opts.gravity ?? 1420;
  const player = engine?.player;
  const fx = engine?.fx;
  const audio = engine?.audio;
  const diff = engine?.difficulty || {};
  const spdMult = diff.enemySpeedMult ?? 1;
  const teleMult = diff.telegraphMult ?? 1;
  const cdMult = diff.cooldownMult ?? 1;
  const projMult = diff.projSpeedMult ?? 1;
  if (!Array.isArray(enemies) || !player) return;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e) { enemies.splice(i, 1); continue; }

    ensureMotionState(e);
    if (e.wanderDuration === undefined) e.wanderDuration = 2 + Math.random() * 1.2;
    if (e.wanderPauseTimer === undefined) e.wanderPauseTimer = 0;
    if (e.repositionTimer === undefined) e.repositionTimer = 1.2 + Math.random() * 1.5;

    e.bobPhase = (e.bobPhase || 0) + dt * 3.1;
    e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt * 5);
    e.hurtFlash = Math.max(0, (e.hurtFlash || 0) - dt * 5);
    e.hurtTimer = Math.max(0, (e.hurtTimer || 0) - dt);
    e.alertIconTimer = Math.max(0, (e.alertIconTimer || 0) - dt);
    if ((e.hitFlashFrames || 0) > 0) e.hitFlashFrames = Math.max(0, e.hitFlashFrames - 1);

    // State 5b: Death hop-tilt-flatten animation + multi-layer particle burst
    if (e.dead) {
      if (!e.deathBurstDone) {
        e.deathBurstDone = true;
        fx?.spawnDeathBurst?.({
          x: e.x, y: e.y + (e.h || 56) * 0.45,
          color: e.auraColor || e.eyeColor || '#ffd088',
          ramp: pickDeathRamp(e), count: 16, isBoss: false,
        });
      }
      applyCreepDeathMotion(e, dt);
      if (e.deathTimer >= 0.4) enemies.splice(i, 1);
      continue;
    }

    const dx = player.x - e.x;
    const dist = Math.abs(dx);
    const dir = dx >= 0 ? 1 : -1;

    // State 5a: Hurt knockback
    if (e.hurtTimer > 0) {
      e.vx *= 0.88;
      e.telegraph = 0;
    } else {
      e.attackCooldown = Math.max(0, (e.attackCooldown || 0) - dt);
      e.stateTimer = (e.stateTimer || 0) - dt;
      const state = e.state === 'patrol' ? 'wander' : (e.state || 'wander');

      if (state === 'wander') {
        if (e.wanderPauseTimer > 0) {
          e.wanderPauseTimer -= dt;
          e.vx *= 0.8;
          if (e.wanderPauseTimer <= 0) {
            e.patrolDir = (e.patrolDir || 1) * -1;
            e.facing = e.patrolDir;
            e.wanderDuration = 2 + Math.random() * 1.4;
            e.stateTimer = e.wanderDuration;
          }
        } else {
          const speedRatio = e.ai === 'turret' ? 0.56 : e.ai === 'brute' ? 0.62 : 0.68;
          e.vx = (e.patrolDir || 1) * e.speed * speedRatio * spdMult;
          e.facing = e.patrolDir || 1;

          // Hoppers bounce cheerfully even while wandering
          if (e.ai === 'hopper' && e.grounded && (e.hopCooldown = (e.hopCooldown || 0) - dt) <= 0) {
            e.vy = 185 + Math.random() * 45;
            e.grounded = false;
            e.hopCooldown = 0.72 + Math.random() * 0.38;
            addSquashImpulse(e, 0.82, 1.22, 0.8, -1.2);
            fx?.spawnDust?.({ x: e.x, y: 2, count: 2, spread: 20, rise: 10, lifeMs: 220 });
          }

          if (Math.abs(e.x - e.homeX) > 175) {
            e.patrolDir = e.x > e.homeX ? -1 : 1;
            e.facing = e.patrolDir;
            e.wanderPauseTimer = 0.55 + Math.random() * 0.7;
          } else if (e.stateTimer <= 0) {
            e.wanderPauseTimer = 0.6 + Math.random() * 0.85;
          }
        }

        if (dist < e.aggroRange) {
          e.state = 'alert';
          e.stateTimer = clamp(0.28 * teleMult, 0.18, 0.34);
          e.alertIconTimer = 0.7;
          e.facing = dir;
          e.vx = 0;
          if (!e.isFlying && e.grounded) {
            e.vy = 215;
            e.grounded = false;
          }
          addSquashImpulse(e, 0.78, 1.28, 1.4, -2.0);
          audio?.playAlert?.();
        }
      } else if (state === 'alert') {
        e.facing = dir;
        e.vx *= 0.82;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.stateTimer = 0.32;
        }
      } else if (state === 'chase') {
        e.facing = dir;
        const sep = computeSeparation(e, enemies);
        if (e.ai === 'turret') {
          // Turrets stay alive: weave/reposition with occasional cheeky hops!
          e.repositionTimer -= dt;
          const tooClose = dist < 170;
          const tooFar = dist > e.attackRange * 0.86;
          let targetVx = sep * 0.65;
          if (tooClose) targetVx += -dir * e.speed * 0.92 * spdMult;
          else if (tooFar) targetVx += dir * e.speed * 0.85 * spdMult;
          else targetVx += Math.sin(e.animTime * 1.4 + e.randomOffset) * e.speed * 0.55;
          e.vx = lerp(e.vx, targetVx, Math.min(1, dt * 6));
          if (e.grounded && e.repositionTimer <= 0 && (tooClose || Math.random() < 0.45)) {
            e.vy = 230;
            e.grounded = false;
            e.repositionTimer = 1.6 + Math.random() * 1.3;
            addSquashImpulse(e, 0.84, 1.2);
            fx?.spawnDust?.({ x: e.x, y: 2, count: 3, spread: 24, rise: 12, lifeMs: 260 });
          }
        } else {
          const desired = dir * e.speed * spdMult + sep;
          e.vx = lerp(e.vx, desired, Math.min(1, dt * (e.ai === 'flyer' ? 6.2 : 5.4)));
        }

        if (e.ai === 'hopper' && e.grounded && e.stateTimer <= 0) {
          e.vy = 320 + Math.random() * 35;
          e.grounded = false;
          e.stateTimer = clamp((0.68 + Math.random() * 0.36) * cdMult, 0.46, 1.05);
          addSquashImpulse(e, 0.78, 1.28, 1.2, -1.8);
          fx?.spawnDust?.({ x: e.x, y: 2, count: 4, spread: 30, rise: 14, lifeMs: 280 });
        }

        if (dist <= e.attackRange && e.attackCooldown <= 0) {
          const teleDur = clamp((e.telegraphDuration || 0.44) * teleMult, 0.28, 0.58);
          e.state = 'telegraph';
          e.telegraphTimer = e.telegraph = teleDur;
          e.chargeDir = dir;
          e.attackHitDone = false;
          e.swoopPhase = null;
          e.swoopTargetX = player.x;
          e.swoopTargetY = Math.max(24, (player.y || 0) + 46);
          e.vx *= 0.25;
          addSquashImpulse(e, 1.22, 0.78);
          if (e.swoopSting && e.isFlying) {
            fx?.spawnTelegraph?.({
              kind: 'circle',
              x: e.swoopTargetX,
              y: Math.max(6, (player.y || 0) + 8),
              radius: 56,
              color: e.auraColor?.includes('132') ? '#6ec8ff' : '#ffb852',
              durationMs: Math.round(teleDur * 1000),
            });
          } else {
            fx?.spawnTelegraph?.({
              kind: e.ai === 'charger' ? 'line' : 'circle',
              x: e.ai === 'charger' ? (dir > 0 ? e.x : e.x - 255) : e.x,
              y: e.isFlying ? e.y : 2,
              radius: e.isRanged ? 42 : 70,
              width: 255, height: 46,
              color: '#f28b68',
              durationMs: Math.round(teleDur * 1000),
            });
          }
        }
      } else if (state === 'telegraph') {
        e.vx *= 0.76;
        if (e.swoopSting && e.isFlying) {
          // Coil upward briefly to wind up the dive!
          e.y = Math.min(e.baseY + 58, e.y + 68 * dt);
          e.swoopTargetX = lerp(e.swoopTargetX ?? player.x, player.x, Math.min(1, dt * 6));
          e.swoopTargetY = lerp(e.swoopTargetY ?? 46, Math.max(24, (player.y || 0) + 46), Math.min(1, dt * 6));
        }
        e.telegraphTimer = e.telegraph = Math.max(0, (e.telegraphTimer || 0) - dt);

        if (e.telegraphTimer <= 0) {
          e.state = 'attack';
          e.stateTimer = e.swoopSting && e.isFlying ? 0.88 : e.ai === 'charger' ? 0.46 : 0.34;
          addSquashImpulse(e, 0.84, 1.22, 1.1, -1.6);

          if (e.swoopSting && e.isFlying) {
            e.swoopPhase = 'dive';
            e.swoopTimer = 0;
            const ddx = (e.swoopTargetX ?? player.x) - e.x;
            const ddy = (e.swoopTargetY ?? 46) - e.y;
            const dlen = Math.max(1, Math.hypot(ddx, ddy));
            const diveSpd = (e.ai === 'flyer' ? 540 : 460) * spdMult;
            e.vx = (ddx / dlen) * diveSpd;
            e.vy = (ddy / dlen) * diveSpd;
            e.facing = ddx >= 0 ? 1 : -1;
            e.afterimageTimer = 0.02;
            fx?.spawnSparks?.({
              x: e.x, y: e.y + 24, count: 6,
              angleDeg: (Math.atan2(-ddy, -ddx) * 180) / Math.PI,
              spreadDeg: 55, speed: 180, lifeMs: 240, ramp: 'gold',
            });
            if (e.projectile) {
              const oy = e.y + e.h * 0.52;
              const ang = Math.atan2(player.y + 46 - oy, player.x - e.x);
              const spd = (e.projectile.speed ?? 385) * projMult;
              engine.projectiles.push(createProjectile({
                owner: 'enemy', kind: 'enemyOrb',
                x: e.x + e.facing * 20, y: oy,
                vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
                speed: spd, radius: e.projectile.radius ?? 10, damage: Math.round(e.atk * 0.88), life: 2.6,
                color: e.projectile.color || '#ffbe5c',
                glowColor: e.projectile.glow || 'rgba(255,190,92,0.65)',
                spriteSrc: e.projectile.sprite || 'assets/effects/star.png',
                trail: [{ x: e.x + e.facing * 20, y: oy }], maxTrail: 10,
              }));
            }
          } else if (e.projectile) {
            const oy = e.y + e.h * 0.52;
            const ang = Math.atan2(player.y + 46 - oy, player.x - e.x);
            const spd = (e.projectile.speed ?? 385) * projMult;
            e.recoilKick = -e.chargeDir * 14;
            e.vx -= e.chargeDir * 72;
            engine.projectiles.push(createProjectile({
              owner: 'enemy', kind: 'enemyOrb',
              x: e.x + e.chargeDir * 22, y: oy,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              speed: spd, radius: e.projectile.radius ?? 10, damage: e.atk, life: 2.6,
              color: e.projectile.color || '#ffbe5c',
              glowColor: e.projectile.glow || 'rgba(255,190,92,0.65)',
              spriteSrc: e.projectile.sprite || 'assets/effects/star.png',
              trail: [{ x: e.x + e.chargeDir * 22, y: oy }], maxTrail: 10,
            }));
            e.attackHitDone = true;
          } else if (e.ai === 'charger') {
            e.vx = e.chargeDir * e.speed * 2.35 * spdMult;
          } else {
            e.vx = e.chargeDir * 270 * spdMult;
            if (!e.isFlying && e.grounded) { e.vy = 235; e.grounded = false; }
          }
        }
      } else if (state === 'attack') {
        e.telegraph = 0;
        if (e.swoopSting && e.isFlying) {
          e.swoopTimer = (e.swoopTimer || 0) + dt;
          e.afterimageTimer = (e.afterimageTimer || 0) - dt;
          if (e.afterimageTimer <= 0 && e.swoopPhase === 'dive') {
            e.afterimageTimer = 0.055;
            fx?.spawnAfterimage?.({
              x: e.x, y: e.y, facing: e.facing, isEnemy: true,
              w: e.w, h: e.h, scaleX: e.renderScaleX || 1, scaleY: e.renderScaleY || 1,
              lifeMs: 200, color: e.auraColor || '#ffd066', src: e.sprite,
            });
          }
          if (e.swoopPhase === 'dive') {
            e.y = Math.max(16, e.y + e.vy * dt);
            if (!e.attackHitDone && Math.abs(player.x - e.x) <= e.halfW + 32 && Math.abs((player.y || 0) + 42 - e.y) <= 58) {
              e.attackHitDone = true;
              fx?.spawnSparks?.({ x: e.x, y: e.y + 16, count: 10, angleDeg: -90, spreadDeg: 180, speed: 240, lifeMs: 260, ramp: 'gold' });
              engine.damagePlayer?.(rollDamage(e.atk * 1.12, player.def, 0.08, 1.35).amount, player.x >= e.x ? 1 : -1, 250);
              e.swoopPhase = 'pullup';
              e.vy = 260;
              e.vx *= 0.65;
            } else if (e.swoopTimer >= 0.42 || e.y <= 22) {
              e.swoopPhase = 'pullup';
              e.vy = 270;
            }
          } else {
            // Pull back smoothly into the air!
            e.y = Math.min(e.baseY + 20, e.y + e.vy * dt);
            e.vy = lerp(e.vy, 180, Math.min(1, dt * 4));
            e.vx *= 0.96;
            if (e.y >= e.baseY - 4) {
              e.swoopPhase = null;
              e.vy = 0;
              e.stateTimer = Math.min(e.stateTimer, 0);
            }
          }
        } else if (!e.attackHitDone && Math.abs(player.x - e.x) <= e.halfW + 34 && Math.abs(player.y - e.y) <= e.h + 26) {
          e.attackHitDone = true;
          engine.damagePlayer?.(rollDamage(e.atk, player.def, 0.06, 1.3).amount, player.x >= e.x ? 1 : -1, 240);
        }
        if (e.stateTimer <= 0) {
          e.swoopPhase = null;
          e.vy = e.isFlying ? 0 : e.vy;
          e.state = 'recover';
          e.stateTimer = clamp(0.46 * cdMult, 0.28, 0.56);
          e.attackCooldown = ((e.attackCooldownBase || 1.55) + Math.random() * 0.4) * cdMult;
          if (e.ai === 'charger') {
            fx?.spawnDust?.({ x: e.x + e.chargeDir * 16, y: 2, count: 5, spread: 34, rise: 18, lifeMs: 320 });
          }
        }
      } else {
        e.vx *= 0.85;
        if (e.stateTimer <= 0) e.state = 'chase';
      }
    }

    // Integrate horizontal & vertical physics
    e.x = clamp(e.x + e.vx * dt, 90, worldWidth - 90);
    if (!e.isFlying && (!e.grounded || e.vy > 0)) {
      e.vy -= gravity * dt;
      e.y += e.vy * dt;
      if (e.y <= 0) {
        const hardLand = e.vy < -140;
        e.y = 0;
        e.vy = 0;
        e.grounded = true;
        if (hardLand) {
          addSquashImpulse(e, e.ai === 'hopper' ? 1.3 : 1.18, e.ai === 'hopper' ? 0.72 : 0.84);
          fx?.spawnDust?.({ x: e.x, y: 2, count: 4, spread: 34, rise: 14, lifeMs: 300 });
        }
      }
    }

    applyCreepMotion(e, dt, fx);
  }
}
