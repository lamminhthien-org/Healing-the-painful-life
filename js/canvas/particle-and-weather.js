(() => {
  'use strict';

  const CC = (window.CalmCanvas = window.CalmCanvas || {});

  function buildLightningBolt(w, baseGY) {
    const startX = w * (0.16 + Math.random() * 0.68);
    const startY = -10;
    const targetY = baseGY * (0.58 + Math.random() * 0.34);
    const segs = [{ x: startX, y: startY }];
    const branches = [];
    const steps = 11;
    let cx = startX;
    let cy = startY;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      cx += (Math.random() - 0.5) * 58;
      cy = startY + (targetY - startY) * t;
      segs.push({ x: cx, y: cy });
      if (i >= 2 && i <= steps - 2 && Math.random() < 0.45) {
        const branch = [{ x: cx, y: cy }];
        let bx = cx;
        let by = cy;
        const bDir = Math.random() < 0.5 ? -1 : 1;
        for (let j = 0; j < 4; j++) {
          bx += bDir * (14 + Math.random() * 24);
          by += 18 + Math.random() * 26;
          branch.push({ x: bx, y: by });
        }
        branches.push(branch);
      }
    }
    return { segs, branches };
  }

  function createWeatherAndParticles(options) {
    const { onLightning, getViewport } = options || {};

    // Deterministic procedural background entities (stars, birds, motes, rain, wind, mist)
    const bgStars = Array.from({ length: 54 }, (_, i) => ({
      x: ((i * 73.1 + 19) % 100) / 100,
      y: ((i * 37.7 + 7) % 52) / 100,
      r: 0.9 + (i % 3) * 0.55,
      phase: i * 1.13,
      speed: 1.4 + (i % 4) * 0.45,
    }));

    const skyBirds = Array.from({ length: 5 }, (_, i) => ({
      baseX: 0.14 + i * 0.19,
      y: 0.08 + (i % 3) * 0.055,
      scale: 0.72 + (i % 3) * 0.22,
      speed: 0.011 + (i % 3) * 0.004,
      phase: i * 1.9,
    }));

    const motes = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speedY: 0.008 + Math.random() * 0.014,
      driftX: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.65,
      alpha: 0.42 + Math.random() * 0.48,
    }));

    const rainDrops = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 14 + Math.random() * 14,
      speed: 1.15 + Math.random() * 0.45,
      alpha: 0.28 + Math.random() * 0.34,
    }));

    const rainRipples = Array.from({ length: 10 }, (_, i) => ({
      x: 0.06 + i * 0.095 + (Math.random() - 0.5) * 0.04,
      yOff: 8 + Math.random() * 28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 0.5,
    }));

    const windRibbons = Array.from({ length: 9 }, (_, i) => ({
      y: 0.18 + (i % 5) * 0.13 + Math.random() * 0.04,
      w: 130 + Math.random() * 90,
      speed: 0.18 + Math.random() * 0.12,
      phase: Math.random(),
      alpha: 0.26 + Math.random() * 0.26,
    }));

    const mistWisps = Array.from({ length: 4 }, (_, i) => ({
      x: i * 0.33,
      y: 0.42 + (i % 2) * 0.14,
      rx: 0.36 + (i % 2) * 0.08,
      ry: 0.13 + (i % 3) * 0.03,
      speed: 0.014 + i * 0.004,
      phase: i * 1.4,
    }));

    const stormDrops = Array.from({ length: 96 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 20 + Math.random() * 18,
      speed: 1.75 + Math.random() * 0.65,
      alpha: 0.32 + Math.random() * 0.42,
    }));

    const stormRipples = Array.from({ length: 16 }, (_, i) => ({
      x: 0.03 + i * 0.062 + (Math.random() - 0.5) * 0.03,
      yOff: 6 + Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 0.7,
    }));

    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const lightning = {
      cooldown: 3.2,
      flashAlpha: 0,
      boltTimer: 0,
      boltDuration: 0.28,
      segments: [],
      branches: [],
    };

    function triggerLightning(vwHint, groundYHint, silent = false) {
      const vp = typeof getViewport === 'function' ? getViewport() : null;
      const w = vwHint || (vp && vp.vw) || 1280;
      const gy = groundYHint || Math.round(((vp && vp.vh) || 720) * 0.78);
      const bolt = buildLightningBolt(w, gy);
      lightning.segments = bolt.segs;
      lightning.branches = bolt.branches;
      lightning.boltDuration = 0.30;
      lightning.boltTimer = lightning.boltDuration;
      lightning.flashAlpha = reducedMotion ? 0.08 : 0.24;
      lightning.cooldown = 4.8 + Math.random() * 4.8;
      if (!silent && typeof onLightning === 'function') {
        onLightning();
      }
    }

    // Transient canvas particle effects (star bursts, release orbs)
    const particles = [];

    function spawnStarBurst(sx, sy) {
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const speed = 42 + Math.random() * 44;
        particles.push({
          kind: 'spark',
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.25,
          r: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#ffe57f' : '#fff8d6',
        });
      }
    }

    function spawnReleaseMotes(originX, originY, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'release',
          x: originX + (Math.random() - 0.5) * 160,
          y: originY + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 32,
          vy: -(68 + Math.random() * 64),
          life: -Math.random() * 0.3,
          maxLife: 2.6 + Math.random() * 1.6,
          r: 5 + Math.random() * 5,
          color: i % 2 === 0 ? 'rgba(255,244,198,0.9)' : 'rgba(182,232,216,0.9)',
        });
      }
    }

    function drawNightStars(ctx, vw, vh, elapsed, theme) {
      if (theme.starsAlpha <= 0.01) return;
      ctx.save();
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const tw = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
        ctx.globalAlpha = theme.starsAlpha * tw;
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.arc(s.x * vw, s.y * vh, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawSkyBirds(ctx, vw, vh, elapsed, weather, time, isNight) {
      if (isNight || (weather !== 'clear' && weather !== 'windy')) return;
      ctx.save();
      ctx.strokeStyle = time === 'sunset' ? 'rgba(68,42,52,0.52)' : 'rgba(54,84,104,0.48)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < skyBirds.length; i++) {
        const b = skyBirds[i];
        const bx = CC.mod((b.baseX + elapsed * b.speed) * vw, vw + 80) - 40;
        const by = b.y * vh + Math.sin(elapsed * 1.4 + b.phase) * 7;
        const wing = Math.sin(elapsed * 5.2 + b.phase) * 4.5;
        const s = 8 * b.scale;
        ctx.beginPath();
        ctx.moveTo(bx - s, by - wing);
        ctx.quadraticCurveTo(bx - s * 0.35, by - wing * 0.3 - 3, bx, by);
        ctx.quadraticCurveTo(bx + s * 0.35, by - wing * 0.3 - 3, bx + s, by - wing);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAmbientMotes(ctx, vw, vh, dt, elapsed, biome, isNight, theme) {
      // Always gently animated so fireflies & particles never freeze as static dots
      // even when OS "Reduce Motion" is enabled.
      ctx.save();
      const isAsiaSakura = biome === 'asia' && !isNight;
      const isAsiaLantern = biome === 'asia' && isNight;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const isSnowOrLeaf = biome === 'snow' || biome === 'autumn' || isAsiaSakura;
        if (isSnowOrLeaf) {
          m.y += m.speedY * (isAsiaSakura ? 1.25 : 1.45) * dt;
          m.x += (m.driftX + Math.sin(elapsed * 0.9 + m.phase) * (isAsiaSakura ? 0.024 : 0.014)) * dt;
        } else if (isAsiaLantern) {
          m.y += -m.speedY * 0.55 * dt;
          m.x += Math.sin(elapsed * 0.55 + m.phase) * 0.008 * dt;
        } else {
          // Organic meandering flight for fireflies and pollen
          m.y += (-m.speedY * 0.75 + Math.cos(elapsed * 0.85 + m.phase * 1.3) * 0.016) * dt;
          m.x += (m.driftX * 1.2 + Math.sin(elapsed * 0.95 + m.phase) * 0.02) * dt;
        }
        if (m.y < -0.04) m.y = 1.03;
        if (m.y > 1.04) m.y = -0.03;
        if (m.x < -0.03) m.x = 1.03;
        if (m.x > 1.03) m.x = -0.03;

        const mx = m.x * vw;
        const my = m.y * vh;
        const pulseSpeed = isNight ? 2.6 : 1.9;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * pulseSpeed + m.phase));

        if (isAsiaLantern) {
          // Render every 2nd mote as a calm warm glowing paper lantern
          if (i % 2 !== 0) continue;
          const lw = 8 * m.scale;
          const lh = 11 * m.scale;
          const haloR = lw * 3.2;
          ctx.globalAlpha = 0.42 + 0.28 * pulse;
          const lg = ctx.createRadialGradient(mx, my, 1, mx, my, haloR);
          lg.addColorStop(0, 'rgba(255,212,126,0.72)');
          lg.addColorStop(0.5, 'rgba(255,148,88,0.22)');
          lg.addColorStop(1, 'rgba(255,148,88,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(mx, my, haloR, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = '#ffbe78';
          ctx.beginPath();
          ctx.roundRect(mx - lw * 0.5, my - lh * 0.5, lw, lh, 3);
          ctx.fill();
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(mx, my + 1, lw * 0.24, 0, Math.PI * 2);
          ctx.fill();
        } else if (isAsiaSakura) {
          // Gently tumbling pink sakura petal
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(elapsed * 1.4 + m.phase * 2);
          ctx.globalAlpha = (m.alpha * 0.9) * (0.7 + 0.3 * pulse);
          ctx.fillStyle = i % 3 === 0 ? '#ffd8e4' : theme.mote;
          ctx.beginPath();
          ctx.ellipse(0, 0, theme.moteSize * m.scale * 1.1, theme.moteSize * m.scale * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const glowRadius = theme.moteSize * m.scale * (isNight ? 2.8 : 2.1);
          ctx.globalAlpha = m.alpha * pulse;
          if (isNight || biome === 'meadow' || biome === 'forest') {
            const mg = ctx.createRadialGradient(mx, my, 0, mx, my, glowRadius);
            mg.addColorStop(0, theme.mote);
            mg.addColorStop(0.42, theme.moteGlow);
            mg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mx, my, glowRadius, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = theme.mote;
          ctx.beginPath();
          ctx.arc(mx, my, theme.moteSize * m.scale * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawWeatherLayer(ctx, vw, vh, baseGroundY, dt, elapsed, weather, isNight) {
      if (weather === 'rain') {
        ctx.save();
        ctx.strokeStyle = isNight ? 'rgba(186,214,255,0.48)' : 'rgba(220,240,255,0.58)';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        for (let i = 0; i < rainDrops.length; i++) {
          const r = rainDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.14 * dt;
          if (r.y > 1.04) {
            r.y = -0.06;
            r.x = Math.random();
          }
          if (r.x < -0.04) r.x = 1.04;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.16, ry + r.len);
          ctx.stroke();
        }
        // Ground rain ripples
        ctx.strokeStyle = isNight ? 'rgba(186,218,255,0.42)' : 'rgba(255,255,255,0.54)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < rainRipples.length; i++) {
          const rp = rainRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 4 + p * 16, 1.5 + p * 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'windy') {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed + w.phase) % 1;
          const wx = -240 + p * (vw + 480);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 12;
          const a = Math.sin(p * Math.PI) * w.alpha;
          const wg = ctx.createLinearGradient(wx, wy, wx + w.w, wy);
          wg.addColorStop(0, 'rgba(255,255,255,0)');
          wg.addColorStop(0.5, isNight ? 'rgba(196,220,255,0.85)' : 'rgba(255,255,255,0.9)');
          wg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + w.w * 0.5, wy - 7, wx + w.w, wy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'mist') {
        ctx.save();
        for (let i = 0; i < mistWisps.length; i++) {
          const mw = mistWisps[i];
          const cx = ((mw.x + Math.sin(elapsed * mw.speed * 10 + mw.phase) * 0.14) % 1.2) * vw;
          const cy = mw.y * vh;
          const rad = mw.rx * vw;
          const mg = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
          mg.addColorStop(0, isNight ? 'rgba(164,194,236,0.28)' : 'rgba(242,248,255,0.34)');
          mg.addColorStop(0.5, isNight ? 'rgba(140,174,222,0.12)' : 'rgba(242,248,255,0.14)');
          mg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, mw.ry * vh, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (weather === 'storm') {
        ctx.save();
        ctx.fillStyle = isNight ? 'rgba(8,14,26,0.32)' : 'rgba(20,30,48,0.28)';
        ctx.fillRect(0, 0, vw, vh);

        lightning.cooldown -= dt;
        if (lightning.cooldown <= 0) {
          triggerLightning(vw, baseGroundY, false);
        }

        if (lightning.boltTimer > 0 && lightning.segments.length > 1) {
          const boltAlpha = Math.max(0, lightning.boltTimer / lightning.boltDuration);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(176,214,255,${(boltAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(lightning.segments[0].x, lightning.segments[0].y);
          for (let i = 1; i < lightning.segments.length; i++) {
            ctx.lineTo(lightning.segments[i].x, lightning.segments[i].y);
          }
          ctx.stroke();
          ctx.strokeStyle = `rgba(244,250,255,${(boltAlpha * 0.96).toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          for (let b = 0; b < lightning.branches.length; b++) {
            const br = lightning.branches[b];
            ctx.strokeStyle = `rgba(216,236,255,${(boltAlpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(br[0].x, br[0].y);
            for (let j = 1; j < br.length; j++) {
              ctx.lineTo(br[j].x, br[j].y);
            }
            ctx.stroke();
          }
          lightning.boltTimer = Math.max(0, lightning.boltTimer - dt);
        }

        ctx.strokeStyle = isNight ? 'rgba(182,212,255,0.56)' : 'rgba(220,236,255,0.68)';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        for (let i = 0; i < stormDrops.length; i++) {
          const r = stormDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.34 * dt;
          if (r.y > 1.06) {
            r.y = -0.06;
            r.x = Math.random() * 1.18;
          }
          if (r.x < -0.08) r.x = 1.08;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.36, ry + r.len);
          ctx.stroke();
        }

        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed * 1.85 + w.phase) % 1;
          const wx = vw + 220 - p * (vw + 460);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 14;
          const a = Math.sin(p * Math.PI) * (w.alpha * 0.85);
          const wg = ctx.createLinearGradient(wx - w.w, wy, wx, wy);
          wg.addColorStop(0, 'rgba(216,232,255,0)');
          wg.addColorStop(0.5, 'rgba(216,232,255,0.65)');
          wg.addColorStop(1, 'rgba(216,232,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx - w.w, wy + 8);
          ctx.quadraticCurveTo(wx - w.w * 0.5, wy - 4, wx, wy - 2);
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(206,228,255,0.58)';
        ctx.lineWidth = 1.3;
        for (let i = 0; i < stormRipples.length; i++) {
          const rp = stormRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.65;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 5 + p * 20, 1.8 + p * 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (lightning.flashAlpha > 0.005) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(220,238,255,${lightning.flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);
          lightning.flashAlpha = Math.max(0, lightning.flashAlpha - dt * 0.95);
        }
        ctx.restore();
      }
    }

    function updateAndDrawParticles(ctx, dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life < 0) continue;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const t = pt.life / pt.maxLife;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === 'spark') pt.vy += 90 * dt;
        ctx.save();
        ctx.globalAlpha = (1 - t) * (pt.kind === 'release' ? 0.85 : 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (pt.kind === 'release' ? 1 + t * 0.8 : 1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    return {
      drawNightStars,
      drawSkyBirds,
      drawAmbientMotes,
      drawWeatherLayer,
      updateAndDrawParticles,
      spawnStarBurst,
      spawnReleaseMotes,
      triggerLightning,
    };
  }

  CC.createWeatherAndParticles = createWeatherAndParticles;
})();
