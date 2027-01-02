/* ---------- Echoes of the Path: Boss State Machine & Patterns ---------- */
/* Coordinate convention: x horizontal, y >= 0 altitude ABOVE ground (+y UP). */
import { RPG_CONSTANTS } from '../data/rpgConfig.js';
import { BOSS_TYPES } from '../data/enemiesData.js';
import { clamp, lerp } from '../world/terrainMath.js';
import { createEnemy, createProjectile, nextEntityId, rollDamage } from './entities.js';

const DEFAULT_PATTERNS = ['slam', 'charge', 'barrage', 'summon', 'meteor', 'leap', 'teleport'];
const getArenaBounds = () => ({ minX: 120, maxX: (RPG_CONSTANTS?.WORLD_WIDTH ?? 3400) - 120 });

/** Create a boss entity from BOSS_TYPES with intro, aura, and teleport support. */
export function createBoss(bossId, x, _groundY = 0, _stageIndex = 0) {
  const dict = BOSS_TYPES || {};
  const fallbackKey = Object.keys(dict)[0];
  const cfg = dict[bossId] || dict[fallbackKey] || {};
  const scaleW = cfg.scaleW ?? 220;
  const scaleH = cfg.scaleH ?? 260;
  const maxHp = Math.round(cfg.hp ?? 520);
  const baseTelegraph = Math.max(0.62, cfg.telegraphTime ?? 0.68);
  const basePatterns = Array.isArray(cfg.attacks) && cfg.attacks.length > 0 ? [...cfg.attacks] : [...DEFAULT_PATTERNS];
  if (!basePatterns.includes('teleport')) basePatterns.push('teleport');

  return {
    id: nextEntityId(), bossId: bossId || fallbackKey || 'elderOak', isBoss: true,
    name: cfg.name || { vi: 'Hộ Vệ Cổ Đại', en: 'Ancient Guardian' },
    title: cfg.title || { vi: 'Linh Hồn Canh Giữ', en: 'Keeper of the Path' },
    introLine: cfg.introLine || { vi: 'Hộ vệ miền đất thức tỉnh!', en: 'The realm guardian awakens!' },
    enrageLine: cfg.enrageLine || { vi: 'Cơn gió đổi chiều... ta sẽ không lùi bước!', en: 'The winds shift... I shall not yield!' },
    sprite: cfg.sprite || null, spriteSrc: cfg.sprite || null, tint: cfg.tint || null, filter: cfg.tint || null,
    auraColor: cfg.auraColor || 'rgba(255, 183, 107, 0.48)', phase2Aura: cfg.phase2Aura || 'rgba(255, 66, 118, 0.72)',
    glowColor: cfg.auraColor || 'rgba(255, 183, 107, 0.48)', accentColor: cfg.phase2Aura || 'rgba(255, 66, 118, 0.72)',
    scaleW, scaleH, w: scaleW, h: scaleH, baseOffsetY: cfg.baseOffsetY ?? 0,
    phase: 1, phaseTransitionDone: false, phaseTransitionTimer: 0, phase2Invuln: 0, enrageBannerShown: false,
    x, y: cfg.baseOffsetY ?? 0, vx: 0, vy: 0, halfW: Math.round(scaleW * 0.36), height: scaleH, radius: Math.round(scaleW * 0.38),
    facing: -1, grounded: true, targetX: x, chargeDir: -1,
    maxHp, hp: maxHp, atk: Math.round(cfg.atk ?? 22), def: Math.round(cfg.def ?? 6), speed: cfg.speed ?? 120,
    xp: cfg.xp ?? 220, xpValue: cfg.xp ?? 220, gold: cfg.gold ?? 120, goldValue: cfg.gold ?? 120,
    projectileSprite: 'assets/effects/star.png', projectileColor: '#ffb56b',
    summonIds: Array.isArray(cfg.summonIds) && cfg.summonIds.length > 0 ? cfg.summonIds : null,
    knockbackResist: 0.82,
    state: 'intro', stateTimer: 1.35, attackCooldown: 1.05, telegraphTimer: 0, telegraphDuration: baseTelegraph, baseTelegraph,
    introTimer: 1.35, introDuration: 1.35, introProgress: 0, introRoarDone: false,
    randomOffset: Math.random() * Math.PI * 2, tiltAngle: 0, auraParticleTimer: 0.15,
    teleportCooldown: 4.5, recovering: false, comboStepCount: 0,
    attackPattern: null, lastPattern: null, patternTimer: 0, teleported: false,
    patterns: basePatterns,
    attackHitDone: false, meteorZones: [], barrageWavesLeft: 0, barrageWaveTimer: 0,
    staggerMeter: 0, staggerThreshold: Math.max(115, Math.round(maxHp * 0.22)), staggerTimer: 0,
    hurtFlash: 0, hitFlash: 0, hitFlashFrames: 0, bobPhase: 0, stridePhase: 0, scaleX: 1, scaleY: 1, afterimageTimer: 0,
    invulnTimer: 1.35, dead: false, deathTimer: 0, deathBurstDone: false, opacity: 1,
  };
}

/** Fill boss stagger meter; threshold grants a 2.4s vulnerable window (1.35x damage). */
export function applyBossStagger(boss, amount, engine) {
  if (!boss || boss.dead || boss.state === 'staggered' || boss.state === 'intro' || boss.phaseTransitionTimer > 0 || boss.phase2Invuln > 0) return;
  boss.staggerMeter += amount;
  if (boss.staggerMeter < boss.staggerThreshold) return;

  boss.staggerMeter = 0;
  boss.state = 'staggered';
  boss.recovering = true;
  boss.staggerTimer = boss.stateTimer = 2.4;
  boss.telegraphTimer = 0;
  boss.vx *= 0.2;
  boss.barrageWavesLeft = 0;
  boss.scaleX = 1.16;
  boss.scaleY = 0.85;

  engine.fx?.spawnRing?.({ x: boss.x, y: boss.y + boss.height * 0.35, radiusFrom: 20, radiusTo: 165, widthFrom: 11, widthTo: 1.5, lifeMs: 520, ramp: 'gold' });
  engine.fx?.spawnSparks?.({ x: boss.x, y: boss.y + boss.height * 0.45, count: 20, angleDeg: -90, spreadDeg: 180, speed: 250, lifeMs: 480, ramp: 'gold' });
  engine.audio?.playUiClick?.();
  engine.showBanner?.(engine.lang === 'en' ? 'STAGGERED! (+35% DMG)' : 'CHOÁNG VÁNG! (+35% SÁT THƯƠNG)', 1.6, 'stagger');
}

function chooseNextPattern(boss, player, engine) {
  const aliveMinions = (engine.enemies || []).filter((e) => !e.dead).length;
  const pool = boss.patterns.filter((p) => {
    if (p === 'summon' && aliveMinions >= 4) return false;
    if (p === 'teleport' && (boss.teleportCooldown || 0) > 0) return false;
    return true;
  });
  const safePool = pool.length > 0 ? pool : ['slam', 'barrage'];
  let filtered = safePool.filter((p) => p !== boss.lastPattern);
  if (filtered.length === 0) filtered = safePool;

  // Prefer tactical teleport right after a heavy combo chain
  if (boss.comboStepCount >= 2 && (boss.teleportCooldown || 0) <= 0 && filtered.includes('teleport') && Math.random() < 0.7) {
    boss.comboStepCount = 0;
    return 'teleport';
  }

  const dist = Math.abs(player.x - boss.x);
  if (dist > 440) {
    const ranged = filtered.filter((p) => ['charge', 'barrage', 'leap', 'meteor', 'teleport'].includes(p));
    if (ranged.length > 0 && Math.random() < 0.72) filtered = ranged;
  } else if (dist < 210) {
    const close = filtered.filter((p) => ['slam', 'leap', 'barrage', 'teleport'].includes(p));
    if (close.length > 0 && Math.random() < 0.65) filtered = close;
  }
  boss.comboStepCount = (boss.comboStepCount || 0) + 1;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

function enterTelegraph(boss, pattern, player, engine) {
  const { minX, maxX } = getArenaBounds();
  boss.attackPattern = boss.lastPattern = pattern;
  boss.state = 'telegraph';
  boss.recovering = false;
  boss.attackHitDone = false;
  boss.teleported = false;
  boss.vx = 0;

  // Tuned 0.6–1.0s ground telegraphs so player always reads & reacts clearly
  const baseDur = pattern === 'charge' ? 0.72
    : pattern === 'slam' ? 0.78
    : pattern === 'leap' ? 0.76
    : pattern === 'meteor' ? 0.85
    : pattern === 'teleport' ? 0.36
    : Math.max(0.62, boss.baseTelegraph);
  boss.telegraphDuration = baseDur * (boss.phase === 2 && pattern !== 'teleport' ? 0.88 : 1.0);
  boss.telegraphTimer = boss.stateTimer = boss.telegraphDuration;
  boss.facing = boss.chargeDir = player.x >= boss.x ? 1 : -1;
  boss.targetX = clamp(player.x, minX + 80, maxX - 80);

  const fx = engine.fx;
  const color = boss.phase === 2 ? '#ff4f6e' : '#f3985a';
  const durMs = Math.round(boss.telegraphDuration * 1000);

  if (pattern === 'slam') {
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.x, y: 2, radius: 215, color, durationMs: durMs });
  } else if (pattern === 'charge') {
    fx?.spawnTelegraph?.({ kind: 'line', x: boss.chargeDir > 0 ? boss.x : boss.x - 560, y: 44, width: 560, height: 76, angle: 0, color, durationMs: Math.max(720, durMs) });
  } else if (pattern === 'barrage') {
    fx?.spawnCharge?.({ x: boss.x + boss.facing * 24, y: boss.y + boss.height * 0.5, radius: 84, durationMs: durMs, ramp: boss.phase === 2 ? 'violet' : 'fire', count: 12 });
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.x, y: boss.y + boss.height * 0.45, rx: 84, ry: 84, color: boss.projectileColor, durationMs: durMs });
  } else if (pattern === 'summon') {
    fx?.spawnRing?.({ x: boss.x, y: 8, radiusFrom: 30, radiusTo: 180, widthFrom: 8, widthTo: 1.5, lifeMs: durMs, ramp: 'violet' });
  } else if (pattern === 'meteor') {
    boss.meteorZones = [];
    const count = boss.phase === 2 ? 5 : 4;
    for (let i = 0; i < count; i++) {
      const mx = clamp(player.x + (i - (count - 1) * 0.5) * 142 + (Math.random() - 0.5) * 34, minX + 40, maxX - 40);
      const delay = i * 0.14;
      boss.meteorZones.push({ x: mx, fired: false, delay });
      fx?.spawnTelegraph?.({ kind: 'circle', x: mx, y: 2, radius: 74, color, durationMs: Math.round(clamp(boss.telegraphDuration + delay, 0.75, 1.05) * 1000) });
    }
  } else if (pattern === 'leap') {
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.targetX, y: 2, radius: 175, color, durationMs: Math.round(Math.min(1.0, boss.telegraphDuration + 0.24) * 1000) });
  } else if (pattern === 'teleport') {
    fx?.spawnCharge?.({ x: boss.x, y: boss.y + boss.height * 0.45, radius: 92, durationMs: durMs, ramp: boss.phase === 2 ? 'violet' : 'shadow', count: 10 });
  }
}

function fireBarrageWave(boss, player, engine) {
  const count = boss.phase === 2 ? 7 : 5;
  const ox = boss.x + boss.facing * 28;
  const oy = boss.y + boss.height * 0.52;
  const baseAngle = Math.atan2(player.y + 48 - oy, player.x - ox);
  const spread = boss.phase === 2 ? 1.2 : 0.92;
  const speed = boss.phase === 2 ? 425 : 355;

  for (let i = 0; i < count; i++) {
    const angle = baseAngle + (count === 1 ? 0 : i / (count - 1) - 0.5) * spread;
    engine.projectiles.push(createProjectile({
      owner: 'boss', kind: 'bossOrb', x: ox, y: oy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      speed, radius: 15, damage: Math.round(boss.atk * 0.85), life: 3.1,
      color: boss.phase === 2 ? '#ff6ea2' : boss.projectileColor,
      glowColor: boss.phase2Aura,
      colorRamp: boss.phase === 2 ? ['#ffffff', '#ff8cb8', '#a038c4'] : ['#fff7dc', '#ffbe66', '#e25c4c'],
      spriteSrc: boss.projectileSprite, trail: [{ x: ox, y: oy }], maxTrail: 12, spinSpeed: 5.0,
    }));
  }
  engine.fx?.spawnRing?.({ x: ox, y: oy, radiusFrom: 16, radiusTo: 82, squash: 0.9, lifeMs: 280, ramp: boss.phase === 2 ? 'violet' : 'fire' });
  engine.audio?.playBolt?.();
}

function enterAttack(boss, player, engine) {
  boss.state = 'attack';
  boss.attackHitDone = false;
  boss.patternTimer = 0;
  const p = boss.attackPattern;

  if (p === 'slam') {
    boss.vy = 360; boss.grounded = false; boss.stateTimer = 0.92;
  } else if (p === 'charge') {
    boss.vx = boss.chargeDir * (boss.phase === 2 ? 660 : 540);
    boss.stateTimer = 0.78; boss.afterimageTimer = 0.02;
    engine.addScreenShake?.(4.5, boss.chargeDir, 0);
  } else if (p === 'barrage') {
    boss.barrageWavesLeft = boss.phase === 2 ? 2 : 1;
    boss.barrageWaveTimer = 0;
    boss.stateTimer = boss.phase === 2 ? 1.12 : 0.65;
  } else if (p === 'summon') {
    const { minX, maxX } = getArenaBounds();
    const pool = boss.summonIds || ['slimeFrog'];
    const alive = (engine.enemies || []).filter((e) => !e.dead).length;
    const toSpawn = Math.max(0, Math.min(2, 4 - alive));
    for (let i = 0; i < toSpawn; i++) {
      const sx = clamp(boss.x + (i === 0 ? -1 : 1) * (145 + Math.random() * 55), minX + 40, maxX - 40);
      engine.enemies.push(createEnemy(pool[Math.floor(Math.random() * pool.length)], sx, 0, 0.92));
      engine.fx?.spawnRing?.({ x: sx, y: 8, radiusFrom: 12, radiusTo: 72, lifeMs: 420, ramp: 'violet' });
      engine.fx?.spawnSparks?.({ x: sx, y: 28, count: 12, angleDeg: -90, spreadDeg: 140, speed: 190, lifeMs: 420, ramp: 'violet' });
    }
    boss.stateTimer = 0.72; engine.audio?.playPortal?.();
  } else if (p === 'meteor') {
    boss.stateTimer = 1.05;
  } else if (p === 'leap') {
    boss.vx = (boss.targetX - boss.x) / 0.72; boss.vy = 520; boss.grounded = false; boss.stateTimer = 1.05;
  } else if (p === 'teleport') {
    const { minX, maxX } = getArenaBounds();
    const fx = engine.fx;
    // Vanish smoke burst at old position
    fx?.spawnSmoke?.({ x: boss.x, y: boss.y + boss.height * 0.42, count: 12, spread: 88, rise: 48, lifeMs: 720, color: boss.phase === 2 ? 'rgba(92, 26, 78, 0.7)' : 'rgba(56, 48, 62, 0.65)', scale: 1.3 });
    engine.audio?.playBossTeleport?.();
    const side = player.x >= boss.x ? 1 : -1;
    const offset = (boss.phase === 2 ? 250 : 320) * (Math.random() < 0.55 ? side : -side);
    boss.targetX = clamp(player.x + offset, minX + 90, maxX - 90);
    boss.opacity = 0.12;
    boss.invulnTimer = Math.max(boss.invulnTimer || 0, 0.34);
    boss.stateTimer = 0.42;
    boss.teleportCooldown = boss.phase === 2 ? 4.2 : 6.0;
  }
}

function triggerPhase2(boss, engine) {
  boss.phase = 2; boss.phaseTransitionDone = true;
  boss.phaseTransitionTimer = 1.5;
  boss.phase2Invuln = 1.5;
  boss.invulnTimer = Math.max(boss.invulnTimer || 0, 1.5);
  boss.state = 'recover'; boss.recovering = false; boss.stateTimer = 1.5;
  boss.vx = 0; boss.telegraphTimer = 0; boss.barrageWavesLeft = 0;
  boss.auraColor = boss.glowColor = boss.phase2Aura;
  boss.projectileColor = '#ff6ea2';

  const fx = engine.fx;
  fx?.spawnExplosion?.({ x: boss.x, y: boss.y + boss.height * 0.4, radius: 220, ramp: 'violet', intensity: 1.35, withScorch: true, withSmoke: true, withShockwave: true });
  fx?.spawnRing?.({ x: boss.x, y: boss.y + 18, radiusFrom: 30, radiusTo: 360, widthFrom: 16, widthTo: 2, lifeMs: 840, ramp: 'fire' });
  fx?.spawnRing?.({ x: boss.x, y: boss.y + 32, radiusFrom: 20, radiusTo: 240, widthFrom: 10, widthTo: 1.5, lifeMs: 620, ramp: 'violet' });
  fx?.spawnSparks?.({ x: boss.x, y: boss.y + boss.height * 0.45, count: 34, angleDeg: -90, spreadDeg: 180, speed: 350, lifeMs: 700, ramp: 'fire' });
  fx?.spawnAsh?.({ x: boss.x, y: boss.y + 30, count: 22, spread: 160, lifeMs: 2800, color: '#ff6ea2' });

  // Outward knockback shockwave pushing player safely away if close
  const player = engine.player;
  if (player && Math.abs(player.x - boss.x) < 290) {
    const pushDir = player.x >= boss.x ? 1 : -1;
    player.vx = pushDir * 440;
    player.vy = Math.max(player.vy, 190);
    player.grounded = false;
  }

  engine.bossPhase2Active = true;
  engine.addScreenShake?.(12, 0, -0.8);
  engine.audio?.playBossPhase2?.();
  engine.audio?.playExplosion?.(1.1);
  if (!boss.enrageBannerShown) {
    boss.enrageBannerShown = true;
    const line = typeof boss.enrageLine === 'string' ? boss.enrageLine : boss.enrageLine?.[engine.lang || 'vi'] || boss.enrageLine?.en || 'Phase 2!';
    engine.showBanner?.(line, 2.8, 'bossPhase2');
  }
}

function updateBossAura(boss, dt, fx) {
  boss.auraParticleTimer = (boss.auraParticleTimer || 0) - dt;
  if (boss.auraParticleTimer > 0) return;
  boss.auraParticleTimer = boss.phase === 2 ? 0.14 : 0.24;
  const isP2 = boss.phase === 2;
  fx?.spawnAsh?.({
    x: boss.x + (Math.random() - 0.5) * boss.w * 0.72,
    y: boss.y + Math.random() * boss.height * 0.48,
    count: isP2 ? 3 : 2, spread: 44, lifeMs: isP2 ? 1200 : 1450,
    color: isP2 ? (Math.random() < 0.5 ? '#ff4a6e' : '#c06bff') : '#ffbe66',
  });
  if (isP2) {
    fx?.spawnSmoke?.({
      x: boss.x + (Math.random() - 0.5) * boss.w * 0.5,
      y: boss.y + 16, count: 1, spread: 36, rise: 54, lifeMs: 900,
      color: 'rgba(84, 20, 62, 0.36)', scale: 0.9,
    });
  }
}

/** Update boss intro, aura presence, Phase 2 transition, telegraphs & patterns. */
export function updateBossAI(boss, dt, engine) {
  if (!boss) return;
  boss.bobPhase += dt * (boss.phase === 2 ? 2.6 : 1.75);
  boss.hurtFlash = Math.max(0, boss.hurtFlash - dt * 5);
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 6);
  if ((boss.hitFlashFrames || 0) > 0) boss.hitFlashFrames = Math.max(0, boss.hitFlashFrames - 1);
  if ((boss.invulnTimer || 0) > 0) boss.invulnTimer = Math.max(0, boss.invulnTimer - dt);
  if ((boss.teleportCooldown || 0) > 0) boss.teleportCooldown = Math.max(0, boss.teleportCooldown - dt);

  // Slow deep breathing seeded by randomOffset
  const breath = Math.sin(boss.bobPhase + (boss.randomOffset || 0)) * (boss.phase === 2 ? 0.045 : 0.036);
  boss.scaleX = lerp(boss.scaleX || 1, 1 + breath, Math.min(1, dt * 8));
  boss.scaleY = lerp(boss.scaleY || 1, 1 - breath, Math.min(1, dt * 8));
  boss.tiltAngle = lerp(boss.tiltAngle || 0, clamp(boss.vx / 520, -0.14, 0.14), Math.min(1, dt * 7));

  if (boss.dead) {
    if (!boss.deathBurstDone) {
      boss.deathBurstDone = true;
      engine.fx?.spawnDeathBurst?.({ x: boss.x, y: boss.y + boss.height * 0.45, color: boss.phase2Aura, ramp: 'gold', count: 32, isBoss: true });
      engine.fx?.spawnExplosion?.({ x: boss.x, y: boss.y + 36, radius: 195, ramp: 'gold', intensity: 1.4, withScorch: true, withSmoke: true, withShockwave: true });
      engine.audio?.playExplosion?.(1.35);
    }
    boss.deathTimer += dt;
    boss.opacity = Math.max(0, 1 - boss.deathTimer / 1.15);
    return;
  }

  const player = engine.player;
  if (!player) return;

  // Ambient aura embers / dark smoke matching current phase
  updateBossAura(boss, dt, engine.fx);

  // Intro state: 1.35s dramatic spawn fill while invulnerable
  if (boss.state === 'intro') {
    boss.introTimer = Math.max(0, (boss.introTimer ?? 1.35) - dt);
    boss.introProgress = clamp(1 - boss.introTimer / Math.max(0.01, boss.introDuration ?? 1.35), 0, 1);
    boss.invulnTimer = Math.max(boss.invulnTimer || 0, 0.2);
    boss.facing = player.x >= boss.x ? 1 : -1;
    if (!boss.introRoarDone && boss.introTimer <= (boss.introDuration ?? 1.35) - 0.15) {
      boss.introRoarDone = true;
      engine.audio?.playBossRoar?.();
      engine.fx?.spawnRing?.({ x: boss.x, y: boss.y + 20, radiusFrom: 24, radiusTo: 290, widthFrom: 16, widthTo: 2, lifeMs: 820, ramp: 'fire' });
      engine.fx?.spawnExplosion?.({ x: boss.x, y: boss.y + 42, radius: 150, ramp: 'gold', intensity: 0.9, withScorch: false, withSmoke: true, withShockwave: true });
      engine.addScreenShake?.(10.5, 0, -0.8);
    }
    if (boss.introTimer <= 0) {
      boss.introProgress = 1;
      boss.state = 'approach';
      boss.stateTimer = 0.85;
    }
    applyBossPhysics(boss, dt);
    return;
  }

  if (boss.phase === 1 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5 && !boss.phaseTransitionDone) triggerPhase2(boss, engine);
  if ((boss.phase2Invuln || 0) > 0) boss.phase2Invuln = Math.max(0, boss.phase2Invuln - dt);
  if (boss.phaseTransitionTimer > 0) {
    boss.phaseTransitionTimer -= dt;
    boss.vx *= 0.85;
    boss.invulnTimer = Math.max(boss.invulnTimer || 0, 0.18);
    applyBossPhysics(boss, dt);
    return;
  }
  if (boss.state !== 'staggered' && boss.staggerMeter > 0) boss.staggerMeter = Math.max(0, boss.staggerMeter - dt * 5);

  const speedMult = boss.phase === 2 ? 1.25 : 1.0;
  boss.stateTimer -= dt;

  switch (boss.state) {
    case 'idle':
      boss.vx *= 0.85; boss.facing = player.x >= boss.x ? 1 : -1;
      if (boss.stateTimer <= 0) { boss.state = 'approach'; boss.stateTimer = 1.0; }
      break;
    case 'staggered':
      boss.staggerTimer -= dt; boss.vx *= 0.82;
      if (boss.staggerTimer <= 0) { boss.state = 'recover'; boss.recovering = false; boss.stateTimer = 0.45; }
      break;
    case 'approach': {
      boss.recovering = false;
      const dx = player.x - boss.x;
      boss.facing = dx >= 0 ? 1 : -1;
      boss.attackCooldown -= dt * speedMult;
      boss.vx = Math.abs(dx) > 225 ? lerp(boss.vx, boss.facing * boss.speed * speedMult, Math.min(1, dt * 6)) : boss.vx * 0.85;
      if (boss.attackCooldown <= 0 || boss.stateTimer <= 0) enterTelegraph(boss, chooseNextPattern(boss, player, engine), player, engine);
      break;
    }
    case 'telegraph':
      boss.vx *= 0.8; boss.telegraphTimer = Math.max(0, boss.telegraphTimer - dt);
      if (boss.telegraphTimer <= 0) enterAttack(boss, player, engine);
      break;
    case 'attack': updateBossAttack(boss, dt, player, engine); break;
    case 'recover':
      boss.vx *= 0.86;
      if (boss.stateTimer <= 0) {
        boss.recovering = false;
        boss.state = 'approach';
        boss.attackCooldown = (boss.phase === 2 ? 0.78 : 1.18) + Math.random() * 0.38;
        boss.stateTimer = 0.9;
      }
      break;
    default: boss.state = 'approach'; boss.recovering = false; break;
  }
  applyBossPhysics(boss, dt);
}

function updateBossAttack(boss, dt, player, engine) {
  const fx = engine.fx;
  const p = boss.attackPattern;
  boss.patternTimer += dt;

  if (p === 'slam') {
    if (boss.grounded && boss.patternTimer > 0.16 && !boss.attackHitDone) {
      boss.attackHitDone = true; boss.scaleX = 1.28; boss.scaleY = 0.76;
      fx?.spawnExplosion?.({ x: boss.x, y: 16, radius: 190, ramp: boss.phase === 2 ? 'violet' : 'fire', intensity: 1.15, withScorch: true, withSmoke: true, withShockwave: true });
      fx?.spawnScorch?.({ x: boss.x, y: 2, radius: 145, lifeMs: 3200, color: 'rgba(34, 18, 16, 0.5)', glowRamp: 'fire' });
      fx?.spawnAsh?.({ x: boss.x, y: 10, count: 16, spread: 130, lifeMs: 2600, color: '#ffb56b' });
      fx?.spawnDust?.({ x: boss.x, y: 4, count: 14, spread: 140, rise: 36, lifeMs: 520 });
      engine.addScreenShake?.(10.8, 0, -1); engine.audio?.playLand?.(); engine.audio?.playExplosion?.(1.0);
      if (Math.abs(player.x - boss.x) <= 215 && player.y <= 78) {
        engine.damagePlayer(rollDamage(boss.atk * 1.15, player.def, 0.05, 1.3).amount, player.x >= boss.x ? 1 : -1, 310);
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss, true);
  } else if (p === 'charge') {
    boss.afterimageTimer -= dt;
    if (boss.afterimageTimer <= 0) {
      boss.afterimageTimer = 0.055;
      fx?.spawnAfterimage?.({ x: boss.x, y: boss.y, facing: boss.facing, scaleX: 1.2, scaleY: 1.0, lifeMs: 260, color: boss.phase2Aura, src: boss.sprite });
      fx?.spawnDust?.({ x: boss.x - boss.chargeDir * 30, y: 4, count: 3, spread: 34, rise: 18, lifeMs: 300 });
    }
    if (!boss.attackHitDone && Math.abs(player.x - boss.x) <= boss.halfW + 34 && Math.abs(player.y - boss.y) <= boss.height * 0.65) {
      boss.attackHitDone = true;
      engine.addScreenShake?.(7.2, boss.chargeDir, -0.2);
      engine.damagePlayer(rollDamage(boss.atk * 1.1, player.def, 0.05, 1.3).amount, boss.chargeDir, 370);
    }
    if (boss.stateTimer <= 0) { boss.vx *= 0.25; finishAttack(boss, true); }
  } else if (p === 'barrage') {
    boss.vx *= 0.85;
    if (boss.barrageWavesLeft > 0) {
      boss.barrageWaveTimer -= dt;
      if (boss.barrageWaveTimer <= 0) {
        fireBarrageWave(boss, player, engine);
        boss.barrageWavesLeft--;
        boss.barrageWaveTimer = 0.4;
      }
    }
    if (boss.stateTimer <= 0 && boss.barrageWavesLeft <= 0) finishAttack(boss, false);
  } else if (p === 'summon') {
    boss.vx *= 0.85;
    if (boss.stateTimer <= 0) finishAttack(boss, false);
  } else if (p === 'meteor') {
    boss.vx *= 0.85;
    for (const z of boss.meteorZones) {
      if (!z.fired && boss.patternTimer >= z.delay) {
        z.fired = true;
        fx?.spawnExplosion?.({ x: z.x, y: 20, radius: 98, ramp: boss.phase === 2 ? 'violet' : 'fire', intensity: 0.95, withScorch: true, withSmoke: true, withShockwave: true });
        fx?.spawnPillar?.({ x: z.x, y: 0, width: 84, height: 580, lifeMs: 560, ramp: boss.phase === 2 ? 'fire' : 'gold' });
        fx?.spawnScorch?.({ x: z.x, y: 2, radius: 74, lifeMs: 3000, color: 'rgba(32, 16, 16, 0.46)', glowRamp: 'fire' });
        fx?.spawnAsh?.({ x: z.x, y: 12, count: 10, spread: 62, lifeMs: 2500, color: '#ffbe66' });
        engine.addScreenShake?.(5.2, 0, -0.85);
        engine.audio?.playExplosion?.(0.85);
        if (Math.abs(player.x - z.x) <= 68 && player.y <= 92) {
          engine.damagePlayer(rollDamage(boss.atk, player.def, 0.05, 1.3).amount, player.x >= z.x ? 1 : -1, 185);
        }
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss, true);
  } else if (p === 'leap') {
    if (boss.grounded && boss.patternTimer > 0.25 && !boss.attackHitDone) {
      boss.attackHitDone = true; boss.vx *= 0.2; boss.scaleX = 1.28; boss.scaleY = 0.74;
      fx?.spawnExplosion?.({ x: boss.x, y: 16, radius: 165, ramp: boss.phase === 2 ? 'violet' : 'fire', intensity: 1.05, withScorch: true, withSmoke: true, withShockwave: true });
      fx?.spawnScorch?.({ x: boss.x, y: 2, radius: 125, lifeMs: 3000, color: 'rgba(32, 18, 16, 0.48)', glowRamp: 'fire' });
      fx?.spawnDust?.({ x: boss.x, y: 4, count: 14, spread: 120, rise: 32, lifeMs: 480 });
      engine.addScreenShake?.(9.8, 0, -1); engine.audio?.playLand?.(); engine.audio?.playExplosion?.(0.95);
      if (Math.abs(player.x - boss.x) <= 172 && player.y <= 78) {
        engine.damagePlayer(rollDamage(boss.atk * 1.2, player.def, 0.05, 1.3).amount, player.x >= boss.x ? 1 : -1, 320);
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss, true);
  } else if (p === 'teleport') {
    if (!boss.teleported && boss.patternTimer >= 0.16) {
      boss.teleported = true;
      boss.x = boss.targetX;
      boss.facing = player.x >= boss.x ? 1 : -1;
      boss.opacity = 1;
      fx?.spawnSmoke?.({ x: boss.x, y: boss.y + boss.height * 0.42, count: 12, spread: 92, rise: 52, lifeMs: 740, color: boss.phase === 2 ? 'rgba(116, 32, 92, 0.72)' : 'rgba(64, 54, 72, 0.65)', scale: 1.3 });
      fx?.spawnRing?.({ x: boss.x, y: boss.y + 18, radiusFrom: 18, radiusTo: 155, widthFrom: 10, widthTo: 1.5, lifeMs: 420, ramp: boss.phase === 2 ? 'violet' : 'shadow' });
      engine.audio?.playBossTeleport?.();
    }
    if (boss.stateTimer <= 0) { boss.opacity = 1; finishAttack(boss, false); }
  } else {
    finishAttack(boss, false);
  }
}

function finishAttack(boss, isHeavy = false) {
  boss.state = 'recover';
  boss.recovering = Boolean(isHeavy);
  boss.stateTimer = isHeavy
    ? (boss.phase === 2 ? 1.15 : 1.65)
    : (boss.phase === 2 ? 0.65 : 0.95);
  boss.attackPattern = null;
}

function applyBossPhysics(boss, dt) {
  const { minX, maxX } = getArenaBounds();
  const baseFloor = boss.baseOffsetY || 0;
  const prevX = boss.x;
  boss.x = clamp(boss.x + boss.vx * dt, minX, maxX);
  boss.stridePhase += Math.abs(boss.x - prevX) / 68;
  if (!boss.grounded || boss.vy > 0) {
    boss.vy -= (RPG_CONSTANTS?.GRAVITY ?? 1420) * dt;
    boss.y += boss.vy * dt;
    if (boss.y <= baseFloor) { boss.y = baseFloor; boss.vy = 0; boss.grounded = true; }
  } else {
    boss.y = baseFloor;
  }
}
