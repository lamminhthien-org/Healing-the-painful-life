(() => {
  'use strict';

  /* =========================================================================
   * WorldThreeRenderer v2 — Real CC0 3D GLB Asset Engine (Quaternius + Kenney)
   * - Real downloaded .glb models via THREE.GLTFLoader (normalized bottom y=0)
   * - Fixed ground framing (~18% cliff / ~24% deck on Desktop & Mobile Landscape)
   * - Player locked to camX (pWorldX = 0) with exact feet grounding (0% sinking!)
   * - Coplanar non-clipping glow planes behind signposts/NPCs/player
   * - Soft sculpted rolling mountain ridges (no spiky primitive cones!)
   * - Sonic Rivals-inspired 3/4 angled camera + gentle calm slope bank/tilt
   * ========================================================================= */

  const PX = 0.02; // 50px = 1.0 Three.js world unit
  const TRACK_BACK_Z = -2.25;
  const TRACK_FRONT_Z = 0.85;
  const TRACK_CLIFF_DROP = 10.5;
  const TRACK_SEGMENTS = 96;
  const TRACK_SPAN_HALF = 24;
  const GROUND_Y_BASE = -2.65;
  const MODEL_DIR = 'assets/models/';

  const mod = (n, m) => ((n % m) + m) % m;
  function wrappedDelta(worldX, camX, worldWidth) {
    let dx = mod(worldX - camX, worldWidth);
    if (dx > worldWidth * 0.5) dx -= worldWidth;
    return dx;
  }
  const hex = (c) => new THREE.Color(c);
  const mixHex = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));

  // Curated real CC0 GLB model pools per biome (Quaternius CC0 + Kenney CC0)
  const BIOME_MODELS = {
    meadow: {
      trees: ['tree_common_1.glb', 'tree_common_2.glb', 'tree_birch_1.glb'],
      farTrees: ['tree_common_2.glb', 'tree_birch_1.glb', 'tree_common_1.glb'],
      bushes: ['bush_1.glb', 'bush_berries.glb', 'bush_2.glb', 'rock_1.glb'],
      flowers: ['flowers.glb', 'flower_yellow.glb', 'flower_red.glb', 'mushroom_red.glb', 'grass.glb'],
    },
    forest: {
      trees: ['tree_pine_1.glb', 'tree_pine_2.glb', 'tree_common_1.glb'],
      farTrees: ['tree_pine_2.glb', 'tree_pine_1.glb'],
      bushes: ['bush_2.glb', 'rock_moss_1.glb', 'rock_moss_2.glb', 'wood_log_moss.glb'],
      flowers: ['mushroom_red.glb', 'grass.glb', 'flowers.glb', 'rock_moss_2.glb'],
    },
    desert: {
      trees: ['tree_palm_1.glb', 'tree_palm_2.glb', 'cactus_1.glb'],
      farTrees: ['tree_palm_2.glb', 'tree_palm_1.glb'],
      bushes: ['cactus_2.glb', 'cactus_flower.glb', 'rock_1.glb', 'rock_2.glb'],
      flowers: ['wheat.glb', 'rock_2.glb', 'cactus_1.glb'],
    },
    snow: {
      trees: ['tree_pine_snow_1.glb', 'tree_pine_snow_2.glb', 'birch_snow.glb', 'common_snow.glb'],
      farTrees: ['tree_pine_snow_2.glb', 'common_snow.glb'],
      bushes: ['bush_snow_1.glb', 'rock_snow_1.glb', 'wood_log_snow.glb'],
      flowers: ['rock_snow_1.glb', 'bush_snow_1.glb'],
    },
    autumn: {
      trees: ['tree_autumn_1.glb', 'tree_autumn_2.glb', 'tree_birch_autumn.glb', 'willow_autumn.glb', 'pine_autumn.glb'],
      farTrees: ['tree_autumn_2.glb', 'pine_autumn.glb', 'tree_birch_autumn.glb'],
      bushes: ['bush_1.glb', 'wood_log.glb', 'rock_1.glb'],
      flowers: ['mushroom_red.glb', 'flower_yellow.glb', 'wheat.glb'],
    },
    coast: {
      trees: ['tree_palm_1.glb', 'tree_palm_2.glb'],
      farTrees: ['tree_palm_2.glb', 'tree_palm_1.glb'],
      bushes: ['rock_1.glb', 'rock_2.glb', 'wood_log.glb', 'bush_2.glb'],
      flowers: ['grass.glb', 'rock_2.glb', 'wheat.glb'],
    },
    asia: {
      trees: ['bamboo_1.glb', 'bamboo_2.glb', 'tree_willow_1.glb', 'tree_birch_1.glb'],
      farTrees: ['tree_birch_1.glb', 'bamboo_2.glb', 'tree_willow_1.glb'],
      bushes: ['rock_moss_1.glb', 'bush_1.glb', 'bench.glb'],
      flowers: ['flower_purple.glb', 'flowers.glb', 'grass.glb', 'torch.glb'],
      sakuraTint: '#f7b2c7',
    },
    storm: {
      trees: ['tree_dead_1.glb', 'tree_dead_2.glb', 'willow_dead_1.glb', 'birch_dead_1.glb'],
      farTrees: ['tree_dead_2.glb', 'birch_dead_1.glb', 'willow_dead_1.glb'],
      bushes: ['rock_1.glb', 'rock_2.glb', 'wood_log.glb'],
      flowers: ['rock_2.glb', 'grass.glb'],
    },
    ruins: {
      trees: ['column.glb', 'column_broken.glb', 'column_broken2.glb', 'arch.glb'],
      farTrees: ['column.glb', 'column_broken.glb', 'birch_dead_1.glb'],
      bushes: ['rock_moss_1.glb', 'rock_moss_2.glb', 'bonfire.glb'],
      flowers: ['torch.glb', 'rock_moss_2.glb', 'grass.glb'],
    },
    gale: {
      trees: ['willow_dead_1.glb', 'birch_dead_1.glb', 'tree_dead_1.glb'],
      farTrees: ['birch_dead_1.glb', 'tree_dead_2.glb'],
      bushes: ['rock_1.glb', 'rock_2.glb', 'wood_log.glb'],
      flowers: ['wheat.glb', 'grass.glb', 'rock_2.glb'],
    },
  };

  // Cohesive atmospheric palettes for all 10 biomes x 3 times of day
  const BIOME_PALETTES = {
    meadow: {
      deck: '#63b043', deckFar: '#8ad463', path: '#d9c093', cliff: '#7a5a3f', lip: '#98dc6c',
      mountainFar: '#7ab0a6', mountainMid: '#5a9464', particle: '#fff6cc', ocean: null,
      dawn: { skyTop: '#5caee4', skyMid: '#a9dcf6', skyHor: '#ffe6c6', fog: '#d4ebf0', fogD: 0.013, sun: '#fff7dc', amb: '#dceeff', dir: '#fff3d6', dirI: 0.92, stars: 0 },
      sunset: { skyTop: '#4e529a', skyMid: '#c27690', skyHor: '#ffb273', fog: '#dca58a', fogD: 0.015, sun: '#ffd89e', amb: '#f6d2dc', dir: '#ffc086', dirI: 0.88, stars: 0.35 },
      night: { skyTop: '#081128', skyMid: '#15254d', skyHor: '#2d4572', fog: '#1b2f58', fogD: 0.017, sun: '#e4eeff', amb: '#5270a6', dir: '#b4d0ff', dirI: 0.62, stars: 1.0 },
    },
    forest: {
      deck: '#3f7a44', deckFar: '#5c9d5e', path: '#8d714f', cliff: '#4b3a2c', lip: '#6cb06a',
      mountainFar: '#46746c', mountainMid: '#315c42', particle: '#e9ffbe', ocean: null,
      dawn: { skyTop: '#4c8e82', skyMid: '#86bfa8', skyHor: '#e2ebc0', fog: '#bbd6bf', fogD: 0.018, sun: '#fff5c8', amb: '#cfe8d8', dir: '#f7f2c8', dirI: 0.86, stars: 0 },
      sunset: { skyTop: '#3c446c', skyMid: '#8a6d7c', skyHor: '#df9d6c', fog: '#9c8678', fogD: 0.02, sun: '#ffd18e', amb: '#d2b4be', dir: '#ffba7a', dirI: 0.82, stars: 0.35 },
      night: { skyTop: '#071222', skyMid: '#12293e', skyHor: '#244658', fog: '#142a3d', fogD: 0.022, sun: '#dcf0ff', amb: '#426a7e', dir: '#9ed2f0', dirI: 0.56, stars: 1.0 },
    },
    desert: {
      deck: '#d9a459', deckFar: '#ecc989', path: '#f0d7a2', cliff: '#9b663a', lip: '#f2cf8d',
      mountainFar: '#cfa279', mountainMid: '#b88254', particle: '#ffe4a8', ocean: null,
      dawn: { skyTop: '#78c5ec', skyMid: '#cbe7f6', skyHor: '#fae4bd', fog: '#efdcb8', fogD: 0.012, sun: '#fff8db', amb: '#fcecd2', dir: '#ffefc8', dirI: 0.9, stars: 0 },
      sunset: { skyTop: '#5e528f', skyMid: '#cb7a70', skyHor: '#ffb870', fog: '#dca17e', fogD: 0.014, sun: '#ffd996', amb: '#f6cbd0', dir: '#ffbf80', dirI: 0.9, stars: 0.32 },
      night: { skyTop: '#0d1632', skyMid: '#1c2b56', skyHor: '#3c4c73', fog: '#243158', fogD: 0.016, sun: '#e8efff', amb: '#546894', dir: '#bfd4ff', dirI: 0.62, stars: 1.0 },
    },
    snow: {
      deck: '#cfe3f4', deckFar: '#ecf6ff', path: '#b4cce2', cliff: '#667e96', lip: '#ffffff',
      mountainFar: '#94b8d4', mountainMid: '#abc9e0', particle: '#ffffff', ocean: null,
      dawn: { skyTop: '#5f98c7', skyMid: '#a1d0ec', skyHor: '#edf8ff', fog: '#d7ecf7', fogD: 0.014, sun: '#ffffff', amb: '#e2f1ff', dir: '#f7fcff', dirI: 0.86, stars: 0 },
      sunset: { skyTop: '#485b8e', skyMid: '#9d8cb8', skyHor: '#f8d2cc', fog: '#d7c4d0', fogD: 0.015, sun: '#ffe3d6', amb: '#e6d8e8', dir: '#ffdad0', dirI: 0.84, stars: 0.32 },
      night: { skyTop: '#0a162e', skyMid: '#1a3254', skyHor: '#3e5e87', fog: '#1e365c', fogD: 0.016, sun: '#ebf5ff', amb: '#6485ad', dir: '#cce4ff', dirI: 0.68, stars: 1.0 },
    },
    autumn: {
      deck: '#c9763c', deckFar: '#e59d60', path: '#e8bc84', cliff: '#6b3e26', lip: '#eda86c',
      mountainFar: '#aa7e6c', mountainMid: '#945d42', particle: '#f28b38', ocean: null,
      dawn: { skyTop: '#7cbce3', skyMid: '#c6e2f2', skyHor: '#ffe2be', fog: '#edd5b8', fogD: 0.014, sun: '#fff0c4', amb: '#ffe8d2', dir: '#ffe9be', dirI: 0.9, stars: 0 },
      sunset: { skyTop: '#563c6e', skyMid: '#b5615c', skyHor: '#f5a55e', fog: '#c78a6a', fogD: 0.016, sun: '#ffd086', amb: '#e6b8b0', dir: '#ffb06c', dirI: 0.88, stars: 0.32 },
      night: { skyTop: '#12152e', skyMid: '#26244a', skyHor: '#4f3e5c', fog: '#2a2748', fogD: 0.018, sun: '#ffead2', amb: '#5c527a', dir: '#ffd4b8', dirI: 0.6, stars: 1.0 },
    },
    coast: {
      deck: '#dcc289', deckFar: '#efe0b5', path: '#f4e6ca', cliff: '#9b815b', lip: '#f5e4bc',
      mountainFar: '#5ea7c2', mountainMid: '#4c92a6', particle: '#e8faff', ocean: '#2a8fb8',
      dawn: { skyTop: '#4aa8e0', skyMid: '#98d6f5', skyHor: '#ffead4', fog: '#cae8f5', fogD: 0.011, sun: '#fff8db', amb: '#daf2ff', dir: '#fff4d4', dirI: 0.88, stars: 0 },
      sunset: { skyTop: '#4a5c9a', skyMid: '#bc7f96', skyHor: '#ffb885', fog: '#d7a99a', fogD: 0.013, sun: '#ffd79e', amb: '#efd0dc', dir: '#ffc594', dirI: 0.88, stars: 0.3 },
      night: { skyTop: '#07142b', skyMid: '#132d52', skyHor: '#2a5178', fog: '#143054', fogD: 0.015, sun: '#e8f4ff', amb: '#4c729c', dir: '#b4d8ff', dirI: 0.64, stars: 1.0 },
    },
    asia: {
      deck: '#7fa168', deckFar: '#a8c48d', path: '#dfd5c2', cliff: '#5b564a', lip: '#b6d09c',
      mountainFar: '#8fa0b8', mountainMid: '#688276', particle: '#ffd1df', ocean: null,
      dawn: { skyTop: '#7cbde6', skyMid: '#c6dbf5', skyHor: '#ffe5e4', fog: '#e8dce6', fogD: 0.014, sun: '#fff6ea', amb: '#f6e8f0', dir: '#fff0e6', dirI: 0.88, stars: 0 },
      sunset: { skyTop: '#564d88', skyMid: '#b57b98', skyHor: '#ffbca8', fog: '#d4aab2', fogD: 0.016, sun: '#ffd7bc', amb: '#ecd0dc', dir: '#ffc4b0', dirI: 0.84, stars: 0.34 },
      night: { skyTop: '#0c1328', skyMid: '#1e284d', skyHor: '#3c4068', fog: '#202648', fogD: 0.018, sun: '#f2e8f5', amb: '#5c5884', dir: '#e0c8e8', dirI: 0.62, stars: 1.0 },
    },
    storm: {
      deck: '#455464', deckFar: '#627485', path: '#6a7886', cliff: '#2a333e', lip: '#76899a',
      mountainFar: '#313d4c', mountainMid: '#232c38', particle: '#b8d4f0', ocean: null,
      dawn: { skyTop: '#1b2433', skyMid: '#314054', skyHor: '#65778c', fog: '#3a4a5e', fogD: 0.02, sun: '#c4d8ed', amb: '#687b92', dir: '#b0cae8', dirI: 0.64, stars: 0 },
      sunset: { skyTop: '#1e1c30', skyMid: '#433852', skyHor: '#8c686e', fog: '#483f54', fogD: 0.022, sun: '#d4b4a8', amb: '#72627a', dir: '#cfaea6', dirI: 0.58, stars: 0.1 },
      night: { skyTop: '#060a14', skyMid: '#0e1626', skyHor: '#1e2b42', fog: '#10192b', fogD: 0.024, sun: '#9cb8d8', amb: '#344864', dir: '#7c9ec4', dirI: 0.45, stars: 0.35 },
    },
    ruins: {
      deck: '#55615c', deckFar: '#72807a', path: '#858882', cliff: '#383d3b', lip: '#8a968f',
      mountainFar: '#5a6670', mountainMid: '#424d54', particle: '#d2d8de', ocean: null,
      dawn: { skyTop: '#566270', skyMid: '#7d8a98', skyHor: '#bfc6cc', fog: '#9aa4ae', fogD: 0.021, sun: '#e8eef2', amb: '#a8b2bc', dir: '#e4eaf0', dirI: 0.72, stars: 0 },
      sunset: { skyTop: '#3e3d52', skyMid: '#75666e', skyHor: '#c2a08c', fog: '#8a7a7a', fogD: 0.022, sun: '#f0cdb0', amb: '#a49090', dir: '#e6c2a6', dirI: 0.7, stars: 0.2 },
      night: { skyTop: '#0d121c', skyMid: '#1c2433', skyHor: '#333d4f', fog: '#1f2836', fogD: 0.023, sun: '#ccd8e6', amb: '#48566a', dir: '#a8bad0', dirI: 0.48, stars: 0.85 },
    },
    gale: {
      deck: '#5c4e43', deckFar: '#7b6859', path: '#8a735e', cliff: '#3a2e26', lip: '#947c66',
      mountainFar: '#5d4745', mountainMid: '#453536', particle: '#d9ae8a', ocean: null,
      dawn: { skyTop: '#292c38', skyMid: '#52444d', skyHor: '#b3755a', fog: '#6c5450', fogD: 0.018, sun: '#f2c49c', amb: '#987c76', dir: '#f0bc94', dirI: 0.78, stars: 0 },
      sunset: { skyTop: '#241a2e', skyMid: '#643440', skyHor: '#d6744c', fog: '#7e4846', fogD: 0.019, sun: '#ffba7c', amb: '#a86c68', dir: '#ffad70', dirI: 0.8, stars: 0.15 },
      night: { skyTop: '#0b0c18', skyMid: '#1c1b2c', skyHor: '#3d303c', fog: '#201c2c', fogD: 0.02, sun: '#d4c4c0', amb: '#463b4d', dir: '#bda8a6', dirI: 0.46, stars: 0.7 },
    },
  };

  // Target dimensions (in Three.js world units) for normalizing real downloaded GLB models
  function getTargetSpec(file, kind) {
    if (file === 'column_broken2.glb' || file === 'column_broken.glb') return { s: 2.3, byMax: true };
    if (file === 'column.glb') return { s: 3.1, byMax: false };
    if (file === 'arch.glb') return { s: 3.6, byMax: false };
    if (file.startsWith('bamboo')) return { s: 3.5, byMax: false };
    if (file.startsWith('tree_palm')) return { s: 4.2, byMax: false };
    if (file.startsWith('tree_pine')) return { s: 4.2, byMax: false };
    if (file.startsWith('tree_willow') || file.startsWith('willow_')) return { s: 3.5, byMax: false };
    if (file.startsWith('tree_dead') || file.startsWith('birch_dead')) return { s: 3.2, byMax: false };
    if (file.startsWith('tree_') || file.startsWith('birch_') || file.startsWith('common_') || file.startsWith('pine_')) return { s: 3.7, byMax: false };
    if (file === 'cactus_flower.glb') return { s: 1.25, byMax: true };
    if (file.startsWith('cactus')) return { s: 1.7, byMax: false };
    if (file === 'bonfire.glb') return { s: 1.15, byMax: true };
    if (file === 'torch.glb') return { s: 1.25, byMax: false };
    if (file === 'bench.glb') return { s: 1.15, byMax: true };
    if (file === 'tent.glb') return { s: 2.4, byMax: true };
    if (file.startsWith('bush')) return { s: 1.05, byMax: true };
    if (file.startsWith('wood_log')) return { s: 1.45, byMax: true };
    if (file.startsWith('rock_')) return { s: 0.95, byMax: true };
    if (file.startsWith('flower') || file === 'mushroom_red.glb') return { s: 0.52, byMax: true };
    if (file === 'grass.glb' || file === 'wheat.glb') return { s: 0.58, byMax: true };
    if (kind === 'farTree') return { s: 4.2, byMax: false };
    return { s: 1.2, byMax: true };
  }

  function makeDeckTexture(palette) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, palette.deckFar);
    grad.addColorStop(0.52, palette.deck);
    grad.addColorStop(0.55, palette.path);
    grad.addColorStop(0.84, palette.path);
    grad.addColorStop(0.87, palette.deck);
    grad.addColorStop(1, palette.lip);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 360; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      g.fillRect((i * 73) % 256, (i * 137) % 256, 2 + (i % 4), 2);
    }
    // Crisp Sonic-inspired perspective path lines & alternating edge curb trim
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fillRect(0, 140, 256, 4);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(0, 214, 256, 4);
    g.fillStyle = 'rgba(255,255,255,0.11)';
    g.fillRect(0, 0, 5, 256);
    g.fillStyle = 'rgba(255,255,255,0.19)';
    g.fillRect(0, 244, 128, 12);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(128, 244, 128, 12);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function makeCliffTexture(palette) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, palette.lip);
    grad.addColorStop(0.06, palette.cliff);
    grad.addColorStop(0.5, mixHex(palette.cliff, '#1b1d22', 0.25).getStyle());
    grad.addColorStop(1, mixHex(palette.cliff, '#0e1116', 0.5).getStyle());
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    for (let y = 18; y < 256; y += 30) {
      g.fillStyle = y % 60 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.075)';
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin((x / 256) * Math.PI * 2 + y * 0.1) * 4.5);
      g.lineTo(256, y + 13); g.lineTo(0, y + 13); g.closePath(); g.fill();
    }
    const sh = g.createLinearGradient(0, 12, 0, 44);
    sh.addColorStop(0, 'rgba(0,0,0,0.32)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(0, 12, 256, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function makeGlowTexture(innerRgba, outerRgba) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    r.addColorStop(0, innerRgba); r.addColorStop(0.45, outerRgba); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeSoftDotTexture() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.65)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeMistBankTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    for (const [bx, by, br] of [[75, 68, 68], [130, 58, 72], [185, 70, 62], [120, 78, 60]]) {
      const grad = g.createRadialGradient(bx, by, 4, bx, by, br);
      grad.addColorStop(0, 'rgba(255,255,255,0.44)'); grad.addColorStop(0.6, 'rgba(235,244,250,0.18)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(10,18,24,0.48)'); grad.addColorStop(0.65, 'rgba(10,18,24,0.2)'); grad.addColorStop(1, 'rgba(10,18,24,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeRippleTexture() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(220,242,255,0.85)'; g.lineWidth = 3;
    g.beginPath(); g.arc(32, 32, 22, 0, Math.PI * 2); g.stroke();
    return new THREE.CanvasTexture(c);
  }

  // Smooth rolling layered mountain ridge (serene organic silhouette — NO sharp spiky pyramids!)
  function makeRollingRidge(width, baseH, ampA, ampB, phase, colorHex) {
    const segs = 72;
    const geo = new THREE.PlaneGeometry(width, 22, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i <= segs; i++) {
      const x = pos.getX(i);
      const h = baseH + Math.sin(x * 0.14 + phase) * ampA + Math.sin(x * 0.31 + phase * 1.9) * ampB + Math.cos(x * 0.08 + phase * 0.7) * (ampA * 0.6);
      pos.setY(i, h); // top edge
      pos.setY(i + segs + 1, -18); // deep bottom so never floats
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.96, metalness: 0.0 });
    return new THREE.Mesh(geo, mat);
  }

  function createWorldThreeRenderer(canvas, opts) {
    if (typeof THREE === 'undefined' || !canvas) return null;
    const {
      worldWidth,
      getBlockHeightAt,
      getSlopeAngleDeg,
      playerAssets,
      critterAssets,
      signAsset,
      onLightning,
    } = opts;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    } catch (_) {
      return null;
    }

    let vw = Math.max(1, window.innerWidth);
    let vh = Math.max(1, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2('#d4ebf0', 0.013);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(40, vw / vh, 0.5, 220);
    camera.position.set(2.2, 1.3, 16.5);

    // Bright, warm, velvety lighting — makes Quaternius matte PBR GLBs pop naturally!
    const hemiLight = new THREE.HemisphereLight('#eef7ff', '#7d926c', 1.15);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight('#fff5de', 1.05);
    dirLight.position.set(14, 22, 16);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight('#cfe4ff', 0.42);
    rimLight.position.set(-14, 10, -10);
    scene.add(rimLight);
    const frontFillLight = new THREE.DirectionalLight('#fff4e8', 0.35);
    frontFillLight.position.set(0, 6, 18);
    scene.add(frontFillLight);
    const lightningLight = new THREE.DirectionalLight('#d8ebff', 0);
    lightningLight.position.set(0, 24, 6);
    scene.add(lightningLight);

    // ================ GLTF MODEL CACHE & LOADER ================
    const gltfLoader = typeof THREE.GLTFLoader === 'function' ? new THREE.GLTFLoader() : null;
    const rawTemplates = new Map(); // filename -> Promise<THREE.Group | null>
    let pendingLoads = 0;

    function loadTemplate(filename) {
      if (!gltfLoader || !filename) return Promise.resolve(null);
      if (rawTemplates.has(filename)) return rawTemplates.get(filename);
      pendingLoads++;
      const p = new Promise((resolve) => {
        gltfLoader.load(
          MODEL_DIR + filename,
          (gltf) => {
            pendingLoads = Math.max(0, pendingLoads - 1);
            const root = gltf.scene || gltf.scenes[0];
            if (root) {
              root.updateMatrixWorld(true);
              const box = new THREE.Box3().setFromObject(root);
              const size = new THREE.Vector3();
              const center = new THREE.Vector3();
              box.getSize(size);
              box.getCenter(center);
              // Store normalized geometry info directly on root
              root.userData.normSize = size;
              root.userData.normCenter = center;
              root.userData.normMinY = box.min.y;
            }
            resolve(root || null);
          },
          undefined,
          () => {
            pendingLoads = Math.max(0, pendingLoads - 1);
            resolve(null);
          }
        );
      });
      rawTemplates.set(filename, p);
      return p;
    }

    // Clone a loaded GLB, normalize by height or max dimension, soften PBR roughness/metalness, and place bottom at y = 0.00!
    function instantiateModel(template, spec, opts2 = {}) {
      if (!template) return null;
      const clone = template.clone(true);
      const size = template.userData.normSize;
      const center = template.userData.normCenter;
      const minY = template.userData.normMinY;
      const targetS = typeof spec === 'number' ? spec : spec.s;
      const byMax = typeof spec === 'object' && Boolean(spec.byMax);
      const denom = byMax
        ? Math.max(0.01, size.x, size.y, size.z)
        : Math.max(0.01, size.y);
      const scale = targetS / denom;
      const wrap = new THREE.Group();
      clone.scale.setScalar(scale);
      clone.position.set(-center.x * scale, -minY * scale, -center.z * scale);

      const tintColor = opts2.sakuraTint ? hex(opts2.sakuraTint) : null;
      clone.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (opts2.overrideMat) {
          child.material = opts2.overrideMat;
          return;
        }
        const mat = child.material.clone();
        // Fix Quaternius glossy/dark PBR defaults -> soft serene matte low-poly look!
        if ('roughness' in mat) mat.roughness = 0.9;
        if ('metalness' in mat) mat.metalness = 0.0;
        if (mat.color) {
          const n = (child.name + ' ' + (mat.name || '')).toLowerCase();
          if (tintColor && (n.includes('leaf') || n.includes('leaves') || n.includes('foliage') || n.includes('green') || mat.color.g > mat.color.r * 1.08)) {
            mat.color.copy(tintColor);
          } else {
            // Gently lift ultra-dark diffuse albedo so leaves/palms/snow/ruins never look pitch black
            mat.color.lerp(new THREE.Color('#ffffff'), opts2.liftAlbedo !== undefined ? opts2.liftAlbedo : 0.22);
          }
        }
        child.material = mat;
      });
      wrap.add(clone);
      return wrap;
    }

    // Shared soft matte cloud material (updated dynamically per time/weather!)
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1.0, metalness: 0.0, transparent: true, opacity: 0.95 });

    // Preload ONLY self-contained Quaternius CC0 GLBs (ZERO missing external Textures/colormap.png errors!)
    const sharedModels = {};
    ['cloud_1.glb', 'cloud_2.glb', 'star.glb', 'sign_right.glb', 'rock_platform.glb', 'bee.glb', 'frog.glb'].forEach((f) => {
      loadTemplate(f).then((tpl) => {
        if (!tpl) return;
        sharedModels[f] = tpl;
        if (f === 'cloud_1.glb' || f === 'cloud_2.glb') refreshCloudModels();
      });
    });

    // ================ SKY, STARS, SUN/MOON, OCEAN, RIDGES ================
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uTop: { value: hex('#5caee4') }, uMid: { value: hex('#a9dcf6') }, uHor: { value: hex('#ffe6c6') } },
      vertexShader: `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; varying vec3 vWorldPos; void main() { float h = normalize(vWorldPos).y; float t1 = smoothstep(-0.18, 0.16, h); float t2 = smoothstep(0.14, 0.62, h); vec3 col = mix(uHor, uMid, t1); col = mix(col, uTop, t2); gl_FragColor = vec4(col, 1.0); }`,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(130, 24, 16), skyMat);
    scene.add(skyDome);

    const softDotTex = makeSoftDotTexture();
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = (i * 2.39996) % (Math.PI * 2);
      const ph = Math.acos(0.12 + ((i * 73) % 100) * 0.0085);
      const r = 98;
      starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      starPos[i * 3 + 1] = Math.cos(ph) * r;
      starPos[i * 3 + 2] = -Math.abs(Math.sin(ph) * Math.sin(th)) * r - 12;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', map: softDotTex, size: 1.1, transparent: true, opacity: 0, fog: false, depthWrite: false, alphaTest: 0.02 });
    const skyStars = new THREE.Points(starGeo, starMat);
    scene.add(skyStars);

    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 24, 18),
      new THREE.MeshBasicMaterial({ color: '#fff7dc', fog: false, toneMapped: false })
    );
    sunOrb.position.set(16, 11.4, -64);
    scene.add(sunOrb);
    const sunHaloMat = new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,248,214,0.88)', 'rgba(255,216,144,0.32)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    });
    const sunHalo = new THREE.Sprite(sunHaloMat);
    sunHalo.scale.set(16, 16, 1);
    sunOrb.add(sunHalo);

    // Coastal animated ocean
    const oceanGeo = new THREE.PlaneGeometry(140, 28, 36, 6);
    oceanGeo.rotateX(-Math.PI * 0.5);
    const oceanMat = new THREE.MeshStandardMaterial({ color: '#2a8fb8', roughness: 0.25, metalness: 0.22, transparent: true, opacity: 0.88 });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(0, -1.85, -18);
    oceanMesh.visible = false;
    scene.add(oceanMesh);

    // Smooth rolling layered mountain ridges (replaces spiky cones!)
    const ridgeFar = makeRollingRidge(130, 5.2, 2.3, 1.1, 0.4, '#7ab0a6');
    ridgeFar.position.set(0, 0, -34);
    const ridgeMid = makeRollingRidge(130, 2.6, 1.65, 0.78, 2.1, '#5a9464');
    ridgeMid.position.set(0, 0, -21);
    scene.add(ridgeFar, ridgeMid);

    // Real 3D GLB Cloud Group
    const cloudsGroup = new THREE.Group();
    const cloudSlots = [];
    for (let i = 0; i < 9; i++) {
      const cg = new THREE.Group();
      const baseZ = -22 - (i % 3) * 8;
      const baseY = 6.2 + (i % 4) * 1.65;
      cg.position.set(-28 + i * 7.2, baseY, baseZ);
      cloudSlots.push({ group: cg, baseY, baseZ, speed: 0.35 + (i % 4) * 0.16, span: 68, file: i % 2 === 0 ? 'cloud_1.glb' : 'cloud_2.glb', built: false, scale: 1.85 + (i % 3) * 0.5 });
      cloudsGroup.add(cg);
    }
    scene.add(cloudsGroup);

    function refreshCloudModels() {
      for (const slot of cloudSlots) {
        if (slot.built) continue;
        const tpl = sharedModels[slot.file];
        if (!tpl) continue;
        const inst = instantiateModel(tpl, { s: slot.scale, byMax: false }, { overrideMat: cloudMat });
        if (inst) {
          slot.group.add(inst);
          slot.built = true;
        }
      }
    }

    // Ambient Sky Birds
    const birdsGroup = new THREE.Group();
    const birdSlots = [];
    const birdMat = new THREE.MeshBasicMaterial({ color: '#2b3a4a', side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.08), birdMat); wL.position.x = -0.2;
      const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.08), birdMat); wR.position.x = 0.2;
      bg.add(wL, wR);
      birdsGroup.add(bg);
      birdSlots.push({ g: bg, wL, wR, speed: 1.4 + (i % 3) * 0.45, phase: i * 1.7 });
    }
    scene.add(birdsGroup);

    // ================ SCULPTED 3D RIBBON TERRAIN ================
    const deckGeo = new THREE.BufferGeometry();
    const deckVertCount = (TRACK_SEGMENTS + 1) * 2;
    const deckPositions = new Float32Array(deckVertCount * 3);
    const deckUVs = new Float32Array(deckVertCount * 2);
    const deckIndices = [];
    for (let i = 0; i < TRACK_SEGMENTS; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      deckIndices.push(a, b, c, b, d, c);
    }
    deckGeo.setAttribute('position', new THREE.BufferAttribute(deckPositions, 3));
    deckGeo.setAttribute('uv', new THREE.BufferAttribute(deckUVs, 2));
    deckGeo.setIndex(deckIndices);
    const deckMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02 });
    scene.add(new THREE.Mesh(deckGeo, deckMat));

    const cliffGeo = new THREE.BufferGeometry();
    const cliffPositions = new Float32Array(deckVertCount * 3);
    const cliffUVs = new Float32Array(deckVertCount * 2);
    cliffGeo.setAttribute('position', new THREE.BufferAttribute(cliffPositions, 3));
    cliffGeo.setAttribute('uv', new THREE.BufferAttribute(cliffUVs, 2));
    cliffGeo.setIndex(deckIndices);
    const cliffMat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0.02 });
    scene.add(new THREE.Mesh(cliffGeo, cliffMat));

    const deckTexCache = {};
    const cliffTexCache = {};
    let activeTexBiome = null;
    function ensureBiomeTextures(biome) {
      if (activeTexBiome === biome) return;
      activeTexBiome = biome;
      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      if (!deckTexCache[biome]) deckTexCache[biome] = makeDeckTexture(pal);
      if (!cliffTexCache[biome]) cliffTexCache[biome] = makeCliffTexture(pal);
      deckMat.map = deckTexCache[biome]; deckMat.needsUpdate = true;
      cliffMat.map = cliffTexCache[biome]; cliffMat.needsUpdate = true;
      ridgeFar.material.color.set(pal.mountainFar);
      ridgeMid.material.color.set(pal.mountainMid);
      oceanMesh.visible = Boolean(pal.ocean);
      if (pal.ocean) oceanMat.color.set(pal.ocean);
    }

    // Crisp sprite loader for HD-2D player / NPC / fallback sign
    const texLoader = new THREE.TextureLoader();
    const spriteTexCache = {};
    function getSpriteTex(src) {
      if (!src) return null;
      if (!spriteTexCache[src]) {
        const t = texLoader.load(src);
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.anisotropy = 4;
        spriteTexCache[src] = t;
      }
      return spriteTexCache[src];
    }

    const shadowTex = makeShadowTexture();
    const shadowMatShared = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.68 });

    // Dynamic entity groups
    const propsGroup = new THREE.Group();
    const ledgesGroup = new THREE.Group();
    const thornsGroup = new THREE.Group();
    const signsGroup = new THREE.Group();
    const npcsGroup = new THREE.Group();
    const starsGroup = new THREE.Group();
    const crittersGroup = new THREE.Group();
    scene.add(propsGroup, ledgesGroup, thornsGroup, signsGroup, npcsGroup, starsGroup, crittersGroup);

    let builtPropsBiome = null;
    let builtPropsToken = 0;
    let builtPropEntries = []; // { obj, x, z, phase }

    function rebuildBiomeProps(biome, midProps, farTrees) {
      while (propsGroup.children.length) propsGroup.remove(propsGroup.children[0]);
      builtPropEntries = [];
      builtPropsBiome = biome;
      const token = ++builtPropsToken;
      const cfg = BIOME_MODELS[biome] || BIOME_MODELS.meadow;
      const allFiles = new Set([...cfg.trees, ...cfg.farTrees, ...cfg.bushes, ...cfg.flowers]);
      const loadedMap = {};

      // Kick off parallel GLB loads for this biome
      Promise.all(
        [...allFiles].map((f) => loadTemplate(f).then((tpl) => { loadedMap[f] = tpl; }))
      ).then(() => {
        if (token !== builtPropsToken) return; // stale biome switch
        const pick = (arr, i) => arr[i % arr.length];
        const addProp = (file, kind, x, z, phase, scaleMult = 1.0, rotY = 0) => {
          const tpl = loadedMap[file];
          if (!tpl) return;
          const isSakura = Boolean(cfg.sakuraTint && (file.startsWith('tree_birch') || file.startsWith('tree_willow')));
          const baseSpec = getTargetSpec(file, kind);
          const spec = { s: baseSpec.s * scaleMult, byMax: baseSpec.byMax };
          const obj = instantiateModel(tpl, spec, {
            sakuraTint: isSakura ? cfg.sakuraTint : null,
            liftAlbedo: biome === 'snow' ? 0.32 : biome === 'ruins' ? 0.28 : 0.24,
          });
          if (!obj) return;
          obj.rotation.y = rotY;
          propsGroup.add(obj);
          builtPropEntries.push({ obj, x, z, phase });
        };

        // Primary midProps anchored cleanly on the rear track shoulder (z inside [-1.65, -0.85])
        for (let i = 0; i < midProps.length; i++) {
          const p = midProps[i];
          const k = p.kind || 'tree';
          if (k === 'flower') {
            addProp(pick(cfg.flowers, i), 'flower', p.x, -0.92 - (i % 2) * 0.25, i * 1.13, 0.95 + (i % 3) * 0.1, i * 1.2);
          } else if (k === 'bush') {
            addProp(pick(cfg.bushes, i), 'bush', p.x, -1.05 - (i % 2) * 0.28, i * 1.07, 0.92 + (i % 3) * 0.12, i * 0.9);
          } else {
            addProp(pick(cfg.trees, i), 'tree', p.x, -1.25 - (i % 2) * 0.35, i * 0.95, 0.9 + (i % 3) * 0.11, i * 0.7);
          }
        }
        // Back Z-lane depth trees strictly inside TRACK_BACK_Z (-2.25)
        for (let i = 0; i < farTrees.length; i++) {
          const ft = farTrees[i];
          addProp(pick(cfg.farTrees, i), 'farTree', ft.x, -1.85 - (i % 2) * 0.22, i * 0.87, 1.02 + (i % 2) * 0.12, i * 1.5);
        }
        // Grounded small accent flora tucked along the rear track shoulder
        for (let i = 0; i < 14; i++) {
          const x = (i / 14) * worldWidth + 85;
          const file = i % 3 === 0 ? pick(cfg.bushes, i) : pick(cfg.flowers, i);
          addProp(file, i % 3 === 0 ? 'bush' : 'flower', x, -0.88 - (i % 3) * 0.22, i * 1.4, 0.85, i * 1.1);
        }
      });
    }

    // ================ PLAYABLE CHARACTER (EXACT GROUNDING, ZERO SINKING!) ================
    const playerShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.65), shadowMatShared.clone());
    playerShadow.rotation.order = 'ZYX';
    playerShadow.rotation.x = -Math.PI * 0.5;
    scene.add(playerShadow);

    const playerMat = new THREE.MeshBasicMaterial({ map: getSpriteTex(playerAssets.idle), transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
    const playerMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.8), playerMat);
    // EXACT half-height (player-*.png have 0px bottom padding!) -> feet at local y = 0.00!
    playerMesh.position.y = 1.9;
    playerMesh.renderOrder = 3;

    // Coplanar non-clipping halo strictly behind player sprite (NEVER intersects diagonally!)
    const moodHaloMat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture('rgba(255,244,194,0.34)', 'rgba(255,220,160,0.0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const moodHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), moodHaloMat);
    moodHalo.position.set(0, 1.15, -0.05);
    moodHalo.renderOrder = 2;

    const playerPivot = new THREE.Group();
    playerPivot.add(moodHalo, playerMesh);
    scene.add(playerPivot);

    // ================ POOLS: LEDGES, THORNS, SIGNS, NPCS, STARS, CRITTERS ================
    const ledgePool = [];
    const thornPool = [];
    const signPool = [];
    const npcPool = [];
    const starPool = [];
    const critterPool = [];

    function ensureLedgeMesh(i, biome) {
      if (!ledgePool[i]) {
        const g = new THREE.Group();
        // Sleek 0.26u floating platform whose EXACT local top surface sits at y = 0.00!
        const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1.15), new THREE.MeshStandardMaterial({ color: '#6b5c4a', roughness: 0.9 }));
        body.position.y = -0.16;
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.08, 1.22), new THREE.MeshStandardMaterial({ color: '#8fd455', roughness: 0.85 }));
        top.position.y = -0.04;
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.8), shadowMatShared);
        sh.rotation.x = -Math.PI * 0.5;
        g.add(body, top);
        g.userData = { body, top, sh };
        ledgesGroup.add(g);
        ledgesGroup.add(sh);
        ledgePool[i] = g;
      }
      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      ledgePool[i].userData.body.material.color.set(pal.cliff);
      ledgePool[i].userData.top.material.color.set(pal.lip);
      return ledgePool[i];
    }

    function ensureThornMesh(i) {
      if (!thornPool[i]) {
        const g = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: '#4f353b', roughness: 0.82 });
        for (let s = 0; s < 5; s++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.58 + (s % 2) * 0.2, 5), mat);
          spike.position.set((s - 2) * 0.21, 0.25, (s % 2 - 0.5) * 0.16);
          spike.rotation.z = (s - 2) * -0.16;
          g.add(spike);
        }
        thornsGroup.add(g);
        thornPool[i] = g;
      }
      return thornPool[i];
    }

    function ensureSignMesh(i) {
      if (!signPool[i]) {
        const g = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ map: getSpriteTex(signAsset), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
        const sprite = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mat);
        sprite.position.y = 0.75; // exact bottom edge at y = 0!
        sprite.renderOrder = 2;
        // Coplanar quad behind sprite — ZERO diagonal clipping triangle!
        const glow = new THREE.Mesh(
          new THREE.PlaneGeometry(2.2, 2.2),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture('rgba(255,244,186,0.68)', 'rgba(255,220,120,0.0)'),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
        );
        glow.position.set(0, 1.05, -0.05);
        glow.renderOrder = 1;
        glow.visible = false;
        g.add(glow, sprite);
        g.userData = { glow, modelAdded: false, sprite };
        signsGroup.add(g);
        signPool[i] = g;
      }
      // Upgrade to real GLB signpost once loaded!
      const s = signPool[i];
      if (!s.userData.modelAdded && sharedModels['sign_right.glb']) {
        const inst = instantiateModel(sharedModels['sign_right.glb'], 1.45);
        if (inst) {
          inst.rotation.y = Math.PI * 0.1;
          s.userData.sprite.visible = false;
          s.add(inst);
          s.userData.modelAdded = true;
        }
      }
      return s;
    }

    function ensureNpcMesh(i) {
      if (!npcPool[i]) {
        const g = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ map: getSpriteTex(playerAssets.idle), transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, color: '#e6f5ec' });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 3.36), mat);
        mesh.position.y = 1.68; // exact half-height grounding!
        mesh.renderOrder = 3;
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(2.5, 2.5),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture('rgba(190,235,255,0.4)', 'rgba(170,220,255,0.0)'),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
        );
        halo.position.set(0, 1.0, -0.05);
        halo.renderOrder = 2;
        g.add(halo, mesh);
        npcPool[i] = g;
      }
      return npcPool[i];
    }

    function ensureStarMesh(i) {
      if (!starPool[i]) {
        const g = new THREE.Group();
        const fallback = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.38, 0),
          new THREE.MeshStandardMaterial({ color: '#ffe57f', emissive: '#ffbf3b', emissiveIntensity: 0.65, roughness: 0.25 })
        );
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(1.75, 1.75),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture('rgba(255,244,170,0.82)', 'rgba(255,204,80,0.0)'),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
        );
        halo.position.z = -0.05;
        g.add(halo, fallback);
        g.userData = { spinner: fallback, modelAdded: false };
        starsGroup.add(g);
        starPool[i] = g;
      }
      const st = starPool[i];
      if (!st.userData.modelAdded && sharedModels['star.glb']) {
        const inst = instantiateModel(sharedModels['star.glb'], 0.85);
        if (inst) {
          inst.traverse((c) => {
            if (c.isMesh && c.material) {
              c.material = c.material.clone();
              c.material.color.set('#ffe57f');
              if (c.material.emissive) { c.material.emissive.set('#ffbf3b'); c.material.emissiveIntensity = 0.55; }
            }
          });
          // Center star vertically for clean rotation
          inst.position.y = -0.42;
          const wrap = new THREE.Group();
          wrap.add(inst);
          st.remove(st.userData.spinner);
          st.add(wrap);
          st.userData.spinner = wrap;
          st.userData.modelAdded = true;
        }
      }
      return st;
    }

    function ensureCritterMesh(i, src) {
      if (!critterPool[i]) {
        const mat = new THREE.MeshBasicMaterial({ map: getSpriteTex(src), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), mat);
        crittersGroup.add(m);
        critterPool[i] = m;
      }
      const tex = getSpriteTex(src);
      if (critterPool[i].material.map !== tex) critterPool[i].material.map = tex;
      return critterPool[i];
    }

    // ================ 3D WEATHER SYSTEMS ================
    const rainCount = 460;
    const rainPos = new Float32Array(rainCount * 6);
    const rainData = [];
    for (let i = 0; i < rainCount; i++) {
      rainData.push({ x: (Math.random() - 0.5) * 42, y: Math.random() * 18 - 2, z: -9 + Math.random() * 12, sp: 16 + Math.random() * 9 });
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: '#cce4fa', transparent: true, opacity: 0.58, depthWrite: false });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    scene.add(rainLines);

    const rippleTex = makeRippleTexture();
    const ripples = [];
    const ripplesGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ map: rippleTex, transparent: true, opacity: 0, depthWrite: false }));
      rm.rotation.x = -Math.PI * 0.5;
      ripplesGroup.add(rm);
      ripples.push({ mesh: rm, x: (Math.random() - 0.5) * 22, z: -1.4 + Math.random() * 2.0, t: Math.random() });
    }
    scene.add(ripplesGroup);

    const windGroup = new THREE.Group();
    const windRibbons = [];
    const windRibbonTex = makeGlowTexture('rgba(255,255,255,0.9)', 'rgba(235,248,255,0.0)');
    for (let i = 0; i < 14; i++) {
      const wg = new THREE.Mesh(new THREE.PlaneGeometry(5.6 + (i % 4) * 2.0, 0.14 + (i % 3) * 0.05), new THREE.MeshBasicMaterial({ map: windRibbonTex, transparent: true, opacity: 0.66, depthWrite: false, side: THREE.DoubleSide }));
      wg.position.set(-22 + i * 3.1, 0.8 + (i % 5) * 1.3, -2.5 + (i % 4) * 1.0);
      windGroup.add(wg);
      windRibbons.push({ mesh: wg, sp: 11 + (i % 5) * 2.8, phase: i * 0.9 });
    }
    windGroup.visible = false;
    scene.add(windGroup);

    const mistGroup = new THREE.Group();
    const mistTex = makeMistBankTexture();
    const mistPlanes = [];
    for (let i = 0; i < 12; i++) {
      const mm = new THREE.Mesh(new THREE.PlaneGeometry(14 + (i % 3) * 4, 5.2 + (i % 2) * 1.4), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.44, depthWrite: false }));
      mm.position.set(-24 + i * 4.6, 0.4 + (i % 3) * 1.0, -4.5 - (i % 3) * 4.2);
      mistGroup.add(mm);
      mistPlanes.push({ mesh: mm, sp: 0.55 + (i % 4) * 0.18 });
    }
    mistGroup.visible = false;
    scene.add(mistGroup);

    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    const moteVel = [];
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 30;
      motePos[i * 3 + 1] = -0.5 + Math.random() * 10;
      motePos[i * 3 + 2] = -6 + Math.random() * 8;
      moteVel.push({ sp: 0.5 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2 });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({ color: '#fff6cc', map: softDotTex, size: 0.42, transparent: true, opacity: 0.82, depthWrite: false, alphaTest: 0.02 });
    const motesPoints = new THREE.Points(moteGeo, moteMat);
    scene.add(motesPoints);

    let lightningTimer = 0, lightningFlash = 0, lightningCooldown = 3.2;
    const boltMat = new THREE.LineBasicMaterial({ color: '#eef7ff', transparent: true, opacity: 0, depthWrite: false });
    const boltGeo = new THREE.BufferGeometry();
    const boltVerts = new Float32Array(12 * 3);
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltVerts, 3));
    const boltLine = new THREE.Line(boltGeo, boltMat);
    boltLine.visible = false;
    scene.add(boltLine);

    function triggerLightning() {
      let cx = -8 + Math.random() * 16, cy = 12.5;
      const cz = -12 - Math.random() * 8;
      for (let i = 0; i < 12; i++) {
        boltVerts[i * 3] = cx; boltVerts[i * 3 + 1] = cy; boltVerts[i * 3 + 2] = cz;
        cx += (Math.random() - 0.5) * 1.85; cy -= 1.35;
      }
      boltGeo.attributes.position.needsUpdate = true;
      lightningTimer = 0.28; lightningFlash = 1.0; boltLine.visible = true;
      if (typeof onLightning === 'function') onLightning();
    }

    const burstParticles = [];
    const burstGroup = new THREE.Group();
    scene.add(burstGroup);
    function spawnBurst(worldX, worldY, colorHex, count, speed) {
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 }));
        m.position.set(worldX, worldY, 0.2);
        burstGroup.add(m);
        burstParticles.push({ m, vx: Math.cos(ang) * speed * (0.6 + Math.random() * 0.7), vy: Math.sin(ang) * speed * (0.6 + Math.random() * 0.7) + 1.2, life: 0.75 + Math.random() * 0.35, maxLife: 1.0 });
      }
    }

    let veilAlpha = 0, lastBiomeSeen = null;
    const worldToY = (gameHeightPx) => GROUND_Y_BASE + gameHeightPx * PX;

    function updateTerrain(camX, biome) {
      const startX = -TRACK_SPAN_HALF;
      const dxStep = (TRACK_SPAN_HALF * 2) / TRACK_SEGMENTS;
      const uScale = 0.14;
      for (let i = 0; i <= TRACK_SEGMENTS; i++) {
        const lx = startX + i * dxStep;
        const gameX = camX + lx / PX;
        const gy = worldToY(getBlockHeightAt(gameX, biome));
        const u = (gameX * PX) * uScale;
        const vIdx = i * 2;
        // Flat across Z so deck top EXACTLY matches physics height gy at player Z!
        deckPositions[vIdx * 3] = lx; deckPositions[vIdx * 3 + 1] = gy; deckPositions[vIdx * 3 + 2] = TRACK_BACK_Z;
        deckUVs[vIdx * 2] = u; deckUVs[vIdx * 2 + 1] = 0;
        deckPositions[(vIdx + 1) * 3] = lx; deckPositions[(vIdx + 1) * 3 + 1] = gy; deckPositions[(vIdx + 1) * 3 + 2] = TRACK_FRONT_Z;
        deckUVs[(vIdx + 1) * 2] = u; deckUVs[(vIdx + 1) * 2 + 1] = 1;

        cliffPositions[vIdx * 3] = lx; cliffPositions[vIdx * 3 + 1] = gy; cliffPositions[vIdx * 3 + 2] = TRACK_FRONT_Z;
        cliffUVs[vIdx * 2] = u; cliffUVs[vIdx * 2 + 1] = 0;
        cliffPositions[(vIdx + 1) * 3] = lx; cliffPositions[(vIdx + 1) * 3 + 1] = gy - TRACK_CLIFF_DROP; cliffPositions[(vIdx + 1) * 3 + 2] = TRACK_FRONT_Z;
        cliffUVs[(vIdx + 1) * 2] = u; cliffUVs[(vIdx + 1) * 2 + 1] = 1;
      }
      deckGeo.attributes.position.needsUpdate = true; deckGeo.attributes.uv.needsUpdate = true; deckGeo.computeVertexNormals();
      cliffGeo.attributes.position.needsUpdate = true; cliffGeo.attributes.uv.needsUpdate = true; cliffGeo.computeVertexNormals();
    }

    const camState = { x: 2.2, y: 1.5, z: 16.5, lookX: 3.0, lookY: 0.9, tiltRad: 0, initialized: false };

    function resize(w, h) {
      vw = Math.max(1, w || window.innerWidth);
      vh = Math.max(1, h || window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(vw, vh, false);
      const aspect = vw / vh;
      camera.aspect = aspect;
      camera.fov = aspect < 0.85 ? 52 : aspect < 1.2 ? 44 : 40;
      camera.updateProjectionMatrix();
    }

    function render(frame) {
      if (!frame) return;
      const {
        dt = 0.016, elapsed = 0, biome = 'meadow', time = 'dawn', weather = 'clear',
        reducedMotion = false, camX = 0, midProps = [], farTrees = [], ledges = [],
        thorns = [], npcs = [], signposts = [], snails = [], bees = [], frogs = [],
        stars = [], player = {}, activeSignIdx = -1,
      } = frame;

      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      const tPal = pal[time] || pal.dawn;
      ensureBiomeTextures(biome);

      if (lastBiomeSeen !== biome || builtPropsBiome !== biome) {
        rebuildBiomeProps(biome, midProps, farTrees);
        if (lastBiomeSeen && lastBiomeSeen !== biome) veilAlpha = 0.55;
        lastBiomeSeen = biome;
      }

      const isRain = weather === 'rain', isWindy = weather === 'windy', isMist = weather === 'mist', isStorm = weather === 'storm';
      let topC = hex(tPal.skyTop), midC = hex(tPal.skyMid), horC = hex(tPal.skyHor), fogC = hex(tPal.fog);
      let fogD = tPal.fogD, dirI = tPal.dirI, starsOp = tPal.stars;

      if (isRain) {
        topC.lerp(hex('#334456'), 0.42); midC.lerp(hex('#4e6073'), 0.40); horC.lerp(hex('#7e90a0'), 0.38);
        fogC.lerp(hex('#5f7284'), 0.48); fogD *= 1.45; dirI *= 0.68; starsOp *= 0.25;
      } else if (isMist) {
        topC.lerp(hex('#b8c8d4'), 0.45); midC.lerp(hex('#d4e0e8'), 0.55); horC.lerp(hex('#e8f0f4'), 0.62);
        fogC.lerp(hex('#dce6ec'), 0.72); fogD = 0.038; dirI *= 0.78; starsOp *= 0.2;
      } else if (isStorm) {
        topC.lerp(hex('#0d1420'), 0.68); midC.lerp(hex('#1e2a3c'), 0.62); horC.lerp(hex('#3c4d63'), 0.55);
        fogC.lerp(hex('#223044'), 0.62); fogD = 0.025; dirI *= 0.48; starsOp = 0;
      } else if (isWindy) {
        fogD *= 1.12;
      }

      if (lightningTimer > 0) {
        lightningTimer = Math.max(0, lightningTimer - dt);
        lightningFlash = Math.max(0, lightningFlash - dt * 4.5);
        const f = lightningFlash;
        topC.lerp(hex('#d4e8ff'), f * 0.45); midC.lerp(hex('#e0efff'), f * 0.5); horC.lerp(hex('#eef6ff'), f * 0.55);
        lightningLight.intensity = f * 2.6; boltMat.opacity = Math.min(1, lightningTimer * 6);
      } else {
        lightningLight.intensity = 0; boltLine.visible = false;
      }
      if (isStorm && !reducedMotion) {
        lightningCooldown -= dt;
        if (lightningCooldown <= 0) { triggerLightning(); lightningCooldown = 3.5 + Math.random() * 4.5; }
      }

      skyMat.uniforms.uTop.value.copy(topC); skyMat.uniforms.uMid.value.copy(midC); skyMat.uniforms.uHor.value.copy(horC);
      fog.color.copy(fogC); fog.density = fogD;
      hemiLight.color.set(tPal.amb);
      hemiLight.intensity = isStorm ? 0.72 : time === 'night' ? 0.85 : 1.15;
      dirLight.color.set(tPal.dir);
      dirLight.intensity = dirI * (isStorm ? 0.8 : 1.05);
      starMat.opacity = starsOp; skyStars.rotation.y = elapsed * 0.004;

      // Exact camera framing: player locked at lx = 0, camera shifted RIGHT so player sits ~36-38% X,
      // and camera Y tracks groundHereY so the cliff stays a sleek ~18% of screen height on ALL devices!
      const groundHereY = worldToY(getBlockHeightAt(camX, biome));
      const isPortrait = vw / vh < 0.85;
      const facing = player.facing || 1;
      const speedRatio = Math.min(1, Math.abs(frame.playerVx || 0) / 310);

      const targetCamZ = player.resting ? (isPortrait ? 18.5 : 15.6) : (isPortrait ? 19.5 : 16.5) + speedRatio * 0.8;
      const targetCamX = facing * (isPortrait ? 0.8 : 2.2);
      const targetLookX = facing * (isPortrait ? 1.0 : 3.0);
      const targetCamY = groundHereY + (isPortrait ? 5.05 : 3.95);
      const targetLookY = groundHereY + (isPortrait ? 5.85 : 3.55);
      const slopeDeg = getSlopeAngleDeg(camX, biome) || 0;
      const targetTiltRad = player.resting ? 0 : Math.max(-1.9, Math.min(1.9, slopeDeg * 0.12)) * (Math.PI / 180);

      const lerp = camState.initialized ? Math.min(1, dt * 4.2) : 1;
      camState.x += (targetCamX - camState.x) * lerp;
      camState.y += (targetCamY - camState.y) * lerp;
      camState.z += (targetCamZ - camState.z) * lerp;
      camState.lookX += (targetLookX - camState.lookX) * lerp;
      camState.lookY += (targetLookY - camState.lookY) * lerp;
      camState.tiltRad += (targetTiltRad - camState.tiltRad) * Math.min(1, dt * 3.0);
      camState.initialized = true;

      camera.position.set(camState.x, camState.y, camState.z);
      camera.lookAt(camState.lookX, camState.lookY, -0.8);
      camera.rotateZ(camState.tiltRad);

      // Anchor distant sky/sun/ridges/ocean smoothly to groundHereY so hills never float past mountains
      sunOrb.material.color.set(tPal.sun);
      sunOrb.position.set(time === 'sunset' ? 12.5 : time === 'night' ? -13.5 : 15.0, groundHereY + (time === 'sunset' ? 9.5 : 14.5), -64);
      sunHaloMat.opacity = isStorm ? 0.16 : isMist ? 0.28 : isRain ? 0.35 : 0.85;
      skyDome.position.y = groundHereY;
      skyStars.position.y = groundHereY;

      ridgeFar.position.set(-mod(camX * 0.04 * PX, 28), groundHereY + 0.5, -34);
      ridgeMid.position.set(-mod(camX * 0.1 * PX, 28), groundHereY - 0.1, -21);
      if (oceanMesh.visible) {
        oceanMesh.position.y = groundHereY - 0.25;
        const op = oceanGeo.attributes.position;
        for (let i = 0; i < op.count; i++) op.setY(i, Math.sin(op.getX(i) * 0.18 + elapsed * 1.6 + op.getZ(i) * 0.25) * 0.14);
        op.needsUpdate = true;
      }

      const windMult = isStorm ? 3.2 : isWindy ? 2.4 : isRain ? 1.45 : 1.0;
      cloudMat.color.copy(isStorm ? hex('#4a5c70') : isRain ? hex('#a0b2c4') : time === 'night' ? hex('#5c7094') : time === 'sunset' ? hex('#ffe0cc') : hex('#ffffff'));
      cloudMat.opacity = isStorm ? 0.96 : time === 'night' ? 0.68 : 0.94;
      for (let i = 0; i < cloudSlots.length; i++) {
        const c = cloudSlots[i];
        c.group.position.x = -c.span * 0.5 + mod(i * 7.2 - camX * 0.08 * PX - elapsed * c.speed * windMult, c.span);
        c.group.position.y = groundHereY + c.baseY + Math.sin(elapsed * 0.35 + i) * 0.2;
      }

      birdsGroup.visible = (weather === 'clear' || weather === 'windy') && time !== 'night';
      if (birdsGroup.visible) {
        for (let i = 0; i < birdSlots.length; i++) {
          const b = birdSlots[i];
          b.g.position.x = -20 + mod(i * 7.8 + elapsed * b.speed * (isWindy ? 1.7 : 1.0) - camX * 0.05 * PX, 40);
          b.g.position.y = groundHereY + 6.5 + (i % 3) * 1.15 + Math.sin(elapsed * 1.8 + b.phase) * 0.22;
          b.g.position.z = -15 - (i % 2) * 4;
          const flap = Math.sin(elapsed * 7.5 + b.phase) * 0.55;
          b.wL.rotation.z = flap; b.wR.rotation.z = -flap;
        }
      }

      updateTerrain(camX, biome);

      // Grounded REAL 3D GLB Biome Props (strictly sampled at getBlockHeightAt(e.x), bottom y = 0!)
      const swayAmp = isStorm ? 0.11 : isWindy ? 0.075 : 0.016;
      const swayFreq = isStorm ? 4.0 : isWindy ? 3.0 : 1.25;
      for (let i = 0; i < builtPropEntries.length; i++) {
        const e = builtPropEntries[i];
        const lx = wrappedDelta(e.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 25) { e.obj.visible = false; continue; }
        e.obj.visible = true;
        const gy = worldToY(getBlockHeightAt(e.x, biome));
        e.obj.position.set(lx, gy - 0.03, e.z);
        e.obj.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * swayFreq + e.phase) * swayAmp + (isWindy || isStorm ? -0.04 : 0);
      }

      // Sleek floating ledges — exact top surface at worldToY(l.y)!
      for (let i = 0; i < ledges.length; i++) {
        const l = ledges[i];
        const g = ensureLedgeMesh(i, biome);
        const cx = l.x + l.w * 0.5;
        const lx = wrappedDelta(cx, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { g.visible = false; g.userData.sh.visible = false; continue; }
        g.visible = true; g.userData.sh.visible = true;
        const wU = Math.max(0.9, l.w * PX);
        g.scale.set(wU, 1, 1);
        g.position.set(lx, worldToY(l.y), 0.15);
        g.userData.sh.position.set(lx, worldToY(getBlockHeightAt(cx, biome)) + 0.03, 0.15);
        g.userData.sh.scale.set(wU * 0.9, 1.0, 1);
      }
      for (let i = ledges.length; i < ledgePool.length; i++) { ledgePool[i].visible = false; ledgePool[i].userData.sh.visible = false; }

      // Thorns
      for (let i = 0; i < thorns.length; i++) {
        const th = thorns[i];
        const m = ensureThornMesh(i);
        const cx = th.x + th.w * 0.5;
        const lx = wrappedDelta(cx, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(th.baseY) - 0.02, 0.2);
        m.rotation.z = -(getSlopeAngleDeg(cx, biome) * Math.PI) / 180;
      }
      for (let i = thorns.length; i < thornPool.length; i++) thornPool[i].visible = false;

      // Signposts (GLB + coplanar non-clipping glow!)
      for (let i = 0; i < signposts.length; i++) {
        const s = signposts[i];
        const m = ensureSignMesh(i);
        const lx = wrappedDelta(s.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(getBlockHeightAt(s.x, biome)), -0.55);
        m.userData.glow.visible = i === activeSignIdx;
      }
      for (let i = signposts.length; i < signPool.length; i++) signPool[i].visible = false;

      // Companion NPCs
      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        const m = ensureNpcMesh(i);
        const lx = wrappedDelta(npc.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(npc.baseY), -0.15);
        m.scale.x = npc.facing || 1;
      }
      for (let i = npcs.length; i < npcPool.length; i++) npcPool[i].visible = false;

      // Real 3D GLB Collectible Stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const m = ensureStarMesh(i);
        if (st.collected) { m.visible = false; continue; }
        const lx = wrappedDelta(st.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        const groundAtStar = getBlockHeightAt(st.x, biome);
        const bob = Math.sin(elapsed * 2.4 + (st.phase || 0)) * 0.14;
        m.position.set(lx, worldToY(Math.max(st.y, groundAtStar + 52)) + bob, 0.2);
        m.userData.spinner.rotation.y = elapsed * 2.1 + i;
      }
      for (let i = stars.length; i < starPool.length; i++) starPool[i].visible = false;

      // Critters
      let cIdx = 0;
      const drawCritList = (list, yFn, f1, f2, rate, sz) => {
        if (!Array.isArray(list)) return;
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          const lx = wrappedDelta(it.x, camX, worldWidth) * PX;
          if (Math.abs(lx) > 23) continue;
          const m = ensureCritterMesh(cIdx++, Math.floor(elapsed * rate + i) % 2 === 0 ? f1 : f2);
          m.visible = true;
          m.position.set(lx, yFn(it), 0.35);
          m.scale.set(sz * (it.facing || 1), sz, 1);
        }
      };
      if (critterAssets) {
        drawCritList(snails, (s) => worldToY(getBlockHeightAt(s.x, biome)) + 0.32, critterAssets.snail[0], critterAssets.snail[1], 3, 0.78);
        drawCritList(bees, (b) => worldToY(getBlockHeightAt(b.x, biome) + (b.baseY || 90)) + Math.sin(elapsed * 3.1 + (b.phase || 0)) * 0.16, critterAssets.bee[0], critterAssets.bee[1], 10, 0.65);
        drawCritList(frogs, (f) => worldToY(getBlockHeightAt(f.x, biome) + (f.y || 0)) + 0.34, critterAssets.frog[0], critterAssets.frog[1], 4, 0.76);
      }
      for (let i = cIdx; i < critterPool.length; i++) critterPool[i].visible = false;

      // Playable Character LOCKED at pWorldX = 0 (exact match to camX = state.worldX!)
      const pTex = getSpriteTex(playerAssets[player.sprite || 'idle'] || playerAssets.idle);
      if (playerMat.map !== pTex) playerMat.map = pTex;
      const pWorldY = worldToY(player.y || 0);
      playerPivot.position.set(0, pWorldY, 0.2);
      playerPivot.rotation.z = -(player.slopeDeg || 0) * (Math.PI / 180) * 0.65;
      playerMesh.scale.set((player.facing || 1) * (player.scaleX || 1), player.scaleY || 1, 1);
      const emoColors = { calm: '#fff4c8', happy: '#ffe66d', sad: '#8ecfff', angry: '#ff7d70', crying: '#6bd8ff' };
      moodHaloMat.color.set(emoColors[player.emotion] || '#fff4c8');
      moodHaloMat.opacity = time === 'night' ? 0.45 : 0.22;

      const shadowY = worldToY(player.shadowBaseY || 0);
      const heightOff = Math.max(0, (player.y || 0) - (player.shadowBaseY || 0));
      playerShadow.position.set(0, shadowY + 0.03, 0.2);
      playerShadow.rotation.set(-Math.PI * 0.5, 0, -(player.shadowSlopeDeg || 0) * (Math.PI / 180));
      playerShadow.scale.setScalar(Math.max(0.38, 1 - heightOff / 180));
      playerShadow.material.opacity = Math.max(0.14, 0.68 - heightOff / 180);

      // Weather updates relative to groundHereY
      rainLines.visible = isRain || isStorm;
      ripplesGroup.visible = isRain || isStorm;
      if (rainLines.visible) {
        rainLines.position.y = groundHereY + 1.5;
        const slant = isStorm ? -0.45 : -0.14, speedMult = isStorm ? 1.55 : 1.0, len = isStorm ? 1.35 : 0.92;
        for (let i = 0; i < rainCount; i++) {
          const r = rainData[i];
          r.y -= r.sp * speedMult * dt; r.x += slant * r.sp * speedMult * dt;
          if (r.y < -3.0) { r.y = 14 + Math.random() * 4; r.x = (Math.random() - 0.5) * 42; }
          const idx = i * 6;
          rainPos[idx] = r.x; rainPos[idx + 1] = r.y; rainPos[idx + 2] = r.z;
          rainPos[idx + 3] = r.x + slant * len; rainPos[idx + 4] = r.y - len; rainPos[idx + 5] = r.z;
        }
        rainGeo.attributes.position.needsUpdate = true;
        rainMat.opacity = isStorm ? 0.72 : 0.56;
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          rp.t += dt * (isStorm ? 2.4 : 1.7);
          if (rp.t > 1) { rp.t = 0; rp.x = (Math.random() - 0.5) * 20; rp.z = -1.4 + Math.random() * 2.0; }
          rp.mesh.position.set(rp.x, worldToY(getBlockHeightAt(camX + rp.x / PX, biome)) + 0.03, rp.z);
          const sc = 0.25 + rp.t * 1.1; rp.mesh.scale.set(sc, sc, 1); rp.mesh.material.opacity = (1 - rp.t) * 0.56;
        }
      }

      windGroup.visible = isWindy || isStorm;
      if (windGroup.visible) {
        windGroup.position.y = groundHereY + 0.8;
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          w.mesh.position.x -= w.sp * (isStorm ? 1.4 : 1.0) * dt;
          if (w.mesh.position.x < -22) w.mesh.position.x = 22;
          w.mesh.material.opacity = (isStorm ? 0.36 : 0.66) * (0.72 + 0.28 * Math.sin(elapsed * 2.6 + w.phase));
        }
      }

      mistGroup.visible = isMist;
      if (mistGroup.visible) {
        mistGroup.position.y = groundHereY + 1.0;
        for (let i = 0; i < mistPlanes.length; i++) {
          const m = mistPlanes[i];
          m.mesh.position.x -= m.sp * dt;
          if (m.mesh.position.x < -28) m.mesh.position.x = 28;
        }
      }

      motesPoints.position.y = groundHereY + 0.8;
      moteMat.color.set(time === 'night' && !isStorm ? '#ffe985' : pal.particle);
      moteMat.size = biome === 'snow' ? 0.48 : time === 'night' ? 0.52 : 0.36;
      for (let i = 0; i < moteCount; i++) {
        const mv = moteVel[i];
        let mx = motePos[i * 3] - (isWindy ? 5.2 : isStorm ? 7.5 : biome === 'snow' ? 0.7 : 0.45) * mv.sp * dt;
        let my = motePos[i * 3 + 1] - (biome === 'snow' ? 1.4 : biome === 'autumn' || biome === 'asia' ? 0.65 : -0.15) * mv.sp * dt + Math.sin(elapsed * 1.4 + mv.ph) * 0.008;
        if (mx < -16) mx = 16; if (my < -1.5) my = 9.0; if (my > 9.5) my = -0.8;
        motePos[i * 3] = mx; motePos[i * 3 + 1] = my;
      }
      moteGeo.attributes.position.needsUpdate = true;

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.life -= dt;
        if (p.life <= 0) { burstGroup.remove(p.m); burstParticles.splice(i, 1); continue; }
        p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.vy -= 4.2 * dt;
        p.m.rotation.z += dt * 4; p.m.material.opacity = Math.max(0, p.life / p.maxLife);
      }

      if (veilAlpha > 0) veilAlpha = Math.max(0, veilAlpha - dt * 1.6);
      // Expose load status so automated QA tests wait for all real GLBs to finish rendering
      window.__THREE_PENDING_GLBS__ = pendingLoads;
      renderer.render(scene, camera);
    }

    return {
      resize, render,
      spawnStarBurst: () => spawnBurst(0, worldToY(60), '#ffe57f', 16, 4.2),
      spawnReleaseMotes: () => spawnBurst(0, worldToY(80), '#d8f6ff', 14, 3.0),
      triggerBiomeVeil: () => { veilAlpha = 0.65; },
      triggerLightning,
    };
  }

  window.createWorldThreeRenderer = createWorldThreeRenderer;
})();
