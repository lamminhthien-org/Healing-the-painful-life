(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  /* =========================================================================
   * Bespoke Offscreen-Cached Biome Flora & Landmarks (60fps zero-redraw cost)
   * ========================================================================= */
  const customSpriteCache = new Map();

  function getPropTimeFilter(time) {
    if (time === 'night') return 'brightness(0.46) saturate(0.74) hue-rotate(8deg)';
    if (time === 'sunset') return 'sepia(0.38) brightness(0.86) saturate(0.92) hue-rotate(-8deg)';
    return '';
  }

  function fillDot(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  function fillRounded(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }

  function resolveBiomePropSlot(kind, biome, rawIdx) {
    const idx = kind === 'farTree' ? rawIdx : Math.floor(rawIdx / 3);
    if (kind === 'farTree') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowBlossomTree' } : { png: true };
      if (biome === 'desert') return { png: true };
      if (biome === 'snow') return { custom: 'snowPine' };
      if (biome === 'autumn') return idx % 2 === 0 ? { custom: 'autumnGinkgo' } : { custom: 'autumnMaple' };
      if (biome === 'forest') return { custom: 'forestPine' };
      if (biome === 'coast') return { png: true };
      if (biome === 'asia') return idx % 2 === 0 ? { custom: 'sakuraTree' } : { custom: 'zenPine' };
      if (biome === 'storm') return { custom: 'stormPine' };
      if (biome === 'ruins') return { custom: 'ruinsPillar' };
      if (biome === 'gale') return { custom: 'galeHeather' };
    } else if (kind === 'tree') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowBlossomTree' } : { png: true };
      if (biome === 'desert') return { png: true };
      if (biome === 'snow') return { custom: 'snowPine' };
      if (biome === 'autumn') return idx % 3 === 0 ? { custom: 'autumnGinkgo' } : idx % 3 === 1 ? { custom: 'autumnMaple' } : { png: true };
      if (biome === 'forest') return { custom: 'forestPine' };
      if (biome === 'coast') return { png: true };
      if (biome === 'asia') return idx % 3 === 1 ? { custom: 'zenPine' } : { custom: 'sakuraTree' };
      if (biome === 'storm') return idx % 2 === 0 ? { custom: 'stormPine' } : { custom: 'stormRefugeLantern' };
      if (biome === 'ruins') return idx % 2 === 0 ? { custom: 'ruinsPillar' } : { custom: 'ruinsAlcoveLamp' };
      if (biome === 'gale') return idx % 2 === 0 ? { custom: 'galeWindbreakLantern' } : { custom: 'galeCairn' };
    } else if (kind === 'bush') {
      if (biome === 'meadow') return { png: true };
      if (biome === 'desert') return { custom: 'desertSage' };
      if (biome === 'snow') return idx % 2 === 0 ? { custom: 'snowLantern' } : { png: true };
      if (biome === 'autumn') return idx % 2 === 0 ? { custom: 'autumnBenchLamp' } : { png: true };
      if (biome === 'forest') return { custom: 'forestFern' };
      if (biome === 'coast') return idx % 2 === 0 ? { custom: 'coastSeagrass' } : { custom: 'coastPierLantern' };
      if (biome === 'asia') return idx % 2 === 0 ? { custom: 'stoneLantern' } : { custom: 'zenBush' };
      if (biome === 'storm') return idx % 2 === 0 ? { custom: 'stormRefugeLantern' } : { custom: 'stormBoulder' };
      if (biome === 'ruins') return idx % 2 === 0 ? { custom: 'ruinsAlcoveLamp' } : { custom: 'ruinsMossFern' };
      if (biome === 'gale') return idx % 2 === 0 ? { custom: 'galeHeather' } : { custom: 'galeCairn' };
    } else if (kind === 'flower') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowWildflowers' } : { png: true };
      if (biome === 'desert') return idx % 2 === 0 ? { custom: 'desertLantern' } : { png: true };
      if (biome === 'snow') return idx % 2 === 0 ? { custom: 'snowLantern' } : { png: true };
      if (biome === 'autumn') return { png: true };
      if (biome === 'forest') return { custom: 'forestMushrooms' };
      if (biome === 'coast') return { custom: 'coastDriftwood' };
      if (biome === 'asia') return { custom: 'stoneLantern' };
      if (biome === 'storm') return { custom: 'stormBoulder' };
      if (biome === 'ruins') return { custom: 'ruinsMossFern' };
      if (biome === 'gale') return { custom: 'galeHeather' };
    }
    return { png: true };
  }

  function toneByTime(dawnCol, sunsetCol, nightCol, time) {
    return time === 'night' ? nightCol : time === 'sunset' ? sunsetCol : dawnCol;
  }

  function getCustomPropEntry(spriteKey, time) {
    const cacheKey = `${spriteKey}|${time}`;
    if (customSpriteCache.has(cacheKey)) return customSpriteCache.get(cacheKey);

    const isTall =
      spriteKey === 'sakuraTree' ||
      spriteKey === 'zenPine' ||
      spriteKey === 'forestPine' ||
      spriteKey === 'snowPine' ||
      spriteKey === 'stormPine' ||
      spriteKey === 'meadowBlossomTree' ||
      spriteKey === 'autumnGinkgo' ||
      spriteKey === 'autumnMaple' ||
      spriteKey === 'ruinsPillar' ||
      spriteKey === 'stormRefugeLantern' ||
      spriteKey === 'ruinsAlcoveLamp' ||
      spriteKey === 'galeWindbreakLantern';

    const w = isTall ? 200 : 160;
    const h = isTall ? 340 : 160;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.lineCap = 'round';
    g.lineJoin = 'round';

    let glow = null;
    const cx = w * 0.5;
    const by = h - 4;

    if (spriteKey === 'sakuraTree') {
      const bark = toneByTime('#5e4348', '#4f333c', '#2c1e32', time);
      const c1 = toneByTime('#f49cb8', '#dc7688', '#754e72', time);
      const c2 = toneByTime('#ffc4d8', '#f59eab', '#9c6e92', time);
      const c3 = toneByTime('#ffe3ee', '#ffcad0', '#c99cb8', time);
      g.strokeStyle = bark;
      g.lineWidth = 18;
      g.beginPath();
      g.moveTo(cx - 4, by);
      g.quadraticCurveTo(cx - 12, by - 78, cx + 6, by - 148);
      g.stroke();
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(cx + 2, by - 118);
      g.quadraticCurveTo(cx - 32, by - 148, cx - 44, by - 184);
      g.moveTo(cx + 4, by - 134);
      g.quadraticCurveTo(cx + 36, by - 158, cx + 48, by - 188);
      g.stroke();
      const puffs = [
        [cx - 42, by - 192, 42, c1],
        [cx + 42, by - 194, 40, c1],
        [cx, by - 228, 52, c1],
        [cx - 26, by - 216, 44, c2],
        [cx + 28, by - 214, 42, c2],
        [cx, by - 252, 44, c2],
        [cx - 16, by - 246, 30, c3],
        [cx + 18, by - 238, 28, c3],
        [cx - 44, by - 204, 24, c3],
      ];
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, r, col] = puffs[i];
        g.fillStyle = col;
        fillDot(g, px, py, r);
      }
      g.fillStyle = c3;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        g.ellipse(cx - 46 + i * 13, by - 148 + (i % 3) * 14, 4, 2.4, i, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'zenPine') {
      const bark = toneByTime('#62493e', '#4c3532', '#28202c', time);
      const p1 = toneByTime('#3b6e52', '#375845', '#1b3432', time);
      const p2 = toneByTime('#558f6a', '#4e7457', '#274842', time);
      const p3 = toneByTime('#78b082', '#70926c', '#3c6258', time);
      g.strokeStyle = bark;
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(cx - 6, by);
      g.bezierCurveTo(cx - 24, by - 76, cx + 26, by - 144, cx + 4, by - 224);
      g.stroke();
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(cx - 4, by - 122);
      g.quadraticCurveTo(cx - 34, by - 134, cx - 50, by - 144);
      g.moveTo(cx + 8, by - 168);
      g.quadraticCurveTo(cx + 38, by - 178, cx + 52, by - 188);
      g.stroke();
      const pads = [
        [cx - 48, by - 150, 40, 18],
        [cx + 48, by - 194, 38, 17],
        [cx + 4, by - 234, 52, 22],
        [cx - 16, by - 262, 36, 16],
      ];
      for (let i = 0; i < pads.length; i++) {
        const [px, py, rx, ry] = pads[i];
        g.fillStyle = p1;
        g.beginPath();
        g.ellipse(px, py + 4, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = p2;
        g.beginPath();
        g.ellipse(px, py, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = p3;
        g.beginPath();
        g.ellipse(px - rx * 0.12, py - ry * 0.3, rx * 0.56, ry * 0.45, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'stoneLantern') {
      const stone = toneByTime('#969aa0', '#7e767c', '#454858', time);
      const stoneHi = toneByTime('#b6bac0', '#9e9296', '#5e6274', time);
      const moss = toneByTime('#6f9658', '#5e7648', '#30483a', time);
      const lit = time === 'night' || time === 'sunset';
      g.fillStyle = stone;
      fillRounded(g, cx - 26, by - 18, 52, 18, 6);
      fillRounded(g, cx - 12, by - 78, 24, 62, 4);
      fillRounded(g, cx - 24, by - 88, 48, 12, 5);
      fillRounded(g, cx - 18, by - 122, 36, 36, 4);
      g.fillStyle = stoneHi;
      g.beginPath();
      g.moveTo(cx - 34, by - 118);
      g.quadraticCurveTo(cx, by - 144, cx + 34, by - 118);
      g.lineTo(cx + 26, by - 112);
      g.lineTo(cx - 26, by - 112);
      g.closePath();
      g.fill();
      fillDot(g, cx, by - 134, 7);
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 16, by - 119, 10, 4, -0.2, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(cx + 12, by - 18, 12, 5, 0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = lit ? '#ffdf8c' : '#efe3c6';
      fillRounded(g, cx - 9, by - 114, 18, 22, 3);
      if (lit) {
        glow = { relX: 0.5, relY: 0.34, radius: 56, color: 'rgba(255, 206, 114, 0.55)' };
      }
    } else if (spriteKey === 'zenBush') {
      const b1 = toneByTime('#609052', '#527446', '#2b4434', time);
      const b2 = toneByTime('#7bb068', '#6a8f58', '#3a5944', time);
      const bl = toneByTime('#ffc4d8', '#f5a8b8', '#a87d9c', time);
      g.fillStyle = b1;
      fillDot(g, cx - 28, by - 26, 30);
      fillDot(g, cx + 28, by - 24, 28);
      fillDot(g, cx, by - 40, 38);
      g.fillStyle = b2;
      fillDot(g, cx - 6, by - 44, 28);
      g.fillStyle = bl;
      for (const [bx, byo] of [[-24, -34], [14, -46], [30, -28], [-6, -24]]) {
        fillDot(g, cx + bx, by + byo, 5.5);
      }
    } else if (spriteKey === 'forestPine' || spriteKey === 'snowPine' || spriteKey === 'stormPine') {
      const isSnow = spriteKey === 'snowPine';
      const isStorm = spriteKey === 'stormPine';
      const bark = isStorm
        ? toneByTime('#3b3944', '#2e2a34', '#1b1d28', time)
        : toneByTime('#6f4d3b', '#563a2e', '#2a2024', time);
      const cDark = isSnow
        ? toneByTime('#4a7f78', '#426068', '#203646', time)
        : isStorm
          ? toneByTime('#334756', '#333b48', '#192230', time)
          : toneByTime('#2d634b', '#2c4f42', '#142c2a', time);
      const cMid = isSnow
        ? toneByTime('#649c92', '#5b7980', '#2d495a', time)
        : isStorm
          ? toneByTime('#425a6a', '#444b58', '#233042', time)
          : toneByTime('#3f8260', '#3d6952', '#1d3e38', time);
      const cHi = isSnow
        ? toneByTime('#82b8ab', '#78969a', '#3d5e70', time)
        : isStorm
          ? toneByTime('#556e7e', '#595f6c', '#2e3f54', time)
          : toneByTime('#59a074', '#558464', '#295248', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 10, by - 72, 20, 72, 4);
      for (let t = 0; t < 4; t++) {
        const yBot = by - 46 - t * 54;
        const yTop = yBot - 92 + t * 6;
        const hw = 74 - t * 14;
        g.fillStyle = cDark;
        g.beginPath();
        g.moveTo(cx, yTop);
        g.quadraticCurveTo(cx - hw * 0.55, yBot - 24, cx - hw, yBot);
        g.quadraticCurveTo(cx, yBot + 12, cx + hw, yBot);
        g.quadraticCurveTo(cx + hw * 0.55, yBot - 24, cx, yTop);
        g.closePath();
        g.fill();

        g.fillStyle = t >= 2 ? cHi : cMid;
        g.beginPath();
        g.moveTo(cx, yTop + 4);
        g.quadraticCurveTo(cx - hw * 0.4, yBot - 24, cx - hw * 0.72, yBot - 6);
        g.quadraticCurveTo(cx, yBot + 4, cx + hw * 0.62, yBot - 8);
        g.quadraticCurveTo(cx + hw * 0.35, yBot - 24, cx, yTop + 4);
        g.closePath();
        g.fill();

        if (isSnow) {
          g.fillStyle = toneByTime('#f0f8ff', '#eddbe2', '#9db8d4', time);
          g.beginPath();
          g.moveTo(cx, yTop);
          g.quadraticCurveTo(cx - hw * 0.34, yTop + 28, cx - hw * 0.52, yTop + 34);
          g.quadraticCurveTo(cx, yTop + 42, cx + hw * 0.52, yTop + 34);
          g.quadraticCurveTo(cx + hw * 0.34, yTop + 28, cx, yTop);
          g.closePath();
          g.fill();
        }
      }
    } else if (spriteKey === 'forestFern') {
      const f1 = toneByTime('#3e7b4c', '#3b6444', '#1b3a2e', time);
      const f2 = toneByTime('#5aa162', '#528052', '#28503e', time);
      for (let i = -2; i <= 2; i++) {
        const ang = i * 0.32;
        const len = 62 - Math.abs(i) * 8;
        g.save();
        g.translate(cx, by);
        g.rotate(ang);
        g.fillStyle = i % 2 === 0 ? f2 : f1;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-14, -len * 0.6, 0, -len);
        g.quadraticCurveTo(14, -len * 0.6, 0, 0);
        g.fill();
        g.restore();
      }
    } else if (spriteKey === 'forestMushrooms') {
      const stem = toneByTime('#efe5d6', '#dec8b6', '#7b8096', time);
      const cap1 = toneByTime('#e27a58', '#d46652', '#55b8a8', time);
      const cap2 = toneByTime('#f5b268', '#e69458', '#86e2d0', time);
      const spots = toneByTime('#fff7e8', '#ffe4cc', '#d6fff8', time);
      const lit = time === 'night' || time === 'sunset';
      for (const [mx, sc, col] of [[-18, 0.72, cap2], [8, 1.0, cap1], [32, 0.62, cap2]]) {
        const mh = 44 * sc;
        g.fillStyle = stem;
        fillRounded(g, cx + mx - 6 * sc, by - mh, 12 * sc, mh, 5);
        g.fillStyle = col;
        g.beginPath();
        g.arc(cx + mx, by - mh, 22 * sc, Math.PI, 0);
        g.closePath();
        g.fill();
        g.fillStyle = spots;
        fillDot(g, cx + mx - 6 * sc, by - mh - 9 * sc, 3 * sc);
        fillDot(g, cx + mx + 7 * sc, by - mh - 6 * sc, 2.5 * sc);
      }
      if (lit) {
        glow = { relX: 0.54, relY: 0.7, radius: 48, color: time === 'night' ? 'rgba(124, 240, 212, 0.42)' : 'rgba(255, 198, 126, 0.36)' };
      }
    } else if (spriteKey === 'coastSeagrass') {
      const r1 = toneByTime('#579972', '#4f7c66', '#264b46', time);
      const r2 = toneByTime('#79bd8e', '#6d9b7c', '#36655c', time);
      const fl = toneByTime('#b8a4e8', '#c89ab8', '#7574a8', time);
      for (let i = -3; i <= 3; i++) {
        const rx = cx + i * 9;
        const rh = 58 + (3 - Math.abs(i)) * 12;
        g.strokeStyle = i % 2 === 0 ? r2 : r1;
        g.lineWidth = 4.5;
        g.beginPath();
        g.moveTo(rx, by);
        g.quadraticCurveTo(rx + i * 6, by - rh * 0.55, rx + i * 11, by - rh);
        g.stroke();
        if (Math.abs(i) <= 2) {
          g.fillStyle = fl;
          g.beginPath();
          g.ellipse(rx + i * 11, by - rh, 4.5, 7.5, i * 0.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    } else if (spriteKey === 'coastPierLantern' || spriteKey === 'desertLantern' || spriteKey === 'snowLantern' || spriteKey === 'autumnBenchLamp') {
      const wood = toneByTime('#7d5a42', '#644438', '#33262c', time);
      const lit = time === 'night' || time === 'sunset';
      g.fillStyle = wood;
      fillRounded(g, cx - 7, by - 96, 14, 96, 3);
      fillRounded(g, cx - 7, by - 96, 34, 8, 3);
      g.strokeStyle = toneByTime('#4a3c38', '#3c2e2e', '#1e1b24', time);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(cx + 21, by - 88);
      g.lineTo(cx + 21, by - 76);
      g.stroke();
      g.fillStyle = lit ? '#ffe28e' : '#f4e7c6';
      fillRounded(g, cx + 12, by - 76, 18, 22, 4);
      g.fillStyle = toneByTime('#554844', '#463838', '#25232e', time);
      g.beginPath();
      g.moveTo(cx + 9, by - 75);
      g.lineTo(cx + 21, by - 84);
      g.lineTo(cx + 33, by - 75);
      g.closePath();
      g.fill();
      if (spriteKey === 'snowLantern') {
        g.fillStyle = toneByTime('#f4fbff', '#eed8df', '#a2bcd6', time);
        g.beginPath();
        g.ellipse(cx + 21, by - 82, 13, 4.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (lit) {
        glow = { relX: 0.63, relY: 0.56, radius: 58, color: 'rgba(255, 212, 122, 0.58)' };
      }
    } else if (spriteKey === 'coastDriftwood') {
      const wood = toneByTime('#b99e82', '#9d7d68', '#524952', time);
      const shell = toneByTime('#ffd4c8', '#f2b2a4', '#947c96', time);
      const star = toneByTime('#f28c72', '#de765e', '#885662', time);
      g.fillStyle = wood;
      fillRounded(g, cx - 46, by - 22, 86, 16, 8);
      g.fillStyle = shell;
      g.beginPath();
      g.arc(cx - 22, by - 4, 11, Math.PI, 0);
      g.fill();
      g.fillStyle = star;
      fillDot(g, cx + 24, by - 7, 8);
    } else if (spriteKey === 'meadowBlossomTree') {
      const bark = toneByTime('#865940', '#694134', '#33242e', time);
      const leaf1 = toneByTime('#58a85e', '#4f854c', '#22453b', time);
      const leaf2 = toneByTime('#7bc76e', '#6da25a', '#305c4d', time);
      const fl = toneByTime('#fff2f6', '#ffd6dc', '#b8acc8', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 12, by - 110, 24, 110, 6);
      g.fillStyle = leaf1;
      fillDot(g, cx - 26, by - 164, 48);
      fillDot(g, cx + 28, by - 160, 44);
      fillDot(g, cx, by - 204, 58);
      g.fillStyle = leaf2;
      fillDot(g, cx - 12, by - 208, 42);
      fillDot(g, cx + 18, by - 186, 36);
      g.fillStyle = fl;
      for (const [fx, fy] of [[-32, -168], [-8, -220], [22, -196], [34, -158], [-16, -184], [8, -162]]) {
        fillDot(g, cx + fx, by + fy, 6);
      }
    } else if (spriteKey === 'meadowWildflowers') {
      const st = toneByTime('#4f9448', '#4a7a42', '#234535', time);
      const p1 = toneByTime('#fff8e6', '#ffe4c4', '#b8c8e2', time);
      const p2 = toneByTime('#ffc6d6', '#f2a4b6', '#9a8ab4', time);
      const ctr = toneByTime('#f8c448', '#e6a038', '#8a7a56', time);
      for (let i = -2; i <= 2; i++) {
        const fx = cx + i * 16;
        const fh = 38 + (2 - Math.abs(i)) * 10;
        g.strokeStyle = st;
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(fx, by);
        g.quadraticCurveTo(fx + i * 3, by - fh * 0.5, fx + i * 5, by - fh);
        g.stroke();
        g.fillStyle = i % 2 === 0 ? p1 : p2;
        fillDot(g, fx + i * 5, by - fh, 8.5);
        g.fillStyle = ctr;
        fillDot(g, fx + i * 5, by - fh, 3.6);
      }
    } else if (spriteKey === 'desertSage') {
      const s1 = toneByTime('#7d9c6e', '#6d7c58', '#33443c', time);
      const s2 = toneByTime('#9db888', '#8c966a', '#44584e', time);
      const fl = toneByTime('#f6a47a', '#e68c64', '#8e626c', time);
      g.fillStyle = s1;
      fillDot(g, cx - 24, by - 22, 26);
      fillDot(g, cx + 22, by - 20, 24);
      fillDot(g, cx, by - 34, 30);
      g.fillStyle = s2;
      fillDot(g, cx - 6, by - 36, 22);
      g.fillStyle = fl;
      for (const [bx, byo] of [[-18, -32], [8, -42], [22, -24]]) {
        fillDot(g, cx + bx, by + byo, 4.5);
      }
    } else if (spriteKey === 'autumnGinkgo' || spriteKey === 'autumnMaple') {
      const isGinkgo = spriteKey === 'autumnGinkgo';
      const bark = toneByTime('#6e4c3e', '#56362e', '#2a2028', time);
      const c1 = isGinkgo
        ? toneByTime('#d68f2c', '#bd7028', '#5c422c', time)
        : toneByTime('#b84534', '#9e382c', '#4f2832', time);
      const c2 = isGinkgo
        ? toneByTime('#f2b642', '#e09236', '#7a5838', time)
        : toneByTime('#da6242', '#c44e38', '#683440', time);
      const c3 = isGinkgo
        ? toneByTime('#ffd46b', '#f5b252', '#997048', time)
        : toneByTime('#f08a54', '#e06e48', '#844650', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 11, by - 118, 22, 118, 6);
      g.fillStyle = c1;
      fillDot(g, cx - 28, by - 166, 46);
      fillDot(g, cx + 28, by - 164, 44);
      fillDot(g, cx, by - 216, 56);
      g.fillStyle = c2;
      fillDot(g, cx - 10, by - 212, 46);
      fillDot(g, cx + 18, by - 186, 38);
      g.fillStyle = c3;
      fillDot(g, cx - 14, by - 238, 28);
    } else if (spriteKey === 'stormRefugeLantern') {
      const wood = toneByTime('#4a4e5c', '#3c3644', '#222634', time);
      const roof = toneByTime('#343c4a', '#2b2836', '#181c28', time);
      g.fillStyle = wood;
      fillRounded(g, cx - 26, by - 120, 10, 120, 3);
      fillRounded(g, cx + 16, by - 120, 10, 120, 3);
      fillRounded(g, cx - 32, by - 18, 64, 18, 4);
      g.fillStyle = roof;
      g.beginPath();
      g.moveTo(cx - 46, by - 116);
      g.lineTo(cx, by - 150);
      g.lineTo(cx + 46, by - 116);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffe598';
      fillRounded(g, cx - 11, by - 102, 22, 28, 5);
      glow = { relX: 0.5, relY: 0.72, radius: 74, color: 'rgba(255, 214, 126, 0.56)' };
    } else if (spriteKey === 'stormBoulder') {
      const rock1 = toneByTime('#475362', '#3d3c4a', '#232c3a', time);
      const rock2 = toneByTime('#5d6c7d', '#504e5e', '#323e50', time);
      const moss = toneByTime('#4e6e5c', '#45544e', '#263a38', time);
      g.fillStyle = rock1;
      g.beginPath();
      g.moveTo(cx - 48, by);
      g.quadraticCurveTo(cx - 36, by - 46, cx - 4, by - 44);
      g.quadraticCurveTo(cx + 38, by - 40, cx + 48, by);
      g.closePath();
      g.fill();
      g.fillStyle = rock2;
      g.beginPath();
      g.moveTo(cx - 28, by);
      g.quadraticCurveTo(cx - 10, by - 36, cx + 18, by - 28);
      g.quadraticCurveTo(cx + 32, by - 14, cx + 36, by);
      g.closePath();
      g.fill();
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 10, by - 38, 16, 6, -0.15, 0, Math.PI * 2);
      g.fill();
    } else if (spriteKey === 'ruinsPillar') {
      const st1 = toneByTime('#7a828c', '#6a626e', '#394050', time);
      const st2 = toneByTime('#969ea8', '#837984', '#4a5264', time);
      const ivy = toneByTime('#568562', '#4c6a54', '#26423a', time);
      const fl = toneByTime('#f8e4ea', '#f0c4ca', '#a89cb8', time);
      g.fillStyle = st1;
      fillRounded(g, cx - 36, by - 16, 72, 16, 4);
      fillRounded(g, cx - 24, by - 178, 48, 164, 4);
      g.fillStyle = st2;
      fillRounded(g, cx - 30, by - 190, 60, 16, 4);
      g.fillStyle = ivy;
      fillDot(g, cx - 18, by - 174, 16);
      fillDot(g, cx - 6, by - 156, 12);
      fillDot(g, cx + 16, by - 18, 14);
      g.strokeStyle = ivy;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx - 14, by - 168);
      g.quadraticCurveTo(cx - 26, by - 122, cx - 12, by - 88);
      g.stroke();
      g.fillStyle = fl;
      for (const [bx, byo] of [[-18, -172], [-14, -124], [14, -22], [22, -12]]) {
        fillDot(g, cx + bx, by + byo, 5);
      }
    } else if (spriteKey === 'ruinsAlcoveLamp') {
      const st = toneByTime('#757c86', '#655e6a', '#383e4e', time);
      const ivy = toneByTime('#557f60', '#4b6552', '#263e38', time);
      g.fillStyle = st;
      fillRounded(g, cx - 28, by - 120, 56, 120, 26);
      g.fillStyle = toneByTime('#4a5058', '#3e3844', '#222632', time);
      fillRounded(g, cx - 16, by - 98, 32, 48, 16);
      g.fillStyle = ivy;
      fillDot(g, cx - 20, by - 110, 12);
      fillDot(g, cx + 22, by - 12, 12);
      g.fillStyle = '#ffe294';
      fillRounded(g, cx - 6, by - 76, 12, 18, 4);
      glow = { relX: 0.5, relY: 0.78, radius: 64, color: 'rgba(255, 208, 124, 0.52)' };
    } else if (spriteKey === 'ruinsMossFern') {
      const st = toneByTime('#7f8892', '#6e6672', '#3c4352', time);
      const moss = toneByTime('#5b8a64', '#506c56', '#28423a', time);
      const fl = toneByTime('#f8e4ea', '#efc2c8', '#a498b4', time);
      g.fillStyle = st;
      g.beginPath();
      g.arc(cx - 18, by - 14, 20, Math.PI, 0);
      g.fill();
      g.beginPath();
      g.arc(cx + 18, by - 10, 16, Math.PI, 0);
      g.fill();
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 14, by - 26, 18, 8, -0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = fl;
      for (const [bx, byo] of [[-20, -30], [-6, -34], [14, -20]]) {
        fillDot(g, cx + bx, by + byo, 4.5);
      }
    } else if (spriteKey === 'galeHeather') {
      const h1 = toneByTime('#7e6258', '#684846', '#382a34', time);
      const h2 = toneByTime('#a88464', '#8e5e50', '#4f3a44', time);
      const bl = toneByTime('#cfa0b4', '#c47c88', '#7c5674', time);
      for (let i = -3; i <= 3; i++) {
        const bx = cx + i * 9;
        const bh = 54 + (3 - Math.abs(i)) * 11;
        g.strokeStyle = i % 2 === 0 ? h2 : h1;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(bx, by);
        g.quadraticCurveTo(bx - 12, by - bh * 0.55, bx - 26, by - bh);
        g.stroke();
        g.fillStyle = bl;
        g.beginPath();
        g.arc(bx - 26, by - bh, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'galeCairn') {
      const stones = [
        [0, -10, 32, 11],
        [-2, -28, 24, 9],
        [1, -43, 18, 8],
        [0, -56, 12, 6.5],
      ];
      for (let i = 0; i < stones.length; i++) {
        const [ox, oy, rx, ry] = stones[i];
        g.fillStyle = i % 2 === 0
          ? toneByTime('#6f6868', '#5c4648', '#342c36', time)
          : toneByTime('#8a807d', '#745858', '#463a46', time);
        g.beginPath();
        g.ellipse(cx + ox, by + oy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = toneByTime('#d97856', '#d8664a', '#944a48', time);
      g.beginPath();
      g.moveTo(cx + 10, by - 54);
      g.quadraticCurveTo(cx + 28, by - 58, cx + 38, by - 50);
      g.lineTo(cx + 30, by - 44);
      g.closePath();
      g.fill();
    } else if (spriteKey === 'galeWindbreakLantern') {
      const wood = toneByTime('#5e4942', '#4c3432', '#281f28', time);
      g.fillStyle = wood;
      g.beginPath();
      g.roundRect(cx - 8, by - 122, 16, 122, 4);
      g.roundRect(cx - 8, by - 122, 42, 10, 4);
      g.fill();
      g.fillStyle = '#ffd27a';
      g.beginPath();
      g.roundRect(cx + 16, by - 106, 20, 26, 5);
      g.fill();
      glow = { relX: 0.63, relY: 0.72, radius: 66, color: 'rgba(255, 194, 108, 0.56)' };
    }

    const entry = { canvas: c, glow };
    customSpriteCache.set(cacheKey, entry);
    return entry;
  }

  function drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';
    ctx.save();
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i];
      const wx = Math.round((camX + (p.x - anchorX)) / 28);
      const hash = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
      if (hash < 0.24) continue;
      const sway = Math.sin(elapsed * 1.9 + wx * 0.7) * 2.8 * windSwayMult;

      if (biome === 'meadow' || biome === 'forest') {
        const bladeCol = biome === 'forest'
          ? (isNight ? '#1f4438' : isSunset ? '#3b5c3c' : '#427c44')
          : (isNight ? '#355c44' : isSunset ? '#73a63e' : '#7ac248');
        ctx.strokeStyle = bladeCol;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - 3, p.y + 1);
        ctx.quadraticCurveTo(p.x - 4 + sway * 0.4, p.y - 6, p.x - 5 + sway, p.y - 10 - (hash * 5));
        ctx.moveTo(p.x + 2, p.y + 1);
        ctx.quadraticCurveTo(p.x + 2 + sway * 0.5, p.y - 5, p.x + 4 + sway, p.y - 8 - (hash * 4));
        ctx.stroke();
        if (biome === 'meadow' && hash > 0.78) {
          ctx.fillStyle = isNight ? 'rgba(218,232,255,0.68)' : '#fff7d6';
          ctx.beginPath();
          ctx.arc(p.x + sway, p.y - 11, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'asia') {
        if (hash > 0.68) {
          ctx.fillStyle = isNight ? 'rgba(222,164,192,0.58)' : '#ffc8da';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 3, 3.2, 1.8, hash * 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isNight ? 'rgba(66,86,74,0.65)' : '#658f54';
          ctx.beginPath();
          ctx.arc(p.x, p.y + 2, 3.6, Math.PI, 0);
          ctx.fill();
        }
      } else if (biome === 'coast') {
        if (hash > 0.74) {
          ctx.fillStyle = isNight ? 'rgba(212,202,216,0.52)' : '#ffe0d2';
          ctx.beginPath();
          ctx.arc(p.x, p.y + 4, 3.0, Math.PI, 0);
          ctx.fill();
        } else if (hash > 0.44) {
          ctx.strokeStyle = isNight ? 'rgba(66,112,96,0.6)' : '#6eb07e';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 2);
          ctx.quadraticCurveTo(p.x + sway * 0.5, p.y - 6, p.x + sway * 1.1, p.y - 10);
          ctx.stroke();
        }
      } else if (biome === 'autumn') {
        ctx.fillStyle = hash > 0.62
          ? (isNight ? 'rgba(138,76,56,0.7)' : '#e2703c')
          : (isNight ? 'rgba(148,108,58,0.7)' : '#f2aa48');
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 3, 3.6, 2.0, hash * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'snow') {
        ctx.fillStyle = isNight ? 'rgba(182,210,236,0.55)' : 'rgba(255,255,255,0.82)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 1, 7 + hash * 6, 3.2, 0, Math.PI, 0);
        ctx.fill();
      } else if (biome === 'ruins') {
        ctx.fillStyle = isNight ? 'rgba(54,74,64,0.65)' : '#5f8764';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 2, 4.2, Math.PI, 0);
        ctx.fill();
        if (hash > 0.8) {
          ctx.fillStyle = isNight ? 'rgba(218,208,236,0.6)' : '#f8e6ee';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 2, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'gale') {
        ctx.strokeStyle = isNight ? 'rgba(116,92,82,0.75)' : '#94765e';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 2);
        ctx.quadraticCurveTo(p.x - 4 + sway, p.y - 5, p.x - 9 + sway * 1.4, p.y - 9);
        ctx.stroke();
      } else if (biome === 'storm' && hash > 0.72) {
        // Subtle rain puddle sheen on the storm path
        ctx.fillStyle = isNight ? 'rgba(154,194,238,0.28)' : 'rgba(212,232,252,0.34)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 14, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBiomeLedge(ctx, sx, sy, w, biome, theme, isNight) {
    ctx.save();
    // Soft drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.roundRect(sx + 4, sy + 7, w - 8, 22, 10);
    ctx.fill();
    // Underside thickness
    ctx.fillStyle = theme.capShadow;
    ctx.beginPath();
    ctx.roundRect(sx, sy + 6, w, 20, 10);
    ctx.fill();
    // Hanging biome natural accents underneath ledge
    if (biome === 'forest' || biome === 'ruins' || biome === 'meadow') {
      ctx.strokeStyle = isNight ? 'rgba(48,88,68,0.7)' : 'rgba(78,128,74,0.72)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let v = 18; v < w - 16; v += 28) {
        const len = 10 + ((v * 7) % 10);
        ctx.beginPath();
        ctx.moveTo(sx + v, sy + 20);
        ctx.quadraticCurveTo(sx + v - 2, sy + 20 + len * 0.5, sx + v + 1, sy + 20 + len);
        ctx.stroke();
      }
    } else if (biome === 'snow') {
      ctx.fillStyle = isNight ? 'rgba(182,212,238,0.72)' : 'rgba(244,250,255,0.88)';
      for (let v = 16; v < w - 14; v += 22) {
        ctx.beginPath();
        ctx.moveTo(sx + v - 4, sy + 20);
        ctx.lineTo(sx + v, sy + 29 + (v % 5));
        ctx.lineTo(sx + v + 4, sy + 20);
        ctx.closePath();
        ctx.fill();
      }
    } else if (biome === 'asia') {
      ctx.fillStyle = isNight ? 'rgba(188,136,162,0.7)' : '#ffb8cc';
      for (let v = 16; v < w - 16; v += 30) {
        ctx.beginPath();
        gArc(ctx, sx + v, sy + 18, 4);
        ctx.fill();
      }
    }
    // Top cap
    ctx.fillStyle = theme.cap;
    ctx.beginPath();
    ctx.roundRect(sx, sy, w, 16, 8);
    ctx.fill();
    // Top rim highlight
    ctx.strokeStyle = theme.rim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 1.5);
    ctx.lineTo(sx + w - 10, sy + 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function gArc(ctx, x, y, r) {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  function drawBiomeThorn(ctx, sx, sy, w, angle, biome, isNight) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    if (biome === 'desert' || biome === 'coast') {
      // Soft rounded little prickly-pear / sea-thistle cushion
      ctx.fillStyle = isNight ? '#355848' : '#4f8a5e';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(k * 10, -6 - (k === 0 ? 3 : 0), 6.5, 9, k * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isNight ? '#b8828c' : '#f49ca4';
      ctx.beginPath();
      ctx.arc(0, -16, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (biome === 'snow') {
      // Soft translucent frost crystals
      ctx.fillStyle = isNight ? 'rgba(154,202,238,0.82)' : 'rgba(202,236,255,0.92)';
      const spikes = 3;
      const sw = w / spikes;
      for (let s = 0; s < spikes; s++) {
        const lx = -w * 0.5 + s * sw;
        ctx.beginPath();
        ctx.moveTo(lx + 2, 0);
        ctx.lineTo(lx + sw * 0.5, -13);
        ctx.lineTo(lx + sw - 2, 0);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Soft curved natural bramble tuft with tiny berry/blossom accents
      ctx.strokeStyle = isNight ? '#463836' : '#6e4e42';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(s * 10, 0);
        ctx.quadraticCurveTo(s * 14, -9, s * 8, -13);
        ctx.stroke();
      }
      ctx.fillStyle = isNight ? '#82464e' : '#d6686e';
      ctx.beginPath();
      ctx.arc(-6, -10, 2.5, 0, Math.PI * 2);
      ctx.arc(7, -11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  Object.assign(CC, {
    getPropTimeFilter,
    fillDot,
    fillRounded,
    resolveBiomePropSlot,
    toneByTime,
    getCustomPropEntry,
    drawGroundRimDetails,
    drawBiomeLedge,
    gArc,
    drawBiomeThorn,
  });
})();
