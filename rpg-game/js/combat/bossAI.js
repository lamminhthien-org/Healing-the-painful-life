/* ---------- Echoes of the Path: Boss State Machine & Patterns ---------- */
/* Coordinate convention: x horizontal, y >= 0 altitude ABOVE ground (+y UP). */
import { RPG_CONSTANTS } from '../data/rpgConfig.js';
import { BOSS_TYPES } from '../data/enemiesData.js';
import { clamp, lerp } from '../world/terrainMath.js';
import { createEnemy, createProjectile, nextEntityId, rollDamage } from './entities.js';

const DEFAULT_PATTERNS = ['slam', 'charge', 'barrage', 'summon', 'meteor', 'leap'];
const getArenaBounds = () => ({ minX: 120, maxX: (RPG_CONSTANTS?.WORLD_WIDTH ?? 3400) - 120 });

/** Create a boss entity from BOSS_TYPES. */
export function createBoss(bossId, x, _groundY = 0, _stageIndex = 0) {
  const dict = BOSS_TYPES || {};
  const fallbackKey = Object.keys(dict)[0];
  const cfg = dict[bossId] || dict[fallbackKey] || {};
  const scaleW = cfg.scaleW ?? 220;
  const scaleH = cfg.scaleH ?? 260;
  const maxHp = Math.round(cfg.hp ?? 520);
  const baseTelegraph = Math.max(0.5, cfg.telegraphTime ?? 0.64);

  return {
    id: nextEntityId(), bossId: bossId || fallbackKey || 'elderOak', isBoss: true,
    name: cfg.name || { vi: 'Hộ Vệ Cổ Đại', en: 'Ancient Guardian' },
    title: cfg.title || { vi: 'Linh Hồn Canh Giữ', en: 'Keeper of the Path' },
    introLine: cfg.introLine || { vi: 'Hộ vệ miền đất thức tỉnh!', en: 'The realm guardian awakens!' },
    enrageLine: cfg.enrageLine || { vi: 'Cơn gió đổi chiều... ta sẽ không lùi bước!', en: 'The winds shift... I shall not yield!' },
    sprite: cfg.sprite || null, spriteSrc: cfg.sprite || null, tint: cfg.tint || null, filter: cfg.tint || null,
    auraColor: cfg.auraColor || 'rgba(255, 183, 107, 0.48)', phase2Aura: cfg.phase2Aura || 'rgba(255, 108, 92, 0.65)',
    glowColor: cfg.auraColor || 'rgba(255, 183, 107, 0.48)', accentColor: cfg.phase2Aura || 'rgba(255, 108, 92, 0.65)',
    scaleW, scaleH, w: scaleW, h: scaleH, baseOffsetY: cfg.baseOffsetY ?? 0,
    phase: 1, phaseTransitionDone: false, phaseTransitionTimer: 0, enrageBannerShown: false,
    x, y: cfg.baseOffsetY ?? 0, vx: 0, vy: 0, halfW: Math.round(scaleW * 0.36), height: scaleH, radius: Math.round(scaleW * 0.38),
    facing: -1, grounded: true, targetX: x, chargeDir: -1,
    maxHp, hp: maxHp, atk: Math.round(cfg.atk ?? 22), def: Math.round(cfg.def ?? 6), speed: cfg.speed ?? 120,
    xp: cfg.xp ?? 220, xpValue: cfg.xp ?? 220, gold: cfg.gold ?? 120, goldValue: cfg.gold ?? 120,
    projectileSprite: 'assets/effects/star.png', projectileColor: '#ffb56b',
    summonIds: Array.isArray(cfg.summonIds) && cfg.summonIds.length > 0 ? cfg.summonIds : null,
    knockbackResist: 0.82,
    state: 'idle', stateTimer: 1.0, attackCooldown: 1.05, telegraphTimer: 0, telegraphDuration: baseTelegraph, baseTelegraph,
    attackPattern: null, lastPattern: null, patternTimer: 0,
    patterns: Array.isArray(cfg.attacks) && cfg.attacks.length > 0 ? [...cfg.attacks] : [...DEFAULT_PATTERNS],
    attackHitDone: false, meteorZones: [], barrageWavesLeft: 0, barrageWaveTimer: 0,
    staggerMeter: 0, staggerThreshold: Math.max(115, Math.round(maxHp * 0.22)), staggerTimer: 0,
    hurtFlash: 0, hitFlash: 0, bobPhase: 0, stridePhase: 0, scaleX: 1, scaleY: 1, afterimageTimer: 0,
    dead: false, deathTimer: 0, opacity: 1,
  };
}

/** Fill boss stagger meter; threshold grants a 2.4s vulnerable window (1.35x damage). */
export function applyBossStagger(boss, amount, engine) {
  if (!boss || boss.dead || boss.state === 'staggered' || boss.phaseTransitionTimer > 0) return;
  boss.staggerMeter += amount;
  if (boss.staggerMeter < boss.staggerThreshold) return;

  boss.staggerMeter = 0;
  boss.state = 'staggered';
  boss.staggerTimer = boss.stateTimer = 2.4;
  boss.telegraphTimer = 0;
  boss.vx *= 0.2;
  boss.barrageWavesLeft = 0;
  boss.scaleX = 1.15;
  boss.scaleY = 0.86;

  engine.fx?.spawnRing?.({ x: boss.x, y: boss.y + boss.height * 0.35, radiusFrom: 20, radiusTo: 165, widthFrom: 11, widthTo: 1.5, lifeMs: 520, ramp: 'gold' });
  engine.fx?.spawnSparks?.({ x: boss.x, y: boss.y + boss.height * 0.45, count: 20, angleDeg: 90, spreadDeg: 180, speed: 250, lifeMs: 480, ramp: 'gold' });
  engine.audio?.playUiClick?.();
  engine.showBanner?.(engine.lang === 'en' ? 'STAGGERED! (+35% DMG)' : 'CHOÁNG VÁNG! (+35% SÁT THƯƠNG)', 1.6, 'stagger');
}

function chooseNextPattern(boss, player, engine) {
  const aliveMinions = (engine.enemies || []).filter((e) => !e.dead).length;
  const pool = boss.patterns.filter((p) => p !== 'summon' || aliveMinions < 4);
  const safePool = pool.length > 0 ? pool : ['slam', 'barrage'];
  let filtered = safePool.filter((p) => p !== boss.lastPattern);
  if (filtered.length === 0) filtered = safePool;

  const dist = Math.abs(player.x - boss.x);
  if (dist > 440) {
    const ranged = filtered.filter((p) => ['charge', 'barrage', 'leap', 'meteor'].includes(p));
    if (ranged.length > 0 && Math.random() < 0.72) filtered = ranged;
  } else if (dist < 210) {
    const close = filtered.filter((p) => ['slam', 'leap', 'barrage'].includes(p));
    if (close.length > 0 && Math.random() < 0.65) filtered = close;
  }
  return filtered[Math.floor(Math.random() * filtered.length)];
}

function enterTelegraph(boss, pattern, player, engine) {
  const { minX, maxX } = getArenaBounds();
  boss.attackPattern = boss.lastPattern = pattern;
  boss.state = 'telegraph';
  boss.attackHitDone = false;
  boss.vx = 0;

  const mult = pattern === 'meteor' ? 1.25 : pattern === 'charge' ? 1.12 : pattern === 'summon' ? 1.18 : 1.0;
  boss.telegraphDuration = Math.max(0.5, Math.max(0.55, boss.baseTelegraph) * mult * (boss.phase === 2 ? 0.86 : 1.0));
  boss.telegraphTimer = boss.stateTimer = boss.telegraphDuration;
  boss.facing = boss.chargeDir = player.x >= boss.x ? 1 : -1;
  boss.targetX = clamp(player.x, minX + 80, maxX - 80);

  const fx = engine.fx;
  const color = boss.phase === 2 ? '#ff6472' : '#f3985a';
  const durMs = Math.round(boss.telegraphDuration * 1000);

  if (pattern === 'slam') {
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.x, y: 2, radius: 215, color, durationMs: durMs });
  } else if (pattern === 'charge') {
    fx?.spawnTelegraph?.({ kind: 'line', x: boss.chargeDir > 0 ? boss.x : boss.x - 560, y: 44, width: 560, height: 76, angle: 0, color, durationMs: durMs });
  } else if (pattern === 'barrage') {
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.x, y: boss.y + boss.height * 0.45, rx: 84, ry: 84, color: boss.projectileColor, durationMs: durMs });
  } else if (pattern === 'summon') {
    fx?.spawnRing?.({ x: boss.x, y: 8, radiusFrom: 30, radiusTo: 180, widthFrom: 8, widthTo: 1.5, lifeMs: durMs, ramp: 'violet' });
  } else if (pattern === 'meteor') {
    boss.meteorZones = [];
    for (let i = 0; i < 4; i++) {
      const mx = clamp(player.x + (i - 1.5) * 150 + (Math.random() - 0.5) * 38, minX + 40, maxX - 40);
      const delay = i * 0.14;
      boss.meteorZones.push({ x: mx, fired: false, delay });
      fx?.spawnTelegraph?.({ kind: 'circle', x: mx, y: 2, radius: 74, color, durationMs: Math.round((boss.telegraphDuration + delay) * 1000) });
    }
  } else if (pattern === 'leap') {
    fx?.spawnTelegraph?.({ kind: 'circle', x: boss.targetX, y: 2, radius: 175, color, durationMs: Math.round((boss.telegraphDuration + 0.52) * 1000) });
  }
}

function fireBarrageWave(boss, player, engine) {
  const count = boss.phase === 2 ? 7 : 5;
  const ox = boss.x + boss.facing * 28;
  const oy = boss.y + boss.height * 0.52;
  const baseAngle = Math.atan2(player.y + 48 - oy, player.x - ox);
  const spread = boss.phase === 2 ? 1.15 : 0.92;
  const speed = boss.phase === 2 ? 415 : 355;

  for (let i = 0; i < count; i++) {
    const angle = baseAngle + (count === 1 ? 0 : i / (count - 1) - 0.5) * spread;
    engine.projectiles.push(createProjectile({
      owner: 'boss', kind: 'bossOrb', x: ox, y: oy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      speed, radius: 15, damage: Math.round(boss.atk * 0.85), life: 3.1, color: boss.projectileColor,
      glowColor: boss.phase2Aura, colorRamp: ['#fff7dc', '#ffbe66', '#e25c4c'], spriteSrc: boss.projectileSprite, spinSpeed: 5.0,
    }));
  }
  engine.fx?.spawnRing?.({ x: ox, y: oy, radiusFrom: 16, radiusTo: 82, squash: 0.9, lifeMs: 280, ramp: 'fire' });
  engine.audio?.playBolt?.();
}

function enterAttack(boss, _player, engine) {
  boss.state = 'attack';
  boss.attackHitDone = false;
  boss.patternTimer = 0;
  const p = boss.attackPattern;

  if (p === 'slam') {
    boss.vy = 360; boss.grounded = false; boss.stateTimer = 0.92;
  } else if (p === 'charge') {
    boss.vx = boss.chargeDir * (boss.phase === 2 ? 640 : 535);
    boss.stateTimer = 0.78; boss.afterimageTimer = 0.02; engine.addScreenShake?.(4);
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
      engine.fx?.spawnSparks?.({ x: sx, y: 28, count: 12, angleDeg: 90, spreadDeg: 140, speed: 190, lifeMs: 420, ramp: 'violet' });
    }
    boss.stateTimer = 0.72; engine.audio?.playPortal?.();
  } else if (p === 'meteor') {
    boss.stateTimer = 0.95;
  } else if (p === 'leap') {
    boss.vx = (boss.targetX - boss.x) / 0.72; boss.vy = 520; boss.grounded = false; boss.stateTimer = 1.05;
  }
}

function triggerPhase2(boss, engine) {
  boss.phase = 2; boss.phaseTransitionDone = true; boss.phaseTransitionTimer = 0.95;
  boss.state = 'recover'; boss.stateTimer = 0.95; boss.vx = 0; boss.telegraphTimer = 0; boss.barrageWavesLeft = 0;
  boss.auraColor = boss.glowColor = boss.phase2Aura;

  engine.fx?.spawnRing?.({ x: boss.x, y: boss.y + 18, radiusFrom: 30, radiusTo: 340, widthFrom: 16, widthTo: 2, lifeMs: 820, ramp: 'fire' });
  engine.fx?.spawnRing?.({ x: boss.x, y: boss.y + 32, radiusFrom: 20, radiusTo: 220, widthFrom: 10, widthTo: 1.5, lifeMs: 620, ramp: 'gold' });
  engine.fx?.spawnSparks?.({ x: boss.x, y: boss.y + boss.height * 0.45, count: 32, angleDeg: 90, spreadDeg: 180, speed: 340, lifeMs: 680, ramp: 'fire' });

  engine.bossPhase2Active = true;
  engine.addScreenShake?.(11);
  engine.audio?.playBossRoar?.();
  if (!boss.enrageBannerShown) {
    boss.enrageBannerShown = true;
    const line = typeof boss.enrageLine === 'string' ? boss.enrageLine : boss.enrageLine?.[engine.lang || 'vi'] || boss.enrageLine?.en || 'Phase 2!';
    engine.showBanner?.(line, 2.8, 'bossPhase2');
  }
}

/** Update boss state machine, physics, telegraphs, and pattern execution. */
export function updateBossAI(boss, dt, engine) {
  if (!boss) return;
  boss.bobPhase += dt * (boss.phase === 2 ? 3.2 : 2.1);
  boss.hurtFlash = Math.max(0, boss.hurtFlash - dt * 5);
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 6);
  boss.scaleX = lerp(boss.scaleX || 1, 1, Math.min(1, dt * 10));
  boss.scaleY = lerp(boss.scaleY || 1, 1, Math.min(1, dt * 10));

  if (boss.dead) {
    boss.deathTimer += dt;
    boss.opacity = Math.max(0, 1 - boss.deathTimer / 1.15);
    return;
  }

  const player = engine.player;
  if (!player) return;
  if (boss.phase === 1 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5 && !boss.phaseTransitionDone) triggerPhase2(boss, engine);
  if (boss.phaseTransitionTimer > 0) {
    boss.phaseTransitionTimer -= dt; boss.vx *= 0.85; applyBossPhysics(boss, dt); return;
  }
  if (boss.state !== 'staggered' && boss.staggerMeter > 0) boss.staggerMeter = Math.max(0, boss.staggerMeter - dt * 5);

  const speedMult = boss.phase === 2 ? 1.25 : 1.0;
  boss.stateTimer -= dt;

  switch (boss.state) {
    case 'idle':
      boss.vx *= 0.85; boss.facing = player.x >= boss.x ? 1 : -1;
      if (boss.stateTimer <= 0) { boss.state = 'approach'; boss.stateTimer = 1.05; }
      break;
    case 'staggered':
      boss.staggerTimer -= dt; boss.vx *= 0.82;
      if (boss.staggerTimer <= 0) { boss.state = 'recover'; boss.stateTimer = 0.45; }
      break;
    case 'approach': {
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
        boss.state = 'approach';
        boss.attackCooldown = (boss.phase === 2 ? 0.82 : 1.25) + Math.random() * 0.4;
        boss.stateTimer = 0.9;
      }
      break;
    default: boss.state = 'approach'; break;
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
      fx?.spawnRing?.({ x: boss.x, y: 6, radiusFrom: 25, radiusTo: 230, widthFrom: 14, widthTo: 1.8, lifeMs: 520, ramp: 'fire' });
      fx?.spawnRing?.({ x: boss.x, y: 10, radiusFrom: 14, radiusTo: 140, widthFrom: 8, widthTo: 1.2, lifeMs: 360, ramp: 'gold' });
      fx?.spawnDust?.({ x: boss.x, y: 4, count: 14, spread: 140, rise: 36, lifeMs: 520 });
      fx?.spawnSparks?.({ x: boss.x, y: 14, count: 22, angleDeg: 90, spreadDeg: 155, speed: 300, lifeMs: 460, ramp: 'gold' });
      engine.addScreenShake?.(10.5); engine.audio?.playLand?.();
      if (Math.abs(player.x - boss.x) <= 215 && player.y <= 78) {
        engine.damagePlayer(rollDamage(boss.atk * 1.15, player.def, 0.05, 1.3).amount, player.x >= boss.x ? 1 : -1, 310);
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss);
  } else if (p === 'charge') {
    boss.afterimageTimer -= dt;
    if (boss.afterimageTimer <= 0) {
      boss.afterimageTimer = 0.06;
      fx?.spawnAfterimage?.({ x: boss.x, y: boss.y, facing: boss.facing, scaleX: 1.2, scaleY: 1.0, lifeMs: 260, color: boss.phase2Aura, src: boss.sprite });
    }
    if (!boss.attackHitDone && Math.abs(player.x - boss.x) <= boss.halfW + 34 && Math.abs(player.y - boss.y) <= boss.height * 0.65) {
      boss.attackHitDone = true;
      engine.damagePlayer(rollDamage(boss.atk * 1.1, player.def, 0.05, 1.3).amount, boss.chargeDir, 370);
    }
    if (boss.stateTimer <= 0) { boss.vx *= 0.25; finishAttack(boss); }
  } else if (p === 'barrage') {
    boss.vx *= 0.85;
    if (boss.barrageWavesLeft > 0) {
      boss.barrageWaveTimer -= dt;
      if (boss.barrageWaveTimer <= 0) {
        fireBarrageWave(boss, player, engine);
        boss.barrageWavesLeft--;
        boss.barrageWaveTimer = 0.42;
      }
    }
    if (boss.stateTimer <= 0 && boss.barrageWavesLeft <= 0) finishAttack(boss);
  } else if (p === 'summon') {
    boss.vx *= 0.85;
    if (boss.stateTimer <= 0) finishAttack(boss);
  } else if (p === 'meteor') {
    boss.vx *= 0.85;
    for (const z of boss.meteorZones) {
      if (!z.fired && boss.patternTimer >= z.delay) {
        z.fired = true;
        fx?.spawnPillar?.({ x: z.x, y: 0, width: 84, height: 580, lifeMs: 560, ramp: boss.phase === 2 ? 'fire' : 'gold' });
        fx?.spawnRing?.({ x: z.x, y: 6, radiusFrom: 14, radiusTo: 92, widthFrom: 9, widthTo: 1.5, lifeMs: 360, ramp: 'fire' });
        fx?.spawnSparks?.({ x: z.x, y: 20, count: 14, angleDeg: 90, spreadDeg: 140, speed: 240, lifeMs: 420, ramp: 'gold' });
        engine.addScreenShake?.(4.5);
        if (Math.abs(player.x - z.x) <= 68 && player.y <= 92) {
          engine.damagePlayer(rollDamage(boss.atk, player.def, 0.05, 1.3).amount, player.x >= z.x ? 1 : -1, 185);
        }
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss);
  } else if (p === 'leap') {
    if (boss.grounded && boss.patternTimer > 0.25 && !boss.attackHitDone) {
      boss.attackHitDone = true; boss.vx *= 0.2; boss.scaleX = 1.28; boss.scaleY = 0.74;
      fx?.spawnRing?.({ x: boss.x, y: 6, radiusFrom: 20, radiusTo: 185, widthFrom: 13, widthTo: 1.8, lifeMs: 480, ramp: 'fire' });
      fx?.spawnDust?.({ x: boss.x, y: 4, count: 14, spread: 120, rise: 32, lifeMs: 480 });
      engine.addScreenShake?.(9.5); engine.audio?.playLand?.();
      if (Math.abs(player.x - boss.x) <= 172 && player.y <= 78) {
        engine.damagePlayer(rollDamage(boss.atk * 1.2, player.def, 0.05, 1.3).amount, player.x >= boss.x ? 1 : -1, 320);
      }
    }
    if (boss.stateTimer <= 0) finishAttack(boss);
  } else {
    finishAttack(boss);
  }
}

function finishAttack(boss) {
  boss.state = 'recover';
  boss.stateTimer = boss.phase === 2 ? 0.62 : 0.92;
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
