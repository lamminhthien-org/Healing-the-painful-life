/* ---------- Echoes of the Path: Entities & Damage Math ---------- */
/* Coordinate convention (matching worldRenderer & fxRuntime):
 *   x  = horizontal world position in [0, WORLD_WIDTH]
 *   y  = altitude ABOVE ground (0 = grounded, +y = higher in the air)
 *   vy = vertical velocity (+vy = jumping UP, -vy = falling DOWN)
 */
import { RPG_CONSTANTS, PLAYER_ASSETS, BASE_STATS, xpForLevel } from '../data/rpgConfig.js';
import { ENEMY_TYPES } from '../data/enemiesData.js';

let _nextEntityId = 1;

export function nextEntityId() {
  return _nextEntityId++;
}

function getSafeBaseStats() {
  const b = BASE_STATS || {};
  return {
    hp: b.hp ?? 140,
    mp: b.mp ?? 100,
    atk: b.atk ?? 24,
    def: b.def ?? 6,
    critChance: b.critChance ?? 0.14,
    critMult: b.critMult ?? 1.75,
    speed: RPG_CONSTANTS?.WALK_SPEED ?? 255,
    runSpeed: RPG_CONSTANTS?.RUN_SPEED ?? 380,
    jumpVel: RPG_CONSTANTS?.JUMP_VELOCITY ?? 610,
    mpRegen: 7.5,
    hpRegen: 0.7,
  };
}

/**
 * Recompute derived player stats from BASE_STATS, level, and purchased upgrades.
 * Preserves current hp/mp within new maximums.
 */
export function recalcPlayerStats(player) {
  const base = getSafeBaseStats();
  const lvl = Math.max(1, player.level || 1);
  const lvlBonus = lvl - 1;
  const up = player.upgrades || {};
  const blade = up.blade || 0;
  const spirit = up.spirit || 0;
  const vitality = up.vitality || 0;
  const boots = up.boots || 0;

  const prevMaxHp = player.maxHp || base.hp;
  const prevMaxMp = player.maxMp || base.mp;

  // Matches UPGRADES_DATA descriptions in rpgConfig.js
  player.maxHp = Math.round(base.hp + lvlBonus * 22 + vitality * 32);
  player.maxMp = Math.round(base.mp + lvlBonus * 10 + spirit * 18);
  player.atk = Math.round(base.atk + lvlBonus * 4.5 + blade * 7);
  player.def = Math.round(base.def + lvlBonus * 1.4 + vitality * 2);
  player.critChance = Math.min(0.65, base.critChance + lvlBonus * 0.008 + blade * 0.02);
  player.critMult = base.critMult + blade * 0.06;
  player.speedMult = Math.min(1.55, 1 + boots * 0.06);
  player.moveSpeed = base.speed * player.speedMult;
  player.runSpeed = base.runSpeed * player.speedMult;
  player.jumpVel = base.jumpVel * (1 + Math.min(0.14, boots * 0.02));
  player.mpRegen = base.mpRegen + spirit * 1.45 + lvlBonus * 0.25;
  player.hpRegen = base.hpRegen + vitality * 0.3;
  player.xpNeeded =
    typeof xpForLevel === 'function'
      ? xpForLevel(lvl)
      : Math.round(80 * Math.pow(1.28, lvlBonus));

  if (typeof player.hp === 'number') {
    const gainedHp = Math.max(0, player.maxHp - prevMaxHp);
    player.hp = Math.min(player.maxHp, player.hp + gainedHp);
  } else {
    player.hp = player.maxHp;
  }

  if (typeof player.mp === 'number') {
    const gainedMp = Math.max(0, player.maxMp - prevMaxMp);
    player.mp = Math.min(player.maxMp, player.mp + gainedMp);
  } else {
    player.mp = player.maxMp;
  }

  return player;
}

/**
 * Create the playable hero entity initialized from saved progress if present.
 */
export function createPlayer(savedProgress = null) {
  const saved = savedProgress && typeof savedProgress === 'object' ? savedProgress : {};
  const savedUpgrades = saved.upgrades && typeof saved.upgrades === 'object' ? saved.upgrades : {};

  const player = {
    id: nextEntityId(),
    isPlayer: true,
    x: 340,
    y: 0, // 0 = grounded; +y = airborne height above ground
    vx: 0,
    vy: 0,
    halfW: RPG_CONSTANTS?.PLAYER_HALF_W ?? 22,
    w: (RPG_CONSTANTS?.PLAYER_HALF_W ?? 22) * 2,
    h: RPG_CONSTANTS?.PLAYER_HEIGHT ?? 108,
    height: RPG_CONSTANTS?.PLAYER_HEIGHT ?? 108,
    radius: 28,
    facing: 1,
    grounded: true,
    slopeDeg: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    jumpsUsed: 0,
    maxJumps: 2,
    isRunning: false,

    // Animation & visual feel
    stridePhase: 0,
    lastStepStride: 0,
    idlePhase: 0,
    attackAnim: 0,
    attackTimer: 0,
    attackDuration: 0.24,
    attackKind: null,
    hurtTimer: 0,
    hurtFlash: 0,
    hitFlash: 0,
    hitFlashFrames: 0,
    recoilX: 0,
    scaleX: 1,
    scaleY: 1,
    squashX: 1,
    squashY: 1,
    auraColor: null,
    auraTimer: 0,
    afterimageTimer: 0,
    assets: PLAYER_ASSETS || {},

    // Progression
    level: Math.max(1, saved.level || 1),
    xp: Math.max(0, saved.xp || 0),
    xpNeeded: 80,
    gold: Math.max(0, saved.gold || 0),
    kills: Math.max(0, saved.kills || 0),
    damageDealt: 0,
    bossesDefeated: Math.max(0, saved.bossesDefeated || 0),
    upgrades: {
      blade: Math.max(0, savedUpgrades.blade || 0),
      spirit: Math.max(0, savedUpgrades.spirit || 0),
      vitality: Math.max(0, savedUpgrades.vitality || 0),
      boots: Math.max(0, savedUpgrades.boots || 0),
    },

    // Combat stats (computed by recalcPlayerStats)
    maxHp: 140,
    hp: 140,
    maxMp: 100,
    mp: 100,
    atk: 24,
    def: 6,
    speedMult: 1,
    moveSpeed: 255,
    runSpeed: 380,
    jumpVel: 610,
    critChance: 0.14,
    critMult: 1.75,
    mpRegen: 7.5,
    hpRegen: 0.7,

    // Combat state
    shield: 0,
    shieldTimer: 0,
    invulnTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: 1,
    airSlamActive: false,
    airSlamStartY: 0,
    comboStep: 0,
    comboResetTimer: 0,
    comboCount: 0,
    maxCombo: Math.max(0, saved.bestCombo || saved.maxCombo || 0),
    comboDecayTimer: 0,
    cooldowns: {
      slash: 0,
      bolt: 0,
      tempest: 0,
      sanctuary: 0,
      judgment: 0,
      dash: 0,
    },
    dead: false,
    deathTimer: 0,
  };

  recalcPlayerStats(player);
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  return player;
}

/**
 * Create an enemy instance from ENEMY_TYPES.
 * `groundY` is accepted for API compatibility (0 = standing on ground).
 */
export function createEnemy(typeId, x, groundY = 0, scaleMult = 1) {
  const dict = ENEMY_TYPES || {};
  const fallbackKey = Object.keys(dict)[0];
  const cfg = dict[typeId] || dict[fallbackKey] || {};

  const isFlying = cfg.ai === 'flyer' || Boolean(cfg.flyHeight);
  const flyHeight = isFlying ? (cfg.flyHeight ?? 112) : 0;
  const w = cfg.w ?? 64;
  const h = cfg.h ?? 56;
  const radius = Math.round(Math.max(w, h) * 0.42);
  const maxHp = Math.max(18, Math.round((cfg.hp ?? 52) * scaleMult));
  const atk = Math.max(5, Math.round((cfg.atk ?? 12) * (0.85 + 0.15 * scaleMult)));
  const def = Math.max(0, Math.round((cfg.def ?? 2) * (0.85 + 0.15 * scaleMult)));
  const telegraphDuration = Math.max(0.45, cfg.telegraph ?? 0.52);

  return {
    id: nextEntityId(),
    typeId: typeId || fallbackKey || 'slimeFrog',
    isBoss: false,
    name: cfg.name || { vi: 'Linh Hồn', en: 'Echo Spirit' },
    ai: cfg.ai || 'hopper',
    sprite: cfg.sprite || null,
    spriteAlt: cfg.spriteAlt || null,
    frame1: cfg.sprite || null,
    frame2: cfg.spriteAlt || null,
    spriteSrc: cfg.sprite || null,
    filter: cfg.filter || null,
    tint: cfg.filter || null,
    auraColor: cfg.auraColor || 'rgba(155, 224, 198, 0.36)',
    glow: cfg.auraColor || 'rgba(155, 224, 198, 0.36)',
    eyeColor: cfg.eyeColor || '#ffe074',
    w,
    h,
    halfW: Math.round(w * 0.42),
    height: h,
    radius,
    isFlying,
    isFlyer: isFlying,
    flyHeight,
    swoopSting: Boolean(cfg.swoopSting),
    x,
    y: flyHeight, // 0 = ground, +y = altitude above ground
    baseY: flyHeight,
    homeX: x,
    vx: 0,
    vy: 0,
    facing: -1,
    grounded: !isFlying,
    patrolDir: Math.random() < 0.5 ? -1 : 1,
    bobPhase: Math.random() * Math.PI * 2,
    randomOffset: Math.random() * Math.PI * 2,
    phase: Math.random() * Math.PI * 2,
    animPhase: Math.random() * Math.PI * 2,
    stridePhase: 0,
    tiltAngle: 0,
    alertIconTimer: 0,
    wanderPauseTimer: 0,
    wanderDuration: 2 + Math.random() * 1.2,
    stepDustTimer: 0,
    deathBurstDone: false,

    // Stats
    maxHp,
    hp: maxHp,
    atk,
    def,
    speed: cfg.speed ?? 100,
    xp: Math.round((cfg.xp ?? 24) * scaleMult),
    xpValue: Math.round((cfg.xp ?? 24) * scaleMult),
    gold: Math.round((cfg.gold ?? 12) * scaleMult),
    goldValue: Math.round((cfg.gold ?? 12) * scaleMult),
    aggroRange: cfg.aggroRange ?? 580,
    attackRange: cfg.attackRange ?? (cfg.projectile ? 340 : 76),
    attackCooldownBase: cfg.ai === 'turret' ? 2.2 : cfg.ai === 'charger' ? 2.4 : 1.7,
    projectile: cfg.projectile || null,
    isRanged: Boolean(cfg.projectile),
    knockbackResist: cfg.ai === 'turret' ? 0.85 : cfg.ai === 'brute' ? 0.45 : 0.2,

    // AI state
    state: 'wander',
    stateTimer: 2 + Math.random() * 1.2,
    attackCooldown: 0.9 + Math.random() * 0.9,
    telegraphTimer: 0,
    telegraphDuration,
    chargeDir: -1,
    attackHitDone: false,
    hurtTimer: 0,
    hurtFlash: 0,
    hitFlash: 0,
    hitFlashFrames: 0,
    invulnTimer: 0,
    staggered: false,
    dead: false,
    deathTimer: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
  };
}

const LOOT_META = {
  hp: { color: '#ff8a9b', glow: 'rgba(255, 138, 155, 0.65)', radius: 10 },
  mp: { color: '#7ccaff', glow: 'rgba(124, 202, 255, 0.65)', radius: 10 },
  gold: { color: '#ffd56a', glow: 'rgba(255, 213, 106, 0.7)', radius: 11 },
  xp: { color: '#9df2c6', glow: 'rgba(157, 242, 198, 0.68)', radius: 9 },
};

/**
 * Create a collectible orb dropped by enemies/bosses/waves.
 * Uses +y UP coordinate convention (y = 0 resting on ground).
 */
export function createLootOrb(x, y = 26, kind = 'gold', value = 10) {
  const meta = LOOT_META[kind] || LOOT_META.gold;
  const vx = (Math.random() - 0.5) * 210;
  const vy = 220 + Math.random() * 160; // upward pop!

  return {
    id: nextEntityId(),
    x,
    y: Math.max(12, y),
    vx,
    vy,
    kind,
    value: Math.max(1, Math.round(value)),
    radius: meta.radius,
    color: meta.color,
    glow: meta.glow,
    glowColor: meta.glow,
    life: 18,
    maxLife: 18,
    age: 0,
    bobPhase: Math.random() * Math.PI * 2,
    phase: Math.random() * Math.PI * 2,
    grounded: false,
    magnetized: false,
    dead: false,
  };
}

/**
 * Create a player, enemy, or boss projectile.
 * Uses +y UP velocity/position convention.
 */
export function createProjectile(opts = {}) {
  const vx = opts.vx ?? (opts.speed ?? 420) * (opts.dir ?? 1);
  const vy = opts.vy ?? 0;
  const speed = opts.speed ?? Math.hypot(vx, vy);
  const life = opts.life ?? 2.2;

  return {
    id: nextEntityId(),
    owner: opts.owner || 'player', // 'player' | 'enemy' | 'boss'
    fromPlayer: (opts.owner || 'player') === 'player',
    kind: opts.kind || 'bolt',
    x: opts.x ?? 0,
    y: opts.y ?? 54,
    vx,
    vy,
    speed,
    radius: opts.radius ?? 14,
    damage: opts.damage ?? 16,
    critChance: opts.critChance ?? 0,
    critMult: opts.critMult ?? 1.65,
    life,
    maxLife: life,
    piercing: Boolean(opts.piercing),
    maxHits: opts.maxHits ?? (opts.piercing ? 5 : 1),
    hitsDone: 0,
    hitIds: new Set(),
    homing: Boolean(opts.homing),
    homingStrength: opts.homingStrength ?? 2.2,
    orbitCenter: opts.orbitCenter || null,
    orbitRadius: opts.orbitRadius ?? 72,
    orbitAngle: opts.orbitAngle ?? 0,
    orbitSpeed: opts.orbitSpeed ?? 3.4,
    colorRamp: opts.colorRamp || ['#ffffff', '#ffe492', '#f3a652', '#b95a3c'],
    color: opts.color || '#ffe492',
    glow: opts.glowColor || opts.glow || 'rgba(154, 215, 255, 0.7)',
    glowColor: opts.glowColor || opts.glow || 'rgba(154, 215, 255, 0.7)',
    sprite: opts.spriteSrc || opts.sprite || 'assets/effects/star.png',
    spriteSrc: opts.spriteSrc || opts.sprite || 'assets/effects/star.png',
    rotation: opts.rotation ?? Math.atan2(-vy, vx),
    spinSpeed: opts.spinSpeed ?? 0,
    spin: Boolean(opts.spinSpeed),
    trail: Array.isArray(opts.trail) ? opts.trail.slice(-12) : [],
    maxTrail: opts.maxTrail ?? 12,
    trailTimer: 0,
    knockback: opts.knockback ?? 165,
    staggerDamage: opts.staggerDamage ?? 10,
    onHitEffect: opts.onHitEffect || null,
    dead: false,
  };
}

/**
 * Roll combat damage with gentle variance, armor mitigation, and crits.
 * Returns { amount, isCrit }.
 */
export function rollDamage(rawAtk, targetDef, critChance = 0.1, critMult = 1.75, isBoss = false) {
  const variance = 0.9 + Math.random() * 0.2;
  const effectiveDef = Math.max(0, (targetDef || 0) * (isBoss ? 0.55 : 0.48));
  let base = Math.max(1, (rawAtk || 1) * variance - effectiveDef);

  // Armor never zeroes out attacks
  const minFloor = Math.max(1, (rawAtk || 1) * 0.28);
  base = Math.max(minFloor, base);

  const chance = Number.isFinite(critChance) ? Math.max(0, Math.min(0.95, critChance)) : 0;
  const isCrit = Math.random() < chance;
  if (isCrit) {
    base *= Math.max(1.2, critMult || 1.75);
  }

  return {
    amount: Math.max(1, Math.round(base)),
    isCrit,
  };
}
