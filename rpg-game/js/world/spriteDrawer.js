/* =========================================================================
 * Sprite Drawer — Watercolor character rigs, NPC companions, enemies,
 * bosses, projectiles, loot orbs, and sanctuary portal gates for
 * "Hồi Âm Con Đường" (Echoes of the Path).
 *
 * - Fixed registration root snapped once at the feet (`Math.round`).
 * - Distance-driven walk stride phase (`player.stridePhase`) -> zero slide.
 * - Automatic raincoat variants (`*-rain.webp`) in `rain`.
 * - Luminance-alpha luminous FX (`light.png`, `circle_02.png`, `star.png`).
 * ========================================================================= */

import { clamp } from './terrainMath.js';

const DEFAULT_PLAYER_ASSETS = {
  rpgIdle: 'assets/rpg/characters/hero-idle.webp',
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

const RPG_LOOT_SPRITES = {
  hp: 'assets/rpg/items/potion-hp.webp',
  mp: 'assets/rpg/items/potion-mp.webp',
  gold: 'assets/rpg/items/gold-coin.webp',
  xp: 'assets/rpg/equipment/relic-spirit.webp',
  relic: 'assets/rpg/items/sword-spirit.webp',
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

function drawSpiritBlade(ctx, loader, player, elapsed, reducedMotion) {
  const rawAnim = player.attackAnim;
  const isObj = rawAnim && typeof rawAnim === 'object';
  const active = isObj
    ? Boolean(rawAnim.active || (rawAnim.t > 0 && rawAnim.t < (rawAnim.duration || 1)))
    : (typeof rawAnim === 'number' && rawAnim > 0);
  if (!active && player.resting) return;

  let swingAngle = -0.58 + Math.sin(elapsed * 2.3) * (reducedMotion ? 0.02 : 0.06);
  let bladeAlpha = 0.72, bladeGlow = 0.25, bladeScale = 1, reachX = 16, reachY = -42;

  if (active) {
    const p = isObj ? clamp((rawAnim.t || 0) / Math.max(0.01, rawAnim.duration || 1), 0, 1) : clamp(rawAnim, 0, 1);
    const reverse = (((isObj ? rawAnim.combo : player.comboStep) || 0) % 2) === 1;
    if (p < 0.28) {
      const w = p / 0.28;
      swingAngle = reverse ? 1.1 + w * 0.55 : -1.1 - w * 0.65;
      reachX = 8 - w * 6; reachY = -48 - w * 6; bladeGlow = 0.48 + w * 0.2; bladeAlpha = 0.92;
    } else if (p < 0.56) {
      const s = (p - 0.28) / 0.28;
      const ease = 1 - Math.pow(1 - s, 2.6);
      swingAngle = reverse ? 1.65 - ease * 3.1 : -1.75 + ease * 3.2;
      reachX = 14 + ease * 18; reachY = -46 + ease * 8; bladeScale = 1.18 + (1 - s) * 0.16; bladeGlow = 0.92; bladeAlpha = 1;
    } else {
      const r = (p - 0.56) / 0.44;
      swingAngle = reverse ? -1.45 + r * 0.87 : 1.45 - r * 2.03;
      reachX = 32 - r * 16; reachY = -38 - r * 4; bladeScale = 1.18 - r * 0.18; bladeGlow = 0.72 * (1 - r) + 0.25; bladeAlpha = 0.92;
    }
  }

  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const bladeLen = 58 * bladeScale;
  ctx.save();
  ctx.translate(reachX, reachY);
  ctx.rotate(swingAngle);
  ctx.fillStyle = '#4e3b31'; ctx.fillRect(-10, -2.5, 13, 5);
  ctx.fillStyle = '#e5be73'; ctx.fillRect(2, -6.5, 4, 13);
  ctx.globalAlpha = bladeAlpha;
  ctx.fillStyle = (player.comboStep || 0) >= 2 || active ? '#5fd8be' : '#7ec5d8';
  ctx.beginPath(); ctx.moveTo(6, -3.5); ctx.quadraticCurveTo(bladeLen * 0.65, -5.2, bladeLen, 0);
  ctx.quadraticCurveTo(bladeLen * 0.62, 3.2, 6, 3.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4fffc';
  ctx.beginPath(); ctx.moveTo(7, -1.6); ctx.quadraticCurveTo(bladeLen * 0.68, -2.2, bladeLen * 0.96, 0);
  ctx.quadraticCurveTo(bladeLen * 0.65, 1.4, 7, 1.6); ctx.closePath(); ctx.fill();
  if (lightImg && bladeGlow > 0.05) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = bladeGlow * 0.65;
    ctx.drawImage(lightImg, bladeLen * 0.35 - 24, -24, 48, 48);
  }
  ctx.restore();
}

export function drawPlayerRig(ctx, player, screenX, screenY, opts = {}) {
  if (!player) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', playerAssets = DEFAULT_PLAYER_ASSETS, reducedMotion = false } = opts;
  const assets = { ...DEFAULT_PLAYER_ASSETS, ...playerAssets };
  const isRain = weather === 'rain', isMist = weather === 'mist', isNight = time === 'night';
  const facing = player.facing === -1 ? -1 : 1;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const altitude = Math.max(0, player.altitude ?? player.y ?? 0);

  drawShadow(ctx, rx, ry + altitude + 2, 32 * clamp(1 - altitude / 190, 0.38, 1), 7.5, theme.ao || 'rgba(24,32,30,0.36)', clamp(0.84 - altitude / 170, 0.14, 0.84));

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

  const isAttacking = Boolean(
    player.attackAnim && (typeof player.attackAnim === 'number' ? player.attackAnim > 0.12 : player.attackAnim.active)
  ) || (player.attackTimer || 0) > 0.04;
  const rpgHeroSrc = isAttacking && loader?.getImage(assets.rpgAttack)
    ? assets.rpgAttack
    : (isRain && loader?.getImage(assets.rpgRain) ? assets.rpgRain : assets.rpgIdle);
  const rpgHeroImg = !player.resting ? loadCharSprite(loader, rpgHeroSrc, filter) : null;

  const isMoving = Math.abs(player.vx || 0) > 8 || Boolean(player.isMoving);
  const isAirborne = altitude > 4 || Boolean(player.isAirborne);

  if (rpgHeroImg) {
    const cycle = (player.stridePhase || 0) * Math.PI * 2;
    const strideBob = isMoving && !isAirborne ? Math.abs(Math.sin(cycle)) * 6.5 : 0;
    const strideTilt = isMoving && !isAirborne ? 0.065 + Math.sin(cycle * 2) * 0.025 : (isAirborne ? 0.08 : 0);
    const drawH = isAttacking ? 116 : 114;
    const drawW = isAttacking ? 196 : 122;
    const breathScaleY = isAttacking ? 1 : 1 + Math.sin(elapsed * 2.5) * (reducedMotion ? 0.006 : 0.016);
    ctx.save();
    ctx.translate(isAttacking ? 18 : 0, -strideBob);
    ctx.rotate(isAttacking ? 0.03 : strideTilt);
    ctx.scale(1, breathScaleY);
    drawContain(ctx, rpgHeroImg, -drawW * 0.45, 6, drawW, drawH);
    ctx.restore();
  } else {
    const bodySrc = isRain && loader?.getImage(assets.bodyRain) ? assets.bodyRain : assets.body;
    const bodyImg = !player.resting ? loadCharSprite(loader, bodySrc, filter) : null;
    const legBackImg = !player.resting ? loadCharSprite(loader, assets.legBack, filter) : null;
    const legFrontImg = !player.resting ? loadCharSprite(loader, assets.legFront, filter) : null;
    if (bodyImg && legBackImg && legFrontImg && !player.resting) {
      const rigScale = 108 / 320, drawW = 169 * rigScale, drawH = 108;
      const leftX = -drawW * 0.5, topY = 4 - drawH, hipTopY = topY + 0.8156 * drawH, pivotY = 5.5;
      const cycle = (player.stridePhase || 0) * Math.PI * 2;
      const backSwing = isAirborne ? -0.36 : isMoving ? Math.sin(cycle) * 0.44 : 0;
      const frontSwing = isAirborne ? 0.34 : isMoving ? -Math.sin(cycle) * 0.44 : 0;
      const backLift = isAirborne ? 4.5 : isMoving ? Math.max(0, Math.cos(cycle)) * 3.0 : 0;
      const frontLift = isAirborne ? 5.5 : isMoving ? Math.max(0, -Math.cos(cycle)) * 3.0 : 0;
      const torsoBob = isAirborne ? -2.0 : isMoving ? (1 - Math.abs(Math.sin(cycle))) * 2.4 : Math.sin(elapsed * 2.4) * (reducedMotion ? 0.4 : 1.1);
      const torsoTilt = isAirborne ? 0.08 : isMoving ? 0.045 + Math.sin(cycle * 2) * 0.015 : Math.sin(elapsed * 1.7) * (reducedMotion ? 0.005 : 0.014);
      const drawLeg = (img, hx, wp, hp, sw, ly) => {
        ctx.save(); ctx.translate(leftX + hx * drawW, hipTopY + pivotY - ly); ctx.rotate(sw);
        ctx.drawImage(img, -wp * rigScale * 0.5, -pivotY, wp * rigScale, hp * rigScale); ctx.restore();
      };
      drawLeg(legBackImg, 0.4349, 40, 56, backSwing, backLift);
      drawLeg(legFrontImg, 0.6479, 43, 52, frontSwing, frontLift);
      ctx.save(); ctx.translate(0, torsoBob - 24); ctx.rotate(torsoTilt); ctx.translate(0, 24);
      ctx.drawImage(bodyImg, leftX, topY, drawW, drawH); ctx.restore();
    } else {
      const src = player.resting
        ? (isRain && loader?.getImage(assets.restRain) ? assets.restRain : assets.rest)
        : (isRain && loader?.getImage(assets.idleRain) ? assets.idleRain : assets.idle);
      ctx.save(); ctx.scale(1, 1 + Math.sin(elapsed * 2.0) * (reducedMotion ? 0.006 : 0.016));
      drawContain(ctx, loadCharSprite(loader, src, filter), -42, 6, 84, player.resting ? 92 : 108);
      ctx.restore();
    }
    drawSpiritBlade(ctx, loader, player, elapsed, reducedMotion);
  }

  const hitFlash = Math.max(player.hitFlash || 0, (player.hurtTimer || 0) > 0.14 ? 0.65 : 0);
  if (hitFlash > 0.04) drawGlow(ctx, loader, 'playerHitFlash', 0, -52, 54, 'rgba(255,244,218,0.88)', clamp(hitFlash, 0, 0.72));

  if ((player.shield || 0) > 0) {
    const circleImg = loader ? loader.getAlphaSprite('assets/effects/circle_02.png') : null;
    const pulse = reducedMotion ? 1 : 0.96 + Math.sin(elapsed * 4.2) * 0.04;
    if (circleImg) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(0, -50); ctx.rotate(elapsed * 0.6);
      ctx.globalAlpha = 0.42; ctx.drawImage(circleImg, -56 * pulse, -56 * pulse, 112 * pulse, 112 * pulse); ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = 'rgba(255,232,148,0.72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -50, 44 * pulse, 56 * pulse, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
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
  if (!enemy || enemy.dead) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', reducedMotion = false } = opts;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const isFlyer = Boolean(enemy.isFlyer || enemy.flying || enemy.kind === 'bee' || enemy.kind === 'wisp');
  const drawY = ry + (isFlyer ? Math.sin(elapsed * 4.2 + (enemy.phase || 0)) * (reducedMotion ? 3 : 8) : 0);
  const w = enemy.w || enemy.width || 62, h = enemy.h || enemy.height || 62;
  drawShadow(ctx, rx, ry + (enemy.y || 0) + 2, w * 0.38, 6, theme.ao || 'rgba(24,28,32,0.36)', isFlyer ? 0.48 : 0.78);

  const fIdx = Math.floor(elapsed * 6 + (enemy.phase || 0)) % 2;
  let spriteSrc = enemy.sprite || enemy.src;
  if (enemy.frame1 && enemy.frame2) spriteSrc = fIdx === 0 ? enemy.frame1 : enemy.frame2;
  else if (Array.isArray(enemy.sprites) && enemy.sprites.length) spriteSrc = enemy.sprites[fIdx % enemy.sprites.length];

  const isWindup = enemy.state === 'windup' || enemy.state === 'telegraph' || (enemy.telegraph || 0) > 0;
  const filter = [enemy.tint || '', getCharFilter(time, weather), (enemy.hitFlash || 0) > 0 ? 'brightness(2.3) saturate(0.2)' : ''].filter(Boolean).join(' ');
  const img = loadCharSprite(loader, spriteSrc, filter);

  if (isWindup) drawGlow(ctx, loader, 'enemyTelegraph', rx, drawY - h * 0.5, Math.max(w, h) * 0.85, 'rgba(238,108,86,0.72)', reducedMotion ? 0.75 : 0.65 + Math.sin(elapsed * 16) * 0.25);
  else if (enemy.glow) drawGlow(ctx, loader, `enemyGlow_${enemy.kind || 'e'}`, rx, drawY - h * 0.5, Math.max(w, h) * 0.7, enemy.glow, 0.38);

  const enemyFlipX = (spriteSrc || '').includes('assets/rpg/')
    ? (enemy.facing === 1 ? -1 : 1)
    : (enemy.facing === -1 ? -1 : 1);
  ctx.save();
  ctx.translate(rx, drawY);
  ctx.scale(enemyFlipX * (enemy.scaleX ?? 1), (enemy.scaleY ?? 1) * (1 + Math.sin(elapsed * 3.4 + (enemy.phase || 0)) * (reducedMotion ? 0.008 : 0.03)));
  if (img) drawContain(ctx, img, -w * 0.5, 4, w, h);
  else { ctx.fillStyle = enemy.color || '#7c5d8a'; ctx.beginPath(); ctx.ellipse(0, -h * 0.45, w * 0.36, h * 0.38, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();

  if (enemy.staggered || (enemy.staggerTimer || 0) > 0) {
    const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const ang = elapsed * 4.5 + (i * Math.PI * 2) / 3;
      const sx = rx + Math.cos(ang) * (w * 0.36), sy = drawY - h - 6 + Math.sin(ang) * 6;
      if (starImg) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(starImg, sx - 9, sy - 9, 18, 18); }
      else { ctx.fillStyle = '#ffe588'; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  const hp = enemy.hp ?? 0, maxHp = enemy.maxHp ?? 1;
  if (maxHp > 0 && hp < maxHp && hp > 0) {
    const bw = clamp(w * 0.85, 42, 76), bx = rx - bw * 0.5, by = drawY - h - 14;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 18, 24, 0.72)'; ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, bw + 2, 8, 4); ctx.fill();
    ctx.fillStyle = isWindup ? '#ff9d6e' : '#df6c63'; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(2, bw * clamp(hp / maxHp, 0, 1)), 6, 3); ctx.fill();
    ctx.restore();
  }
}

export function drawBossSprite(ctx, boss, screenX, screenY, opts = {}) {
  if (!boss || boss.dead) return;
  const { loader, elapsed = 0, theme = {}, time = 'day', weather = 'clear', reducedMotion = false } = opts;
  const rx = Math.round(screenX), ry = Math.round(screenY);
  const isPhase2 = (boss.phase || 1) >= 2 || (boss.hp / Math.max(1, boss.maxHp)) <= 0.5;
  const w = boss.w || boss.width || 168, h = boss.h || boss.height || 178;
  const drawY = ry + Math.sin(elapsed * (isPhase2 ? 3.2 : 1.8)) * (reducedMotion ? 2 : isPhase2 ? 7 : 4);
  drawShadow(ctx, rx, ry + (boss.y || 0) + 4, w * 0.44, 12, theme.ao || 'rgba(18,18,24,0.44)', 0.85);

  const circleImg = loader ? loader.getAlphaSprite('assets/effects/circle_02.png') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  if (isPhase2) {
    const ap = reducedMotion ? 1 : 0.92 + Math.sin(elapsed * 5.2) * 0.1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (lightImg) { const lr = Math.max(w, h) * 0.92 * ap; ctx.globalAlpha = 0.44; ctx.drawImage(lightImg, rx - lr, drawY - h * 0.5 - lr, lr * 2, lr * 2); }
    if (circleImg) { const cr = Math.max(w, h) * 0.7 * ap; ctx.translate(rx, drawY - h * 0.5); ctx.rotate(-elapsed * 0.85); ctx.globalAlpha = 0.48; ctx.drawImage(circleImg, -cr, -cr, cr * 2, cr * 2); }
    ctx.restore();
  }
  if (boss.state === 'windup' || boss.state === 'charge' || boss.state === 'telegraph' || (boss.telegraph || 0) > 0) {
    drawGlow(ctx, loader, 'bossCharge', rx, drawY - h * 0.48, Math.max(w, h) * 0.9, 'rgba(255,112,86,0.82)', reducedMotion ? 0.7 : 0.58 + Math.sin(elapsed * 14) * 0.28);
  }

  const fIdx = Math.floor(elapsed * 4) % 2;
  let spriteSrc = boss.sprite || boss.src;
  if (boss.frame1 && boss.frame2) spriteSrc = fIdx === 0 ? boss.frame1 : boss.frame2;
  else if (Array.isArray(boss.sprites) && boss.sprites.length) spriteSrc = boss.sprites[fIdx % boss.sprites.length];
  const filter = [boss.tint || (isPhase2 ? 'saturate(1.25) contrast(1.08)' : ''), getCharFilter(time, weather), (boss.hitFlash || 0) > 0 ? 'brightness(2.4) saturate(0.2)' : ''].filter(Boolean).join(' ');
  const img = loadCharSprite(loader, spriteSrc, filter);

  const bossFlipX = (spriteSrc || '').includes('assets/rpg/')
    ? (boss.facing === 1 ? -1 : 1)
    : (boss.facing === -1 ? -1 : 1);
  ctx.save();
  ctx.translate(rx, drawY);
  ctx.scale(bossFlipX * (boss.scaleX ?? 1), (boss.scaleY ?? 1) * (1 + Math.sin(elapsed * 2.1) * (reducedMotion ? 0.008 : 0.025)));
  if (img) drawContain(ctx, img, -w * 0.5, 8, w, h);
  else { ctx.fillStyle = isPhase2 ? '#7b2c42' : '#43355c'; ctx.beginPath(); ctx.ellipse(0, -h * 0.48, w * 0.4, h * 0.44, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();

  if (boss.staggered || (boss.staggerTimer || 0) > 0) {
    const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
    ctx.save(); ctx.strokeStyle = 'rgba(255, 228, 128, 0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(rx, ry + 2, w * 0.5, 14, 0, 0, Math.PI * 2); ctx.stroke();
    if (starImg) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ang = elapsed * 4.2 + (i * Math.PI) / 2;
        ctx.drawImage(starImg, rx + Math.cos(ang) * (w * 0.42) - 13, drawY - h - 10 + Math.sin(ang) * 8 - 13, 26, 26);
      }
    }
    ctx.restore();
  }
}

export function drawProjectile(ctx, proj, screenX, screenY, opts = {}) {
  if (!proj) return;
  const { loader, elapsed = 0, reducedMotion = false } = opts;
  const r = proj.radius || 16;
  const ang = Math.atan2(-(proj.vy ?? 0), proj.vx ?? 1);
  const color = proj.color || (proj.fromPlayer ? '#9df2d6' : '#ff9975');
  const rpgBoltImg = proj.fromPlayer && loader ? loader.getAlphaSprite('assets/rpg/fx/fx-star-bolt.webp') : null;
  if (rpgBoltImg) {
    const lightImg = loader.getAlphaSprite('assets/effects/light.png');
    const pulse = reducedMotion ? 1 : 0.94 + Math.sin(elapsed * 16 + (proj.id || 0)) * 0.08;
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.rotate(ang);
    if (lightImg) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.58;
      ctx.drawImage(lightImg, -r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const bw = r * 5.4 * pulse;
    const bh = r * 3.8 * pulse;
    ctx.drawImage(rpgBoltImg, -bw * 0.62, -bh * 0.5, bw, bh);
    ctx.restore();
    return;
  }
  const spriteSrc = proj.sprite || (proj.fromPlayer ? 'assets/effects/star.png' : 'assets/vietnam/paper-lantern.svg');
  const isLuma = spriteSrc.endsWith('.png');
  const img = loader ? (isLuma ? loader.getAlphaSprite(spriteSrc) : loader.getImage(spriteSrc)) : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const circleImg = loader ? loader.getAlphaSprite('assets/effects/circle_02.png') : null;

  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.save(); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = color; ctx.globalAlpha = 0.56;
  ctx.beginPath(); ctx.moveTo(r * 0.4, -r * 0.55); ctx.lineTo(-r * 3.1, 0); ctx.lineTo(r * 0.4, r * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
  const pulse = reducedMotion ? 1 : 0.9 + Math.sin(elapsed * 14 + (proj.id || 0)) * 0.14;
  if (lightImg) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.72; ctx.drawImage(lightImg, -r * 2.1 * pulse, -r * 2.1 * pulse, r * 4.2 * pulse, r * 4.2 * pulse); }
  if (circleImg && proj.fromPlayer) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42; ctx.drawImage(circleImg, -r * 1.45, -r * 1.45, r * 2.9, r * 2.9); }
  if (!reducedMotion) {
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fffef0'; ctx.globalAlpha = 0.78;
    for (let i = 0; i < 3; i++) {
      const oAng = elapsed * 8.5 + (i * Math.PI * 2) / 3;
      ctx.beginPath(); ctx.arc(Math.cos(oAng) * r * 1.15, Math.sin(oAng) * r * 0.85, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalCompositeOperation = isLuma ? 'lighter' : 'source-over'; ctx.globalAlpha = 1;
  if (img) { if (proj.spin) ctx.rotate(elapsed * 6); ctx.drawImage(img, -r, -r, r * 2, r * 2); }
  else { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawLootOrb(ctx, orb, screenX, screenY, opts = {}) {
  if (!orb) return;
  const { loader, elapsed = 0, reducedMotion = false } = opts;
  const sy = screenY + (reducedMotion ? 0 : Math.sin(elapsed * 3.8 + (orb.phase || 0)) * 5);
  const kind = orb.kind || orb.type || 'gold';
  const glowColor = orb.color || LOOT_COLORS[kind] || LOOT_COLORS.gold;
  const itemSrc = RPG_LOOT_SPRITES[kind] || RPG_LOOT_SPRITES.gold;
  const itemImg = loader ? loader.getImage(itemSrc) : null;
  const r = orb.radius || 16;
  drawGlow(ctx, loader, `loot_${kind}`, screenX, sy, r * 2.1, glowColor, 0.58);
  if (itemImg) {
    drawContain(ctx, itemImg, screenX - r * 1.15, sy + r * 1.15, r * 2.3, r * 2.3);
    return;
  }
  const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  drawGlow(ctx, loader, `loot_${kind}`, screenX, sy, r * 2.2, glowColor, 0.72);
  ctx.save(); ctx.translate(screenX, sy); ctx.globalCompositeOperation = 'lighter';
  if (lightImg) { ctx.globalAlpha = 0.55; ctx.drawImage(lightImg, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); }
  if (starImg) { ctx.rotate(elapsed * 1.8 + (orb.phase || 0)); ctx.globalAlpha = 0.96; ctx.drawImage(starImg, -r, -r, r * 2, r * 2); }
  else { ctx.fillStyle = glowColor; ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawPortalGate(ctx, x, y, unlocked, opts = {}) {
  const { loader, elapsed = 0, theme = {}, reducedMotion = false } = opts;
  const rx = Math.round(x), ry = Math.round(y);
  const toriiImg = loader ? loader.getImage('assets/backdrops/world-sprites/torii.png') : null;
  const circleImg = loader ? loader.getAlphaSprite('assets/effects/circle_02.png') : null;
  const lightImg = loader ? loader.getAlphaSprite('assets/effects/light.png') : null;
  const starImg = loader ? loader.getAlphaSprite('assets/effects/star.png') : null;

  drawShadow(ctx, rx, ry + 4, 68, 12, theme.ao || 'rgba(18,22,28,0.4)', 0.72);
  if (unlocked) {
    const p = reducedMotion ? 1 : 0.94 + Math.sin(elapsed * 3.0) * 0.08;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (lightImg) { ctx.globalAlpha = 0.58; ctx.drawImage(lightImg, rx - 92 * p, ry - 158 * p, 184 * p, 184 * p); }
    if (circleImg) {
      ctx.translate(rx, ry - 72); ctx.rotate(elapsed * 0.75); ctx.globalAlpha = 0.76;
      ctx.drawImage(circleImg, -68 * p, -68 * p, 136 * p, 136 * p);
      ctx.rotate(-elapsed * 1.45); ctx.globalAlpha = 0.52;
      ctx.drawImage(circleImg, -46 * p, -46 * p, 92 * p, 92 * p);
    }
    ctx.restore();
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
