/* ---------- Echoes of the Path: 3-Phase Skills, Combo & Dash ---------- */
/* Coordinate convention: x horizontal, y >= 0 altitude ABOVE ground (+y UP). */
import { RPG_CONSTANTS, SKILLS_DATA } from '../data/rpgConfig.js';
import { clamp } from '../world/terrainMath.js';
import { createProjectile, rollDamage } from './entities.js';

const DEFAULT_SKILLS = {
  slash: { id: 'slash', mpCost: 0, cooldown: 0.26, damageMult: 1.0, range: 132, colorRamp: ['#ffffff', '#ffe9a8', '#f59e42', '#d9534f'] },
  bolt: { id: 'bolt', mpCost: 14, cooldown: 0.7, damageMult: 1.55, speed: 690, range: 720, colorRamp: ['#ffffff', '#b8f0ff', '#42b8ff', '#1e52c4'] },
  tempest: { id: 'tempest', mpCost: 24, cooldown: 4.5, damageMult: 2.15, range: 230, colorRamp: ['#ffffff', '#d8ffd6', '#69d494', '#2d8a68'] },
  sanctuary: { id: 'sanctuary', mpCost: 28, cooldown: 8.5, healPct: 0.34, shieldPct: 0.25, range: 220, colorRamp: ['#ffffff', '#fff3b8', '#f7c95c', '#df8f3a'] },
  judgment: { id: 'judgment', mpCost: 50, cooldown: 14.0, damageMult: 3.4, pillars: 5, range: 480, colorRamp: ['#ffffff', '#ffe6f8', '#ff9ad6', '#8b5cf6'] },
};

export function getSkillDef(skillId) {
  const def = DEFAULT_SKILLS[skillId] || DEFAULT_SKILLS.slash;
  if (!SKILLS_DATA) return def;
  const raw = Array.isArray(SKILLS_DATA) ? SKILLS_DATA.find((s) => s && s.id === skillId) : SKILLS_DATA[skillId];
  return raw ? { ...def, ...raw } : def;
}

function getAllActiveTargets(engine) {
  const list = [];
  if (Array.isArray(engine.enemies)) for (const e of engine.enemies) if (e && !e.dead) list.push(e);
  if (engine.boss && !engine.boss.dead) list.push(engine.boss);
  return list;
}

function spawnAfterimage(engine, color = '#9df2d6') {
  const p = engine.player;
  if (!p || !engine.fx?.spawnAfterimage) return;
  const isAtk = (p.attackTimer || 0) > 0.04;
  const isAir = !p.grounded && (p.y || 0) > 6;
  const isRun = Math.abs(p.vx || 0) > 20;
  const runSrc = Math.floor((p.stridePhase || 0) * 2) % 2 === 0
    ? 'assets/rpg/characters/hero-run-1.webp'
    : 'assets/rpg/characters/hero-run-2.webp';
  const src = isAtk ? 'assets/rpg/characters/hero-attack.webp'
    : isAir ? 'assets/rpg/characters/hero-jump.webp'
    : isRun ? runSrc
    : (engine.stage?.weather === 'rain' ? 'assets/rpg/characters/hero-rain.webp' : 'assets/rpg/characters/hero-idle.webp');
  engine.fx.spawnAfterimage({
    x: p.x, y: p.y, facing: p.facing, scaleX: p.scaleX || 1, scaleY: p.scaleY || 1,
    slopeDeg: p.slopeDeg || 0, isRain: engine.stage?.weather === 'rain', src, lifeMs: 240, color,
  });
}

function markHitFlash(target, frames = 3) {
  if (target && !target.dead) target.hitFlashFrames = Math.max(target.hitFlashFrames || 0, frames);
}

/** Responsive wind dash with i-frames, afterimages, and dust puffs. */
export function performDash(engine) {
  const player = engine.player;
  if (!player || player.dead || player.dashCooldown > 0) return false;

  const dir = engine.input?.left && !engine.input?.right ? -1
    : engine.input?.right && !engine.input?.left ? 1 : player.facing || 1;
  const boots = player.upgrades?.boots || 0;
  const cd = Math.max(0.42, (RPG_CONSTANTS?.DASH_COOLDOWN ?? 0.9) - boots * 0.065);
  const speed = (RPG_CONSTANTS?.DASH_SPEED ?? 740) * Math.min(1.25, 1 + boots * 0.03);

  player.facing = player.dashDir = dir;
  player.dashTimer = RPG_CONSTANTS?.DASH_DURATION ?? 0.22;
  player.dashCooldown = player.cooldowns.dash = cd;
  player.invulnTimer = Math.max(player.invulnTimer, RPG_CONSTANTS?.DASH_IFRAMES ?? 0.28);
  player.vx = dir * speed;
  player.vy = Math.max(0, player.vy * 0.25);
  player.recoilX = -dir * 6;
  player.scaleX = 1.24;
  player.scaleY = 0.84;
  player.afterimageTimer = 0.04;

  spawnAfterimage(engine, '#a8e8ff');
  engine.fx?.spawnDust?.({ x: player.x - dir * 16, y: player.y + 4, count: 8, spread: 56, rise: 26, lifeMs: 420, color: '#efe6d5' });
  engine.fx?.spawnSparks?.({ x: player.x, y: player.y + 44, count: 9, angleDeg: dir > 0 ? 180 : 0, spreadDeg: 65, speed: 220, lifeMs: 280, gravity: 60, ramp: 'blade' });
  engine.audio?.playDash?.();
  engine.addScreenShake?.(2.4, -dir, 0);
  return true;
}

/** 3-phase shockwave impact when player lands from an Air Slam attack. */
export function performAirSlamImpact(engine) {
  const player = engine.player;
  if (!player || !player.airSlamActive) return;
  player.airSlamActive = false;

  const dropDist = Math.max(0, (player.airSlamStartY || player.y) - player.y);
  const bonusMult = clamp(1.2 + dropDist / 420, 1.2, 1.75);
  const fx = engine.fx;

  // Phase 2: Multi-layer impact burst & shockwave
  fx?.spawnExplosion?.({ x: player.x, y: 12, radius: 138, ramp: 'gold', intensity: 1.0, withScorch: true, withSmoke: true, withShockwave: true });
  fx?.spawnRing?.({ x: player.x, y: 4, radiusFrom: 20, radiusTo: 165, widthFrom: 12, widthTo: 1.6, squash: 0.32, lifeMs: 400, ramp: 'gold' });
  fx?.spawnRing?.({ x: player.x, y: 8, radiusFrom: 12, radiusTo: 105, widthFrom: 7, widthTo: 1, squash: 0.3, lifeMs: 280, ramp: 'blade' });
  fx?.spawnDust?.({ x: player.x, y: 4, count: 14, spread: 110, rise: 34, lifeMs: 520, color: '#e8d8be' });
  fx?.spawnSparks?.({ x: player.x, y: 18, count: 20, angleDeg: -90, spreadDeg: 150, speed: 300, lifeMs: 380, gravity: 420, ramp: 'gold' });

  // Phase 3: Ground scorch mark & rising ash aftermath
  fx?.spawnScorch?.({ x: player.x, y: 2, radius: 96, lifeMs: 2800, color: 'rgba(42, 30, 22, 0.44)', glowRamp: 'gold' });
  fx?.spawnAsh?.({ x: player.x, y: 10, count: 14, spread: 92, lifeMs: 2400, color: '#ffd894' });

  player.scaleX = 1.32;
  player.scaleY = 0.72;
  player.recoilX = 0;
  engine.addScreenShake?.(9.4, player.facing * 0.25, -1);
  engine.audio?.playLand?.();
  engine.audio?.playExplosion?.(0.82);

  let hitAny = false;
  for (const target of getAllActiveTargets(engine)) {
    const dx = target.x - player.x;
    if (Math.hypot(dx, (target.y - player.y) * 0.7) <= 162 + (target.radius || 28)) {
      const dmg = rollDamage(player.atk * bonusMult, target.def, player.critChance + 0.08, player.critMult, target.isBoss);
      engine.damageTarget(target, dmg.amount, dmg.isCrit, { knockbackX: (dx >= 0 ? 1 : -1) * 250, knockbackY: 220, stagger: 26, source: 'airslam' });
      markHitFlash(target, 3);
      hitAny = true;
    }
  }
  if (hitAny) {
    engine.triggerHitStop?.(0.085);
    player.mp = Math.min(player.maxMp, player.mp + 7);
  }
}

/** Cast any of the 5 hero skills: slash, bolt, tempest, sanctuary, judgment. */
export function castSkill(engine, skillId) {
  const player = engine.player;
  if (!player || player.dead) return false;
  const skill = getSkillDef(skillId);
  if ((player.cooldowns?.[skillId] ?? 0) > 0) return false;

  if (player.mp < (skill.mpCost ?? 0)) {
    engine.fx?.spawnFloatingText?.({
      x: player.x, y: player.y + 116, text: engine.lang === 'en' ? 'Low MP' : 'Thiếu MP',
      color: '#9ad4ff', size: 16, lifeMs: 750,
    });
    return false;
  }

  switch (skillId) {
    case 'slash': return castSlash(engine, skill);
    case 'bolt': return castBolt(engine, skill);
    case 'tempest': return castTempest(engine, skill);
    case 'sanctuary': return castSanctuary(engine, skill);
    case 'judgment': return castJudgment(engine, skill);
    default: return false;
  }
}

function castSlash(engine, skill) {
  const player = engine.player;
  const fx = engine.fx;

  // Airborne slash triggers Air Slam dive attack with Phase 1 windup flare
  if (!player.grounded && player.y > 46 && !player.airSlamActive) {
    player.airSlamActive = true;
    player.airSlamStartY = player.y;
    player.vy = -780;
    player.vx *= 0.4;
    player.recoilX = -player.facing * 5;
    player.attackKind = 'airslam';
    player.attackDuration = player.attackTimer = 0.3;
    player.attackAnim = 1;
    player.cooldowns.slash = 0.32;
    fx?.spawnCharge?.({ x: player.x, y: player.y + 52, radius: 46, durationMs: 90, ramp: 'gold', count: 8 });
    fx?.spawnSlash?.({ x: player.x, y: player.y + 42, facing: player.facing, radius: 86, fromDeg: -30, toDeg: 130, width: 24, durationMs: 260, impactMs: 85, ramp: 'gold' });
    engine.audio?.playSlash?.(1);
    return true;
  }

  const step = player.comboResetTimer > 0 ? player.comboStep : 0;
  const isFinisher = step === 2;
  player.comboStep = (step + 1) % 3;
  player.comboResetTimer = 0.85;
  player.cooldowns.slash = isFinisher ? 0.38 : skill.cooldown ?? 0.26;

  // Phase 1: Snappy windup recoil & blade glint
  player.recoilX = -player.facing * (isFinisher ? 10 : step === 1 ? 6 : 4);
  player.vx = player.facing * (isFinisher ? 295 : step === 1 ? 175 : 140);
  player.attackKind = isFinisher ? 'slash3' : step === 1 ? 'slash2' : 'slash1';
  player.attackDuration = player.attackTimer = isFinisher ? 0.34 : 0.24;
  player.attackAnim = 1;
  player.scaleX = isFinisher ? 1.24 : 1.12;
  player.scaleY = isFinisher ? 0.85 : 0.93;
  if (isFinisher) {
    spawnAfterimage(engine, '#ffe49e');
    fx?.spawnCharge?.({ x: player.x + player.facing * 18, y: player.y + 54, radius: 44, durationMs: 85, ramp: 'gold', count: 8 });
  }

  const dmgMult = isFinisher ? 1.45 : step === 1 ? 1.18 : 1.0;
  const range = (skill.range ?? 132) + (isFinisher ? 44 : step * 12);
  const slashX = player.x + player.facing * (isFinisher ? 34 : 28);
  const slashY = player.y + 58;
  const cutAngleDeg = player.facing > 0 ? (step === 1 ? -28 : isFinisher ? 10 : 22) : (step === 1 ? 208 : isFinisher ? 170 : 158);

  // Phase 2: Dead Cells multi-hue crescent arc + directional sparks + white-core hit ring
  fx?.spawnSlash?.({
    x: slashX, y: slashY, facing: player.facing, radius: isFinisher ? 118 : 88 + step * 10,
    fromDeg: step === 1 ? 58 : isFinisher ? -160 : -130, toDeg: step === 1 ? -115 : isFinisher ? 115 : 42,
    width: isFinisher ? 30 : 20, squash: isFinisher ? 0.62 : 0.72, trail: isFinisher ? 0.75 : 0.62,
    durationMs: isFinisher ? 320 : 240, impactMs: isFinisher ? 95 : 75,
    ramp: isFinisher ? 'gold' : step === 1 ? 'blade' : skill.colorRamp || 'gold',
  });
  fx?.spawnSparks?.({
    x: slashX + player.facing * 24, y: slashY, count: isFinisher ? 14 : 7,
    angleDeg: cutAngleDeg, spreadDeg: isFinisher ? 58 : 44, speed: isFinisher ? 320 : 230,
    lifeMs: isFinisher ? 300 : 200, gravity: 220, ramp: isFinisher ? 'fire' : 'blade',
  });
  if (isFinisher) {
    fx?.spawnSlash?.({ x: player.x - player.facing * 14, y: slashY, facing: -player.facing, radius: 96, fromDeg: -140, toDeg: 50, width: 22, durationMs: 260, impactMs: 85, ramp: 'fire' });
    fx?.spawnRing?.({ x: player.x + player.facing * 20, y: player.y + 10, radiusFrom: 18, radiusTo: 132, widthFrom: 9, widthTo: 1.5, lifeMs: 340, ramp: 'gold' });
    // Phase 3: Finisher burst + scorch mark + drifting embers
    fx?.spawnExplosion?.({ x: slashX + player.facing * 42, y: player.y + 30, radius: 96, ramp: 'gold', intensity: 0.72, withScorch: true, withSmoke: true, withShockwave: true });
    fx?.spawnScorch?.({ x: slashX + player.facing * 42, y: 2, radius: 66, lifeMs: 2400, color: 'rgba(42, 28, 18, 0.38)', glowRamp: 'gold' });
    fx?.spawnAsh?.({ x: slashX + player.facing * 42, y: 12, count: 10, spread: 64, lifeMs: 2100, color: '#ffd994' });
  }
  engine.audio?.playSlash?.(step);

  let hitCount = 0;
  for (const target of getAllActiveTargets(engine)) {
    const dx = target.x - player.x;
    const dy = target.y + (target.h || target.height || 56) * 0.5 - slashY;
    const inFront = isFinisher ? Math.abs(dx) <= range + (target.radius || 28) : dx * player.facing >= -34 && Math.abs(dx) <= range + (target.radius || 28);
    if (inFront && Math.abs(dy) <= (isFinisher ? 120 : 96) + (target.radius || 28)) {
      const dmg = rollDamage(player.atk * dmgMult, target.def, player.critChance + (isFinisher ? 0.1 : 0), player.critMult, target.isBoss);
      const hitX = target.x - Math.sign(dx || player.facing) * 12;
      const hitY = target.y + (target.h || target.height || 56) * 0.5;
      fx?.spawnRing?.({ x: hitX, y: hitY, radiusFrom: 6, radiusTo: isFinisher ? 52 : 34, widthFrom: 7, widthTo: 1, squash: 0.92, lifeMs: 180, ramp: 'blade' });
      fx?.spawnSparks?.({ x: hitX, y: hitY, count: isFinisher ? 10 : 6, angleDeg: cutAngleDeg, spreadDeg: 48, speed: 290, lifeMs: 240, gravity: 180, ramp: isFinisher ? 'gold' : 'blade' });
      engine.damageTarget(target, dmg.amount, dmg.isCrit, {
        knockbackX: (dx >= 0 ? 1 : -1) * (isFinisher ? 290 : 125),
        knockbackY: isFinisher ? 210 : 75, stagger: isFinisher ? 26 : 11, source: `slash${step + 1}`,
      });
      markHitFlash(target, isFinisher ? 3 : 2);
      hitCount++;
    }
  }
  if (hitCount > 0) {
    player.mp = Math.min(player.maxMp, player.mp + (isFinisher ? 8 : 4) * Math.min(hitCount, 3));
    engine.triggerHitStop?.(isFinisher ? 0.085 : step === 1 ? 0.062 : 0.048);
    engine.addScreenShake?.(isFinisher ? 8.4 : step === 1 ? 4.6 : 3.0, player.facing, -0.25);
    if (isFinisher) engine.audio?.playExplosion?.(0.55);
  }
  return true;
}

function castBolt(engine, skill) {
  const player = engine.player;
  const fx = engine.fx;
  player.mp = Math.max(0, player.mp - (skill.mpCost ?? 14));
  player.cooldowns.bolt = skill.cooldown ?? 0.7;
  player.attackKind = 'bolt';
  player.attackDuration = player.attackTimer = 0.3;
  player.attackAnim = 1;

  // Phase 1: 110ms ice/cyan anticipation charge + recoil pull-back
  const dir = player.facing || 1;
  const chargeX = player.x + dir * 32;
  const chargeY = player.y + 56;
  player.vx -= dir * 68;
  player.recoilX = -dir * 8;
  player.scaleX = 0.88;
  player.scaleY = 1.12;
  fx?.spawnCharge?.({ x: chargeX, y: chargeY, radius: 34, durationMs: 110, ramp: 'ice', count: 10 });
  engine.audio?.playCharge?.('ice');

  // Phase 2: Release white-core cyan/blue piercing bolt with trail ribbon
  engine.scheduleEvent(0.11, () => {
    if (player.dead || engine.mode !== 'playing') return;
    const facing = player.facing || dir;
    const spawnX = player.x + facing * 38;
    const spawnY = player.y + 56;
    const speed = skill.speed ?? 690;

    player.scaleX = 1.16;
    player.scaleY = 0.88;
    player.recoilX = -facing * 6;

    engine.projectiles.push(createProjectile({
      owner: 'player', kind: 'bolt', x: spawnX, y: spawnY, vx: facing * speed, vy: 0, speed,
      radius: 20, damage: player.atk * (skill.damageMult ?? 1.55), critChance: player.critChance + 0.06,
      critMult: player.critMult, life: 1.85, piercing: true, maxHits: 4, homing: true, homingStrength: 2.2,
      colorRamp: skill.colorRamp || ['#ffffff', '#9be8ff', '#38a8ff', '#1b4fc4'],
      color: '#bfe8ff', glowColor: 'rgba(110, 210, 255, 0.82)', spriteSrc: 'assets/effects/star.png',
      trail: [{ x: spawnX, y: spawnY }], maxTrail: 12,
      spinSpeed: 8.5, knockback: 195, staggerDamage: 18, onHitEffect: 'boltBurst',
    }));
    fx?.spawnFlash?.({ x: spawnX, y: spawnY, radius: 22, rays: 6, rayLength: 38, lifeMs: 150, ramp: 'ice' });
    fx?.spawnRing?.({ x: spawnX, y: spawnY, radiusFrom: 8, radiusTo: 48, squash: 0.9, lifeMs: 220, ramp: 'ice' });
    fx?.spawnSparks?.({ x: spawnX, y: spawnY, count: 8, angleDeg: facing > 0 ? 0 : 180, spreadDeg: 54, speed: 240, lifeMs: 220, gravity: 40, ramp: 'ice' });
    engine.audio?.playBolt?.();
    engine.addScreenShake?.(2.8, -facing, 0);
  });
  return true;
}

function castTempest(engine, skill) {
  const player = engine.player;
  const fx = engine.fx;
  player.mp = Math.max(0, player.mp - (skill.mpCost ?? 24));
  player.cooldowns.tempest = skill.cooldown ?? 4.5;
  player.attackKind = 'tempest';
  player.attackDuration = player.attackTimer = 0.62;
  player.attackAnim = 1;

  const radius = skill.range ?? 230;
  const perHitMult = (skill.damageMult ?? 2.15) * 0.54;
  const windX = player.x + player.facing * 42;

  // Phase 1: 160ms rotating jade rune circle anticipation
  player.scaleX = 1.12;
  player.scaleY = 0.88;
  player.recoilX = -player.facing * 6;
  fx?.spawnCharge?.({ x: windX, y: player.y + 18, radius: 92, durationMs: 160, ramp: 'jade', count: 14 });
  engine.audio?.playCharge?.('wind');

  const executePulse = (pulseIndex) => {
    const px = player.x + player.facing * 42;
    const py = player.y + 42;
    // Phase 2: Twin cyclone rings + additive sparks + rising smoke
    fx?.spawnRing?.({ x: px, y: player.y + 12, radiusFrom: 28, radiusTo: pulseIndex === 0 ? radius : radius * 0.92, widthFrom: 11, widthTo: 1.5, squash: 0.46, lifeMs: 520, ramp: pulseIndex === 0 ? 'jade' : 'sakura', fxSprite: 'tempestVortex' });
    fx?.spawnRing?.({ x: px, y: player.y + 28, radiusFrom: 18, radiusTo: radius * 0.72, widthFrom: 7, widthTo: 1.2, squash: 0.42, lifeMs: 420, ramp: 'blade' });
    fx?.spawnSparks?.({ x: px, y: py, count: 16, angleDeg: -90, spreadDeg: 145, speed: 250, lifeMs: 420, gravity: -40, ramp: 'jade' });
    fx?.spawnSmoke?.({ x: px, y: player.y + 14, count: 6, spread: 96, rise: 68, lifeMs: 920, color: 'rgba(182, 226, 208, 0.52)', scale: 1.0 });
    fx?.spawnPetalBurst?.({ x: px, y: py, count: 14, speed: 220, lifeMs: 920, spriteSrc: 'assets/effects/maple-leaf.svg' });
    fx?.spawnPetalBurst?.({ x: px, y: py + 12, count: 10, speed: 195, lifeMs: 980, spriteSrc: 'assets/effects/blossom.svg' });
    fx?.spawnPetalBurst?.({ x: px, y: py + 6, count: 4, speed: 250, lifeMs: 650, spriteSrc: 'assets/weather/wind-gust.webp' });

    if (pulseIndex === 0) {
      engine.audio?.playTempest?.();
      engine.audio?.playExplosion?.(0.75);
    }

    let hitAny = false;
    for (const target of getAllActiveTargets(engine)) {
      const dx = target.x - px;
      if (Math.hypot(dx, (target.y - player.y) * 0.72) <= radius + (target.radius || 28)) {
        const pullDir = dx > 16 ? -1 : dx < -16 ? 1 : 0;
        const dmg = rollDamage(player.atk * perHitMult, target.def, player.critChance, player.critMult, target.isBoss);
        engine.damageTarget(target, dmg.amount, dmg.isCrit, {
          knockbackX: pullDir * (target.isBoss ? 55 : 215), knockbackY: pulseIndex === 0 ? 190 : 230, stagger: 14, source: 'tempest',
        });
        markHitFlash(target, 3);
        hitAny = true;
      }
    }
    if (hitAny && pulseIndex === 0) engine.triggerHitStop?.(0.056);
    engine.addScreenShake?.(pulseIndex === 0 ? 5.2 : 3.8, player.facing * 0.4, -0.5);

    // Phase 3: Drifting petals/ash + fading jade ground glow
    if (pulseIndex === 1) {
      fx?.spawnScorch?.({ x: px, y: 2, radius: radius * 0.56, lifeMs: 2600, color: 'rgba(28, 78, 62, 0.28)', glowRamp: 'jade' });
      fx?.spawnAsh?.({ x: px, y: player.y + 18, count: 14, spread: radius * 0.72, lifeMs: 2400, color: '#bdf7d8' });
    }
  };

  engine.scheduleEvent(0.16, () => { if (!player.dead && engine.mode === 'playing') executePulse(0); });
  engine.scheduleEvent(0.42, () => { if (!player.dead && engine.mode === 'playing') executePulse(1); });
  return true;
}

function castSanctuary(engine, skill) {
  const player = engine.player;
  const fx = engine.fx;
  player.mp = Math.max(0, player.mp - (skill.mpCost ?? 28));
  player.cooldowns.sanctuary = skill.cooldown ?? 8.5;
  player.attackKind = 'sanctuary';
  player.attackDuration = player.attackTimer = 0.62;
  player.attackAnim = 1;
  player.invulnTimer = Math.max(player.invulnTimer, 0.78);
  player.auraColor = 'rgba(255, 228, 143, 0.55)';
  player.auraTimer = 2.2;

  const healAmt = Math.round(player.maxHp * (skill.healPct ?? 0.34));
  const shieldAmt = Math.round(player.maxHp * (skill.shieldPct ?? 0.25));
  const radius = skill.range ?? 220;

  // Phase 1: 180ms golden lotus charge anticipation
  player.scaleX = 1.08;
  player.scaleY = 0.92;
  fx?.spawnCharge?.({ x: player.x, y: player.y + 16, radius: 106, durationMs: 180, ramp: 'gold', count: 16 });
  engine.audio?.playCharge?.('gold');

  engine.scheduleEvent(0.18, () => {
    if (player.dead || engine.mode !== 'playing') return;

    // Phase 2: Celestial pillar + shockwave + pushback + heal burst
    player.hp = Math.min(player.maxHp, player.hp + healAmt);
    player.shield = Math.max(player.shield, shieldAmt);
    player.shieldTimer = 8.5;

    fx?.spawnPillar?.({ x: player.x, y: player.y, width: 118, height: 460, lifeMs: 720, ramp: 'gold' });
    fx?.spawnRing?.({ x: player.x, y: player.y + 8, radiusFrom: 24, radiusTo: radius, widthFrom: 12, widthTo: 1.5, squash: 0.42, lifeMs: 760, ramp: 'gold', fxSprite: 'sanctuarySeal' });
    fx?.spawnRing?.({ x: player.x, y: player.y + 16, radiusFrom: 14, radiusTo: radius * 0.68, widthFrom: 7, widthTo: 1.2, lifeMs: 520, ramp: 'healing' });
    fx?.spawnSparks?.({ x: player.x, y: player.y + 42, count: 22, angleDeg: -90, spreadDeg: 130, speed: 180, lifeMs: 680, gravity: -80, ramp: 'gold' });
    fx?.spawnFloatingText?.({ x: player.x, y: player.y + 118, text: `+${healAmt}`, color: '#96f7c0', size: 24, isCrit: true, lifeMs: 1100 });

    // Phase 3: Warm radial ground glow lingering 3.2s + ascending golden ash motes
    fx?.spawnScorch?.({ x: player.x, y: 2, radius: radius * 0.72, lifeMs: 3200, color: 'rgba(138, 98, 28, 0.24)', glowRamp: 'gold' });
    fx?.spawnAsh?.({ x: player.x, y: player.y + 20, count: 18, spread: radius * 0.68, lifeMs: 3000, color: '#ffe89c' });

    for (const target of getAllActiveTargets(engine)) {
      const dx = target.x - player.x;
      if (Math.abs(dx) <= radius + (target.radius || 28)) {
        target.vx = (dx >= 0 ? 1 : -1) * (target.isBoss ? 120 : 320);
        if (!target.isBoss && !target.isFlying) target.vy = 140;
      }
    }
    engine.audio?.playHeal?.();
    engine.addScreenShake?.(3.2, 0, -0.8);
  });
  return true;
}

function castJudgment(engine, skill) {
  const player = engine.player;
  const fx = engine.fx;
  player.mp = Math.max(0, player.mp - (skill.mpCost ?? 50));
  player.cooldowns.judgment = skill.cooldown ?? 14.0;
  player.attackKind = 'judgment';
  player.attackDuration = player.attackTimer = 0.85;
  player.attackAnim = 1;
  player.invulnTimer = Math.max(player.invulnTimer, 1.15);
  player.auraColor = 'rgba(255, 224, 248, 0.65)';
  player.auraTimer = 2.1;

  // Phase 1: 240ms dramatic backdrop dim + wide violet/gold charge circle
  engine.ultimateDimTimer = 1.72;
  fx?.spawnCharge?.({ x: player.x, y: player.y + 42, radius: 165, durationMs: 240, ramp: 'violet', count: 22 });
  fx?.spawnCharge?.({ x: player.x, y: player.y + 12, radius: 112, durationMs: 240, ramp: 'gold', count: 14 });
  engine.audio?.playCharge?.('magic');
  engine.audio?.playJudgment?.();
  engine.addScreenShake?.(6.2, 0, -0.7);
  fx?.spawnRing?.({ x: player.x, y: player.y + 14, radiusFrom: 24, radiusTo: 185, widthFrom: 11, widthTo: 1.5, lifeMs: 560, ramp: skill.colorRamp || 'violet' });

  const pillarCount = skill.pillars ?? 5;
  const perPillarMult = (skill.damageMult ?? 3.4) * 0.42;
  const worldWidth = RPG_CONSTANTS?.WORLD_WIDTH ?? 3400;
  const baseTargets = getAllActiveTargets(engine).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));

  for (let i = 0; i < pillarCount; i++) {
    const lockedTarget = baseTargets.length > 0 ? baseTargets[i % baseTargets.length] : null;
    const fallbackX = player.x + player.facing * (120 + i * 95);
    const isLast = i === pillarCount - 1;
    engine.scheduleEvent(0.24 + i * 0.18, () => {
      if (engine.mode !== 'playing') return;
      const tx = lockedTarget && !lockedTarget.dead ? lockedTarget.x : clamp(fallbackX, 90, worldWidth - 90);

      // Phase 2: Staggered multi-layer explosions + pillars + shockwaves
      fx?.spawnExplosion?.({ x: tx, y: 28, radius: isLast ? 142 : 112, ramp: skill.colorRamp || 'violet', intensity: isLast ? 1.3 : 1.0, withScorch: true, withSmoke: true, withShockwave: true });
      fx?.spawnPillar?.({ x: tx, y: 0, width: isLast ? 116 : 96, height: 640, lifeMs: 680, ramp: skill.colorRamp || 'violet' });
      fx?.spawnRing?.({ x: tx, y: 6, radiusFrom: 18, radiusTo: 146, widthFrom: 12, widthTo: 1.5, lifeMs: 440, ramp: 'gold' });
      fx?.spawnFlash?.({ x: tx, y: 42, radius: 32, rays: 8, rayLength: 68, lifeMs: 220, ramp: 'gold' });
      fx?.spawnSparks?.({ x: tx, y: 26, count: 24, angleDeg: -90, spreadDeg: 145, speed: 320, lifeMs: 520, gravity: 340, ramp: skill.colorRamp || 'gold' });
      engine.audio?.playExplosion?.(isLast ? 1.25 : 0.92);

      // Phase 3: Persistent scorch marks + rising embers lasting 3.5s
      fx?.spawnScorch?.({ x: tx, y: 2, radius: isLast ? 114 : 92, lifeMs: 3500, color: 'rgba(34, 16, 52, 0.44)', glowRamp: 'violet' });
      fx?.spawnAsh?.({ x: tx, y: 12, count: 14, spread: 88, lifeMs: 3500, color: '#ffbe82' });

      let hitAny = false;
      for (const target of getAllActiveTargets(engine)) {
        if (Math.abs(target.x - tx) <= 104 + (target.radius || 28)) {
          const dmg = rollDamage(player.atk * perPillarMult, target.def, player.critChance + 0.16, player.critMult, target.isBoss);
          engine.damageTarget(target, dmg.amount, dmg.isCrit, { knockbackX: (target.x >= tx ? 1 : -1) * 140, knockbackY: 230, stagger: 26, source: 'judgment' });
          markHitFlash(target, 3);
          hitAny = true;
        }
      }
      engine.addScreenShake?.(hitAny ? (isLast ? 11.2 : 9.2) : 4.8, 0, -0.9);
      if (hitAny) engine.triggerHitStop?.(isLast ? 0.095 : 0.068);
    });
  }
  return true;
}
