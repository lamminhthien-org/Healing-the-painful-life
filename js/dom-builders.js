(() => {
  'use strict';

  const CW = (window.CalmWorld = window.CalmWorld || {});
  const {
    BIOME_KEYS,
    CRITTER_FRAMES,
    BIOME_PROP_ASSETS,
    getLedgeY,
    getBlockHeightAt,
  } = CW;

  /* ---------- Pure DOM Builders for World Props, Critters, Terrain, NPCs & Weather ---------- */
  function appendBiomePropImages(wrap, slotType, extraClass, swaySeed = 0) {
    const assets = BIOME_PROP_ASSETS[slotType];
    const baseDur = slotType === 'flower' ? 4.2 : slotType === 'bush' ? 5.6 : 7.0;
    const dur = baseDur + (swaySeed % 5) * 0.45;
    const delay = -((swaySeed * 1.37) % 6);
    BIOME_KEYS.forEach((biome) => {
      const img = document.createElement('img');
      img.src = assets[biome];
      img.className = `world-prop biome-prop biome-prop--${biome} ${extraClass}`;
      img.style.setProperty('--sway-dur', `${dur.toFixed(2)}s`);
      img.style.setProperty('--sway-delay', `${delay.toFixed(2)}s`);
      img.alt = '';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      wrap.appendChild(img);
    });
  }

  function createBiomeGroundedProp(midPropsLayer, slotType, className, x, w, h, aoWidth, swaySeed = 0) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, slotType, className, swaySeed);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, kind: slotType, el: wrap };
  }

  function createGroundedProp(midPropsLayer, src, className, x, w, h, aoWidth) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    const img = document.createElement('img');
    img.src = src;
    img.className = `world-prop ${className}`;
    img.alt = '';
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;
    wrap.appendChild(img);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, kind: 'sign', el: wrap };
  }

  // Build moving critters
  function createCritterEl(crittersLayer, type, size, hasAo) {
    const wrap = document.createElement('div');
    wrap.className = 'critter-wrap';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;

    let ao = null;
    if (hasAo) {
      ao = document.createElement('div');
      ao.className = 'critter-ao';
      ao.style.width = `${Math.round(size * 0.72)}px`;
      wrap.appendChild(ao);
    }

    const flip = document.createElement('div');
    flip.className = 'critter-flip';
    flip.dataset.frame = '0';

    CRITTER_FRAMES[type].forEach((src, idx) => {
      const img = document.createElement('img');
      img.src = src;
      img.className = `critter-sprite critter-frame critter-frame--${idx}`;
      img.alt = '';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      flip.appendChild(img);
    });

    wrap.appendChild(flip);
    crittersLayer.appendChild(wrap);
    return { wrap, flip, ao, frameIdx: 0 };
  }

  function createTerrainBlockEl(terrainLayer, b) {
    const el = document.createElement('div');
    el.className = 'terrain-block';
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;

    const top = document.createElement('div');
    top.className = 'terrain-block__top';
    el.appendChild(top);

    if (b.h > 96) {
      const fill = document.createElement('div');
      fill.className = 'terrain-block__fill';
      el.appendChild(fill);
    }

    const rim = document.createElement('div');
    rim.className = 'terrain-block__rim';
    el.appendChild(rim);

    const seam = document.createElement('div');
    seam.className = 'terrain-block__seam';
    el.appendChild(seam);

    terrainLayer.appendChild(el);
    return { ...b, el };
  }

  function createTerrainLedgeEl(terrainLayer, l, biome = 'meadow') {
    const el = document.createElement('div');
    el.className = 'terrain-ledge';
    el.style.width = `${l.w}px`;

    const top = document.createElement('div');
    top.className = 'terrain-ledge__top';
    el.appendChild(top);

    const under = document.createElement('div');
    under.className = 'terrain-ledge__underside';
    el.appendChild(under);

    terrainLayer.appendChild(el);
    return { ...l, y: getLedgeY(l, biome), el };
  }

  function createThornEl(terrainLayer, th, biome = 'meadow') {
    const el = document.createElement('div');
    el.className = 'terrain-thorn';
    el.style.width = `${th.w}px`;

    const ao = document.createElement('div');
    ao.className = 'terrain-thorn__ao';
    el.appendChild(ao);

    const spikeCount = Math.max(3, Math.round(th.w / 15));
    for (let i = 0; i < spikeCount; i++) {
      const spike = document.createElement('span');
      spike.className = 'terrain-thorn__spike';
      el.appendChild(spike);
    }

    terrainLayer.appendChild(el);
    const baseY = th.onY !== undefined ? th.onY : getBlockHeightAt(th.x + th.w * 0.5, biome);
    return { ...th, baseY, el };
  }

  function buildNpcHumanSvg(type) {
    if (type === 'rest') {
      return `
        <svg class="npc-human" viewBox="0 0 120 200" aria-hidden="true">
          <g class="npc-human__body">
            <!-- scarf tail -->
            <path d="M52 96 C38 106, 26 116, 22 132 C30 132, 38 124, 52 110 Z" fill="var(--npc-scarf, #d99b66)"/>
            <!-- seated pants & boots -->
            <path d="M46 144 C46 138, 72 138, 78 148 L96 168 L84 182 L64 166 L48 168 Z" fill="var(--npc-pants, #4b5563)"/>
            <ellipse cx="90" cy="182" rx="13" ry="7" fill="#3a2f2a"/>
            <ellipse cx="76" cy="184" rx="12" ry="6.5" fill="#463932"/>
            <!-- coat torso -->
            <path d="M44 98 C44 88, 76 88, 78 104 L82 146 C68 156, 48 154, 40 144 Z" fill="var(--npc-coat, #6d8b9c)"/>
            <path d="M58 100 L60 150" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>
            <!-- relaxed resting arm -->
            <path d="M64 112 C74 124, 80 136, 86 148" fill="none" stroke="var(--npc-coat, #6d8b9c)" stroke-width="11" stroke-linecap="round"/>
            <circle cx="88" cy="150" r="6" fill="#f3cfb2"/>
            <!-- scarf collar -->
            <path d="M44 92 C48 84, 72 84, 76 92 C78 100, 44 102, 44 92 Z" fill="var(--npc-scarf, #d99b66)"/>
            <!-- head & face -->
            <circle cx="60" cy="68" r="21" fill="#f3cfb2"/>
            <path d="M39 66 C39 48, 52 42, 63 43 C77 44, 83 54, 81 68 C75 58, 66 55, 56 56 C48 57, 44 62, 39 66 Z" fill="var(--npc-hair, #4a3b32)"/>
            <path d="M63 70 Q67 73 71 70" fill="none" stroke="#4a3b32" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="69" cy="76" rx="4" ry="2.2" fill="rgba(229,138,125,0.45)"/>
            <path d="M60 80 Q65 83 69 80" fill="none" stroke="#6f4e42" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    }

    const isGuide = type === 'guide';
    const isOutlook = type === 'outlook';
    const headTilt = isOutlook ? -5 : 0;
    const staffMarkup = isGuide
      ? `<path d="M92 86 L88 190" stroke="#7c5c43" stroke-width="4.5" stroke-linecap="round"/>
         <circle cx="92" cy="86" r="4" fill="var(--npc-scarf, #d99b66)"/>`
      : '';
    const bagMarkup = isOutlook
      ? `<rect x="35" y="102" width="14" height="32" rx="6" fill="var(--npc-scarf, #d99b66)" opacity="0.85"/>`
      : '';

    return `
      <svg class="npc-human" viewBox="0 0 120 200" aria-hidden="true">
        <g class="npc-human__body">
          ${staffMarkup}
          ${bagMarkup}
          <!-- scarf tail -->
          <path d="M52 84 C38 96, 26 112, 24 128 C34 126, 44 112, 54 96 Z" fill="var(--npc-scarf, #d99b66)"/>
          <!-- legs & boots -->
          <rect x="46" y="138" width="12" height="44" rx="5" fill="var(--npc-pants, #4b5563)"/>
          <rect x="62" y="138" width="12" height="44" rx="5" fill="var(--npc-pants, #4b5563)"/>
          <ellipse cx="52" cy="186" rx="11" ry="6.5" fill="#3a2f2a"/>
          <ellipse cx="70" cy="186" rx="12" ry="6.5" fill="#463932"/>
          <!-- coat body -->
          <path d="M40 84 C42 74, 78 74, 80 84 L86 144 C70 150, 50 150, 34 144 Z" fill="var(--npc-coat, #6d8b9c)"/>
          <path d="M60 82 L60 146" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>
          <!-- arm -->
          <path d="${isGuide ? 'M76 92 C86 98, 90 108, 92 120' : 'M74 92 C80 106, 80 120, 76 130'}" fill="none" stroke="var(--npc-coat, #6d8b9c)" stroke-width="10" stroke-linecap="round"/>
          <circle cx="${isGuide ? 92 : 76}" cy="${isGuide ? 122 : 132}" r="5.5" fill="#f3cfb2"/>
          <!-- scarf collar -->
          <path d="M42 78 C46 70, 74 70, 78 78 C80 86, 42 88, 42 78 Z" fill="var(--npc-scarf, #d99b66)"/>
          <!-- head & hair -->
          <g transform="rotate(${headTilt} 60 56)">
            <circle cx="60" cy="54" r="21" fill="#f3cfb2"/>
            <path d="M39 52 C39 34, 52 28, 63 29 C77 30, 83 40, 81 54 C75 44, 66 41, 56 42 C48 43, 44 48, 39 52 Z" fill="var(--npc-hair, #4a3b32)"/>
            <circle cx="68" cy="55" r="2.3" fill="#4a3b32"/>
            <ellipse cx="69" cy="62" rx="3.8" ry="2" fill="rgba(229,138,125,0.45)"/>
            <path d="M61 66 Q65 69 70 66" fill="none" stroke="#6f4e42" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </g>
      </svg>
    `;
  }

  function createNpcEl(npcsLayer, npc, biome = 'meadow') {
    const wrap = document.createElement('div');
    wrap.className = `npc-wrap npc-wrap--${npc.type}`;

    const ao = document.createElement('div');
    ao.className = 'npc-ao';
    wrap.appendChild(ao);

    wrap.insertAdjacentHTML('beforeend', buildNpcHumanSvg(npc.type));
    const human = wrap.querySelector('.npc-human');
    if (human && npc.facing === -1) human.style.transform = 'scaleX(-1)';

    npcsLayer.appendChild(wrap);
    const baseY = getBlockHeightAt(npc.x, biome);
    return { ...npc, baseY, el: wrap };
  }

  // Build floating atmospheric dust motes / sunlit pollen / fireflies / sand / snow / leaves
  function buildAmbientMotes(ambientMotesLayer) {
    if (!ambientMotesLayer) return;
    const MOTES_COUNT = 26;
    for (let i = 0; i < MOTES_COUNT; i++) {
      const mote = document.createElement('div');
      mote.className = 'ambient-mote';
      const leftPct = 4 + Math.random() * 92;
      const topPct = 24 + Math.random() * 58;
      const dur = 9 + Math.random() * 10;
      const delay = -Math.random() * 12;
      const dx = (Math.random() - 0.5) * 90;
      const dy = -28 - Math.random() * 56;
      const alpha = 0.42 + Math.random() * 0.45;
      mote.style.left = `${leftPct.toFixed(1)}%`;
      mote.style.top = `${topPct.toFixed(1)}%`;
      mote.style.setProperty('--dur', `${dur.toFixed(1)}s`);
      mote.style.setProperty('--delay', `${delay.toFixed(1)}s`);
      mote.style.setProperty('--dx', `${dx.toFixed(0)}px`);
      mote.style.setProperty('--dy', `${dy.toFixed(0)}px`);
      mote.style.setProperty('--alpha', alpha.toFixed(2));
      ambientMotesLayer.appendChild(mote);
    }
  }

  // Build living weather elements (Raindrops, Ripples, Wind Ribbons, Mist Wisps, Sky Birds)
  function buildWeatherDomLayers({
    weatherRainLayer,
    rainRipplesLayer,
    weatherWindLayer,
    weatherMistLayer,
    skyBirdsLayer,
  }) {
    if (weatherRainLayer) {
      const RAIN_COUNT = 48;
      for (let i = 0; i < RAIN_COUNT; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = `${(Math.random() * 108 - 2).toFixed(1)}%`;
        drop.style.setProperty('--drop-static-y', `${(8 + Math.random() * 78).toFixed(1)}%`);
        drop.style.setProperty('--drop-len', `${(18 + Math.random() * 20).toFixed(0)}px`);
        drop.style.setProperty('--drop-dur', `${(0.72 + Math.random() * 0.45).toFixed(2)}s`);
        drop.style.setProperty('--drop-delay', `${(-Math.random() * 1.4).toFixed(2)}s`);
        drop.style.setProperty('--drop-alpha', `${(0.45 + Math.random() * 0.4).toFixed(2)}`);
        weatherRainLayer.appendChild(drop);
      }
    }

    if (rainRipplesLayer) {
      const RIPPLE_COUNT = 10;
      for (let i = 0; i < RIPPLE_COUNT; i++) {
        const ripple = document.createElement('div');
        ripple.className = 'rain-ripple';
        ripple.style.left = `${(6 + i * 9 + (Math.random() - 0.5) * 4).toFixed(1)}%`;
        ripple.style.setProperty('--ripple-y', `${(Math.random() * 18).toFixed(0)}px`);
        ripple.style.setProperty('--ripple-dur', `${(1.4 + Math.random() * 1.2).toFixed(2)}s`);
        ripple.style.setProperty('--ripple-delay', `${(-Math.random() * 2.2).toFixed(2)}s`);
        rainRipplesLayer.appendChild(ripple);
      }
    }

    if (weatherWindLayer) {
      const RIBBON_COUNT = 11;
      for (let i = 0; i < RIBBON_COUNT; i++) {
        const ribbon = document.createElement('div');
        ribbon.className = 'wind-ribbon';
        ribbon.style.top = `${(16 + Math.random() * 58).toFixed(1)}%`;
        ribbon.style.setProperty('--ribbon-static-x', `${(8 + Math.random() * 72).toFixed(1)}%`);
        ribbon.style.setProperty('--ribbon-w', `${(130 + Math.random() * 150).toFixed(0)}px`);
        ribbon.style.setProperty('--ribbon-dur', `${(3.6 + Math.random() * 3.0).toFixed(2)}s`);
        ribbon.style.setProperty('--ribbon-delay', `${(-Math.random() * 6).toFixed(2)}s`);
        ribbon.style.setProperty('--ribbon-dy', `${((Math.random() - 0.5) * 32).toFixed(0)}px`);
        ribbon.style.setProperty('--ribbon-alpha', `${(0.32 + Math.random() * 0.34).toFixed(2)}`);
        weatherWindLayer.appendChild(ribbon);
      }
    }

    if (weatherMistLayer) {
      const WISPS = [
        { top: '34%', h: '220px', dur: '28s', delay: '-4s' },
        { top: '46%', h: '250px', dur: '34s', delay: '-14s' },
        { top: '58%', h: '210px', dur: '24s', delay: '-9s' },
        { top: '66%', h: '180px', dur: '30s', delay: '-19s' },
        { top: '50%', h: '240px', dur: '38s', delay: '-2s' },
      ];
      WISPS.forEach((w) => {
        const wisp = document.createElement('div');
        wisp.className = 'mist-wisp';
        wisp.style.top = w.top;
        wisp.style.setProperty('--wisp-h', w.h);
        wisp.style.setProperty('--wisp-dur', w.dur);
        wisp.style.setProperty('--wisp-delay', w.delay);
        weatherMistLayer.appendChild(wisp);
      });
    }

    if (skyBirdsLayer) {
      const BIRDS = [
        { top: '16%', x: '22%', scale: 0.9, dur: '30s', delay: '-6s', bob: '-20px', flap: '0.85s' },
        { top: '19%', x: '26%', scale: 0.72, dur: '30s', delay: '-7.2s', bob: '-16px', flap: '0.96s' },
        { top: '26%', x: '62%', scale: 1.05, dur: '36s', delay: '-19s', bob: '-26px', flap: '0.78s' },
        { top: '23%', x: '68%', scale: 0.65, dur: '34s', delay: '-24s', bob: '-14px', flap: '1.05s' },
        { top: '13%', x: '44%', scale: 0.8, dur: '40s', delay: '-12s', bob: '-12px', flap: '0.9s' },
      ];
      BIRDS.forEach((b, idx) => {
        const bird = document.createElement('div');
        bird.className = 'sky-bird';
        bird.style.top = b.top;
        bird.style.setProperty('--bird-static-x', b.x);
        bird.style.setProperty('--bird-scale', String(b.scale));
        bird.style.setProperty('--bird-dur', b.dur);
        bird.style.setProperty('--bird-delay', b.delay);
        bird.style.setProperty('--bird-bob', b.bob);
        bird.style.setProperty('--flap-dur', b.flap);
        bird.style.setProperty('--flap-delay', `${(-idx * 0.25).toFixed(2)}s`);
        bird.innerHTML = '<svg viewBox="0 0 28 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 10C6.5 4 11 4 14 9C17 4 21.5 4 26 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        skyBirdsLayer.appendChild(bird);
      });
    }
  }

  Object.assign(CW, {
    appendBiomePropImages,
    createBiomeGroundedProp,
    createGroundedProp,
    createCritterEl,
    createTerrainBlockEl,
    createTerrainLedgeEl,
    createThornEl,
    buildNpcHumanSvg,
    createNpcEl,
    buildAmbientMotes,
    buildWeatherDomLayers,
  });
})();
