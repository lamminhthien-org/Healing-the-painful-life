/* ---------- Echoes of the Path: 5-State Living Creep FSM ---------- */
/* Coordinate convention: x horizontal, y >= 0 altitude ABOVE ground (+y UP). */
import { clamp, lerp } from '../world/terrainMath.js';
import { createProjectile, rollDamage } from './entities.js';

const SEP_DIST = 66;
const SEP_FORCE = 165;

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
  return clamp(push, -210, 210);
}

function applyProceduralMotion(e, dt, fx) {
  const offset = e.randomOffset ?? 0;
  const speed = Math.abs(e.vx);
  const breath = Math.sin(e.bobPhase + offset);

  if (e.isFlying) {
    // Smooth bobbing + velocity bank tilt
    e.y = e.baseY + Math.sin(e.bobPhase * 1.15 + offset) * 14;
    const targetTilt = clamp(e.vx / 240, -1, 1) * 0.24;
    e.tiltAngle = lerp(e.tiltAngle || 0, targetTilt, Math.min(1, dt * 8));
    if (e.hurtTimer <= 0 && e.state !== 'telegraph') {
      e.scaleX = lerp(e.scaleX || 1, 1 + breath * 0.04, Math.min(1, dt * 7));
      e.scaleY = lerp(e.scaleY || 1, 1 - breath * 0.045, Math.min(1, dt * 7));
    }
    return;
  }

  // Ground locomotion & idle breathing (3–6% squash & stretch)
  if (e.ai === 'hopper') {
    if (!e.grounded) {
      const stretch = e.vy > 40 ? 0.14 : e.vy < -60 ? 0.08 : 0;
      e.scaleX = lerp(e.scaleX || 1, 1 - stretch * 0.7, Math.min(1, dt * 10));
      e.scaleY = lerp(e.scaleY || 1, 1 + stretch, Math.min(1, dt * 10));
      e.tiltAngle = lerp(e.tiltAngle || 0, clamp(e.vx / 260, -0.22, 0.22), Math.min(1, dt * 8));
    } else if (e.state !== 'telegraph' && e.hurtTimer <= 0) {
      const b = breath * 0.055;
      e.scaleX = lerp(e.scaleX || 1, 1 + b, Math.min(1, dt * 6));
      e.scaleY = lerp(e.scaleY || 1, 1 - b, Math.min(1, dt * 6));
      e.tiltAngle = lerp(e.tiltAngle || 0, 0, Math.min(1, dt * 10));
    }
  } else {
    // brute / charger / walker: subtle left-right waddle tilt + footstep dust puffs
    if (speed > 20 && e.grounded) {
      e.stridePhase = (e.stridePhase || 0) + (speed * dt) / 54;
      const waddle = Math.sin(e.stridePhase * Math.PI * 1.4 + offset) * (e.ai === 'brute' ? 0.075 : 0.095);
      e.tiltAngle = lerp(e.tiltAngle || 0, waddle, Math.min(1, dt * 12));
      e.stepDustTimer = (e.stepDustTimer || 0) - dt;
      if (e.stepDustTimer <= 0) {
        e.stepDustTimer = e.ai === 'charger' && e.state === 'attack' ? 0.09 : 0.34;
        fx?.spawnDust?.({ x: e.x - e.facing * 10, y: 2, count: e.state === 'attack' ? 4 : 2, spread: 24, rise: 14, lifeMs: 320, color: '#dfd0b8' });
      }
    } else {
      e.tiltAngle = lerp(e.tiltAngle || 0, 0, Math.min(1, dt * 9));
    }

    if (e.state !== 'telegraph' && e.hurtTimer <= 0) {
      const b = breath * 0.04;
      e.scaleX = lerp(e.scaleX || 1, 1 + b, Math.min(1, dt * 6));
      e.scaleY = lerp(e.scaleY || 1, 1 - b, Math.min(1, dt * 6));
    }
  }
}

/**
 * Update all living & dying creeps using the 5-state FSM:
 *   1. wander  -> walk 2–3s around homeX ±160px, pause 1–2s, flip facing
 *   2. alert   -> '!' icon (0.7s), small hop, playAlert, pause 0.3s -> chase
 *   3. chase   -> move toward player with gentle Separation force
 *   4. telegraph & attack -> windup 0.35–0.5s -> strike/lunge/fire -> recover
 *   5. hurt & death -> hitFlashFrames decay, knockback, death burst
 */
export function updateCreeps(enemies, dt, engine, opts = {}) {
  const worldWidth = opts.worldWidth ?? 3400;
  const gravity = opts.gravity ?? 1420;
  const player = engine?.player;
  const fx = engine?.fx;
  const audio = engine?.audio;
  if (!Array.isArray(enemies) || !player) return;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e) { enemies.splice(i, 1); continue; }

    // Ensure new FSM fields exist even if entity came from older factory
    if (e.randomOffset === undefined) e.randomOffset = Math.random() * Math.PI * 2;
    if (e.wanderDuration === undefined) e.wanderDuration = 2 + Math.random() * 1.2;
    if (e.wanderPauseTimer === undefined) e.wanderPauseTimer = 0;

    e.bobPhase = (e.bobPhase || 0) + dt * 3.1;
    e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt * 5);
    e.hurtFlash = Math.max(0, (e.hurtFlash || 0) - dt * 5);
    e.hurtTimer = Math.max(0, (e.hurtTimer || 0) - dt);
    e.alertIconTimer = Math.max(0, (e.alertIconTimer || 0) - dt);
    if ((e.hitFlashFrames || 0) > 0) e.hitFlashFrames = Math.max(0, e.hitFlashFrames - 1);

    // State 5b: Death burst (multi-layer particles instead of abrupt vanish)
    if (e.dead) {
      if (!e.deathBurstDone) {
        e.deathBurstDone = true;
        fx?.spawnDeathBurst?.({
          x: e.x, y: e.y + (e.h || 56) * 0.45,
          color: e.auraColor || e.eyeColor || '#ffd088',
          ramp: pickDeathRamp(e), count: 16, isBoss: false,
        });
      }
      e.deathTimer = (e.deathTimer || 0) + dt;
      e.opacity = Math.max(0, 1 - e.deathTimer / 0.35);
      if (e.deathTimer > 0.35) enemies.splice(i, 1);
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
            e.wanderDuration = 2 + Math.random() * 1.2;
            e.stateTimer = e.wanderDuration;
          }
        } else {
          const speedMult = e.ai === 'turret' ? 0.3 : 0.48;
          e.vx = (e.patrolDir || 1) * e.speed * speedMult;
          e.facing = e.patrolDir || 1;
          if (Math.abs(e.x - e.homeX) > 160) {
            e.patrolDir = e.x > e.homeX ? -1 : 1;
            e.facing = e.patrolDir;
            e.wanderPauseTimer = 1 + Math.random();
          } else if (e.stateTimer <= 0) {
            e.wanderPauseTimer = 1 + Math.random();
          }
        }

        if (dist < e.aggroRange) {
          // Transition to State 2: Alert!
          e.state = 'alert';
          e.stateTimer = 0.3;
          e.alertIconTimer = 0.7;
          e.facing = dir;
          e.vx = 0;
          if (!e.isFlying && e.grounded) {
            e.vy = 190;
            e.grounded = false;
          }
          e.scaleX = 0.86;
          e.scaleY = 1.18;
          audio?.playAlert?.();
        }
      } else if (state === 'alert') {
        e.facing = dir;
        e.vx *= 0.82;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.stateTimer = 0.4;
        }
      } else if (state === 'chase') {
        e.facing = dir;
        const sep = computeSeparation(e, enemies);
        if (e.ai === 'turret') {
          e.vx = lerp(e.vx, sep * 0.45, Math.min(1, dt * 6));
        } else {
          const desired = dir * e.speed + sep;
          e.vx = lerp(e.vx, desired, Math.min(1, dt * 5.2));
        }

        if (e.ai === 'hopper' && e.grounded && e.stateTimer <= 0) {
          // Brief squish before jump -> launch stretch
          e.vy = 305;
          e.grounded = false;
          e.scaleX = 0.82;
          e.scaleY = 1.24;
          e.stateTimer = 0.88 + Math.random() * 0.45;
          fx?.spawnDust?.({ x: e.x, y: 2, count: 4, spread: 30, rise: 14, lifeMs: 280 });
        }

        if (dist <= e.attackRange && e.attackCooldown <= 0) {
          const teleDur = clamp(e.telegraphDuration || 0.44, 0.35, 0.5);
          e.state = 'telegraph';
          e.telegraphTimer = e.telegraph = teleDur;
          e.chargeDir = dir;
          e.attackHitDone = false;
          e.vx *= 0.25;
          e.scaleX = 1.18;
          e.scaleY = 0.82;
          fx?.spawnTelegraph?.({
            kind: e.ai === 'charger' ? 'line' : 'circle',
            x: e.ai === 'charger' ? (dir > 0 ? e.x : e.x - 240) : e.x,
            y: e.isFlying ? e.y : 2,
            radius: e.isRanged ? 42 : 68,
            width: 240, height: 44,
            color: '#f28b68',
            durationMs: Math.round(teleDur * 1000),
          });
        }
      } else if (state === 'telegraph') {
        e.vx *= 0.78;
        e.telegraphTimer = e.telegraph = Math.max(0, (e.telegraphTimer || 0) - dt);
        // Squash-back windup pulse
        const windPulse = 1 + Math.sin(e.telegraphTimer * 28) * 0.05;
        e.scaleX = lerp(e.scaleX || 1, 1.18 * windPulse, Math.min(1, dt * 12));
        e.scaleY = lerp(e.scaleY || 1, 0.82 / windPulse, Math.min(1, dt * 12));

        if (e.telegraphTimer <= 0) {
          e.state = 'attack';
          e.stateTimer = e.ai === 'charger' ? 0.42 : 0.34;
          e.scaleX = 0.88;
          e.scaleY = 1.18;

          if (e.projectile) {
            const oy = e.y + e.h * 0.52;
            const ang = Math.atan2(player.y + 46 - oy, player.x - e.x);
            const spd = e.projectile.speed ?? 380;
            engine.projectiles.push(createProjectile({
              owner: 'enemy', kind: 'enemyOrb',
              x: e.x + e.chargeDir * 22, y: oy,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              speed: spd, radius: e.projectile.radius ?? 9, damage: e.atk, life: 2.6,
              color: e.projectile.color || '#ffbe5c',
              glowColor: e.projectile.glow || 'rgba(255,190,92,0.65)',
              spriteSrc: e.projectile.sprite || 'assets/effects/star.png',
              trail: [{ x: e.x + e.chargeDir * 22, y: oy }], maxTrail: 10,
            }));
            e.attackHitDone = true;
          } else if (e.ai === 'charger') {
            e.vx = e.chargeDir * e.speed * 2.15;
          } else {
            e.vx = e.chargeDir * 245;
            if (!e.isFlying && e.grounded) { e.vy = 215; e.grounded = false; }
          }
        }
      } else if (state === 'attack') {
        e.telegraph = 0;
        if (!e.attackHitDone && Math.abs(player.x - e.x) <= e.halfW + 34 && Math.abs(player.y - e.y) <= e.h + 26) {
          e.attackHitDone = true;
          engine.damagePlayer?.(rollDamage(e.atk, player.def, 0.04, 1.25).amount, player.x >= e.x ? 1 : -1, 220);
        }
        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer = 0.52;
          e.attackCooldown = (e.attackCooldownBase || 1.7) + Math.random() * 0.45;
        }
      } else {
        // Recover cooldown before chasing again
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
        const hardLand = e.vy < -160;
        e.y = 0;
        e.vy = 0;
        e.grounded = true;
        if (hardLand) {
          e.scaleX = e.ai === 'hopper' ? 1.24 : 1.14;
          e.scaleY = e.ai === 'hopper' ? 0.78 : 0.86;
          fx?.spawnDust?.({ x: e.x, y: 2, count: 4, spread: 34, rise: 14, lifeMs: 300 });
        }
      }
    }

    applyProceduralMotion(e, dt, fx);
  }
}
