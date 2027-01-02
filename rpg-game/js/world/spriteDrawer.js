/* =========================================================================
 * Sprite Drawer — Watercolor character rigs, NPC companions, enemies,
 * bosses, projectiles, loot orbs, and sanctuary portal gates for
 * "Hồi Âm Con Đường" (Echoes of the Path).
 *
 * - Uses dedicated hand-painted watercolor sprites under public/assets/rpg/.
 * - Hero sprites face RIGHT by default; enemy & boss sprites face LEFT.
 * - Fixed registration root snapped once at the feet (`Math.round`).
 * - Automatic raincoat variants (`hero-rain.webp`, `*-rain.webp`) in `rain`.
 * ========================================================================= */

import { clamp } from './terrainMath.js';
import {
  drawOutlinedContain,
  drawEnemyGroundMarker,
  drawEnemyHpBar,
  drawBossHpBar,
} from './enemyVisuals.js';
import { drawRiggedSprite } from './enemyRigDrawer.js';

const DEFAULT_PLAYER_ASSETS = {
  rpgIdle: 'assets/rpg/characters/hero-idle.webp',
  rpgRun1: 'assets/rpg/characters/hero-run-1.webp',
  rpgRun2: 'assets/rpg/characters/hero-run-2.webp',
  rpgJump: 'assets/rpg/characters/hero-jump.webp',
  rpgAttack: 'assets/rpg/characters/hero-attack.webp',
  rpgRain: 'assets/rpg/characters/hero-rain.webp',
  body: 'assets/characters/player-body.webp',
  bodyRain: 'assets/characters/player-body-rain.webp',
  idle: 'assets/characters/player-idle.webp',
  idleRain: 'assets/characters/player-idle-rain.webp',
  rest: 'assets/characters/player-rest.webp',
  restRain: 'assets/characters/player-rest-rain.webp',
  legBack: 'assets/characters/player-leg-back.webp',
  legFront: 'assets/characters/player-leg-front.webp',
};

const DEFAULT_NPC_ASSETS = {
  guide: 'assets/characters/npc-guide.webp',
  guideRain: 'assets/characters/npc-guide-rain.webp',
  rest: 'assets/characters/npc-rest.webp',
  restRain: 'assets/characters/npc-rest-rain.webp',
  outlook: 'assets/characters/npc-outlook.webp',
  outlookRain: 'assets/characters/npc-outlook-rain.webp',
};

const LOOT_COLORS = {
  hp: 'rgba(255, 134, 152, 0.78)',
  mp: 'rgba(128, 206, 255, 0.78)',
  gold: 'rgba(255, 222, 118, 0.84)',
  xp: 'rgba(186, 158, 255, 0.78)',
  relic: 'rgba(154, 245, 214, 0.85)',
};

const LOOT_SPRITES = {
  hp: 'assets/rpg/items/potion-hp.webp',
  mp: 'assets/rpg/items/potion-mp.webp',
  gold: 'assets/rpg/items/gold-coin.webp',
  xp: 'assets/rpg/fx/fx-star-bolt.webp',
  relic: 'assets/rpg/items/sword-spirit.webp',
};

const WHITE_SIL_MAX = 64;
const whiteSilCache = new Map();

function getWhiteSilhouette(img, key) {
  if (!img) return null;
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh || img.complete === false) return null;
  const cacheKey = key || img.src || '';
  if (cacheKey && whiteSilCache.has(cacheKey)) {
    const cached = whiteSilCache.get(cacheKey);
    whiteSilCache.delete(cacheKey);
    whiteSilCache.set(cacheKey, cached);
    return cached;
  }
  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = nw;
  off.height = nh;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.drawImage(img, 0, 0, nw, nh);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, nw, nh);
  if (cacheKey) {
    if (whiteSilCache.size >= WHITE_SIL_MAX) {
      const oldest = whiteSilCache.keys().next().value;
      if (oldest !== undefined) whiteSilCache.delete(oldest);
    }
    whiteSilCache.set(cacheKey, off);
  }
  return off;
}

function getWhiteFlashAlpha(entity) {
  if (!entity) return 0;
  if ((entity.hitFlashFrames || 0) > 0) return 0.94;
  const hf = entity.hitFlash || 0;
  if (hf > 0.45) return clamp(0.85 + ((hf - 0.45) / 0.55) * 0.11, 0.85, 0.96);
  return 0;
}

function drawAlertBadge(ctx, cx, cy, elapsed, timer, reducedMotion) {
  let pop = 1;
  if (!reducedMotion) {
    const t = typeof timer === 'number' && timer > 0 ? timer : 0.45;
    const age = clamp(1 - t / 0.7, 0, 1);
    pop = age < 0.2 ? 0.55 + (age / 0.2) * 0.72
      : age < 0.4 ? 1.27 - ((age - 0.2) / 0.2) * 0.27
        : 1 + Math.sin(elapsed * 16) * 0.05;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  const grad = ctx.createLinearGradient(0, -12, 0, 10);
  grad.addColorStop(0, '#ffe47a');
  grad.addColorStop(1, '#e8453c');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#24110f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -2, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = '900 17px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#2b0f0d';
  ctx.strokeText('!', 0, -1);
  ctx.fillStyle = '#fff9df';
  ctx.fillText('!', 0, -1);
  ctx.restore();
}

function drawContain(ctx, img, x, bottomY, boxW, boxH) {
  if (!img) return;
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh) return;
  const s = Math.min(boxW / nw, boxH / nh);
  ctx.drawImage(img, x + (boxW - nw * s) * 0.5, bottomY - nh * s, nw * s, nh * s);
}

function drawShadow(ctx, cx, cy, rx, ry, color = 'rgba(28,36,34,0.34)', alpha = 0.8) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(4, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlow(ctx, loader, key, cx, cy, radius, innerRgba, alpha = 1) {
  if (!loader || alpha <= 0.01) return;
  const glow = loader.getGlowCanvas(key, innerRgba, 'rgba(255,255,255,0)');
  if (!glow) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(glow, cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
}

function getCharFilter(time, weather) {
  const parts = [];
  if (time === 'night') parts.push('brightness(0.78) saturate(0.86)');
  else if (time === 'sunset') parts.push('sepia(0.18) brightness(0.94) saturate(1.04)');
  if (weather === 'rain') parts.push('brightness(0.92) saturate(1.05)');
  else if (weather === 'mist') parts.push('brightness(0.98) saturate(0.90)');
  return parts.join(' ');
}

function loadCharSprite(loader, src, filterStr) {
  if (!loader || !src) return null;
  return filterStr ? (loader.getTinted(src, filterStr) || loader.getImage(src)) : loader.getImage(src);
}

function isAttackAnimActive(rawAnim) {
  if (rawAnim && typeof rawAnim === 'object') {
    return Boolean(rawAnim.active || (rawAnim.t > 0 && rawAnim.t < (rawAnim.duration || 1)));
  }
  return typeof rawAnim === 'number' && rawAnim > 0;
}

function drawHeldSwordAndSlash(ctx, loader, player, elapsed, reducedMotion) {
  const rawAnim = player.attackAnim;
  const active = isAttackAnimActive(rawAnim);
  if (player.resting) return;

  const swordImg = loader ? loader.getImage('assets/rpg/items/sword-spirit.webp') : null;
  const slashImg = loader ? loader.getImage('assets/rpg/fx/fx-slash-arc.webp') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const isObj = rawAnim && typeof rawAnim === 'object';
  const combo = (isObj ? rawAnim.combo : player.comboStep) || 0;
  const reverse = (combo % 2) === 1;
  const isFinisher = combo >= 2;

  let swingAngle = -0.35 + Math.sin(elapsed * 2.3) * (reducedMotion ? 0.02 : 0.06);
  let reachX = 16, reachY = -34, bladeScale = 1.0, bladeGlow = 0.22;
  let p = 0;

  if (active) {
    p = isObj ? clamp((rawAnim.t || 0) / Math.max(0.01, rawAnim.duration || 1), 0, 1) : clamp(rawAnim, 0, 1);
    if (p < 0.22) {
      // Crisp windup pull-back
      const w = p / 0.22;
      swingAngle = reverse ? 1.15 + w * 0.45 : -1.25 - w * 0.55;
      reachX = 8 - w * 10;
      reachY = -42 - w * 8;
      bladeGlow = 0.42 + w * 0.25;
      bladeScale = 1.06;
    } else if (p < 0.6) {
      // Fast forward strike arc
      const s = (p - 0.22) / 0.38;
      const ease = 1 - Math.pow(1 - s, 2.8);
      swingAngle = reverse ? 1.6 - ease * 3.15 : -1.8 + ease * 3.2;
      reachX = 12 + ease * 24;
      reachY = -42 + ease * 10;
      bladeScale = isFinisher ? 1.38 : 1.24;
      bladeGlow = 0.92;
    } else {
      // Smooth follow-through & recovery
      const r = (p - 0.6) / 0.4;
      swingAngle = reverse ? -1.55 + r * 1.2 : 1.4 - r * 1.75;
      reachX = 36 - r * 20;
      reachY = -32 - r * 2;
      bladeScale = 1.24 - r * 0.24;
      bladeGlow = 0.65 * (1 - r) + 0.22;
    }
  }

  // Painted watercolor slash arc overlay (rendered during active strike)
  if (active && slashImg && p >= 0.16 && p <= 0.86) {
    const sp = clamp((p - 0.16) / 0.7, 0, 1);
    const alpha = Math.sin(sp * Math.PI) * 0.96;
    const sz = (isFinisher ? 168 : 142) * (0.82 + sp * 0.38);
    ctx.save();
    ctx.translate(40 + sp * 20, -46);
    if (reverse) ctx.scale(1, -1);
    ctx.rotate(-0.42 + sp * 0.56);
    ctx.globalAlpha = alpha;
    ctx.drawImage(slashImg, -sz * 0.36, -sz * 0.5, sz, sz);
    ctx.restore();
  }

  // Painted watercolor Spirit Sword (sword-spirit.webp points up-right at -45 deg;
  // rotating by +PI/4 aligns the blade straight along +X from its hilt grip).
  if (swordImg) {
    const sw = 62 * bladeScale;
    const sh = 74 * bladeScale;
    ctx.save();
    ctx.translate(reachX, reachY);
    ctx.rotate(swingAngle + Math.PI * 0.25);
    ctx.drawImage(swordImg, -sw * 0.22, -sh * 0.82, sw, sh);
    if (lightImg && bladeGlow > 0.1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = bladeGlow * (active ? 0.62 : 0.28);
      ctx.drawImage(lightImg, sw * 0.26 - 28, -sh * 0.56 - 28, 56, 56);
    }
    ctx.restore();
  }
}

export function drawPlayerRig(ctx, player, screenX, screenY, opts = {}) {
  if (!player) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', playerAssets = DEFAULT_PLAYER_ASSETS, reducedMotion = false } = opts;
  const assets = { ...DEFAULT_PLAYER_ASSETS, ...playerAssets };
  const isRain = weather === 'rain', isMist = weather === 'mist', isNight = time === 'night';
  const facing = player.facing === -1 ? -1 : 1;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const altitude = Math.max(0, player.altitude ?? player.y ?? 0);

  drawShadow(ctx, rx, ry + altitude + 2, 34 * clamp(1 - altitude / 190, 0.38, 1), 7.5, theme.ao || 'rgba(24,32,30,0.36)', clamp(0.84 - altitude / 170, 0.14, 0.84));

  const filter = getCharFilter(time, weather);
  const windLean = weather === 'windy' ? -0.04 * facing * (reducedMotion ? 0.35 : 1) : 0;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(((player.slopeDeg || 0) * Math.PI) / 180 + windLean);
  ctx.scale((player.scaleX ?? 1) * facing, player.scaleY ?? 1);

  drawGlow(ctx, loader, 'heroHalo', 0, -52, 66, theme.heroGlow || 'rgba(255,244,205,0.45)', isRain || isMist || isNight ? 0.96 : 0.78);
  if (isRain || isMist || isNight) {
    drawGlow(ctx, loader, 'heroLantern', 16, -44, 52, 'rgba(255,222,148,0.58)', isNight ? 0.56 : 0.44);
  }
  if ((player.invulnTimer || 0) > 0 && !reducedMotion) {
    ctx.globalAlpha = 0.72 + Math.sin(elapsed * 22) * 0.18;
  }

  const isAttacking = isAttackAnimActive(player.attackAnim);
  const rawAnim = player.attackAnim;
  const isObj = rawAnim && typeof rawAnim === 'object';
  const atkP = isAttacking
    ? (isObj ? clamp((rawAnim.t || 0) / Math.max(0.01, rawAnim.duration || 1), 0, 1) : clamp(rawAnim, 0, 1))
    : 0;
  const lungeX = isAttacking ? (atkP < 0.22 ? -6 * (atkP / 0.22) : atkP < 0.6 ? 16 * Math.sin(((atkP - 0.22) / 0.38) * Math.PI * 0.5) : 16 * (1 - (atkP - 0.6) / 0.4)) : 0;
  const atkTilt = isAttacking ? (atkP < 0.22 ? -0.14 * (atkP / 0.22) : atkP < 0.6 ? 0.22 * ((atkP - 0.22) / 0.38) : 0.22 * (1 - (atkP - 0.6) / 0.4)) : 0;

  // Use the cute articulated Peaceful Walk heroine rig (+ yellow raincoat in rain)
  const bodySrc = isRain && loader?.getImage(assets.bodyRain) ? assets.bodyRain : assets.body;
  const bodyImg = !player.resting ? loadCharSprite(loader, bodySrc, filter) : null;
  const legBackImg = !player.resting ? loadCharSprite(loader, assets.legBack, filter) : null;
  const legFrontImg = !player.resting ? loadCharSprite(loader, assets.legFront, filter) : null;
  const isMoving = Math.abs(player.vx || 0) > 8 || Boolean(player.isMoving);
  const isAirborne = altitude > 6 || Boolean(player.isAirborne);
  const isDashing = (player.dashTimer || 0) > 0;

  const playerFlashAlpha = getWhiteFlashAlpha(player);

  if (bodyImg && legBackImg && legFrontImg && !player.resting) {
    const rigScale = 108 / 320, drawW = 169 * rigScale, drawH = 108;
    const leftX = -drawW * 0.5, topY = 4 - drawH, hipTopY = topY + 0.8156 * drawH, pivotY = 5.5;
    const cycle = (player.stridePhase || 0) * Math.PI * 2;
    const backSwing = isAttacking ? -0.46 : isDashing ? -0.54 : isAirborne ? -0.36 : isMoving ? Math.sin(cycle) * 0.48 : 0;
    const frontSwing = isAttacking ? 0.5 : isDashing ? 0.48 : isAirborne ? 0.34 : isMoving ? -Math.sin(cycle) * 0.48 : 0;
    const backLift = isAirborne ? 5 : isMoving ? Math.max(0, Math.cos(cycle)) * 3.5 : 0;
    const frontLift = isAirborne ? 6 : isMoving ? Math.max(0, -Math.cos(cycle)) * 3.5 : 0;
    const torsoBob = isAttacking ? 1.5 : isAirborne ? -2.0 : isMoving ? (1 - Math.abs(Math.sin(cycle))) * 2.8 : Math.sin(elapsed * 2.4) * (reducedMotion ? 0.4 : 1.1);
    const airTilt = isAirborne ? clamp(-(player.vy || 0) * 0.0002, -0.14, 0.14) : 0;
    const torsoTilt = atkTilt + airTilt + (isDashing ? 0.22 : isMoving ? 0.06 + Math.sin(cycle * 2) * 0.018 : Math.sin(elapsed * 1.7) * (reducedMotion ? 0.005 : 0.014));
    const bodySil = playerFlashAlpha > 0 ? getWhiteSilhouette(loader?.getImage(bodySrc) || bodyImg, bodySrc) : null;
    const legBackSil = playerFlashAlpha > 0 ? getWhiteSilhouette(loader?.getImage(assets.legBack) || legBackImg, assets.legBack) : null;
    const legFrontSil = playerFlashAlpha > 0 ? getWhiteSilhouette(loader?.getImage(assets.legFront) || legFrontImg, assets.legFront) : null;
    ctx.save();
    ctx.translate(lungeX, 0);
    const drawLeg = (img, sil, hx, wp, hp, sw, ly) => {
      ctx.save(); ctx.translate(leftX + hx * drawW, hipTopY + pivotY - ly); ctx.rotate(sw);
      ctx.drawImage(img, -wp * rigScale * 0.5, -pivotY, wp * rigScale, hp * rigScale);
      if (sil) {
        ctx.globalAlpha *= playerFlashAlpha;
        ctx.drawImage(sil, -wp * rigScale * 0.5, -pivotY, wp * rigScale, hp * rigScale);
      }
      ctx.restore();
    };
    drawLeg(legBackImg, legBackSil, 0.4349, 40, 56, backSwing, backLift);
    drawLeg(legFrontImg, legFrontSil, 0.6479, 43, 52, frontSwing, frontLift);
    ctx.save(); ctx.translate(0, torsoBob - 24); ctx.rotate(torsoTilt); ctx.translate(0, 24);
    ctx.drawImage(bodyImg, leftX, topY, drawW, drawH);
    if (bodySil) {
      ctx.save();
      ctx.globalAlpha *= playerFlashAlpha;
      ctx.drawImage(bodySil, leftX, topY, drawW, drawH);
      ctx.restore();
    }
    ctx.restore();
    drawHeldSwordAndSlash(ctx, loader, player, elapsed, reducedMotion);
    ctx.restore();
  } else {
    const src = player.resting
      ? (isRain && loader?.getImage(assets.restRain) ? assets.restRain : assets.rest)
      : (isRain && loader?.getImage(assets.idleRain) ? assets.idleRain : assets.idle);
    const fallbackImg = loadCharSprite(loader, src, filter);
    const fallbackSil = playerFlashAlpha > 0 ? getWhiteSilhouette(loader?.getImage(src) || fallbackImg, src) : null;
    ctx.save();
    ctx.translate(lungeX, 0);
    ctx.scale(1, 1 + Math.sin(elapsed * 2.0) * (reducedMotion ? 0.006 : 0.016));
    drawContain(ctx, fallbackImg, -42, 6, 84, player.resting ? 92 : 108);
    if (fallbackSil) {
      ctx.save();
      ctx.globalAlpha *= playerFlashAlpha;
      drawContain(ctx, fallbackSil, -42, 6, 84, player.resting ? 92 : 108);
      ctx.restore();
    }
    drawHeldSwordAndSlash(ctx, loader, player, elapsed, reducedMotion);
    ctx.restore();
  }

  const hitFlash = Math.max(player.hitFlash || 0, (player.hurtTimer || 0) > 0.14 ? 0.65 : 0);
  if (hitFlash > 0.04 && playerFlashAlpha <= 0) drawGlow(ctx, loader, 'playerHitFlash', 0, -52, 54, 'rgba(255,244,218,0.88)', clamp(hitFlash, 0, 0.72));

  if ((player.shield || 0) > 0) {
    const sealImg = loader ? loader.getImage('assets/rpg/fx/fx-sanctuary-seal.webp') : null;
    const pulse = reducedMotion ? 1 : 0.96 + Math.sin(elapsed * 4.2) * 0.04;
    if (sealImg) {
      ctx.save(); ctx.translate(0, -52); ctx.rotate(elapsed * 0.45);
      ctx.globalAlpha = 0.56; ctx.drawImage(sealImg, -62 * pulse, -62 * pulse, 124 * pulse, 124 * pulse); ctx.restore();
    } else {
      ctx.save(); ctx.strokeStyle = 'rgba(255,232,148,0.72)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -50, 44 * pulse, 56 * pulse, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  ctx.restore();
}

export function drawNpcCompanion(ctx, npc, screenX, screenY, opts = {}) {
  if (!npc) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', npcAssets = DEFAULT_NPC_ASSETS, reducedMotion = false } = opts;
  const isRain = weather === 'rain', isNight = time === 'night', kind = npc.type || 'guide';
  const assets = { ...DEFAULT_NPC_ASSETS, ...npcAssets };
  const drySrc = npc.src || assets[kind] || assets.guide;
  const rainSrc = npc.srcRain || assets[`${kind}Rain`] || drySrc;
  const img = loadCharSprite(loader, isRain && loader?.getImage(rainSrc) ? rainSrc : drySrc, getCharFilter(time, weather));
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const w = npc.w || 88, h = npc.h || 96;

  drawShadow(ctx, rx, ry + 2, 26, 6.5, theme.ao || 'rgba(24,32,30,0.34)', 0.8);
  drawGlow(ctx, loader, 'npcGlow', rx, ry - h * 0.48, 60, 'rgba(255,228,158,0.45)', isNight || isRain ? 0.65 : 0.34);

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(npc.facing === -1 ? -1 : 1, 1 + Math.sin(elapsed * 2.1 + (npc.x || 0) * 0.01) * (reducedMotion ? 0.005 : 0.016));
  drawContain(ctx, img, -w * 0.5, 6, w, h);
  drawGlow(ctx, loader, 'npcLantern', w * 0.28, -h * 0.36, isNight || isRain ? 44 : 28, 'rgba(255,214,128,0.9)', 0.34 + (reducedMotion ? 0 : Math.sin(elapsed * 3.0) * 0.08));
  ctx.restore();

  if (npc.nearPlayer || npc.showPrompt) {
    const py = ry - h - 22 + (reducedMotion ? 0 : Math.sin(elapsed * 3.8) * 3);
    const label = npc.promptLabel || '[F]';
    ctx.save();
    ctx.font = '700 13px system-ui, -apple-system, sans-serif';
    const bw = Math.max(36, ctx.measureText(label).width + 18);
    ctx.fillStyle = 'rgba(24, 30, 38, 0.78)'; ctx.strokeStyle = 'rgba(255, 232, 168, 0.88)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(rx - bw * 0.5, py - 12, bw, 24, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, rx, py + 0.5);
    ctx.restore();
  }
}

export function drawEnemySprite(ctx, enemy, screenX, screenY, opts = {}) {
  if (!enemy) return;
  const opacity = clamp(enemy.opacity ?? 1, 0, 1);
  if (opacity <= 0.01) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', reducedMotion = false } = opts;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const groundY = ry + (enemy.y || 0) + 2;
  const offX = reducedMotion ? (enemy.visualOffsetX || 0) * 0.35 : (enemy.visualOffsetX || 0);
  const offY = reducedMotion ? (enemy.visualOffsetY || 0) * 0.3 : (enemy.visualOffsetY || 0);
  const drawX = rx + offX;
  const drawY = ry - offY;
  const alt = Math.max(0, (enemy.y || 0) + offY);
  const w = enemy.w || enemy.width || 76, h = enemy.h || enemy.height || 72;
  const isFlyer = Boolean(enemy.isFlyer || enemy.flying || enemy.ai === 'flyer');
  const shadowScale = clamp(1 - alt / 260, 0.38, 1);
  drawShadow(ctx, drawX, groundY, w * 0.38 * shadowScale, 6 * shadowScale, theme.ao || 'rgba(24,28,32,0.36)', (isFlyer ? 0.44 : 0.78) * shadowScale * opacity);

  const fIdx = Math.floor(elapsed * 4.5 + (enemy.phase || 0)) % 2;
  let spriteSrc = enemy.sprite || enemy.src;
  if (enemy.frame1 && enemy.frame2) spriteSrc = fIdx === 0 ? enemy.frame1 : enemy.frame2;
  else if (Array.isArray(enemy.sprites) && enemy.sprites.length) spriteSrc = enemy.sprites[fIdx % enemy.sprites.length];

  const isWindup = !enemy.dead && (enemy.state === 'windup' || enemy.state === 'telegraph' || (enemy.telegraph || 0) > 0);
  if (!enemy.dead) {
    drawEnemyGroundMarker(ctx, rx, groundY, w * 0.42, 7.5, { isWindup, elapsed, reducedMotion });
  }
  const flashAlpha = getWhiteFlashAlpha(enemy);
  const filter = [enemy.tint || '', getCharFilter(time, weather), flashAlpha <= 0 && (enemy.hitFlash || 0) > 0 ? 'brightness(1.7) saturate(0.45)' : ''].filter(Boolean).join(' ');
  const rawImg = loader && spriteSrc ? loader.getImage(spriteSrc) : null;
  const img = rawImg || loadCharSprite(loader, spriteSrc, filter);

  if (isWindup) {
    const pulse = reducedMotion ? 0.52 : 0.4 + Math.sin(elapsed * 16) * 0.16;
    const auraR = Math.max(w, h) * (reducedMotion ? 0.66 : 0.62 + Math.sin(elapsed * 16) * 0.06);
    drawGlow(ctx, loader, 'enemyTelegraphOuter', drawX, drawY - h * 0.48, auraR, 'rgba(255,156,74,0.52)', pulse * 0.55);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 178, 92, 0.78)';
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.ellipse(drawX, drawY - h * 0.46, w * 0.48, h * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Unified motion rig (single source of truth; base RPG enemy sprites face LEFT).
  const faceScale = typeof enemy.facingScale === 'number' ? enemy.facingScale : (enemy.facing === 1 ? -1 : 1);
  const sx = enemy.renderScaleX ?? (enemy.scaleX ?? 1);
  const sy = enemy.renderScaleY ?? (enemy.scaleY ?? 1);
  const shear = reducedMotion ? (enemy.visualShearX || 0) * 0.35 : (enemy.visualShearX || 0);
  const tilt = reducedMotion ? (enemy.tiltAngle || 0) * 0.35 : (enemy.tiltAngle || 0);

  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(drawX, drawY);
  if (tilt) ctx.rotate(tilt);
  if (Math.abs(shear) > 0.002) ctx.transform(1, 0, shear, 1, 0, 0);
  ctx.scale(faceScale * sx, sy);
  if (img) {
    const variant = isWindup ? 'enemyWindup' : 'enemy';
    const drewRig = drawRiggedSprite(ctx, enemy, rawImg || img, spriteSrc, -w * 0.5, 4, w, h, {
      variant, filter, elapsed, reducedMotion,
    });
    if (!drewRig) {
      drawOutlinedContain(ctx, img, spriteSrc, -w * 0.5, 4, w, h, { variant, filter });
    }
  } else {
    ctx.fillStyle = enemy.color || '#7c5d8a';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.45, w * 0.36, h * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (flashAlpha > 0 && rawImg) {
    const sil = getWhiteSilhouette(rawImg, spriteSrc);
    if (sil) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      drawContain(ctx, sil, -w * 0.5, 4, w, h);
      ctx.restore();
    }
  }
  ctx.restore();

  if (enemy.dead) return;

  if (enemy.staggered || (enemy.staggerTimer || 0) > 0) {
    const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const ang = elapsed * 4.5 + (i * Math.PI * 2) / 3;
      const sx2 = drawX + Math.cos(ang) * (w * 0.36), sy2 = drawY - h - 22 + Math.sin(ang) * 5;
      if (starImg) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(starImg, sx2 - 9, sy2 - 9, 18, 18); }
      else { ctx.fillStyle = '#ffe588'; ctx.beginPath(); ctx.arc(sx2, sy2, 4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  const showHpBar = drawEnemyHpBar(ctx, enemy, drawX, drawY - h, w, isWindup);

  if ((enemy.alertIconTimer || 0) > 0 || enemy.state === 'alert') {
    drawAlertBadge(ctx, drawX, drawY - h - (showHpBar ? 34 : 18), elapsed, enemy.alertIconTimer, reducedMotion);
  }
}

export function drawBossSprite(ctx, boss, screenX, screenY, opts = {}) {
  if (!boss) return;
  const opacity = clamp(boss.opacity ?? 1, 0, 1);
  if (opacity <= 0.01) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', reducedMotion = false } = opts;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const groundY = ry + (boss.y || 0) + 4;
  const isPhase2 = (boss.phase || 1) >= 2 || (boss.hp / Math.max(1, boss.maxHp)) <= 0.5;
  const isRecovering = Boolean(boss.recovering) && !boss.dead;
  const w = boss.w || boss.width || 240, h = boss.h || boss.height || 260;
  const offX = reducedMotion ? (boss.visualOffsetX || 0) * 0.35 : (boss.visualOffsetX || 0);
  const offY = reducedMotion ? (boss.visualOffsetY || 0) * 0.3 : (boss.visualOffsetY || 0);
  const slumpY = isRecovering ? 6 : 0;
  const drawX = rx + offX;
  const drawY = ry + slumpY - offY;
  const alt = Math.max(0, (boss.y || 0) + offY);
  const shadowScale = clamp(1 - alt / 320, 0.45, 1);

  drawShadow(ctx, drawX, groundY, w * (isRecovering ? 0.48 : 0.44) * shadowScale, 12 * shadowScale, theme.ao || 'rgba(18,18,24,0.44)', 0.85 * shadowScale * opacity);

  const sealImg = loader ? loader.getImage('assets/rpg/fx/fx-sanctuary-seal.webp') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  if (!boss.dead) {
    if (isPhase2) {
      const ap = reducedMotion ? 1 : 0.92 + Math.sin(elapsed * 5.2) * 0.1;
      drawGlow(ctx, loader, 'bossPhase2Outer', drawX, drawY - h * 0.48, Math.max(w, h) * 0.96 * ap, 'rgba(196,42,108,0.68)', (isRecovering ? 0.34 : 0.62) * opacity);
      if (lightImg) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const lr = Math.max(w, h) * 0.84 * ap; ctx.globalAlpha = (isRecovering ? 0.2 : 0.38) * opacity;
        ctx.drawImage(lightImg, drawX - lr, drawY - h * 0.5 - lr, lr * 2, lr * 2);
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 86, 138, 0.72)';
      ctx.lineWidth = isRecovering ? 2 : 3.5;
      ctx.globalAlpha = (isRecovering ? 0.28 : (reducedMotion ? 0.62 : 0.5 + Math.sin(elapsed * 6.5) * 0.22)) * opacity;
      ctx.beginPath();
      ctx.ellipse(rx, groundY - 2, w * 0.56 * ap, 18 * ap, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (sealImg) {
        ctx.save(); ctx.translate(drawX, drawY - h * 0.5); ctx.rotate(-elapsed * (isRecovering ? 0.2 : 0.55));
        const cr = Math.max(w, h) * 0.6 * ap; ctx.globalAlpha = (isRecovering ? 0.22 : 0.46) * opacity;
        ctx.drawImage(sealImg, -cr, -cr, cr * 2, cr * 2);
        ctx.restore();
      }
    } else {
      const p1 = reducedMotion ? 1 : 0.95 + Math.sin(elapsed * 2.2) * 0.05;
      drawGlow(ctx, loader, 'bossPhase1Aura', drawX, drawY - h * 0.48, Math.max(w, h) * 0.84 * p1, 'rgba(138,76,48,0.52)', (isRecovering ? 0.26 : 0.46) * opacity);
    }
    if (isRecovering) {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 214, 132, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.ellipse(rx, groundY - 1, w * 0.48, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  const isBossWindup = !boss.dead && (boss.state === 'windup' || boss.state === 'charge' || boss.state === 'telegraph' || (boss.telegraph || 0) > 0);
  if (!boss.dead) {
    drawEnemyGroundMarker(ctx, rx, groundY, w * (isRecovering ? 0.52 : 0.48), 14, { isBoss: true, isWindup: isBossWindup, isPhase2, elapsed, reducedMotion });
  }
  if (isBossWindup) {
    drawGlow(ctx, loader, 'bossCharge', drawX, drawY - h * 0.48, Math.max(w, h) * 0.68, 'rgba(255,152,72,0.48)', (reducedMotion ? 0.42 : 0.34 + Math.sin(elapsed * 12) * 0.14) * opacity);
  }

  const fIdx = Math.floor(elapsed * 4) % 2;
  let spriteSrc = boss.sprite || boss.src;
  if (boss.frame1 && boss.frame2) spriteSrc = fIdx === 0 ? boss.frame1 : boss.frame2;
  else if (Array.isArray(boss.sprites) && boss.sprites.length) spriteSrc = boss.sprites[fIdx % boss.sprites.length];
  const flashAlpha = getWhiteFlashAlpha(boss);
  const filter = [boss.tint || '', getCharFilter(time, weather), flashAlpha <= 0 && (boss.hitFlash || 0) > 0 ? 'brightness(1.75) saturate(0.45)' : ''].filter(Boolean).join(' ');
  const rawImg = loader && spriteSrc ? loader.getImage(spriteSrc) : null;
  const img = rawImg || loadCharSprite(loader, spriteSrc, filter);

  // Unified motion rig (single source of truth; base RPG boss sprites face LEFT).
  const faceScale = typeof boss.facingScale === 'number' ? boss.facingScale : (boss.facing === 1 ? -1 : 1);
  const scaleX = faceScale * (boss.renderScaleX ?? (boss.scaleX ?? 1));
  const scaleY = boss.renderScaleY ?? (boss.scaleY ?? 1);
  const shear = reducedMotion ? (boss.visualShearX || 0) * 0.35 : (boss.visualShearX || 0);
  const tilt = reducedMotion ? (boss.tiltAngle || 0) * 0.35 : (boss.tiltAngle || 0);

  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(drawX, drawY);
  if (tilt) ctx.rotate(tilt);
  if (Math.abs(shear) > 0.002) ctx.transform(1, 0, shear, 1, 0, 0);
  ctx.scale(scaleX, scaleY);
  if (img) {
    const variant = isBossWindup ? 'bossWindup' : isPhase2 ? 'bossP2' : 'bossP1';
    const drewRig = drawRiggedSprite(ctx, boss, rawImg || img, spriteSrc, -w * 0.5, 8, w, h, {
      variant, filter, elapsed, reducedMotion,
    });
    if (!drewRig) {
      drawOutlinedContain(ctx, img, spriteSrc, -w * 0.5, 8, w, h, { variant, filter });
    }
  } else {
    ctx.fillStyle = isPhase2 ? '#7b2c42' : '#43355c';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.48, w * 0.4, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (flashAlpha > 0 && rawImg) {
    const sil = getWhiteSilhouette(rawImg, spriteSrc);
    if (sil) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      drawContain(ctx, sil, -w * 0.5, 8, w, h);
      ctx.restore();
    }
  }
  ctx.restore();

  if (boss.dead) return;

  drawBossHpBar(ctx, boss, drawX, drawY - h, w, isPhase2, isBossWindup);

  if (boss.staggered || (boss.staggerTimer || 0) > 0) {
    const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
    ctx.save(); ctx.strokeStyle = 'rgba(255, 228, 128, 0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(rx, groundY - 2, w * 0.5, 14, 0, 0, Math.PI * 2); ctx.stroke();
    if (starImg) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ang = elapsed * 4.2 + (i * Math.PI) / 2;
        ctx.drawImage(starImg, drawX + Math.cos(ang) * (w * 0.42) - 13, drawY - h - 34 + Math.sin(ang) * 7 - 13, 26, 26);
      }
    }
    ctx.restore();
  }
}

export function drawProjectile(ctx, proj, screenX, screenY, opts = {}) {
  if (!proj) return;
  const { loader, elapsed = 0, reducedMotion = false, toSX, toSY, camX = 0, baseGroundY = 0 } = opts;
  const r = proj.radius || 16;
  const ang = Math.atan2(-(proj.vy ?? 0), proj.vx ?? 1);
  const color = proj.color || (proj.fromPlayer ? '#9df2d6' : '#ff9975');
  const spriteSrc = proj.sprite || 'assets/rpg/fx/fx-star-bolt.webp';
  const isLuma = spriteSrc.startsWith('assets/effects/') && spriteSrc.endsWith('.png');
  const img = loader ? (isLuma ? loader.getAlphaSprite(spriteSrc) : loader.getImage(spriteSrc)) : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const hasTrail = Array.isArray(proj.trail) && proj.trail.length >= 2;

  if (hasTrail) {
    const pts = [];
    for (let i = 0; i < proj.trail.length; i++) {
      const p = proj.trail[i];
      if (!p) continue;
      const sx = toSX ? toSX(p.x) : p.x - camX;
      const sy = toSY ? toSY(p.x, p.y ?? 48) : baseGroundY - (p.y ?? 48);
      pts.push({ x: sx, y: sy });
    }
    pts.push({ x: screenX, y: screenY });
    if (pts.length >= 2) {
      const segs = pts.length - 1;
      const trailMid = (proj.colorRamp && proj.colorRamp[1]) || color;
      const trailOuter = (proj.colorRamp && proj.colorRamp[2]) || color;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Crisp saturated outer aura (stays vivid even over bright daytime sky)
      for (let i = 0; i < segs; i++) {
        const t = (i + 1) / segs;
        ctx.strokeStyle = trailOuter;
        ctx.globalAlpha = t * 0.56;
        ctx.lineWidth = r * (0.22 + t * 1.12);
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < segs; i++) {
        const t = (i + 1) / segs;
        ctx.strokeStyle = trailMid;
        ctx.globalAlpha = t * 0.55;
        ctx.lineWidth = r * (0.12 + t * 0.68);
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      // Razor-sharp white inner core
      for (let i = 0; i < segs; i++) {
        const t = (i + 1) / segs;
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = t * 0.88;
        ctx.lineWidth = r * (0.05 + t * 0.28);
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(screenX, screenY);
  if (!hasTrail) {
    ctx.save(); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = color; ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.moveTo(r * 0.4, -r * 0.48); ctx.lineTo(-r * 2.8, 0); ctx.lineTo(r * 0.4, r * 0.48); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  const pulse = reducedMotion ? 1 : 0.92 + Math.sin(elapsed * 14 + (proj.id || 0)) * 0.1;
  if (lightImg) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.56; ctx.drawImage(lightImg, -r * 2 * pulse, -r * 2 * pulse, r * 4 * pulse, r * 4 * pulse); ctx.restore(); }
  if (img) {
    ctx.save();
    ctx.rotate(proj.spin ? elapsed * 6 : ang);
    if (isLuma) ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(img, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
    ctx.restore();
  } else {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawLootOrb(ctx, orb, screenX, screenY, opts = {}) {
  if (!orb) return;
  const { loader, elapsed = 0, reducedMotion = false } = opts;
  const sy = screenY + (reducedMotion ? 0 : Math.sin(elapsed * 3.8 + (orb.phase || 0)) * 5);
  const kind = orb.kind || orb.type || 'gold';
  const glowColor = orb.color || LOOT_COLORS[kind] || LOOT_COLORS.gold;
  const itemImg = loader ? loader.getImage(LOOT_SPRITES[kind] || LOOT_SPRITES.gold) : null;
  const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const r = orb.radius || 14;
  drawGlow(ctx, loader, `loot_${kind}`, screenX, sy, r * 2.2, glowColor, 0.72);
  ctx.save(); ctx.translate(screenX, sy);
  if (lightImg) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42; ctx.drawImage(lightImg, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); ctx.restore(); }
  if (itemImg) {
    const sz = kind === 'gold' ? r * 2.15 : kind === 'xp' ? r * 1.95 : r * 2.35;
    if (kind === 'xp') ctx.rotate(elapsed * 1.5 + (orb.phase || 0));
    drawContain(ctx, itemImg, -sz * 0.5, sz * 0.5, sz, sz);
  } else if (starImg) {
    ctx.globalCompositeOperation = 'lighter'; ctx.rotate(elapsed * 1.8 + (orb.phase || 0));
    ctx.globalAlpha = 0.96; ctx.drawImage(starImg, -r, -r, r * 2, r * 2);
  } else {
    ctx.fillStyle = glowColor; ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPortalGate(ctx, x, y, unlocked, opts = {}) {
  const { loader, elapsed = 0, theme = {}, reducedMotion = false } = opts;
  const rx = Math.round(x), ry = Math.round(y);
  const toriiImg = loader ? loader.getImage('assets/backdrops/world-sprites/torii.png') : null;
  const sealImg = loader ? loader.getImage('assets/rpg/fx/fx-sanctuary-seal.webp') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;

  drawShadow(ctx, rx, ry + 4, 68, 12, theme.ao || 'rgba(18,22,28,0.4)', 0.72);
  if (unlocked) {
    const p = reducedMotion ? 1 : 0.94 + Math.sin(elapsed * 3.0) * 0.08;
    if (lightImg) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
      ctx.drawImage(lightImg, rx - 92 * p, ry - 158 * p, 184 * p, 184 * p); ctx.restore();
    }
    if (sealImg) {
      ctx.save(); ctx.translate(rx, ry - 74); ctx.rotate(elapsed * 0.55); ctx.globalAlpha = 0.82;
      ctx.drawImage(sealImg, -74 * p, -74 * p, 148 * p, 148 * p); ctx.restore();
    }
  }
  ctx.save(); ctx.globalAlpha = unlocked ? 0.98 : 0.58;
  if (toriiImg) {
    const img = unlocked ? toriiImg : (loader.getTinted('assets/backdrops/world-sprites/torii.png', 'brightness(0.68) saturate(0.45)') || toriiImg);
    drawContain(ctx, img, rx - 78, ry + 6, 156, 168);
  }
  ctx.restore();
  if (unlocked && starImg && !reducedMotion) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const ang = elapsed * 1.6 + (i * Math.PI * 2) / 5;
      ctx.globalAlpha = 0.6 + Math.sin(elapsed * 4 + i) * 0.3;
      ctx.drawImage(starImg, rx + Math.cos(ang) * 58 - 12, ry - 76 + Math.sin(ang) * 52 - 12, 24, 24);
    }
    ctx.restore();
  }
}
