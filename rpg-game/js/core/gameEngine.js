/* =========================================================================
 * gameEngine.js — Fixed-timestep 60Hz Action RPG engine with separate
 * presentation clock, hit-stop, scenic world dressing, enemy AI, waves,
 * bosses, loot, upgrades, shrines, portals, and localStorage persistence.
 * ========================================================================= */
import { RPG_CONSTANTS, PLAYER_ASSETS, NPC_ASSETS, SKILLS_DATA, UPGRADES_DATA, RPG_I18N } from '../data/rpgConfig.js';
import { SKY_THEMES } from '../data/skyThemes.js';
import { BIOME_ORDER, WORLD_STAGES } from '../data/worldStages.js';
import { ENEMY_TYPES, BOSS_TYPES } from '../data/enemiesData.js';
import { createAssetLoader } from '../world/assetLoader.js';
import { clamp, lerp, getSlopeAngleDeg } from '../world/terrainMath.js';
import { createFxManager } from '../fx/fxRuntime.js';
import { createWorldRenderer } from '../world/worldRenderer.js';
import { createPlayer, recalcPlayerStats, createEnemy, createLootOrb, createProjectile, rollDamage } from '../combat/entities.js';
import { castSkill, performDash, performAirSlamImpact } from '../combat/skills.js';
import { createBoss, updateBossAI, applyBossStagger } from '../combat/bossAI.js';
import { createRpgAudio } from '../audio/rpgAudio.js';

const WORLD_W = RPG_CONSTANTS?.WORLD_WIDTH ?? 3400;
const FIXED_STEP = RPG_CONSTANTS?.FIXED_STEP ?? 1 / 60;
const MAX_DT = RPG_CONSTANTS?.MAX_DT ?? 0.05;
const GRAVITY = RPG_CONSTANTS?.GRAVITY ?? 1420;
const STRIDE_UNITS = RPG_CONSTANTS?.STRIDE_UNITS ?? 112;
const SAVE_KEY = RPG_CONSTANTS?.SAVE_KEY ?? 'peaceful_walk_rpg_save_v1';
const LANG_KEY = RPG_CONSTANTS?.LANG_KEY ?? 'calm_world_lang';

const upgradeCost = (def, rank) => Math.round((def.baseCost ?? 45) * Math.pow(def.costScale ?? 1.55, rank));
const detHash = (seed) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

function buildRenderStage(raw) {
  if (!raw) return { id: 'meadow', biome: 'meadow', worldWidth: WORLD_W, buildings: [], trees: [], shrubs: [], lanterns: [], props: [] };
  const worldWidth = raw.worldWidth ?? WORLD_W;
  const seedBase = (raw.index || 1) * 97;
  const trees = [];
  const shrubs = [];
  const lanterns = [];
  const props = [];

  if (Array.isArray(raw.trees) && typeof raw.trees[0] === 'string') {
    for (let i = 0; i < 16; i++) {
      const x = 110 + i * ((worldWidth - 220) / 15) + (detHash(seedBase + i * 13) - 0.5) * 85;
      if (Math.abs(x - 2550) < 110) continue;
      const sc = 0.88 + detHash(seedBase + i * 29) * 0.42;
      trees.push({ x, src: raw.trees[i % raw.trees.length], w: Math.round(145 * sc), h: Math.round(188 * sc) });
    }
  } else if (Array.isArray(raw.trees)) trees.push(...raw.trees);

  if (Array.isArray(raw.shrubs) && typeof raw.shrubs[0] === 'string') {
    for (let i = 0; i < 20; i++) {
      const h = detHash(seedBase + 500 + i * 19);
      const x = 90 + i * ((worldWidth - 180) / 19) + (h - 0.5) * 60;
      const src = raw.shrubs[i % raw.shrubs.length];
      if (src.includes('lantern')) lanterns.push({ x, src, w: 54, h: 86, yOffset: 88 });
      else if (src.includes('seagull')) shrubs.push({ x, src, w: 56, h: 40, yOffset: 185 + Math.round(h * 70) });
      else { const s = 0.8 + detHash(seedBase + 700 + i * 7) * 0.5; shrubs.push({ x, src, w: Math.round(86 * s), h: Math.round(68 * s) }); }
    }
  } else if (Array.isArray(raw.shrubs)) shrubs.push(...raw.shrubs);

  const signSrc = (raw.hazards || []).find((s) => typeof s === 'string' && s.includes('sign'));
  if (signSrc) props.push({ x: 470, src: signSrc, w: 66, h: 86 });
  const shrineX = raw.shrine?.x ?? 260;
  lanterns.push({ x: shrineX - 68, src: 'assets/vietnam/paper-lantern.svg', w: 46, h: 74, yOffset: 64 });
  lanterns.push({ x: shrineX + 68, src: 'assets/vietnam/paper-lantern.svg', w: 46, h: 74, yOffset: 64 });

  const extra = [...trees.map((t) => t.src), ...shrubs.map((s) => s.src)];
  for (const b of raw.buildings || []) { if (b.src) extra.push(b.src); if (b.srcRain) extra.push(b.srcRain); }
  for (const e of Object.values(ENEMY_TYPES || {})) { if (e?.sprite) extra.push(e.sprite); if (e?.spriteAlt) extra.push(e.spriteAlt); }
  if (BOSS_TYPES?.[raw.bossId]?.sprite) extra.push(BOSS_TYPES[raw.bossId].sprite);

  return { ...raw, biome: raw.id, worldWidth, buildings: raw.buildings || [], trees, shrubs, lanterns, props, _extraPreload: extra };
}

function loadSavedProgress() {
  try { return JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null'); } catch (_) { return null; }
}

function detectInitialLang(saved) {
  if (saved?.lang === 'vi' || saved?.lang === 'en') return saved.lang;
  try { const v = window.localStorage.getItem(LANG_KEY); if (v === 'vi' || v === 'en') return v; } catch (_) {}
  return 'vi';
}

export function createGameEngine(canvas, onHudUpdate) {
  const saved = typeof window !== 'undefined' ? loadSavedProgress() : null;
  const reducedMotion = Boolean(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const loader = createAssetLoader();
  const fx = createFxManager(loader);
  const renderer = createWorldRenderer(canvas, loader);
  const audio = createRpgAudio();

  let lang = detectInitialLang(saved);
  let unlockedStages = clamp(saved?.unlockedStages || 1, 1, BIOME_ORDER.length);
  let clearedBiomes = new Set(Array.isArray(saved?.clearedBiomes) ? saved.clearedBiomes : []);
  let stageIndex = clamp(saved?.stageIndex ?? 0, 0, BIOME_ORDER.length - 1);
  if (saved?.muted != null) audio.setMuted(Boolean(saved.muted));
  if (Number.isFinite(saved?.musicVol)) audio.setMusicVolume(saved.musicVol);
  if (Number.isFinite(saved?.sfxVol)) audio.setSfxVolume(saved.sfxVol);

  let mode = 'title'; // 'title' | 'playing' | 'paused' | 'victory' | 'defeat'
  let activeModal = null; // null | 'shrine' | 'map'
  let stage = buildRenderStage(WORLD_STAGES[BIOME_ORDER[stageIndex]]);
  let player = createPlayer(saved);
  let enemies = [], boss = null, projectiles = [], loot = [], pendingEvents = [];
  let waveIndex = 0, totalWaves = Math.max(1, stage.waves?.length ?? 2), waveCleared = false, waveDelayTimer = 0;
  let bossSpawned = false, bossPhase2Active = false, portalOpen = false, nearNpc = false, nearPortal = false;
  let portal = { x: WORLD_W - 220, unlocked: false };
  let npc = { x: stage.shrine?.x ?? 260, y: 0, type: stage.shrine?.npcType || 'guide', facing: 1, nearPlayer: false, promptLabel: '[E]' };
  let banner = null;

  let rafId = 0, lastFrameTime = 0, accumulator = 0, presentationTime = 0;
  let hitStopTimer = 0, screenShake = 0, camX = 0, viewWidth = 1280, viewHeight = 720;
  let hudPushTimer = 0, ultimateDimTimer = 0;

  const input = { left: false, right: false, jump: false, dash: false, run: false, interact: false, attack: false };
  let jumpJustPressed = false, dashJustPressed = false, interactJustPressed = false;

  const t = (key) => RPG_I18N?.[lang]?.[key] ?? RPG_I18N?.vi?.[key] ?? key;
  const localized = (v) => (typeof v === 'string' ? v : v?.[lang] || v?.vi || v?.en || '');
  const scheduleEvent = (delaySec, fn) => pendingEvents.push({ delay: Math.max(0, delaySec), fn });
  const triggerHitStop = (sec) => { if (!reducedMotion) hitStopTimer = Math.max(hitStopTimer, clamp(sec, 0.025, 0.11)); };
  const addScreenShake = (amt) => { screenShake = Math.max(screenShake, clamp(amt * (reducedMotion ? 0.25 : 1), 0, 14)); };
  const showBanner = (text, durationSec = 2.2, kind = 'info') => { banner = { text, kind, timer: durationSec, maxTimer: durationSec }; pushHud(true); };

  const engineCtx = {
    get mode() { return mode; }, get lang() { return lang; }, get stage() { return stage; },
    get stageIndex() { return stageIndex; }, get player() { return player; }, get enemies() { return enemies; },
    get boss() { return boss; }, get projectiles() { return projectiles; }, get fx() { return fx; },
    get audio() { return audio; }, get input() { return input; }, get viewWidth() { return viewWidth; }, get viewHeight() { return viewHeight; },
    get ultimateDimTimer() { return ultimateDimTimer; }, set ultimateDimTimer(v) { ultimateDimTimer = v; },
    get bossPhase2Active() { return bossPhase2Active; }, set bossPhase2Active(v) { bossPhase2Active = v; },
    getGroundY: () => 0, scheduleEvent, triggerHitStop, addScreenShake, showBanner, damageTarget, damagePlayer,
  };

  function saveProgress() {
    try {
      const vols = audio.getVolumes();
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        unlockedStages, clearedBiomes: Array.from(clearedBiomes), stageIndex,
        level: player.level, xp: player.xp, gold: player.gold, upgrades: { ...player.upgrades },
        bestCombo: player.maxCombo, kills: player.kills, bossesDefeated: player.bossesDefeated,
        lang, muted: audio.isMuted(), musicVol: vols.music, sfxVol: vols.sfx,
      }));
    } catch (_) {}
  }

  function loadStage(idx, { preservePlayer = true, autoPlayAudio = true } = {}) {
    stageIndex = clamp(idx, 0, BIOME_ORDER.length - 1);
    stage = buildRenderStage(WORLD_STAGES[BIOME_ORDER[stageIndex]] || WORLD_STAGES[BIOME_ORDER[0]]);
    enemies = []; boss = null; projectiles = []; loot = []; pendingEvents = []; fx.clear();
    waveIndex = 0; totalWaves = Math.max(1, stage.waves?.length ?? 2);
    waveCleared = false; waveDelayTimer = 0.85;
    bossSpawned = bossPhase2Active = portalOpen = false;
    portal = { x: WORLD_W - 220, unlocked: false };
    npc = { x: stage.shrine?.x ?? 260, y: 0, type: stage.shrine?.npcType || 'guide', facing: 1, nearPlayer: false, promptLabel: '[E]' };
    activeModal = null; ultimateDimTimer = 0;

    if (!preservePlayer) player = createPlayer(null);
    Object.assign(player, {
      x: (stage.shrine?.x ?? 260) + 120, y: 0, vx: 0, vy: 0, facing: 1, grounded: true, dead: false,
      hp: player.maxHp, mp: player.maxMp, shield: 0, shieldTimer: 0, invulnTimer: 0.5, airSlamActive: false, dashCooldown: 0,
    });
    for (const k of Object.keys(player.cooldowns)) player.cooldowns[k] = 0;
    camX = clamp(player.x - viewWidth * 0.35, 0, Math.max(0, WORLD_W - viewWidth));

    loader.preloadStage(stage);
    loader.preload([...Object.values(PLAYER_ASSETS || {}), ...Object.values(NPC_ASSETS || {}), ...(stage._extraPreload || [])]);
    if (autoPlayAudio) audio.playStageAudio(stage);
    saveProgress();
    pushHud(true);
  }

  function spawnWave(index) {
    const waveDef = stage.waves?.[index];
    if (!Array.isArray(waveDef) || waveDef.length === 0) return;
    const list = waveDef.flatMap((e) => Array(e.count || 1).fill(e.id));
    const startX = Math.max(player.x + 280, 920), endX = Math.min(WORLD_W - 420, 2750);
    list.forEach((typeId, i) => {
      const x = clamp(lerp(startX, endX, list.length === 1 ? 0.5 : i / (list.length - 1)) + (Math.random() - 0.5) * 90, 620, WORLD_W - 360);
      enemies.push(createEnemy(typeId, x, 0, 1 + stageIndex * 0.08));
      fx.spawnRing({ x, y: 8, radiusFrom: 12, radiusTo: 66, widthFrom: 8, widthTo: 1.5, lifeMs: 420, ramp: 'jade' });
    });
    showBanner(`${t('wave')} ${index + 1} / ${totalWaves}`, 1.9, 'wave');
    audio.setMusicTrack?.('assets/rpg/audio/rpg-battle.mp3', 1400, true);
    audio.playTransitionBreeze();
  }

  function spawnStageBoss() {
    bossSpawned = true;
    const bossX = clamp(Math.max(player.x + 480, 2480), 1500, WORLD_W - 440);
    boss = createBoss(stage.bossId, bossX, 0, stageIndex);
    fx.spawnRing({ x: bossX, y: 14, radiusFrom: 30, radiusTo: 240, widthFrom: 16, widthTo: 2, lifeMs: 850, ramp: 'fire' });
    fx.spawnSparks({ x: bossX, y: 90, count: 26, angleDeg: 90, spreadDeg: 180, speed: 280, lifeMs: 650, ramp: 'gold' });
    showBanner(localized(boss.introLine) || t('bossIncoming'), 3.0, 'boss');
    addScreenShake(9);
    audio.setMusicTrack?.('assets/rpg/audio/rpg-boss.mp3', 1200, true);
    audio.playBossRoar();
    pushHud(true);
  }

  function awardXpAndGold(xpGain, goldGain, originX = player.x, originY = 48) {
    if (xpGain > 0) player.xp += xpGain;
    if (goldGain > 0) player.gold += goldGain;
    let leveledUp = false;
    while (player.xp >= player.xpNeeded) {
      player.xp -= player.xpNeeded;
      player.level += 1;
      recalcPlayerStats(player);
      player.hp = player.maxHp; player.mp = player.maxMp;
      leveledUp = true;
    }
    if (leveledUp) {
      fx.spawnPillar({ x: player.x, y: 0, width: 120, height: 540, lifeMs: 880, ramp: 'gold' });
      fx.spawnRing({ x: player.x, y: 12, radiusFrom: 20, radiusTo: 180, widthFrom: 12, widthTo: 2, lifeMs: 650, ramp: 'gold' });
      fx.spawnSparks({ x: player.x, y: 50, count: 24, angleDeg: 90, spreadDeg: 140, speed: 240, lifeMs: 700, ramp: 'gold' });
      fx.spawnFloatingText({ x: originX, y: originY + 72, text: `${t('levelUp')} Lv.${player.level}`, color: '#ffe88a', size: 24, isCrit: true, lifeMs: 1350 });
      showBanner(`${t('levelUp')} • ${t('lv')} ${player.level}`, 2.4, 'levelUp');
      audio.playLevelUp();
      saveProgress();
    }
  }

  function dropLoot(x, y, xpTotal, goldTotal, isBoss = false) {
    const gN = isBoss ? 6 : 2, xN = isBoss ? 5 : 2;
    for (let i = 0; i < gN; i++) loot.push(createLootOrb(x, y, 'gold', Math.max(1, Math.round(goldTotal / gN))));
    for (let i = 0; i < xN; i++) loot.push(createLootOrb(x, y, 'xp', Math.max(1, Math.round(xpTotal / xN))));
    if (isBoss || Math.random() < 0.34) loot.push(createLootOrb(x, y, 'hp', Math.round(player.maxHp * (isBoss ? 0.35 : 0.14))));
    if (isBoss || Math.random() < 0.42) loot.push(createLootOrb(x, y, 'mp', Math.round(player.maxMp * (isBoss ? 0.4 : 0.2))));
  }

  function damageTarget(target, amount, isCrit = false, opts = {}) {
    if (!target || target.dead) return;
    let finalDmg = Math.max(1, Math.round(amount));
    if (target.isBoss && target.state === 'staggered') finalDmg = Math.round(finalDmg * 1.35);

    target.hp = Math.max(0, target.hp - finalDmg);
    target.hitFlash = target.hurtFlash = 1;
    target.hurtTimer = target.isBoss ? 0.08 : 0.2;
    target.scaleX = 0.88; target.scaleY = 1.14;
    const resist = target.knockbackResist ?? 0.25;
    if (opts.knockbackX) target.vx += opts.knockbackX * (1 - resist);
    if (opts.knockbackY && !target.isFlying) { target.vy = Math.max(target.vy, opts.knockbackY * (1 - resist * 0.7)); target.grounded = false; }

    player.damageDealt += finalDmg;
    player.comboCount += 1;
    player.comboDecayTimer = 3.2;
    if (player.comboCount > player.maxCombo) player.maxCombo = player.comboCount;

    const cy = target.y + (target.h || target.height || 58) * 0.52;
    fx.spawnFlash({ x: target.x, y: cy, radius: isCrit ? 28 : 18, rays: isCrit ? 7 : 5, rayLength: isCrit ? 52 : 34, lifeMs: isCrit ? 190 : 140, ramp: isCrit ? 'gold' : 'blade' });
    fx.spawnSparks({ x: target.x, y: cy, count: isCrit ? 14 : 8, angleDeg: 90, spreadDeg: 170, speed: isCrit ? 280 : 190, lifeMs: isCrit ? 340 : 240, ramp: isCrit ? 'gold' : 'fire' });
    fx.spawnFloatingText({ x: target.x, y: target.y + (target.h || 58) + 18, text: isCrit ? `${finalDmg}!` : `${finalDmg}`, color: isCrit ? '#ffe169' : '#fff8e8', size: isCrit ? 27 : 19, isCrit, lifeMs: isCrit ? 1050 : 850 });
    audio.playHit(isCrit);

    if (target.isBoss && opts.stagger) applyBossStagger(target, opts.stagger, engineCtx);
    if (target.hp <= 0) handleTargetDefeated(target);
  }

  function handleTargetDefeated(target) {
    if (target.dead) return;
    target.dead = true; target.deathTimer = 0;
    const cy = target.y + (target.h || 60) * 0.45;
    fx.spawnRing({ x: target.x, y: target.y + 8, radiusFrom: 16, radiusTo: target.isBoss ? 220 : 84, widthFrom: target.isBoss ? 14 : 9, widthTo: 1.5, lifeMs: target.isBoss ? 780 : 380, ramp: target.isBoss ? 'gold' : 'jade' });
    fx.spawnPetalBurst({ x: target.x, y: cy, count: target.isBoss ? 26 : 10, speed: target.isBoss ? 260 : 165, lifeMs: target.isBoss ? 1200 : 800, spriteSrc: stage.leafEffect || 'assets/effects/blossom.svg' });

    if (target.isBoss) {
      player.bossesDefeated += 1; player.kills += 1;
      dropLoot(target.x, 42, target.xp + (stage.rewardXp || 100), target.gold + (stage.rewardGold || 60), true);
      portalOpen = portal.unlocked = waveCleared = true;
      bossPhase2Active = false;
      clearedBiomes.add(stage.id);
      if (stageIndex + 1 >= unlockedStages && unlockedStages < BIOME_ORDER.length) unlockedStages = stageIndex + 2;
      player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.4));
      player.mp = player.maxMp;
      enemies.forEach((e) => { if (!e.dead) e.dead = true; });
      projectiles = projectiles.filter((p) => p.fromPlayer);
      triggerHitStop(0.095); addScreenShake(12);
      audio.setMusicTrack?.('assets/rpg/audio/rpg-victory.mp3', 420, false);
      audio.playVictory(); saveProgress();
      showBanner(stageIndex >= BIOME_ORDER.length - 1 ? t('campaignComplete') : t('victoryTitle'), 3.8, 'victory');
      scheduleEvent(1.45, () => { if (mode === 'playing') { mode = 'victory'; pushHud(true); } });
    } else {
      player.kills += 1;
      dropLoot(target.x, cy, target.xp, target.gold, false);
    }
    pushHud(true);
  }

  function damagePlayer(rawAmount, pushDir = 0, knockbackX = 210) {
    if (player.dead || player.invulnTimer > 0 || mode !== 'playing') return;
    let rem = Math.max(1, Math.round(rawAmount));
    if (player.shield > 0) {
      const abs = Math.min(player.shield, rem);
      player.shield -= abs; rem -= abs;
      fx.spawnRing({ x: player.x, y: player.y + 46, radiusFrom: 20, radiusTo: 72, squash: 0.9, lifeMs: 260, ramp: 'gold' });
    }
    if (rem > 0) {
      player.hp = Math.max(0, player.hp - rem);
      fx.spawnFloatingText({ x: player.x, y: player.y + 114, text: `-${rem}`, color: '#ff969e', size: 21, lifeMs: 920 });
      audio.playHurt();
    } else {
      fx.spawnFloatingText({ x: player.x, y: player.y + 114, text: t('shield'), color: '#ffe599', size: 16, lifeMs: 720 });
    }
    player.invulnTimer = 0.72; player.hurtTimer = 0.28; player.hitFlash = 0.9;
    player.scaleX = 0.88; player.scaleY = 1.12;
    if (pushDir) { player.vx = pushDir * knockbackX; player.vy = Math.max(player.vy, 175); }
    addScreenShake(6.2);
    if (player.hp <= 0) { player.dead = true; player.deathTimer = 0; mode = 'defeat'; audio.playDefeat(); pushHud(true); }
  }

  function updatePlayer(dt) {
    if (player.dead) return;
    player.idlePhase += dt;
    player.hitFlash = Math.max(0, player.hitFlash - dt * 5);
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.auraTimer = Math.max(0, player.auraTimer - dt);
    player.comboResetTimer = Math.max(0, player.comboResetTimer - dt);
    if (player.comboResetTimer <= 0) player.comboStep = 0;
    if (player.comboDecayTimer > 0 && (player.comboDecayTimer -= dt) <= 0) player.comboCount = 0;
    if (player.shieldTimer > 0 && (player.shieldTimer -= dt) <= 0) player.shield = 0;
    for (const k of Object.keys(player.cooldowns)) if (player.cooldowns[k] > 0) player.cooldowns[k] = Math.max(0, player.cooldowns[k] - dt);

    player.mp = Math.min(player.maxMp, player.mp + player.mpRegen * dt);
    player.hp = Math.min(player.maxHp, player.hp + player.hpRegen * dt);
    if (player.attackTimer > 0) {
      player.attackTimer = Math.max(0, player.attackTimer - dt);
      player.attackAnim = { active: true, t: 1 - player.attackTimer / Math.max(0.01, player.attackDuration), duration: 1, combo: (player.comboStep + 2) % 3 };
    } else player.attackAnim = 0;

    player.scaleX = lerp(player.scaleX, 1, Math.min(1, dt * 12));
    player.scaleY = lerp(player.scaleY, 1, Math.min(1, dt * 12));
    if (jumpJustPressed) { player.jumpBufferTimer = RPG_CONSTANTS?.JUMP_BUFFER ?? 0.13; jumpJustPressed = false; }
    else player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    if (dashJustPressed) { dashJustPressed = false; performDash(engineCtx); }
    if (input.attack && player.cooldowns.slash <= 0 && !activeModal) castSkill(engineCtx, 'slash');

    if (player.dashTimer > 0) {
      player.dashTimer -= dt; player.afterimageTimer -= dt;
      if (player.afterimageTimer <= 0) {
        player.afterimageTimer = 0.055;
        fx.spawnAfterimage({ x: player.x, y: player.y, facing: player.facing, scaleX: player.scaleX, scaleY: player.scaleY, slopeDeg: player.slopeDeg, isRain: stage.weather === 'rain', lifeMs: 220, color: '#a8e8ff' });
      }
      if (player.dashTimer <= 0) player.vx *= 0.48;
    } else {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0 && !activeModal) {
        player.facing = moveDir; player.isRunning = Boolean(input.run);
        player.vx = lerp(player.vx, (player.isRunning ? player.runSpeed : player.moveSpeed) * moveDir, Math.min(1, dt * (player.grounded ? 16 : 9)));
      } else {
        player.isRunning = false;
        player.vx = lerp(player.vx, 0, Math.min(1, dt * (player.grounded ? 14 : 4)));
        if (Math.abs(player.vx) < 4) player.vx = 0;
      }
    }

    player.coyoteTimer = player.grounded ? (RPG_CONSTANTS?.COYOTE_TIME ?? 0.12) : Math.max(0, player.coyoteTimer - dt);
    if (player.jumpBufferTimer > 0 && !activeModal) {
      const canGround = player.coyoteTimer > 0 && player.jumpsUsed === 0;
      const canDouble = !canGround && player.jumpsUsed < player.maxJumps;
      if (canGround || canDouble) {
        player.vy = canGround ? player.jumpVel : (RPG_CONSTANTS?.DOUBLE_JUMP_VELOCITY ?? 550);
        player.grounded = false; player.coyoteTimer = 0; player.jumpBufferTimer = 0;
        player.jumpsUsed = canGround ? 1 : player.jumpsUsed + 1;
        player.scaleX = 0.84; player.scaleY = 1.2;
        if (canDouble) fx.spawnRing({ x: player.x, y: player.y + 4, radiusFrom: 10, radiusTo: 52, squash: 0.3, lifeMs: 260, ramp: 'blade' });
        else fx.spawnDust({ x: player.x, y: 2, count: 6, spread: 44, rise: 18, lifeMs: 360 });
        audio.playJump();
      }
    }

    const prevX = player.x;
    player.x = clamp(player.x + player.vx * dt, 70, WORLD_W - 70);
    const dx = Math.abs(player.x - prevX);
    if (player.grounded && dx > 0.01) {
      player.stridePhase += dx / STRIDE_UNITS;
      if (player.stridePhase - player.lastStepStride >= 0.5) { player.lastStepStride = player.stridePhase; audio.playStep(stage.id); }
    }

    if (!player.grounded || player.vy > 0) {
      player.vy -= GRAVITY * dt; player.y += player.vy * dt;
      if (player.y <= 0) {
        const hard = player.vy < -520;
        player.y = 0; player.vy = 0; player.grounded = true; player.jumpsUsed = 0;
        if (player.airSlamActive) performAirSlamImpact(engineCtx);
        else if (hard) { player.scaleX = 1.22; player.scaleY = 0.8; fx.spawnDust({ x: player.x, y: 2, count: 7, spread: 50, rise: 18, lifeMs: 340 }); audio.playLand(); }
      }
    }

    player.slopeDeg = getSlopeAngleDeg(player.x, stage.id, WORLD_W);
    player.isMoving = Math.abs(player.vx) > 12;
    player.isAirborne = !player.grounded;
    player.altitude = player.y;
    nearNpc = Math.abs(player.x - npc.x) < 118;
    npc.nearPlayer = nearNpc; npc.facing = player.x >= npc.x ? 1 : -1;
    nearPortal = portalOpen && Math.abs(player.x - portal.x) < 110;
    if (interactJustPressed) { interactJustPressed = false; triggerInteract(); }
  }

  function updateEnemies(dt) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.bobPhase += dt * 3.1; e.hitFlash = Math.max(0, e.hitFlash - dt * 5);
      e.hurtFlash = Math.max(0, e.hurtFlash - dt * 5); e.hurtTimer = Math.max(0, e.hurtTimer - dt);
      e.scaleX = lerp(e.scaleX || 1, 1, Math.min(1, dt * 10)); e.scaleY = lerp(e.scaleY || 1, 1, Math.min(1, dt * 10));
      if (e.dead) { if ((e.deathTimer += dt) > 0.35) enemies.splice(i, 1); continue; }

      const dx = player.x - e.x, dist = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
      if (e.hurtTimer > 0) e.vx *= 0.88;
      else {
        e.attackCooldown = Math.max(0, e.attackCooldown - dt); e.stateTimer -= dt;
        if (e.state === 'patrol') {
          e.vx = e.patrolDir * e.speed * 0.45; e.facing = e.patrolDir;
          if (Math.abs(e.x - e.homeX) > 150 || e.stateTimer <= 0) { e.patrolDir *= -1; e.stateTimer = 1.6 + Math.random() * 1.4; }
          if (dist < e.aggroRange) e.state = 'chase';
        } else if (e.state === 'chase') {
          e.facing = dir; e.vx = e.ai === 'turret' ? e.vx * 0.8 : lerp(e.vx, dir * e.speed, Math.min(1, dt * 5));
          if (e.ai === 'hopper' && e.grounded && e.stateTimer <= 0) { e.vy = 290; e.grounded = false; e.stateTimer = 0.85 + Math.random() * 0.45; }
          if (dist <= e.attackRange && e.attackCooldown <= 0) {
            e.state = 'telegraph'; e.telegraphTimer = e.telegraph = Math.max(0.45, e.telegraphDuration);
            e.chargeDir = dir; e.attackHitDone = false; e.vx *= 0.35;
            fx.spawnTelegraph({ kind: e.ai === 'charger' ? 'line' : 'circle', x: e.ai === 'charger' ? (dir > 0 ? e.x : e.x - 240) : e.x, y: e.isFlying ? e.y : 2, radius: e.isRanged ? 42 : 68, width: 240, height: 44, color: '#f28b68', durationMs: Math.round(e.telegraphDuration * 1000) });
          }
        } else if (e.state === 'telegraph') {
          e.vx *= 0.82; e.telegraphTimer = e.telegraph = Math.max(0, e.telegraphTimer - dt);
          if (e.telegraphTimer <= 0) {
            e.state = 'attack'; e.stateTimer = e.ai === 'charger' ? 0.42 : 0.34;
            if (e.projectile) {
              const oy = e.y + e.h * 0.52, ang = Math.atan2(player.y + 46 - oy, player.x - e.x), spd = e.projectile.speed ?? 380;
              projectiles.push(createProjectile({ owner: 'enemy', kind: 'enemyOrb', x: e.x + dir * 22, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, speed: spd, radius: e.projectile.radius ?? 9, damage: e.atk, life: 2.6, color: e.projectile.color || '#ffbe5c', glowColor: e.projectile.glow || 'rgba(255,190,92,0.65)', spriteSrc: 'assets/effects/star.png' }));
              e.attackHitDone = true;
            } else if (e.ai === 'charger') e.vx = e.chargeDir * e.speed * 2.1;
            else { e.vx = e.chargeDir * 240; if (!e.isFlying && e.grounded) { e.vy = 200; e.grounded = false; } }
          }
        } else if (e.state === 'attack') {
          e.telegraph = 0;
          if (!e.attackHitDone && Math.abs(player.x - e.x) <= e.halfW + 34 && Math.abs(player.y - e.y) <= e.h + 26) {
            e.attackHitDone = true;
            damagePlayer(rollDamage(e.atk, player.def, 0.04, 1.25).amount, player.x >= e.x ? 1 : -1, 220);
          }
          if (e.stateTimer <= 0) { e.state = 'recover'; e.stateTimer = 0.52; e.attackCooldown = e.attackCooldownBase + Math.random() * 0.45; }
        } else { e.vx *= 0.85; if (e.stateTimer <= 0) e.state = 'chase'; }
      }
      e.x = clamp(e.x + e.vx * dt, 90, WORLD_W - 90);
      if (e.isFlying) e.y = e.baseY + Math.sin(e.bobPhase) * 14;
      else if (!e.grounded || e.vy > 0) { e.vy -= GRAVITY * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; e.grounded = true; } }
    }
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      if ((p.life -= dt) <= 0 || p.dead) { projectiles.splice(i, 1); continue; }
      if (p.homing && p.owner === 'player') {
        const list = boss && !boss.dead ? [...enemies, boss] : enemies;
        let best = null, bestD = 420;
        for (const c of list) if (!c.dead && !p.hitIds.has(c.id)) {
          const d = Math.hypot(c.x - p.x, c.y + (c.h || 56) * 0.5 - p.y);
          if (d < bestD) { bestD = d; best = c; }
        }
        if (best) {
          let diff = Math.atan2(best.y + (best.h || 56) * 0.5 - p.y, best.x - p.x) - Math.atan2(p.vy, p.vx);
          while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
          const next = Math.atan2(p.vy, p.vx) + clamp(diff, -p.homingStrength * dt, p.homingStrength * dt);
          p.vx = Math.cos(next) * p.speed; p.vy = Math.sin(next) * p.speed;
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if ((p.trailTimer -= dt) <= 0) {
        p.trailTimer = 0.045;
        fx.spawnSparks({ x: p.x, y: p.y, count: 2, angleDeg: 90, spreadDeg: 180, speed: 55, lifeMs: 180, gravity: 0, ramp: p.colorRamp, length: 10 });
      }
      if (p.x < -80 || p.x > WORLD_W + 80 || p.y < -40 || p.y > 760) { projectiles.splice(i, 1); continue; }
      if (p.owner === 'player') {
        const targets = boss && !boss.dead ? [...enemies, boss] : enemies;
        for (const tObj of targets) {
          if (tObj.dead || p.hitIds.has(tObj.id)) continue;
          if (Math.hypot(tObj.x - p.x, tObj.y + (tObj.h || 56) * 0.5 - p.y) <= p.radius + (tObj.radius || 28)) {
            p.hitIds.add(tObj.id); p.hitsDone += 1;
            const dmg = rollDamage(p.damage, tObj.def, p.critChance, p.critMult, tObj.isBoss);
            damageTarget(tObj, dmg.amount, dmg.isCrit, { knockbackX: (p.vx >= 0 ? 1 : -1) * p.knockback, knockbackY: 85, stagger: p.staggerDamage, source: p.kind });
            if (p.onHitEffect === 'boltBurst') fx.spawnRing({ x: p.x, y: p.y, radiusFrom: 10, radiusTo: 58, squash: 0.85, lifeMs: 240, ramp: 'blade' });
            if (!p.piercing || p.hitsDone >= p.maxHits) { p.dead = true; break; }
          }
        }
      } else if (Math.hypot(player.x - p.x, player.y + 48 - p.y) <= p.radius + 24) {
        damagePlayer(rollDamage(p.damage, player.def, 0.04, 1.25).amount, p.vx >= 0 ? 1 : -1, 190);
        p.dead = true;
      }
    }
  }

  function updateLoot(dt) {
    for (let i = loot.length - 1; i >= 0; i--) {
      const orb = loot[i];
      orb.age += dt;
      if ((orb.life -= dt) <= 0 || orb.dead) { loot.splice(i, 1); continue; }
      const dx = player.x - orb.x, dy = player.y + 44 - orb.y, dist = Math.hypot(dx, dy);
      if (dist < 220 && orb.age > 0.25) orb.magnetized = true;
      if (orb.magnetized) { orb.x += (dx / Math.max(1, dist)) * 480 * dt; orb.y += (dy / Math.max(1, dist)) * 480 * dt; }
      else if (!orb.grounded) {
        orb.vy -= 920 * dt; orb.x = clamp(orb.x + orb.vx * dt, 70, WORLD_W - 70); orb.y += orb.vy * dt;
        if (orb.y <= 18) { orb.y = 18; orb.vy *= -0.35; orb.vx *= 0.65; if (Math.abs(orb.vy) < 40) orb.grounded = true; }
      }
      if (dist < 38) {
        orb.dead = true;
        if (orb.kind === 'hp') { player.hp = Math.min(player.maxHp, player.hp + orb.value); fx.spawnFloatingText({ x: player.x, y: player.y + 92, text: `+${orb.value} HP`, color: '#ff9fae', size: 15, lifeMs: 680 }); }
        else if (orb.kind === 'mp') { player.mp = Math.min(player.maxMp, player.mp + orb.value); fx.spawnFloatingText({ x: player.x + 18, y: player.y + 148, text: `+${orb.value} MP`, color: '#9cd8ff', size: 15, lifeMs: 740 }); }
        else awardXpAndGold(orb.kind === 'xp' ? orb.value : 0, orb.kind === 'gold' ? orb.value : 0, player.x, player.y + 60);
        audio.playPickup(orb.kind); loot.splice(i, 1);
      }
    }
  }

  function fixedTick(dt) {
    if (mode !== 'playing' || activeModal) return;
    for (let i = pendingEvents.length - 1; i >= 0; i--) {
      if ((pendingEvents[i].delay -= dt) <= 0) pendingEvents.splice(i, 1)[0].fn();
    }
    updatePlayer(dt);
    updateEnemies(dt);
    if (boss) updateBossAI(boss, dt, engineCtx);
    updateProjectiles(dt);
    updateLoot(dt);
    if (!bossSpawned && !portalOpen && !enemies.some((e) => !e.dead)) {
      if (waveDelayTimer > 0) waveDelayTimer -= dt;
      else if (waveIndex < totalWaves) { spawnWave(waveIndex++); waveDelayTimer = 1.6; }
      else spawnStageBoss();
    }
  }

  function handleResize() {
    if (!canvas) return;
    viewWidth = window.innerWidth || canvas.clientWidth || 1280;
    viewHeight = window.innerHeight || canvas.clientHeight || 720;
    renderer?.resize(viewWidth, viewHeight);
  }

  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    const rawDt = lastFrameTime ? Math.min(MAX_DT, (now - lastFrameTime) / 1000) : FIXED_STEP;
    lastFrameTime = now;
    if (mode !== 'paused') {
      presentationTime += rawDt;
      fx.update(rawDt);
      screenShake = Math.max(0, screenShake - rawDt * 24);
      ultimateDimTimer = Math.max(0, ultimateDimTimer - rawDt);
      if (banner && (banner.timer -= rawDt) <= 0) { banner = null; pushHud(true); }

      if (hitStopTimer > 0) hitStopTimer = Math.max(0, hitStopTimer - rawDt);
      else { accumulator += rawDt; while (accumulator >= FIXED_STEP) { fixedTick(FIXED_STEP); accumulator -= FIXED_STEP; } }
    }

    const targetCam = mode === 'title' ? 240 + Math.sin(presentationTime * 0.14) * 160
      : clamp(player.x + player.facing * 90 - viewWidth * 0.42, 0, Math.max(0, WORLD_W - viewWidth));
    camX = lerp(camX, targetCam, Math.min(1, rawDt * 5.2));
    const theme = SKY_THEMES?.[stage.id]?.[stage.time] || SKY_THEMES?.meadow?.dawn;

    renderer?.render({
      biome: stage.id, time: stage.time, weather: stage.weather, elapsed: presentationTime, reducedMotion,
      worldWidth: WORLD_W, camX, shake: screenShake, ultDim: ultimateDimTimer > 0 ? Math.min(0.42, ultimateDimTimer * 0.42) : 0,
      portal, portalUnlocked: portalOpen, npc, loot, enemies, boss, player: { ...player, altitude: player.y }, projectiles,
    }, stage, theme, fx, { playerAssets: PLAYER_ASSETS, npcAssets: NPC_ASSETS });

    if ((hudPushTimer += rawDt) >= 1 / 18) { hudPushTimer = 0; pushHud(false); }
  }

  function getSnapshot() {
    return {
      mode, lang, muted: audio.isMuted(), volumes: audio.getVolumes(),
      stage: { id: stage.id, index: stage.index, name: stage.name, subtitle: stage.subtitle, time: stage.time, weather: stage.weather, recommendedLevel: stage.recommendedLevel, cleared: clearedBiomes.has(stage.id) },
      stageIndex, unlockedStages, clearedBiomes: Array.from(clearedBiomes),
      waveIndex: Math.min(waveIndex, totalWaves), totalWaves, waveCleared, portalOpen, nearNpc, nearPortal, activeModal,
      player: {
        hp: Math.round(player.hp), maxHp: player.maxHp, mp: Math.round(player.mp), maxMp: player.maxMp, shield: Math.round(player.shield),
        level: player.level, xp: player.xp, xpNeeded: player.xpNeeded, gold: player.gold, atk: player.atk, def: player.def,
        combo: player.comboCount, maxCombo: player.maxCombo, kills: player.kills, bossesDefeated: player.bossesDefeated,
        upgrades: { ...player.upgrades }, cooldowns: { ...player.cooldowns },
      },
      boss: boss && !boss.dead ? { id: boss.bossId, name: boss.name, title: boss.title, hp: Math.round(boss.hp), maxHp: boss.maxHp, phase: boss.phase, staggered: boss.state === 'staggered', enrageLine: boss.enrageLine } : null,
      banner: banner ? { text: banner.text, kind: banner.kind, alpha: clamp(banner.timer / 0.4, 0, 1) } : null,
      damageDealt: player.damageDealt,
      skills: (SKILLS_DATA || []).map((s) => ({ ...s, cooldownLeft: player.cooldowns?.[s.id] || 0, ready: (player.cooldowns?.[s.id] || 0) <= 0 && player.mp >= (s.mpCost || 0) })),
      upgrades: (UPGRADES_DATA || []).map((u) => { const rank = player.upgrades?.[u.id] || 0; return { ...u, level: rank, rank, cost: upgradeCost(u, rank), maxed: rank >= (u.maxLevel || 8) }; }),
      reducedMotion, time: stage.time, weather: stage.weather,
      hasSave: Boolean(saved && (saved.level > 1 || saved.gold > 0 || saved.unlockedStages > 1)),
    };
  }

  const pushHud = (force) => { if (typeof onHudUpdate === 'function') onHudUpdate(getSnapshot(), force); };

  return {
    start() { handleResize(); window.addEventListener('resize', handleResize); loadStage(stageIndex, { preservePlayer: true, autoPlayAudio: false }); lastFrameTime = performance.now(); rafId = window.requestAnimationFrame(frame); },
    destroy() { if (rafId) window.cancelAnimationFrame(rafId); window.removeEventListener('resize', handleResize); audio.destroy(); },
    startGame(idx = null) { audio.unlock(); audio.playUiClick(); mode = 'playing'; loadStage(idx != null ? idx : stageIndex, { preservePlayer: true, autoPlayAudio: true }); pushHud(true); },
    selectStage(biomeId) { audio.unlock(); const idx = BIOME_ORDER.indexOf(biomeId); if (idx < 0 || idx >= unlockedStages) return false; mode = 'playing'; loadStage(idx, { preservePlayer: true, autoPlayAudio: true }); audio.playPortal(); return true; },
    nextStage() { audio.unlock(); mode = 'playing'; loadStage(Math.min(BIOME_ORDER.length - 1, stageIndex + 1), { preservePlayer: true, autoPlayAudio: true }); audio.playPortal(); },
    retryStage() { audio.unlock(); mode = 'playing'; loadStage(stageIndex, { preservePlayer: true, autoPlayAudio: true }); audio.playRestChime(); },
    togglePause() { if (mode === 'playing') { mode = 'paused'; pushHud(true); } else if (mode === 'paused') { mode = 'playing'; lastFrameTime = performance.now(); pushHud(true); } },
    setInput(key, pressed) {
      if (!(key in input)) return;
      const down = Boolean(pressed);
      if (key === 'jump' && down && !input.jump) jumpJustPressed = true;
      if (key === 'dash' && down && !input.dash) dashJustPressed = true;
      if (key === 'interact' && down && !input.interact) interactJustPressed = true;
      input[key] = down;
    },
    triggerSkill(skillId) { audio.unlock(); if (mode !== 'playing' || activeModal) return false; const ok = castSkill(engineCtx, skillId); if (ok) pushHud(true); return ok; },
    triggerDash() { audio.unlock(); if (mode !== 'playing' || activeModal) return false; return performDash(engineCtx); },
    triggerInteract() {
      audio.unlock(); if (mode !== 'playing') return false;
      if (activeModal) { activeModal = null; audio.playUiClick(); pushHud(true); return true; }
      if (nearPortal && portalOpen) { this.nextStage(); return true; }
      if (nearNpc) { activeModal = 'shrine'; audio.playRestChime(); pushHud(true); return true; }
      return false;
    },
    openMapModal() { audio.unlock(); activeModal = activeModal === 'map' ? null : 'map'; audio.playUiClick(); pushHud(true); },
    openShrineModal() { audio.unlock(); activeModal = activeModal === 'shrine' ? null : 'shrine'; audio.playRestChime(); pushHud(true); },
    closeModal() { if (!activeModal) return; activeModal = null; audio.playUiClick(); pushHud(true); },
    buyUpgrade(upgradeId) {
      audio.unlock();
      const def = (UPGRADES_DATA || []).find((u) => u.id === upgradeId);
      if (!def) return false;
      const rank = player.upgrades[upgradeId] || 0;
      if (rank >= (def.maxLevel || 8)) return false;
      const cost = upgradeCost(def, rank);
      if (player.gold < cost) { showBanner(t('notEnoughGold'), 1.5, 'warn'); return false; }
      player.gold -= cost; player.upgrades[upgradeId] = rank + 1; recalcPlayerStats(player);
      fx.spawnRing({ x: player.x, y: 12, radiusFrom: 14, radiusTo: 100, lifeMs: 420, ramp: 'gold' });
      audio.playLevelUp(); saveProgress(); pushHud(true); return true;
    },
    healAtShrine() {
      audio.unlock(); player.hp = player.maxHp; player.mp = player.maxMp; player.shield = 0;
      fx.spawnPillar({ x: player.x, y: 0, width: 96, height: 380, lifeMs: 560, ramp: 'healing' });
      fx.spawnFloatingText({ x: player.x, y: player.y + 108, text: t('heal'), color: '#9cf5c4', size: 20, lifeMs: 950 });
      showBanner(t('healedToast'), 2.2, 'heal'); audio.playHeal(); pushHud(true);
    },
    setLang(nextLang) { if (nextLang !== 'vi' && nextLang !== 'en') return; lang = nextLang; try { window.localStorage.setItem(LANG_KEY, lang); } catch (_) {} saveProgress(); pushHud(true); },
    toggleLang() { this.setLang(lang === 'vi' ? 'en' : 'vi'); },
    toggleMute() { audio.unlock(); audio.setMuted(!audio.isMuted()); saveProgress(); pushHud(true); },
    setVolumes({ music, sfx } = {}) { audio.unlock(); if (Number.isFinite(music)) audio.setMusicVolume(music); if (Number.isFinite(sfx)) audio.setSfxVolume(sfx); saveProgress(); pushHud(true); },
    getSnapshot,
  };
}
