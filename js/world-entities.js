(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const {
    WORLD_WIDTH,
    SIGN_TRIGGER_DIST,
    NPC_TRIGGER_DIST,
    CRITTER_TRIGGER_DIST,
    STAR_RESPAWN_MS,
    REDUCED_MOTION,
    I18N,
    SIGNPOSTS,
    FAR_TREES,
    MID_PROPS,
    PROP_ASSETS,
    SNAILS_DATA,
    BEES_DATA,
    FROGS_DATA,
    STARS_DATA,
    CLOUDS_DATA,
    BIOME_GROUND_ASSETS,
    BIOME_LEVELS,
    mod,
    wrappedDelta,
    getBlockHeightAt,
    getSlopeAngleDeg,
    appendBiomePropImages,
    createBiomeGroundedProp,
    createGroundedProp,
    createCritterEl,
    createTerrainLedgeEl,
    createThornEl,
    createNpcEl,
    buildAmbientMotes,
    buildWeatherDomLayers,
  } = CW;

  /* ---------- World Entities, Terrain DOM Fallback & Visual Effects ---------- */
  function createWorldEntities(deps) {
    const {
      state,
      getCurrentLang,
      getGroundOffsetPx,
      getCanvasRenderer,
      signBannerText = document.getElementById('sign-banner-text'),
      panelRelease = document.getElementById('panel-release'),
      playThornSfx,
      playChimeSfx,
      setEmotionOverride,
      triggerNpcHappyEmotion,
      showSpeechBubble,
    } = deps;

    const cloudsLayer = deps.cloudsLayer || document.getElementById('clouds-layer');
    const bgCloudRidge = deps.bgCloudRidge || document.getElementById('bg-cloud-ridge');
    const bgBiomeFar = deps.bgBiomeFar || document.getElementById('bg-biome-far');
    const bgMountains = deps.bgMountains || document.getElementById('bg-mountains');
    const bgHillsLarge = deps.bgHillsLarge || document.getElementById('bg-hills-large');
    const bgForest = deps.bgForest || document.getElementById('bg-forest');
    const hillsLayer = deps.hillsLayer || document.getElementById('hills-layer');
    const farPropsLayer = deps.farPropsLayer || document.getElementById('far-props-layer');
    const midPropsLayer = deps.midPropsLayer || document.getElementById('mid-props-layer');
    const terrainLayer = deps.terrainLayer || document.getElementById('terrain-layer');
    const npcsLayer = deps.npcsLayer || document.getElementById('npcs-layer');
    const crittersLayer = deps.crittersLayer || document.getElementById('critters-layer');
    const starsLayer = deps.starsLayer || document.getElementById('stars-layer');
    const ambientMotesLayer = deps.ambientMotesLayer || document.getElementById('ambient-motes');
    const weatherRainLayer = deps.weatherRainLayer || document.getElementById('weather-rain');
    const weatherWindLayer = deps.weatherWindLayer || document.getElementById('weather-wind');
    const weatherMistLayer = deps.weatherMistLayer || document.getElementById('weather-mist');
    const rainRipplesLayer = deps.rainRipplesLayer || document.getElementById('rain-ripples-layer');
    const skyBirdsLayer = deps.skyBirdsLayer || document.getElementById('sky-birds-layer');
    const effectsLayer = deps.effectsLayer || document.getElementById('effects-layer');
    const groundFillPath = deps.groundFillPath || document.getElementById('ground-fill-path');
    const groundAoPath = deps.groundAoPath || document.getElementById('ground-ao-path');
    const groundCapShadowPath = deps.groundCapShadowPath || document.getElementById('ground-cap-shadow-path');
    const groundCapPath = deps.groundCapPath || document.getElementById('ground-cap-path');
    const groundRimPath = deps.groundRimPath || document.getElementById('ground-rim-path');
    const patGroundFill = deps.patGroundFill || document.getElementById('pat-ground-fill');
    const patGroundFillImg = deps.patGroundFillImg || document.getElementById('pat-ground-fill-img');
    /* ---------- Build World Elements ---------- */
    const cloudEls = CLOUDS_DATA.map((c) => {
      const img = document.createElement('img');
      img.src = c.src;
      img.className = 'cloud-img';
      img.alt = '';
      img.width = c.w;
      img.style.width = `${c.w}px`;
      img.style.top = `${c.y}px`;
      img.draggable = false;
      cloudsLayer.appendChild(img);
      return { ...c, el: img };
    });

    const farTreeEls = FAR_TREES.map((t, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'world-prop-wrap world-prop-wrap--far';
      wrap.style.width = `${t.w}px`;
      wrap.style.height = `${t.h}px`;

      const ao = document.createElement('div');
      ao.className = 'prop-ao prop-ao--landmark';
      ao.style.width = `${Math.round(t.w * 2.1)}px`;
      wrap.appendChild(ao);

      appendBiomePropImages(wrap, 'farTree', 'world-prop--tree-far', idx);
      farPropsLayer.appendChild(wrap);
      return { ...t, kind: 'farTree', el: wrap };
    });

    const midPropEls = MID_PROPS.map((p, idx) =>
      createBiomeGroundedProp(midPropsLayer, p.type, `world-prop--${p.type}`, p.x, p.w, p.h, p.ao, idx + 3)
    );

    const signEls = SIGNPOSTS.map((s) => {
      const prop = createGroundedProp(midPropsLayer, PROP_ASSETS.sign, 'world-prop--sign', s.x, 78, 78, 44);
      prop.el.classList.add('world-prop-wrap--sign');
      return {
        ...s,
        ...prop,
      };
    });

    const snailEls = SNAILS_DATA.map((s) => ({
      ...s,
      x: s.baseX,
      animTimer: s.phase,
      ...createCritterEl(crittersLayer, 'snail', s.size, true),
    }));

    const beeEls = BEES_DATA.map((b) => ({
      ...b,
      x: b.baseX,
      dir: 1,
      animTimer: b.phase,
      ...createCritterEl(crittersLayer, 'bee', b.size, false),
    }));

    const frogEls = FROGS_DATA.map((f) => ({
      ...f,
      y: 0,
      vy: 0,
      hopTimer: f.phase,
      ...createCritterEl(crittersLayer, 'frog', f.size, true),
    }));

    const starEls = STARS_DATA.map((st) => {
      const img = document.createElement('img');
      img.src = 'assets/world/prop-star.png';
      img.className = 'world-star';
      img.alt = '';
      img.draggable = false;
      starsLayer.appendChild(img);
      return { ...st, el: img, collected: false, respawnAt: 0 };
    });

    buildAmbientMotes(ambientMotesLayer);
    buildWeatherDomLayers({
      weatherRainLayer,
      rainRipplesLayer,
      weatherWindLayer,
      weatherMistLayer,
      skyBirdsLayer,
    });

    /* ---------- Curving Mountain / Hill Ground & Contextual NPCs ---------- */
    let levelBlocks = [];
    let levelLedges = [];
    let levelThorns = [];
    let levelNpcs = [];

    let lastGroundKey = '';
    let lastParallaxCamX = -Infinity;
    let lastCloudRidgeX = -Infinity;

    function resetRenderCaches() {
      lastGroundKey = '';
      lastParallaxCamX = -Infinity;
    }

    function renderCurvedGround(camX) {
      const vw = state.viewportW;
      const vh = state.viewportH || window.innerHeight;
      const biome = state.activeBiome;
      const key = `${Math.round(camX * 2)}|${biome}|${vw}|${vh}`;
      if (key === lastGroundKey) return;
      lastGroundKey = key;

      const baseGroundY = vh - getGroundOffsetPx();
      const step = 32;
      const count = Math.ceil((vw + step * 3) / step) + 1;

      let lineD = '';
      let aoD = '';
      let capShadowD = '';
      let capD = '';
      let lastX = 0;

      for (let i = 0; i < count; i++) {
        const sx = -step + i * step;
        const wx = camX + (sx - state.playerAnchorX);
        const sy = baseGroundY - getBlockHeightAt(wx, biome);
        const sxStr = sx.toFixed(1);
        const syStr = sy.toFixed(1);
        if (i === 0) {
          lineD = `M ${sxStr} ${syStr}`;
          aoD = `M ${sxStr} ${syStr}`;
          capShadowD = `M ${sxStr} ${syStr}`;
          capD = `M ${sxStr} ${syStr}`;
        } else {
          lineD += ` L ${sxStr} ${syStr}`;
          aoD += ` L ${sxStr} ${(sy + 18).toFixed(1)}`;
          capShadowD += ` L ${sxStr} ${(sy + 10).toFixed(1)}`;
          capD += ` L ${sxStr} ${(sy + 7).toFixed(1)}`;
        }
        lastX = sx;
      }

      const fillD = `${lineD} L ${lastX.toFixed(1)} ${vh + 40} L ${(-step).toFixed(1)} ${vh + 40} Z`;
      groundFillPath.setAttribute('d', fillD);
      groundAoPath.setAttribute('d', aoD);
      groundCapShadowPath.setAttribute('d', capShadowD);
      groundCapPath.setAttribute('d', capD);
      groundRimPath.setAttribute('d', lineD);

      const tileShiftX = -mod(camX - state.playerAnchorX, 96);
      patGroundFill.setAttribute('patternTransform', `translate(${tileShiftX.toFixed(1)}, 0)`);
    }

    function rebuildLevel(biome) {
      const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;
      terrainLayer.innerHTML = '';
      npcsLayer.innerHTML = '';
      levelBlocks = [];
      levelLedges = level.ledges.map((l) => createTerrainLedgeEl(terrainLayer, l, biome));
      levelThorns = level.thorns.map((th) => createThornEl(terrainLayer, th, biome));
      levelNpcs = level.npcs.map((npc) => createNpcEl(npcsLayer, npc, biome));
      if (patGroundFillImg && BIOME_GROUND_ASSETS[biome]) {
        patGroundFillImg.setAttribute('href', BIOME_GROUND_ASSETS[biome]);
      }
    }

    /* ---------- Visual Effects ---------- */
    function spawnStarBurst(screenX, bottomY) {
      const canvasRenderer = getCanvasRenderer();
      if (canvasRenderer) {
        const sy = (state.viewportH || window.innerHeight) - getGroundOffsetPx() - bottomY;
        canvasRenderer.spawnStarBurst(screenX, sy);
        return;
      }
      const burst = document.createElement('div');
      burst.className = 'star-burst';
      burst.style.left = `${screenX}px`;
      burst.style.bottom = `calc(var(--ground-height) + ${bottomY}px)`;
      effectsLayer.appendChild(burst);
      setTimeout(() => burst.remove(), 700);
    }

    function spawnReleaseMotes() {
      const rect = panelRelease.getBoundingClientRect();
      const originX = rect.left + rect.width * 0.5;
      const originY = rect.top + rect.height * 0.45;
      const count = REDUCED_MOTION ? 6 : 18;
      const canvasRenderer = getCanvasRenderer();
      if (canvasRenderer) {
        canvasRenderer.spawnReleaseMotes(originX, originY, count);
        return;
      }

      for (let i = 0; i < count; i++) {
        const mote = document.createElement('div');
        mote.className = 'release-mote';
        const spreadX = (Math.random() - 0.5) * 140;
        const spreadY = (Math.random() - 0.5) * 40;
        mote.style.left = `${originX + spreadX}px`;
        mote.style.top = `${originY + spreadY}px`;
        mote.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
        mote.style.setProperty('--dy', `${-220 - Math.random() * 200}px`);
        mote.style.setProperty('--dur', `${2.6 + Math.random() * 1.8}s`);
        mote.style.animationDelay = `${Math.random() * 0.35}s`;
        effectsLayer.appendChild(mote);
        setTimeout(() => mote.remove(), 5000);
      }
    }

    function setEntityTransform(item, sx, width, transformStr) {
      const pad = 160;
      const isOff = sx + width < -pad || sx > state.viewportW + pad;
      if (isOff) {
        if (!item._offscreen) {
          item._offscreen = true;
          item.el.style.transform = transformStr;
        }
        return false;
      }
      item._offscreen = false;
      item.el.style.transform = transformStr;
      return true;
    }

    function renderDomFallbackWorld(camX, elapsed) {
      const ridgeDrift = REDUCED_MOTION ? 0 : elapsed * 3.2;
      const ridgeX = -(camX * 0.06 + ridgeDrift);
      if (Math.abs(ridgeX - lastCloudRidgeX) >= 0.4) {
        lastCloudRidgeX = ridgeX;
        bgCloudRidge.style.backgroundPositionX = `${ridgeX.toFixed(1)}px`;
      }
      if (Math.abs(camX - lastParallaxCamX) >= 0.25) {
        lastParallaxCamX = camX;
        bgBiomeFar.style.backgroundPositionX = `${(-camX * 0.14).toFixed(1)}px`;
        bgMountains.style.backgroundPositionX = `${(-camX * 0.12).toFixed(1)}px`;
        bgHillsLarge.style.backgroundPositionX = `${(-camX * 0.22).toFixed(1)}px`;
        bgForest.style.backgroundPositionX = `${(-camX * 0.29).toFixed(1)}px`;
        hillsLayer.style.backgroundPositionX = `${(-camX * 0.36).toFixed(1)}px`;
      }
      renderCurvedGround(camX);

      // 5. Drifting Fluffy Clouds (speed reacts gently to weather)
      const cloudSpeedMult =
        state.activeWeather === 'windy'
          ? 1.95
          : state.activeWeather === 'rain'
            ? 1.25
            : state.activeWeather === 'mist'
              ? 0.55
              : 1.0;
      const cloudSpan = Math.max(state.viewportW + 420, 1800);
      for (let i = 0; i < cloudEls.length; i++) {
        const c = cloudEls[i];
        const driftOffset = REDUCED_MOTION ? 0 : elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        c.el.style.transform = `translate3d(${sx}px, 0, 0)`;
      }

      // 6. Far Trees (0.64x depth parallax, culled off-screen)
      const farCam = mod(camX * 0.64, WORLD_WIDTH);
      for (let i = 0; i < farTreeEls.length; i++) {
        const t = farTreeEls[i];
        const dx = wrappedDelta(t.x, farCam);
        const sx = state.playerAnchorX + dx - t.w * 0.5;
        setEntityTransform(t, sx, t.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      // 7. Ground Props (trees, bushes, flowers) seated flush on terrain terraces
      for (let i = 0; i < midPropEls.length; i++) {
        const p = midPropEls[i];
        const dx = wrappedDelta(p.x, camX);
        const sx = state.playerAnchorX + dx - p.w * 0.5;
        if (sx + p.w < -160 || sx > state.viewportW + 160) {
          if (!p._offscreen) {
            p._offscreen = true;
            const py = getBlockHeightAt(p.x, state.activeBiome);
            p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
          }
          continue;
        }
        p._offscreen = false;
        const py = getBlockHeightAt(p.x, state.activeBiome);
        p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
      }

      // 7b. Elevated Terrain Blocks & One-Way Ledges
      for (let i = 0; i < levelBlocks.length; i++) {
        const b = levelBlocks[i];
        const dx = wrappedDelta(b.x + b.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - b.w * 0.5;
        setEntityTransform(b, sx, b.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      for (let i = 0; i < levelLedges.length; i++) {
        const l = levelLedges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - l.w * 0.5;
        setEntityTransform(l, sx, l.w, `translate3d(${sx.toFixed(1)}px, ${-(l.y - 28)}px, 0)`);
      }
    }

    function updateWorldEntities(dt, now, camX) {
      for (let i = 0; i < levelThorns.length; i++) {
        const th = levelThorns[i];
        const thCenter = th.x + th.w * 0.5;
        const dx = wrappedDelta(thCenter, camX);
        const sx = state.playerAnchorX + dx - th.w * 0.5;
        const thAngle = getSlopeAngleDeg(thCenter, state.activeBiome);
        const tf = `translate3d(${sx}px, ${-(th.baseY - 4)}px, 0) rotate(${thAngle.toFixed(1)}deg)`;
        th.el.style.transform = tf;
        th.el.style.setProperty('--thorn-tf', tf);

        // Gentle non-punishing thorn brush (tighter hitbox, soft forward hop + comforting bubble)
        if (state.thornCooldown <= 0 && !state.resting) {
          const horizHit = Math.abs(dx) < Math.max(10, th.w * 0.34);
          const vertHit = state.playerY >= th.baseY - 4 && state.playerY < th.baseY + 14;
          if (horizHit && vertHit) {
            state.thornCooldown = 2.8;
            state.stumbleTimer = 0.45;
            state.grounded = false;
            state.vy = 250;
            state.vx = (state.facing || 1) * 90;
            th.el.classList.remove('is-brushed');
            void th.el.offsetWidth;
            th.el.classList.add('is-brushed');
            playThornSfx();
            setEmotionOverride(
              'angry',
              'thornAngry',
              1.5,
              [{ emotion: 'crying', reason: 'thornCry', duration: 2.4, priority: 3 }],
              3
            );
            showSpeechBubble({
              id: `thorn-${state.activeBiome}-${i}`,
              speakerKey: 'thorn',
              category: 'thorn',
              variant: 'thorn',
              followPlayer: true,
              durationMs: 4200,
              cooldownMs: 12000,
              force: true,
            });
          }
        }
      }

      // 7c. Contextual Companion Traveler NPCs
      for (let i = 0; i < levelNpcs.length; i++) {
        const npc = levelNpcs[i];
        const dx = wrappedDelta(npc.x, camX);
        const sx = state.playerAnchorX + dx - 48;
        npc.el.style.transform = `translate3d(${sx}px, ${-npc.baseY}px, 0)`;

        const absDx = Math.abs(dx);
        if (absDx < NPC_TRIGGER_DIST && Math.abs(state.playerY - npc.baseY) < 130) {
          const showedNpc = showSpeechBubble({
            id: `npc-${npc.id}`,
            speakerKey: npc.type,
            category: npc.type,
            worldX: npc.x,
            worldY: npc.baseY + (npc.type === 'rest' ? 124 : 186),
            durationMs: 5200,
            cooldownMs: 42000,
            sourceEl: npc.el,
          });
          if (showedNpc) triggerNpcHappyEmotion();
        }
      }

      // 8. Signposts + in-world floating speech bubble
      let closestIdx = -1;
      let closestAbs = Infinity;
      for (let i = 0; i < signEls.length; i++) {
        const s = signEls[i];
        const dx = wrappedDelta(s.x, camX);
        const sx = state.playerAnchorX + dx - 39;
        const sy = getBlockHeightAt(s.x, state.activeBiome);
        s.el.style.transform = `translate3d(${sx}px, ${-sy}px, 0)`;
        const absDx = Math.abs(dx);
        if (absDx < SIGN_TRIGGER_DIST && absDx < closestAbs) {
          closestAbs = absDx;
          closestIdx = i;
        }
        s.el.classList.toggle('is-near', absDx < SIGN_TRIGGER_DIST);
      }

      if (closestIdx !== state.activeSignIdx) {
        state.activeSignIdx = closestIdx;
        if (closestIdx >= 0) {
          const signMap = I18N[getCurrentLang()].signposts;
          const messages = signMap[state.activeBiome] || signMap.meadow;
          const msg = messages[closestIdx % messages.length];
          signBannerText.textContent = msg;
          const signX = signEls[closestIdx].x;
          const signBaseY = getBlockHeightAt(signX, state.activeBiome);
          showSpeechBubble({
            id: `sign-${state.activeBiome}-${closestIdx}`,
            speakerKey: 'sign',
            fixedText: msg,
            signIndex: closestIdx,
            worldX: signX,
            worldY: signBaseY + 190,
            durationMs: 5000,
            cooldownMs: 36000,
            sourceEl: signEls[closestIdx].el,
          });
        }
      }

      // 9. Peaceful Moving Critters (visible in meadow & autumn)
      const crittersVisible = state.activeBiome === 'meadow' || state.activeBiome === 'autumn';

      // 9a. Snails gliding slowly across grass (sprite naturally faces left)
      for (let i = 0; i < snailEls.length; i++) {
        const s = snailEls[i];
        {
          s.x += s.dir * s.speed * dt;
          if (s.x > s.baseX + s.range) {
            s.x = s.baseX + s.range;
            s.dir = -1;
          } else if (s.x < s.baseX - s.range) {
            s.x = s.baseX - s.range;
            s.dir = 1;
          }
          s.animTimer += dt;
          if (s.animTimer >= 0.42) {
            s.animTimer = 0;
            s.frameIdx = s.frameIdx === 0 ? 1 : 0;
            s.flip.dataset.frame = String(s.frameIdx);
          }
        }
        const dx = wrappedDelta(s.x, camX);
        const sx = state.playerAnchorX + dx - s.size * 0.5;
        const baseY = getBlockHeightAt(s.x, state.activeBiome);
        const sAngle = getSlopeAngleDeg(s.x, state.activeBiome);
        s.wrap.style.transform = `translate3d(${sx}px, ${-baseY}px, 0) rotate(${sAngle.toFixed(1)}deg)`;
        s.flip.style.transform = `scaleX(${s.dir === 1 ? -1 : 1})`;

        if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
          const showedSnail = showSpeechBubble({
            id: `snail-${i}`,
            speakerKey: 'snail',
            category: 'snail',
            worldX: s.x,
            worldY: baseY + 56,
            durationMs: 4600,
            cooldownMs: 45000,
            sourceEl: s.wrap,
          });
          if (showedSnail) triggerNpcHappyEmotion();
        }
      }

      // 9b. Bees fluttering gently near mushrooms/bushes (sprite naturally faces left)
      for (let i = 0; i < beeEls.length; i++) {
        const b = beeEls[i];
        let by = b.baseY;
        {
          const wave = Math.sin(state.elapsed * (b.speed / 100) + b.phase);
          const prevX = b.x;
          b.x = b.baseX + wave * b.rangeX;
          b.dir = b.x >= prevX ? 1 : -1;
          by = b.baseY + Math.sin(state.elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
          b.animTimer += dt;
          if (b.animTimer >= 0.11) {
            b.animTimer = 0;
            b.frameIdx = b.frameIdx === 0 ? 1 : 0;
            b.flip.dataset.frame = String(b.frameIdx);
          }
        }
        const dx = wrappedDelta(b.x, camX);
        const sx = state.playerAnchorX + dx - b.size * 0.5;
        const groundAtBee = getBlockHeightAt(b.x, state.activeBiome);
        const totalY = groundAtBee + by;
        b.wrap.style.transform = `translate3d(${sx}px, ${-totalY}px, 0)`;
        b.flip.style.transform = `scaleX(${b.dir === 1 ? -1 : 1})`;

        if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
          const showedBee = showSpeechBubble({
            id: `bee-${i}`,
            speakerKey: 'bee',
            category: 'bee',
            worldX: b.x,
            worldY: totalY + 42,
            durationMs: 4400,
            cooldownMs: 45000,
            sourceEl: b.wrap,
          });
          if (showedBee) triggerNpcHappyEmotion();
        }
      }

      // 9c. Calm frogs resting with occasional cute tiny hop
      for (let i = 0; i < frogEls.length; i++) {
        const f = frogEls[i];
        {
          if (f.y === 0 && f.vy === 0) {
            f.hopTimer -= dt;
            if (f.hopTimer <= 0) {
              f.vy = 210;
              f.hopTimer = f.hopInterval + Math.random() * 1.6;
              if (f.frameIdx !== 1) {
                f.frameIdx = 1;
                f.flip.dataset.frame = '1';
              }
            }
          } else {
            f.vy -= 920 * dt;
            f.y += f.vy * dt;
            if (f.y <= 0) {
              f.y = 0;
              f.vy = 0;
              if (f.frameIdx !== 0) {
                f.frameIdx = 0;
                f.flip.dataset.frame = '0';
              }
            }
          }
        }
        const dx = wrappedDelta(f.x, camX);
        const sx = state.playerAnchorX + dx - f.size * 0.5;
        const baseY = getBlockHeightAt(f.x, state.activeBiome);
        f.wrap.style.transform = `translate3d(${sx}px, ${-(baseY + f.y)}px, 0)`;
        if (f.ao) {
          const aoScale = Math.max(0.45, 1 - f.y / 90);
          f.ao.style.transform = `translate3d(-50%, ${f.y}px, 0) scaleX(${aoScale})`;
          f.ao.style.opacity = String(Math.max(0.18, 0.9 - f.y / 65));
        }

        if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
          const showedFrog = showSpeechBubble({
            id: `frog-${i}`,
            speakerKey: 'frog',
            category: 'frog',
            worldX: f.x,
            worldY: baseY + f.y + 56,
            durationMs: 4600,
            cooldownMs: 45000,
            sourceEl: f.wrap,
          });
          if (showedFrog) triggerNpcHappyEmotion();
        }
      }

      // 10. Floating Stars (bobbing + touch chime + soft respawn)
      const playerCenterY = state.playerY + 54;
      for (let i = 0; i < starEls.length; i++) {
        const st = starEls[i];
        if (st.collected && now >= st.respawnAt) {
          st.collected = false;
          st.el.classList.remove('is-collected');
        }

        const dx = wrappedDelta(st.x, camX);
        const bob = REDUCED_MOTION ? 0 : Math.sin(state.elapsed * 2.4 + st.phase) * 8;
        const groundAtStar = getBlockHeightAt(st.x, state.activeBiome);
        const sy = Math.max(st.y, groundAtStar + 52) + bob;
        const sx = state.playerAnchorX + dx;
        st.el.style.transform = `translate3d(${sx - 24}px, ${-sy}px, 0)`;

        if (!st.collected) {
          const verticalDist = Math.abs(playerCenterY - sy);
          if (Math.abs(dx) < 42 && verticalDist < 54) {
            st.collected = true;
            st.respawnAt = now + STAR_RESPAWN_MS;
            st.el.classList.add('is-collected');
            spawnStarBurst(sx, sy);
            playChimeSfx();
            setEmotionOverride('happy', 'star', 4.0, [], 2);
          }
        }
      }
    }

    function getCanvasCollections() {
      return {
        clouds: cloudEls,
        farTrees: farTreeEls,
        midProps: midPropEls,
        ledges: levelLedges,
        thorns: levelThorns,
        npcs: levelNpcs,
        signposts: signEls,
        snails: snailEls,
        bees: beeEls,
        frogs: frogEls,
        stars: starEls,
      };
    }

    return {
      rebuildLevel,
      resetRenderCaches,
      renderDomFallbackWorld,
      updateWorldEntities,
      spawnStarBurst,
      spawnReleaseMotes,
      getCanvasCollections,
    };
  }

  CW.createWorldEntities = createWorldEntities;
})();
