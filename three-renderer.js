(() => {
  'use strict';

  /* =========================================================================
   * WorldThreeRenderer v3 — High-Detail Smooth Botanical 3D Engine
   * - Real MIT EZ-Tree procedural high-segment branching trees + rounded
   *   canopy normals + AmbientCG CC0 bark PBR maps (color + normal)
   * - High-resolution botanical alpha-cutout leaf cards:
   *     oak, ash, aspen, pine, pine_snow, oak_autumn, sakura, palm
   * - Custom smooth high-segment tropical palms (arched fronds), bamboo
   *   groves (smooth nodes + leaf tufts), ribbed saguaro cacti, beveled
   *   stars & gentle trail signposts
   * - Smooth textured EZ-Tree rock1/2/3 (1.3k-1.7k tris) & flower GLBs
   * - Atmospheric multi-layer hazy mountain ridges + dreamy soft clouds
   * - Calibrated ACESFilmic lighting (zero blown-out neon white decks!)
   * - Articulated 3D travelers and biome-specific local GLB habitat details
   * - Exact grounding (pWorldX = 0, feet at y = 0.00, sleek ~18% cliff)
   * ========================================================================= */

  const PX = 0.02;
  const TRACK_BACK_Z = -2.35;
  const TRACK_FRONT_Z = 0.85;
  const TRACK_CLIFF_DROP = 10.5;
  const TRACK_SEGMENTS = 128;
  const TRACK_SPAN_HALF = 25;
  const GROUND_Y_BASE = -2.65;
  const MODEL_DIR = 'assets/models/';
  const LEAF_DIR = 'assets/textures/leaves/';
  const BARK_DIR = 'assets/textures/bark/';

  const mod = (n, m) => ((n % m) + m) % m;
  function wrappedDelta(worldX, camX, worldWidth) {
    let dx = mod(worldX - camX, worldWidth);
    if (dx > worldWidth * 0.5) dx -= worldWidth;
    return dx;
  }
  const hex = (c) => new THREE.Color(c);
  const mixHex = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));

  // Cohesive, velvety, non-glaring palettes for all 10 biomes x 3 times of day
  const BIOME_PALETTES = {
    meadow: {
      deck: '#5c9e47', deckFar: '#78ba5c', path: '#ceb58a', cliff: '#6b523b', lip: '#83c460',
      mountainFar: '#7fb0aa', mountainMid: '#5a946b', mountainNear: '#477e54', particle: '#fff6cc', ocean: null,
      dawn: { skyTop: '#5caee4', skyMid: '#a7dcf6', skyHor: '#ffe8c9', fog: '#cfe8ed', fogD: 0.012, sun: '#fff7dc', amb: '#dceeff', gnd: '#6b8c58', dir: '#fff1d2', dirI: 1.05, stars: 0 },
      sunset: { skyTop: '#4c5199', skyMid: '#c27690', skyHor: '#ffb273', fog: '#d7a18a', fogD: 0.014, sun: '#ffd89e', amb: '#f6d2dc', gnd: '#6f5a50', dir: '#ffbe82', dirI: 1.0, stars: 0.35 },
      night: { skyTop: '#081128', skyMid: '#15254d', skyHor: '#2d4572', fog: '#1b2f58', fogD: 0.016, sun: '#e4eeff', amb: '#5270a6', gnd: '#1e2c3e', dir: '#b4d0ff', dirI: 0.72, stars: 1.0 },
    },
    forest: {
      deck: '#3b6e3f', deckFar: '#538a53', path: '#7c6244', cliff: '#433528', lip: '#5d9957',
      mountainFar: '#4d7c74', mountainMid: '#376148', mountainNear: '#274a36', particle: '#e8ffbe', ocean: null,
      dawn: { skyTop: '#4c8e82', skyMid: '#86bfa8', skyHor: '#e2ebc0', fog: '#b5d3bc', fogD: 0.016, sun: '#fff5c8', amb: '#cfe8d8', gnd: '#3f5a3e', dir: '#f7f0c4', dirI: 1.0, stars: 0 },
      sunset: { skyTop: '#3c446c', skyMid: '#8a6d7c', skyHor: '#df9d6c', fog: '#9c8678', fogD: 0.018, sun: '#ffd18e', amb: '#d2b4be', gnd: '#483b36', dir: '#ffba7a', dirI: 0.96, stars: 0.35 },
      night: { skyTop: '#071222', skyMid: '#12293e', skyHor: '#244658', fog: '#142a3d', fogD: 0.02, sun: '#dcf0ff', amb: '#426a7e', gnd: '#142126', dir: '#9ed2f0', dirI: 0.68, stars: 1.0 },
    },
    desert: {
      deck: '#cfa05e', deckFar: '#dfb87c', path: '#dfc28e', cliff: '#8d5e37', lip: '#e0bc80',
      mountainFar: '#cca47e', mountainMid: '#b58359', mountainNear: '#9b6b46', particle: '#ffe4a8', ocean: null,
      dawn: { skyTop: '#6cb9e6', skyMid: '#c4e3f4', skyHor: '#f7e1ba', fog: '#e8d4b0', fogD: 0.012, sun: '#fff8db', amb: '#fcecd2', gnd: '#a67b52', dir: '#ffeec6', dirI: 1.02, stars: 0 },
      sunset: { skyTop: '#5e528f', skyMid: '#cb7a70', skyHor: '#ffb870', fog: '#d79c79', fogD: 0.014, sun: '#ffd996', amb: '#f6cbd0', gnd: '#80523c', dir: '#ffbf80', dirI: 1.0, stars: 0.32 },
      night: { skyTop: '#0d1632', skyMid: '#1c2b56', skyHor: '#3c4c73', fog: '#243158', fogD: 0.016, sun: '#e8efff', amb: '#546894', gnd: '#2b2530', dir: '#bfd4ff', dirI: 0.72, stars: 1.0 },
    },
    snow: {
      deck: '#b7cfe4', deckFar: '#cde1f2', path: '#9cb8d1', cliff: '#5b7188', lip: '#dce9f5',
      mountainFar: '#8fb1cf', mountainMid: '#a6c4de', mountainNear: '#7d9db8', particle: '#ffffff', ocean: null,
      dawn: { skyTop: '#5b92c2', skyMid: '#9dcce8', skyHor: '#e3f1fa', fog: '#cfe2f0', fogD: 0.013, sun: '#ffffff', amb: '#d2e5f5', gnd: '#829eb5', dir: '#f2f8ff', dirI: 0.92, stars: 0 },
      sunset: { skyTop: '#485b8e', skyMid: '#9d8cb8', skyHor: '#f2cbc6', fog: '#ccb8c6', fogD: 0.014, sun: '#ffe3d6', amb: '#dad0e2', gnd: '#8a8298', dir: '#ffd6cc', dirI: 0.9, stars: 0.32 },
      night: { skyTop: '#0a162e', skyMid: '#1a3254', skyHor: '#3e5e87', fog: '#1e365c', fogD: 0.016, sun: '#ebf5ff', amb: '#6485ad', gnd: '#293e58', dir: '#cce4ff', dirI: 0.72, stars: 1.0 },
    },
    autumn: {
      deck: '#b86b3a', deckFar: '#cc824e', path: '#d1a470', cliff: '#613924', lip: '#d99156',
      mountainFar: '#a87d6b', mountainMid: '#8f5a40', mountainNear: '#754632', particle: '#f28b38', ocean: null,
      dawn: { skyTop: '#71b2dc', skyMid: '#bddbe9', skyHor: '#f7dbba', fog: '#e3cbb0', fogD: 0.013, sun: '#fff0c4', amb: '#fce4cc', gnd: '#8c5a3a', dir: '#ffe6ba', dirI: 1.02, stars: 0 },
      sunset: { skyTop: '#563c6e', skyMid: '#b5615c', skyHor: '#f5a55e', fog: '#c78a6a', fogD: 0.015, sun: '#ffd086', amb: '#e6b8b0', gnd: '#6b3f2e', dir: '#ffb06c', dirI: 1.0, stars: 0.32 },
      night: { skyTop: '#12152e', skyMid: '#26244a', skyHor: '#4f3e5c', fog: '#2a2748', fogD: 0.017, sun: '#ffead2', amb: '#5c527a', gnd: '#2d2024', dir: '#ffd4b8', dirI: 0.7, stars: 1.0 },
    },
    coast: {
      deck: '#cfb783', deckFar: '#dfd0a4', path: '#e0d2b4', cliff: '#8d7553', lip: '#e4d3aa',
      mountainFar: '#5ea7c2', mountainMid: '#4c92a6', mountainNear: '#3b7b92', particle: '#e8faff', ocean: '#2287b2',
      dawn: { skyTop: '#4aa8e0', skyMid: '#96d4f4', skyHor: '#fde7ce', fog: '#c4e3f2', fogD: 0.011, sun: '#fff8db', amb: '#d5eefc', gnd: '#9e8e6e', dir: '#fff2d0', dirI: 0.98, stars: 0 },
      sunset: { skyTop: '#4a5c9a', skyMid: '#bc7f96', skyHor: '#ffb885', fog: '#d7a99a', fogD: 0.013, sun: '#ffd79e', amb: '#efd0dc', gnd: '#7c6460', dir: '#ffc594', dirI: 0.98, stars: 0.3 },
      night: { skyTop: '#07142b', skyMid: '#132d52', skyHor: '#2a5178', fog: '#143054', fogD: 0.015, sun: '#e8f4ff', amb: '#4c729c', gnd: '#1b2c40', dir: '#b4d8ff', dirI: 0.72, stars: 1.0 },
    },
    asia: {
      deck: '#6f915b', deckFar: '#93b27c', path: '#cfc4b2', cliff: '#524e44', lip: '#9fbc88',
      mountainFar: '#92a5bd', mountainMid: '#688276', mountainNear: '#516c5e', particle: '#ffd1df', ocean: null,
      dawn: { skyTop: '#72b4df', skyMid: '#bfd6f0', skyHor: '#fae1e0', fog: '#e3d5df', fogD: 0.013, sun: '#fff6ea', amb: '#f2e3ec', gnd: '#6a7a60', dir: '#ffece2', dirI: 0.98, stars: 0 },
      sunset: { skyTop: '#564d88', skyMid: '#b57b98', skyHor: '#ffbca8', fog: '#d4aab2', fogD: 0.015, sun: '#ffd7bc', amb: '#ecd0dc', gnd: '#6b5660', dir: '#ffc4b0', dirI: 0.95, stars: 0.34 },
      night: { skyTop: '#0c1328', skyMid: '#1e284d', skyHor: '#3c4068', fog: '#202648', fogD: 0.017, sun: '#f2e8f5', amb: '#5c5884', gnd: '#232436', dir: '#e0c8e8', dirI: 0.7, stars: 1.0 },
    },
    storm: {
      deck: '#3f4e5e', deckFar: '#596b7c', path: '#62707e', cliff: '#262f3a', lip: '#6c7f90',
      mountainFar: '#313d4c', mountainMid: '#232c38', mountainNear: '#1a222c', particle: '#b8d4f0', ocean: null,
      dawn: { skyTop: '#1b2433', skyMid: '#314054', skyHor: '#65778c', fog: '#3a4a5e', fogD: 0.018, sun: '#c4d8ed', amb: '#6e819a', gnd: '#28323e', dir: '#b4ceec', dirI: 0.84, stars: 0 },
      sunset: { skyTop: '#1e1c30', skyMid: '#433852', skyHor: '#8c686e', fog: '#483f54', fogD: 0.02, sun: '#d4b4a8', amb: '#72627a', gnd: '#2f2938', dir: '#cfaea6', dirI: 0.78, stars: 0.1 },
      night: { skyTop: '#060a14', skyMid: '#0e1626', skyHor: '#1e2b42', fog: '#10192b', fogD: 0.022, sun: '#9cb8d8', amb: '#344864', gnd: '#101724', dir: '#7c9ec4', dirI: 0.6, stars: 0.35 },
    },
    ruins: {
      deck: '#4d5b54', deckFar: '#67776f', path: '#7c7e78', cliff: '#343a38', lip: '#7e8c84',
      mountainFar: '#5a6670', mountainMid: '#424d54', mountainNear: '#323b40', particle: '#d2d8de', ocean: null,
      dawn: { skyTop: '#566270', skyMid: '#7d8a98', skyHor: '#bfc6cc', fog: '#9aa4ae', fogD: 0.019, sun: '#e8eef2', amb: '#a8b2bc', gnd: '#434a48', dir: '#e4eaf0', dirI: 0.88, stars: 0 },
      sunset: { skyTop: '#3e3d52', skyMid: '#75666e', skyHor: '#c2a08c', fog: '#8a7a7a', fogD: 0.02, sun: '#f0cdb0', amb: '#a49090', gnd: '#4a4042', dir: '#e6c2a6', dirI: 0.85, stars: 0.2 },
      night: { skyTop: '#0d121c', skyMid: '#1c2433', skyHor: '#333d4f', fog: '#1f2836', fogD: 0.021, sun: '#ccd8e6', amb: '#48566a', gnd: '#1a202c', dir: '#a8bad0', dirI: 0.62, stars: 0.85 },
    },
    gale: {
      deck: '#574a3f', deckFar: '#726152', path: '#826b57', cliff: '#352a22', lip: '#8a735e',
      mountainFar: '#5d4745', mountainMid: '#453536', mountainNear: '#352728', particle: '#d9ae8a', ocean: null,
      dawn: { skyTop: '#292c38', skyMid: '#52444d', skyHor: '#b3755a', fog: '#6c5450', fogD: 0.017, sun: '#f2c49c', amb: '#987c76', gnd: '#3f3028', dir: '#f0bc94', dirI: 0.9, stars: 0 },
      sunset: { skyTop: '#241a2e', skyMid: '#643440', skyHor: '#d6744c', fog: '#7e4846', fogD: 0.018, sun: '#ffba7c', amb: '#a86c68', gnd: '#452b28', dir: '#ffad70', dirI: 0.92, stars: 0.15 },
      night: { skyTop: '#0b0c18', skyMid: '#1c1b2c', skyHor: '#3d303c', fog: '#201c2c', fogD: 0.019, sun: '#d4c4c0', amb: '#463b4d', gnd: '#1c1722', dir: '#bda8a6', dirI: 0.6, stars: 0.7 },
    },
  };

  // Tactile deck texture (organic grass/sand/snow/stone grain + gentle center path + subtle rim!)
  function makeDeckTexture(palette, grassImg, dirtImg, useGrass) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    // A mottled surface and a softly worn, irregular footpath replace the
    // perfectly straight colour bands on the old track.
    g.fillStyle = palette.deck; g.fillRect(0, 0, 512, 512);
    const image = useGrass ? grassImg : dirtImg;
    if (image && image.complete && image.naturalWidth) {
      g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .58;
      g.drawImage(image, 0, 0, 512, 512); g.restore();
    }
    g.save(); g.globalAlpha = .66; g.fillStyle = palette.path; g.beginPath();
    for (let x = 0; x <= 512; x += 8) {
      const y = 286 + 7 * Math.sin(x * Math.PI * 2 / 512) + 3 * Math.sin(x * Math.PI * 6 / 512);
      if (!x) g.moveTo(x, y); else g.lineTo(x, y);
    }
    for (let x = 512; x >= 0; x -= 8) {
      const y = 408 + 7 * Math.sin(x * Math.PI * 2 / 512 + .8) + 3 * Math.sin(x * Math.PI * 4 / 512);
      g.lineTo(x, y);
    }
    g.closePath(); g.fill(); g.restore();
    if (dirtImg && dirtImg.complete && dirtImg.naturalWidth) {
      g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .22;
      g.drawImage(dirtImg, 0, 0, 512, 512); g.restore();
    }
    for (let i = 0; i < 1200; i++) {
      const x = (i * 97 + (i % 7) * 31) % 512, y = (i * 193 + (i % 5) * 19) % 512;
      g.fillStyle = i % 3 ? 'rgba(35,38,24,.09)' : 'rgba(255,246,210,.12)';
      g.beginPath(); g.ellipse(x, y, 1 + i % 4, .5 + i % 2, (i % 5) * .3, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function makeCliffTexture(palette) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, palette.lip);
    grad.addColorStop(0.05, palette.cliff);
    grad.addColorStop(0.45, mixHex(palette.cliff, '#20222a', 0.16).getStyle());
    grad.addColorStop(1, mixHex(palette.cliff, '#161922', 0.34).getStyle());
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Smooth undulating geological strata waves (reminiscent of 2D cozy earth layers!)
    for (let y = 32; y < 512; y += 52) {
      g.fillStyle = y % 104 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        g.lineTo(x, y + Math.sin((x / 512) * Math.PI * 2 + y * 0.06) * 8.5 + Math.cos((x / 512) * Math.PI * 4) * 3);
      }
      g.lineTo(512, y + 24);
      g.lineTo(0, y + 24);
      g.closePath();
      g.fill();
    }
    const sh = g.createLinearGradient(0, 18, 0, 82);
    sh.addColorStop(0, 'rgba(0,0,0,0.34)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(0, 18, 512, 64);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Dreamy painterly fluffy cloud textures (3 variants — matches 2D serenity!)
  function makePainterlyCloudTexture(variant) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const layouts = [
      [[150, 148, 72], [220, 114, 88], [300, 128, 78], [362, 154, 62], [248, 158, 74]],
      [[140, 158, 60], [202, 130, 78], [268, 108, 86], [336, 136, 72], [388, 160, 52]],
      [[168, 142, 74], [242, 118, 86], [318, 140, 70], [238, 162, 68]],
    ];
    const puffs = layouts[variant % layouts.length];
    // Soft shaded under-layer
    for (const [bx, by, br] of puffs) {
      const grad = g.createRadialGradient(bx, by + 18, br * 0.1, bx, by + 12, br * 1.08);
      grad.addColorStop(0, 'rgba(220, 232, 245, 0.72)');
      grad.addColorStop(0.65, 'rgba(210, 224, 240, 0.36)');
      grad.addColorStop(1, 'rgba(210, 224, 240, 0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(bx, by + 12, br * 1.08, 0, Math.PI * 2); g.fill();
    }
    // Bright creamy top highlight layer
    for (const [bx, by, br] of puffs) {
      const grad = g.createRadialGradient(bx - br * 0.12, by - br * 0.22, br * 0.08, bx, by, br);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.55, 'rgba(250, 252, 255, 0.80)');
      grad.addColorStop(0.84, 'rgba(238, 244, 252, 0.28)');
      grad.addColorStop(1, 'rgba(238, 244, 252, 0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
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
      grad.addColorStop(0, 'rgba(255,255,255,0.42)'); grad.addColorStop(0.6, 'rgba(235,244,250,0.16)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(10,18,24,0.44)'); grad.addColorStop(0.65, 'rgba(10,18,24,0.18)'); grad.addColorStop(1, 'rgba(10,18,24,0)');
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

  // Atmospheric layered mountain ridge with vertical misty gradient shader!
  function makeAtmosphericRidge(width, baseH, ampA, ampB, phase, colorHex, hazeHex, rimStrength = 0.16) {
    const segs = 128;
    const geo = new THREE.PlaneGeometry(width, 28, segs, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i <= segs; i++) {
      const x = pos.getX(i);
      const h =
        baseH +
        Math.sin(x * 0.13 + phase) * ampA +
        Math.sin(x * 0.28 + phase * 1.9) * ampB +
        Math.cos(x * 0.065 + phase * 0.7) * (ampA * 0.65) +
        Math.sin(x * 0.58 + phase * 2.3) * (ampB * 0.16);
      pos.setY(i, h);
      uv.setY(i, 1.0);
      pos.setY(i + segs + 1, -18);
      uv.setY(i + segs + 1, 0.0);
    }
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: hex(colorHex) },
        uHaze: { value: hex(hazeHex) },
        uRim: { value: rimStrength },
      },
      vertexShader: `varying float vH; varying float vX; void main() { vH = uv.y; vX = position.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uHaze;
        uniform float uRim;
        varying float vH;
        varying float vX;
        void main() {
          // Soft misty blend at base, rich serene mountain tone toward crest, crisp soft rim at very top
          float t = smoothstep(0.28, 0.96, vH);
          vec3 col = mix(uHaze, uColor, t * 0.85 + 0.15);
          // Irregular ridgelines and bands suggest gullies and wooded slopes.
          float folds = sin(vX * 0.42 + vH * 9.0) + 0.48 * sin(vX * 1.05 - vH * 13.0);
          float gullies = smoothstep(0.55, 1.3, folds) * smoothstep(0.28, 0.9, vH);
          col *= 1.0 - gullies * 0.07;
          col += uHaze * 0.045 * sin(vX * 0.7 + vH * 35.0);
          float rim = smoothstep(0.955, 1.0, vH) * uRim;
          col = mix(col, vec3(1.0), rim);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthWrite: true,
    });
    return new THREE.Mesh(geo, mat);
  }

  // Smooth vertex-normal blending utility for architectural ruins stone GLBs (removes harsh flat triangles!)
  function smoothStoneNormals(geometry, maxAngleDeg = 48) {
    if (!geometry || !geometry.attributes.position) return geometry;
    // Clone position-keyed averaged normals for nearby vertices within tolerance
    const pos = geometry.attributes.position;
    const norm = geometry.attributes.normal;
    if (!norm) { geometry.computeVertexNormals(); return geometry; }
    const cosLimit = Math.cos((maxAngleDeg * Math.PI) / 180);
    const buckets = new Map();
    const keyOf = (i) => `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
    for (let i = 0; i < pos.count; i++) {
      const k = keyOf(i);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(i);
    }
    const out = new Float32Array(norm.count * 3);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), acc = new THREE.Vector3();
    for (const idxs of buckets.values()) {
      for (const i of idxs) {
        a.fromBufferAttribute(norm, i);
        acc.copy(a);
        for (const j of idxs) {
          if (i === j) continue;
          b.fromBufferAttribute(norm, j);
          if (a.dot(b) >= cosLimit) acc.add(b);
        }
        acc.normalize();
        out[i * 3] = acc.x; out[i * 3 + 1] = acc.y; out[i * 3 + 2] = acc.z;
      }
    }
    geometry.setAttribute('normal', new THREE.BufferAttribute(out, 3));
    return geometry;
  }

  // Build silky smooth 5-point beveled star geometry (replaces chunky low-poly star!)
  function makeSmoothStarGeo() {
    const shape = new THREE.Shape();
    const spikes = 5, outerR = 0.42, innerR = 0.21;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes + Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.11, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.055, bevelSegments: 5, curveSegments: 8,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }

  // Build smooth gentle wooden trail signpost matching 2D's calm look
  function makeTrailSignpost(woodTex) {
    const g = new THREE.Group();
    const postMat = new THREE.MeshStandardMaterial({ color: '#9b7756', map: woodTex || null, roughness: 0.9, metalness: 0.0 });
    const boardMat = new THREE.MeshStandardMaterial({ color: '#b38c67', roughness: 0.88, metalness: 0.0 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 1.05, 16), postMat);
    post.position.y = 0.525;
    g.add(post);

    // Smooth rounded rectangle wooden plaque
    const shape = new THREE.Shape();
    const bw = 0.92, bh = 0.56, br = 0.1;
    const x0 = -bw / 2, y0 = -bh / 2;
    shape.moveTo(x0 + br, y0);
    shape.lineTo(x0 + bw - br, y0);
    shape.quadraticCurveTo(x0 + bw, y0, x0 + bw, y0 + br);
    shape.lineTo(x0 + bw, y0 + bh - br);
    shape.quadraticCurveTo(x0 + bw, y0 + bh, x0 + bw - br, y0 + bh);
    shape.lineTo(x0 + br, y0 + bh);
    shape.quadraticCurveTo(x0, y0 + bh, x0, y0 + bh - br);
    shape.lineTo(x0, y0 + br);
    shape.quadraticCurveTo(x0, y0, x0 + br, y0);
    const boardGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 4 });
    boardGeo.center();
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(0, 0.92, 0.06);
    g.add(board);

    // Subtle carved arrow emblem
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.strokeStyle = 'rgba(92, 66, 42, 0.65)';
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(34, 32); ctx.lineTo(94, 32); ctx.moveTo(76, 17); ctx.lineTo(94, 32); ctx.lineTo(76, 47); ctx.stroke();
    const arrowTex = new THREE.CanvasTexture(c);
    arrowTex.encoding = THREE.sRGBEncoding;
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: arrowTex, transparent: true }));
    decal.position.set(0, 0.92, 0.118);
    g.add(decal);
    return g;
  }

  // Smooth curved high-segment Coconut / Date Palm tree with real botanical alpha-cutout palm frond cards!
  function buildSmoothPalmTree(barkMat, palmTex, seed, height = 4.3, frondCount = 13) {
    const g = new THREE.Group();
    const rand = (n) => { const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    const leanX = (rand(1) - 0.5) * 1.45;
    const leanZ = (rand(2) - 0.5) * 0.55;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.25, height * 0.32, leanZ * 0.2),
      new THREE.Vector3(leanX * 0.68, height * 0.68, leanZ * 0.6),
      new THREE.Vector3(leanX * 0.95, height, leanZ),
    ]);
    // Tapered high-segment smooth curved trunk (24 lengthwise x 16 radial segments = silky smooth!)
    const segsU = 26, segsR = 16;
    const frames = curve.computeFrenetFrames(segsU, false);
    const verts = [], norms = [], uvs = [], idx = [];
    for (let i = 0; i <= segsU; i++) {
      const t = i / segsU;
      const p = curve.getPointAt(t);
      const rBase = 0.22 * (1 - t * 0.52) + Math.pow(1 - t, 4) * 0.12;
      const ringBump = 1 + Math.sin(t * Math.PI * 26) * 0.045;
      const r = rBase * ringBump;
      const N = frames.normals[i], B = frames.binormals[i];
      for (let j = 0; j <= segsR; j++) {
        const a = (j / segsR) * Math.PI * 2;
        const nx = Math.cos(a) * N.x + Math.sin(a) * B.x;
        const ny = Math.cos(a) * N.y + Math.sin(a) * B.y;
        const nz = Math.cos(a) * N.z + Math.sin(a) * B.z;
        verts.push(p.x + nx * r, p.y + ny * r, p.z + nz * r);
        norms.push(nx, ny, nz);
        uvs.push(j / segsR, t * 4.5);
      }
    }
    const stride = segsR + 1;
    for (let i = 0; i < segsU; i++) {
      for (let j = 0; j < segsR; j++) {
        const a = i * stride + j, b = a + 1, c = a + stride, d = b + stride;
        idx.push(a, c, b, b, c, d);
      }
    }
    const trunkGeo = new THREE.BufferGeometry();
    trunkGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    trunkGeo.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
    trunkGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    trunkGeo.setIndex(idx);
    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    g.add(trunk);

    const top = curve.getPointAt(1);
    const crown = new THREE.Group();
    crown.position.copy(top);
    g.add(crown);

    // Smooth glossy coconuts clustered under the crown
    const nutMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.72, metalness: 0.0 });
    for (let i = 0; i < 4; i++) {
      const na = (i / 4) * Math.PI * 2 + rand(5);
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), nutMat);
      nut.position.set(Math.cos(na) * 0.14, -0.1, Math.sin(na) * 0.14);
      crown.add(nut);
    }

    // Build curved arched 3D frond ribbon geometry mapped to palm.png!
    const frondMat = new THREE.MeshStandardMaterial({
      map: palmTex, color: '#9ed07d', alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.96, metalness: 0.0,
    });
    const makeFrondGeo = (length, width, droop) => {
      const fg = new THREE.PlaneGeometry(width, length, 4, 14);
      const fp = fg.attributes.position;
      for (let i = 0; i < fp.count; i++) {
        const x = fp.getX(i);
        const yNorm = Math.max(0, Math.min(1, (fp.getY(i) + length * 0.5) / length)); // 0 = base, 1 = tip (clamped so Math.pow never returns NaN!)
        const forwardZ = yNorm * length * 0.94;
        const archY = Math.sin(yNorm * Math.PI * 0.74) * (length * 0.36) - Math.pow(yNorm, 2.05) * droop;
        // Subtle V-fold along central spine for realistic 3D depth!
        const foldY = -Math.abs(x) * 0.18;
        fp.setXYZ(i, x, archY + foldY, forwardZ);
      }
      fg.computeVertexNormals();
      return fg;
    };

    const lowerGeo = makeFrondGeo(2.45, 1.38, 1.65);
    const upperGeo = makeFrondGeo(1.95, 1.16, 0.85);
    for (let i = 0; i < frondCount; i++) {
      const isUpper = i % 3 === 0;
      const yaw = (i / frondCount) * Math.PI * 2 + (rand(i + 10) - 0.5) * 0.25;
      const fm = new THREE.Mesh(isUpper ? upperGeo : lowerGeo, frondMat);
      fm.rotation.order = 'YXZ';
      fm.rotation.y = yaw;
      fm.rotation.x = isUpper ? -0.34 + rand(i + 30) * 0.18 : 0.08 + rand(i + 40) * 0.22;
      fm.rotation.z = (rand(i + 50) - 0.5) * 0.16;
      fm.scale.setScalar(0.92 + rand(i + 60) * 0.22);
      crown.add(fm);
    }
    return g;
  }

  // Smooth high-segment multi-stalk Bamboo Grove with raised rounded nodes & slender leaf sprays!
  function buildSmoothBambooGrove(ashTex, seed) {
    const g = new THREE.Group();
    const rand = (n) => { const x = Math.sin(seed * 91.7 + n * 241.3) * 43758.5453; return x - Math.floor(x); };
    const stalkMat = new THREE.MeshStandardMaterial({ color: '#6ea154', roughness: 0.42, metalness: 0.04 });
    const nodeMat = new THREE.MeshStandardMaterial({ color: '#537e3c', roughness: 0.55, metalness: 0.0 });
    const leafMat = new THREE.MeshStandardMaterial({ map: ashTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.78, color: '#a8d684' });

    const count = 4 + Math.floor(rand(1) * 3);
    for (let s = 0; s < count; s++) {
      const h = 2.9 + rand(s + 2) * 1.9;
      const ox = (s - (count - 1) * 0.5) * 0.24 + (rand(s + 20) - 0.5) * 0.08;
      const oz = (rand(s + 30) - 0.5) * 0.28;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ox, 0, oz),
        new THREE.Vector3(ox + (rand(s + 40) - 0.5) * 0.18, h * 0.48, oz + (rand(s + 50) - 0.5) * 0.14),
        new THREE.Vector3(ox + (rand(s + 60) - 0.5) * 0.48, h, oz + (rand(s + 70) - 0.5) * 0.25),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.052 + rand(s + 80) * 0.018, 14, false), stalkMat);
      g.add(tube);
      // Smooth rounded bamboo culm nodes
      for (let t = 0.16; t < 0.94; t += 0.16) {
        const pt = curve.getPointAt(t);
        const node = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.018, 10, 18), nodeMat);
        node.position.copy(pt);
        node.rotation.x = Math.PI * 0.5;
        g.add(node);
        // Delicate drooping leaf sprays on upper half!
        if (t > 0.45) {
          for (let lf = 0; lf < 2; lf++) {
            const card = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), leafMat);
            const yaw = (lf * Math.PI) + rand(s * 17 + t * 100 + lf) * 2.0;
            card.position.set(pt.x + Math.cos(yaw) * 0.28, pt.y + 0.12, pt.z + Math.sin(yaw) * 0.28);
            card.rotation.order = 'YXZ';
            card.rotation.y = yaw;
            card.rotation.x = 0.55;
            g.add(card);
          }
        }
      }
    }
    return g;
  }

  // Smooth ribbed Saguaro Cactus (24-segment rounded geometry — zero blocky low-poly facets!)
  function buildSmoothCactus(seed, tall = true) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#4d7c47', roughness: 0.72, metalness: 0.0 });
    const h = tall ? 1.85 + (seed % 3) * 0.28 : 1.15;
    const makeRibbedBody = (height, radius) => {
      const geo = new THREE.CylinderGeometry(radius * 0.94, radius, height, 28, 8, false);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
        const a = Math.atan2(z, x);
        const rib = 1 + Math.sin(a * 10) * 0.095;
        pos.setX(i, x * rib); pos.setZ(i, z * rib); pos.setY(i, y);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const body = new THREE.Mesh(makeRibbedBody(h, 0.175), mat);
    body.position.y = h * 0.5;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 22, 16), mat);
    cap.position.y = h;
    g.add(body, cap);

    if (tall) {
      const armCurveL = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, h * 0.44, 0),
        new THREE.Vector3(-0.46, h * 0.46, 0),
        new THREE.Vector3(-0.5, h * 0.78, 0),
      ]);
      const armL = new THREE.Mesh(new THREE.TubeGeometry(armCurveL, 18, 0.11, 16, false), mat);
      const capL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat);
      capL.position.set(-0.5, h * 0.78, 0);
      g.add(armL, capL);
      if (seed % 2 === 0) {
        const armCurveR = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, h * 0.56, 0),
          new THREE.Vector3(0.42, h * 0.58, 0),
          new THREE.Vector3(0.45, h * 0.88, 0),
        ]);
        const armR = new THREE.Mesh(new THREE.TubeGeometry(armCurveR, 18, 0.1, 16, false), mat);
        const capR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat);
        capR.position.set(0.45, h * 0.88, 0);
        g.add(armR, capR);
      }
    }
    return g;
  }

  function createWorldThreeRenderer(canvas, opts) {
    if (typeof THREE === 'undefined' || !canvas) return null;
    const {
      worldWidth,
      getBlockHeightAt,
      getSlopeAngleDeg,
      playerAssets,
      critterAssets,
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 700 ? 1.25 : 2));
    renderer.setSize(vw, vh, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = vw >= 700;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2('#cfe8ed', 0.012);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(40, vw / vh, 0.5, 220);
    camera.position.set(2.2, 1.3, 16.5);

    // Balanced serene lighting (rich shadows & highlights, ZERO neon glare!)
    const hemiLight = new THREE.HemisphereLight('#dceeff', '#6b8c58', 0.95);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight('#fff1d2', 1.05);
    dirLight.position.set(14, 22, 16);
    dirLight.castShadow = true;
    const shadowResolution = window.innerWidth < 700 ? 512 : 1024;
    dirLight.shadow.mapSize.set(shadowResolution, shadowResolution);
    Object.assign(dirLight.shadow.camera, { left: -19, right: 19, top: 13, bottom: -13, near: 1, far: 65 });
    dirLight.shadow.bias = -0.0003;
    dirLight.shadow.normalBias = 0.03;
    scene.add(dirLight, dirLight.target);
    const rimLight = new THREE.DirectionalLight('#d6eaff', 0.36);
    rimLight.position.set(-14, 12, -12);
    scene.add(rimLight);
    const lightningLight = new THREE.DirectionalLight('#d8ebff', 0);
    lightningLight.position.set(0, 24, 6);
    scene.add(lightningLight);

    // ================ TEXTURE & GLB LOADERS ================
    const texLoader = new THREE.TextureLoader();
    const gltfLoader = typeof THREE.GLTFLoader === 'function' ? new THREE.GLTFLoader() : null;
    const rawTemplates = new Map();
    let pendingLoads = 0;

    function loadTex(url, isColor = true) {
      pendingLoads++;
      const t = texLoader.load(
        url,
        () => { pendingLoads = Math.max(0, pendingLoads - 1); },
        undefined,
        () => { pendingLoads = Math.max(0, pendingLoads - 1); }
      );
      t.encoding = isColor ? THREE.sRGBEncoding : THREE.LinearEncoding;
      t.anisotropy = 4;
      return t;
    }

    // Load botanical leaf alpha-cutout textures & AmbientCG CC0 bark PBR sets!
    const leafTextures = {
      oak: loadTex(LEAF_DIR + 'oak.png', true),
      oak_autumn: loadTex(LEAF_DIR + 'oak_autumn.png', true),
      ash: loadTex(LEAF_DIR + 'ash.png', true),
      aspen: loadTex(LEAF_DIR + 'aspen.png', true),
      pine: loadTex(LEAF_DIR + 'pine.png', true),
      pine_snow: loadTex(LEAF_DIR + 'pine_snow.png', true),
      sakura: loadTex(LEAF_DIR + 'sakura.png', true),
      palm: loadTex(LEAF_DIR + 'palm.png', true),
    };
    const barkSets = {
      Bark001: { color: loadTex(BARK_DIR + 'Bark001_color.jpg', true), normal: loadTex(BARK_DIR + 'Bark001_normal.jpg', false) },
      Bark003: { color: loadTex(BARK_DIR + 'Bark003_color.jpg', true), normal: loadTex(BARK_DIR + 'Bark003_normal.jpg', false) },
      Bark008: { color: loadTex(BARK_DIR + 'Bark008_color.jpg', true), normal: loadTex(BARK_DIR + 'Bark008_normal.jpg', false) },
      Bark012: { color: loadTex(BARK_DIR + 'Bark012_color.jpg', true), normal: loadTex(BARK_DIR + 'Bark012_normal.jpg', false) },
    };
    const groundGrassImg = new Image(); groundGrassImg.src = BARK_DIR + 'ground_grass.jpg';
    const groundDirtImg = new Image(); groundDirtImg.src = BARK_DIR + 'ground_dirt.jpg';
    groundGrassImg.onload = () => { activeTexBiome = null; };
    groundDirtImg.onload = () => { activeTexBiome = null; };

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
              box.getSize(size); box.getCenter(center);
              root.userData.normSize = size;
              root.userData.normCenter = center;
              root.userData.normMinY = box.min.y;
            }
            resolve(root || null);
          },
          undefined,
          () => { pendingLoads = Math.max(0, pendingLoads - 1); resolve(null); }
        );
      });
      rawTemplates.set(filename, p);
      return p;
    }

    function instantiateModel(template, spec, opts2 = {}) {
      if (!template) return null;
      const clone = template.clone(true);
      const size = template.userData.normSize;
      const center = template.userData.normCenter;
      const minY = template.userData.normMinY;
      const targetS = typeof spec === 'number' ? spec : spec.s;
      const byMax = typeof spec === 'object' && Boolean(spec.byMax);
      const denom = byMax ? Math.max(0.01, size.x, size.y, size.z) : Math.max(0.01, size.y);
      const scale = targetS / denom;
      const wrap = new THREE.Group();
      // Preserve exporter unit conversions and root transforms (some GLBs use cm).
      clone.scale.multiplyScalar(scale);
      clone.position.set((clone.position.x - center.x) * scale,
        (clone.position.y - minY) * scale, (clone.position.z - center.z) * scale);
      clone.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (opts2.smoothStone && child.geometry) {
          child.geometry = child.geometry.clone();
          smoothStoneNormals(child.geometry, 52);
        }
        const cloneMaterial = (source) => {
          const mat = source.clone();
          if ('roughness' in mat) mat.roughness = opts2.roughness !== undefined ? opts2.roughness : 0.88;
          if ('metalness' in mat) mat.metalness = 0.0;
          if (opts2.tint && mat.color) mat.color.multiply(hex(opts2.tint));
          if (opts2.liftAlbedo && mat.color) mat.color.lerp(new THREE.Color('#ffffff'), opts2.liftAlbedo);
          return mat;
        };
        child.material = Array.isArray(child.material) ? child.material.map(cloneMaterial) : cloneMaterial(child.material);
      });
      wrap.add(clone);
      return wrap;
    }

    // Build a high-detail EZ-Tree (cached per variant key so cloning across world is instant!)
    const ezTreeCache = new Map();
    let totalHeroTris = 0;
    function buildEzTreeCached(cacheKey, presetName, overrides = {}, targetHeight = 3.8) {
      if (ezTreeCache.has(cacheKey)) return ezTreeCache.get(cacheKey);
      if (typeof window.EzTree === 'undefined') return null;

      const tree = new window.EzTree.Tree();
      const baseJson = JSON.parse(JSON.stringify(window.EzTree.loadPreset(presetName)));
      // Merge overrides cleanly
      const merge = (dst, src) => {
        for (const k of Object.keys(src)) {
          if (src[k] !== null && typeof src[k] === 'object' && src[k].constructor === Object && dst[k] && typeof dst[k] === 'object') {
            merge(dst[k], src[k]);
          } else {
            dst[k] = src[k];
          }
        }
      };
      merge(baseJson, overrides);
      // Force silky-smooth radial segments & sections on trunk & branches!
      if (baseJson.branch && baseJson.branch.segments) {
        baseJson.branch.segments['0'] = Math.max(12, baseJson.branch.segments['0'] || 10);
        baseJson.branch.segments['1'] = Math.max(8, baseJson.branch.segments['1'] || 7);
        baseJson.branch.segments['2'] = Math.max(6, baseJson.branch.segments['2'] || 5);
        baseJson.branch.segments['3'] = Math.max(5, baseJson.branch.segments['3'] || 4);
      }
      if (baseJson.branch && baseJson.branch.sections) {
        baseJson.branch.sections['0'] = Math.max(12, baseJson.branch.sections['0'] || 10);
        baseJson.branch.sections['1'] = Math.max(8, baseJson.branch.sections['1'] || 6);
      }
      tree.options.copy(baseJson);
      tree.options.bark.flatShading = false;
      tree.options.bark.textured = true;
      const barkKey = baseJson.bark.type && barkSets[baseJson.bark.type] ? baseJson.bark.type : 'Bark001';
      tree.options.bark.maps = {
        color: barkSets[barkKey].color,
        normal: barkSets[barkKey].normal,
        ao: null,
        roughness: null,
      };
      const leafKey = baseJson.leaves.type && leafTextures[baseJson.leaves.type] ? baseJson.leaves.type : 'oak';
      tree.options.leaves.map = leafTextures[leafKey];
      tree.options.leaves.roundedNormals = true;
      tree.options.leaves.billboard = 'double';
      tree.generate();

      // Hide leaves mesh cleanly when count === 0 (bare storm/gale trees)
      if (!baseJson.leaves.count) {
        tree.leavesMesh.visible = false;
      }

      // Normalize height so bottom rests at local y = 0.00
      tree.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(tree);
      const sz = new THREE.Vector3(); const ct = new THREE.Vector3();
      box.getSize(sz); box.getCenter(ct);
      const scale = targetHeight / Math.max(0.01, sz.y);

      const entry = {
        branchGeo: tree.branchesMesh.geometry,
        branchMat: tree.branchesMesh.material,
        leafGeo: tree.leavesMesh.geometry,
        leafMat: tree.leavesMesh.material,
        hasLeaves: Boolean(baseJson.leaves.count),
        offset: new THREE.Vector3(-ct.x * scale, -box.min.y * scale, -ct.z * scale),
        scale,
        tris: tree.triangleCount,
      };
      ezTreeCache.set(cacheKey, entry);
      totalHeroTris += entry.tris;
      return entry;
    }

    function spawnEzTreeInstance(entry) {
      if (!entry) return null;
      const wrap = new THREE.Group();
      const inner = new THREE.Group();
      inner.scale.setScalar(entry.scale);
      inner.position.copy(entry.offset);
      const bm = new THREE.Mesh(entry.branchGeo, entry.branchMat);
      inner.add(bm);
      if (entry.hasLeaves) {
        const lm = new THREE.Mesh(entry.leafGeo, entry.leafMat);
        inner.add(lm);
      }
      wrap.add(inner);
      wrap.userData.leafMat = entry.leafMat;
      return wrap;
    }

    // ================ SKY, STARS, SUN/MOON, OCEAN, RIDGES ================
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uTop: { value: hex('#5caee4') }, uMid: { value: hex('#a7dcf6') }, uHor: { value: hex('#ffe8c9') } },
      vertexShader: `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; varying vec3 vWorldPos; void main() { float h = normalize(vWorldPos).y; float t1 = smoothstep(-0.18, 0.16, h); float t2 = smoothstep(0.14, 0.62, h); vec3 col = mix(uHor, uMid, t1); col = mix(col, uTop, t2); gl_FragColor = vec4(col, 1.0); }`,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(130, 32, 20), skyMat);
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
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', map: softDotTex, size: 1.15, transparent: true, opacity: 0, fog: false, depthWrite: false, alphaTest: 0.02 });
    const skyStars = new THREE.Points(starGeo, starMat);
    scene.add(skyStars);

    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 32, 24),
      new THREE.MeshBasicMaterial({ color: '#fff7dc', fog: false, toneMapped: false })
    );
    sunOrb.position.set(15, 13, -64);
    scene.add(sunOrb);
    const sunHaloMat = new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,248,214,0.88)', 'rgba(255,216,144,0.28)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    });
    const sunHalo = new THREE.Sprite(sunHaloMat);
    sunHalo.scale.set(11, 11, 1);
    sunOrb.add(sunHalo);

    // Coastal animated shimmering ocean
    const oceanGeo = new THREE.PlaneGeometry(140, 36, 48, 12);
    oceanGeo.rotateX(-Math.PI * 0.5);
    const waterCanvas = document.createElement('canvas'); waterCanvas.width = waterCanvas.height = 256;
    const waterCtx = waterCanvas.getContext('2d');
    const normalPixels = waterCtx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const u = x / 256 * Math.PI * 2, v = y / 256 * Math.PI * 2;
      const dx = .35 * Math.cos(u * 3 + v * 7) + .17 * Math.cos(u * 8 - v * 5);
      const dy = .55 * Math.cos(u * 3 + v * 7) - .22 * Math.cos(u * 8 - v * 5);
      const idx = (y * 256 + x) * 4;
      normalPixels.data[idx] = 128 + dx * 55; normalPixels.data[idx + 1] = 128 + dy * 55;
      normalPixels.data[idx + 2] = 245; normalPixels.data[idx + 3] = 255;
    }
    waterCtx.putImageData(normalPixels, 0, 0);
    const waterNormal = new THREE.CanvasTexture(waterCanvas);
    waterNormal.wrapS = waterNormal.wrapT = THREE.RepeatWrapping; waterNormal.repeat.set(18, 8);
    const oceanMat = new THREE.MeshStandardMaterial({ color: '#197d9e', roughness: 0.3, metalness: 0.08, normalMap: waterNormal, normalScale: new THREE.Vector2(.42, .42) });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(0, -1.85, -20);
    oceanMesh.visible = false;
    scene.add(oceanMesh);
    const oceanGlints = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 4),
      new THREE.MeshBasicMaterial({ color: '#e8ffff', transparent: true, opacity: .4, depthWrite: false }), 48
    );
    oceanGlints.frustumCulled = false;
    oceanGlints.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const oceanGlintDummy = new THREE.Object3D();
    scene.add(oceanGlints);

    // 3-layer atmospheric hazy mountain ridges (gradient mist base + soft sunlit rim!)
    const ridgeFar = makeAtmosphericRidge(140, 5.4, 2.2, 1.0, 0.4, '#7fb0aa', '#cfe8ed', 0.16);
    ridgeFar.position.set(0, 0, -38);
    const ridgeMid = makeAtmosphericRidge(140, 3.0, 1.75, 0.85, 2.1, '#5a946b', '#cfe8ed', 0.1);
    ridgeMid.position.set(0, 0, -25);
    const ridgeNear = makeAtmosphericRidge(140, 0.9, 1.0, 0.45, 4.3, '#477e54', '#cfe8ed', 0.05);
    ridgeNear.position.set(0, 0, -14);
    scene.add(ridgeFar, ridgeMid, ridgeNear);

    // The distant landscape uses actual meshes at several depths.
    const scenicTreeModels = {
      meadow: ['tree_common_1', 'tree_birch_1'], forest: ['tree_pine_1', 'tree_common_2'],
      snow: ['tree_pine_snow_1', 'birch_snow'], autumn: ['tree_autumn_1', 'tree_birch_autumn'],
      asia: ['bamboo_1', 'tree_willow_1'], storm: ['tree_dead_1', 'tree_pine_1'],
      ruins: ['tree_dead_2', 'tree_common_1'], gale: ['tree_dead_1', 'willow_dead_1'],
    };
    function scenicModel(name, size) {
      const group = new THREE.Group();
      loadTemplate(name + '.glb').then((template) => {
        if (template) group.add(instantiateModel(template, size));
      });
      return group;
    }
    const scenicWorld = typeof window.createScenicWorld === 'function'
      ? window.createScenicWorld(scene,
        (i, biome) => { const trees = scenicTreeModels[biome] || scenicTreeModels.meadow; return scenicModel(trees[i % trees.length], 4.5); },
        (i) => scenicModel(i % 2 ? 'tree_palm_1' : 'tree_palm_2', 4.0))
      : null;

    // Soft Painterly Dreamy Clouds (NO faceted clay lumps!)
    const cloudTextures = [makePainterlyCloudTexture(0), makePainterlyCloudTexture(1), makePainterlyCloudTexture(2)];
    const cloudsGroup = new THREE.Group();
    const cloudSlots = [];
    for (let i = 0; i < 9; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTextures[i % 3], color: '#ffffff', transparent: true, opacity: 0.92, depthWrite: false, fog: false,
      });
      const sp = new THREE.Sprite(mat);
      const baseZ = -24 - (i % 3) * 8;
      const baseY = 6.8 + (i % 4) * 1.65;
      const wScale = 7.4 + (i % 3) * 2.2;
      sp.scale.set(wScale, wScale * 0.48, 1);
      sp.position.set(-30 + i * 7.5, baseY, baseZ);
      cloudsGroup.add(sp);
      cloudSlots.push({ sp, mat, baseY, baseZ, speed: 0.32 + (i % 4) * 0.15, span: 72 });
    }
    scene.add(cloudsGroup);

    // Wide, feathered shafts tint the atmosphere without obscuring the path.
    const shaftCanvas = document.createElement('canvas');
    shaftCanvas.width = 128; shaftCanvas.height = 256;
    const shaftCtx = shaftCanvas.getContext('2d');
    const shaftGradient = shaftCtx.createLinearGradient(0, 0, 128, 0);
    shaftGradient.addColorStop(0, 'rgba(255,255,255,0)');
    shaftGradient.addColorStop(0.5, 'rgba(255,255,255,0.7)');
    shaftGradient.addColorStop(1, 'rgba(255,255,255,0)');
    shaftCtx.fillStyle = shaftGradient; shaftCtx.fillRect(0, 0, 128, 256);
    shaftCtx.globalCompositeOperation = 'destination-in';
    const shaftFade = shaftCtx.createLinearGradient(0, 0, 0, 256);
    shaftFade.addColorStop(0, 'rgba(0,0,0,0)'); shaftFade.addColorStop(.24, 'rgba(0,0,0,1)');
    shaftFade.addColorStop(.7, 'rgba(0,0,0,1)'); shaftFade.addColorStop(1, 'rgba(0,0,0,0)');
    shaftCtx.fillStyle = shaftFade; shaftCtx.fillRect(0, 0, 128, 256);
    const shaftTexture = new THREE.CanvasTexture(shaftCanvas);
    const shafts = [];
    for (let i = 0; i < 4; i++) {
      const material = new THREE.SpriteMaterial({ map: shaftTexture, color: '#fff0ca', transparent: true, opacity: 0.08, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
      const sprite = new THREE.Sprite(material);
      sprite.scale.set(2.3 + i * 0.65, 17, 1);
      sprite.material.rotation = -0.32;
      scene.add(sprite);
      shafts.push(sprite);
    }


    // Ambient Sky Birds
    const birdsGroup = new THREE.Group();
    const birdSlots = [];
    const birdMat = new THREE.MeshBasicMaterial({ color: '#314454', side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.075), birdMat); wL.position.x = -0.2;
      const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.075), birdMat); wR.position.x = 0.2;
      bg.add(wL, wR);
      birdsGroup.add(bg);
      birdSlots.push({ g: bg, wL, wR, speed: 1.35 + (i % 3) * 0.42, phase: i * 1.7 });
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
    const deckMat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0.0 });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.receiveShadow = true;
    scene.add(deckMesh);

    const cliffGeo = new THREE.BufferGeometry();
    const cliffPositions = new Float32Array(deckVertCount * 3);
    const cliffUVs = new Float32Array(deckVertCount * 2);
    cliffGeo.setAttribute('position', new THREE.BufferAttribute(cliffPositions, 3));
    cliffGeo.setAttribute('uv', new THREE.BufferAttribute(cliffUVs, 2));
    cliffGeo.setIndex(deckIndices);
    const cliffMat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0.0 });
    const cliffMesh = new THREE.Mesh(cliffGeo, cliffMat);
    cliffMesh.receiveShadow = true;
    scene.add(cliffMesh);

    // Small, instanced plants give the shoulders of the trail actual depth.
    // The open middle lane keeps the player and interactable objects readable.
    const plantGeo = new THREE.BufferGeometry();
    const grassVertices = [];
    // Bent, narrow blades with varied heights replace the old triangular spikes.
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI / 3.5;
      const lean = 0.10 + (i % 3) * 0.055;
      const height = 0.32 + (i % 4) * 0.065;
      const dx = Math.cos(angle), dz = Math.sin(angle), width = 0.024;
      const ax = -dz * width, az = dx * width;
      grassVertices.push(-ax, 0, -az, ax, 0, az, dx * lean * .55 + ax * .5, height * .65, dz * lean * .55 + az * .5);
      grassVertices.push(-ax, 0, -az, dx * lean * .55 + ax * .5, height * .65, dz * lean * .55 + az * .5, dx * lean * .55 - ax * .5, height * .65, dz * lean * .55 - az * .5);
      grassVertices.push(dx * lean * .55 - ax * .5, height * .65, dz * lean * .55 - az * .5, dx * lean * .55 + ax * .5, height * .65, dz * lean * .55 + az * .5, dx * lean, height, dz * lean);
    }
    plantGeo.setAttribute('position', new THREE.Float32BufferAttribute(grassVertices, 3));
    plantGeo.computeVertexNormals();
    const plantMat = new THREE.MeshLambertMaterial({ color: '#80b95d', side: THREE.DoubleSide });
    const plantCount = 300;
    const plants = new THREE.InstancedMesh(plantGeo, plantMat, plantCount);
    plants.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    plants.frustumCulled = false;
    scene.add(plants);

    const flowerCanvas = document.createElement('canvas');
    flowerCanvas.width = 96; flowerCanvas.height = 128;
    const flowerCtx = flowerCanvas.getContext('2d');
    flowerCtx.strokeStyle = '#6a9c56'; flowerCtx.lineWidth = 4;
    flowerCtx.beginPath(); flowerCtx.moveTo(48, 126); flowerCtx.quadraticCurveTo(43, 78, 49, 46); flowerCtx.stroke();
    flowerCtx.fillStyle = '#80ad6c';
    flowerCtx.beginPath(); flowerCtx.ellipse(37, 91, 13, 5, .55, 0, Math.PI * 2); flowerCtx.ellipse(58, 76, 12, 5, -.6, 0, Math.PI * 2); flowerCtx.fill();
    flowerCtx.fillStyle = '#fffaf0';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      flowerCtx.beginPath(); flowerCtx.ellipse(48 + Math.cos(a) * 13, 39 + Math.sin(a) * 13, 8, 12, a + Math.PI / 2, 0, Math.PI * 2); flowerCtx.fill();
    }
    flowerCtx.fillStyle = '#edbd5c'; flowerCtx.beginPath(); flowerCtx.arc(48, 39, 7, 0, Math.PI * 2); flowerCtx.fill();
    const flowerTexture = new THREE.CanvasTexture(flowerCanvas);
    flowerTexture.encoding = THREE.sRGBEncoding;
    const flowerGeo = new THREE.PlaneGeometry(0.42, 0.57);
    flowerGeo.translate(0, 0.285, 0);
    const flowerMat = new THREE.MeshBasicMaterial({ map: flowerTexture, color: '#fff4bf', transparent: true, alphaTest: 0.15, side: THREE.DoubleSide, depthWrite: true });
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, 75);
    flowers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    flowers.frustumCulled = false;
    scene.add(flowers);
    const plantDummy = new THREE.Object3D();
    const plantColors = {
      meadow: '#83c65b', forest: '#68a75c', autumn: '#d79b52', asia: '#95bc77',
      ruins: '#839c70', coast: '#b5b679', desert: '#b6a66d', snow: '#d9e7dc',
      storm: '#728473', gale: '#a28d6b',
    };
    const flowerColors = { meadow: '#fff0af', forest: '#e5d8f3', autumn: '#f5bd6a', asia: '#ffd5e4', ruins: '#d7d9bd', coast: '#fff1d4' };

    function updateTrailPlants(camX, biome, elapsed, wind, reducedMotion) {
      plantMat.color.set(plantColors[biome] || plantColors.meadow).multiplyScalar(0.72);
      const hasFlowers = Boolean(flowerColors[biome]);
      flowers.visible = hasFlowers;
      if (hasFlowers) flowerMat.color.set(flowerColors[biome]);
      const spacing = 0.33;
      const first = Math.floor((camX * PX - 25) / spacing);
      let flowerIndex = 0;
      for (let i = 0; i < plantCount; i++) {
        const slot = first + Math.floor(i / 2);
        const lane = i % 2;
        const seed = mod(Math.sin(slot * 127.1 + lane * 311.7) * 43758.5453, 1);
        const wx = (slot * spacing + seed * 0.22) / PX;
        const x = wx * PX - camX * PX;
        const z = lane ? 0.50 + seed * 0.26 : -2.22 + seed * 0.50;
        const height = worldToY(getBlockHeightAt(wx, biome));
        const sparse = biome === 'desert' || biome === 'snow' || biome === 'storm' || biome === 'gale';
        const scale = seed < (sparse ? .6 : .24) ? 0.001 : (sparse ? 0.45 : 0.55) + seed * (sparse ? 0.3 : 0.6);
        const sway = reducedMotion ? 0 : Math.sin(elapsed * 1.6 + slot * 0.46 + lane) * wind;
        plantDummy.position.set(x, height - 0.025, z);
        plantDummy.rotation.set(0, seed * Math.PI, sway);
        plantDummy.scale.setScalar(scale);
        plantDummy.updateMatrix();
        plants.setMatrixAt(i, plantDummy.matrix);
        if (hasFlowers && lane === 0 && slot % 2 === 0 && seed > .45 && flowerIndex < 75) {
          plantDummy.position.y += 0.02;
          plantDummy.rotation.y = 0;
          plantDummy.scale.setScalar(0.55 + seed * 0.45);
          plantDummy.updateMatrix();
          flowers.setMatrixAt(flowerIndex++, plantDummy.matrix);
        }
      }
      plants.instanceMatrix.needsUpdate = true;
      if (hasFlowers) {
        flowers.count = flowerIndex;
        flowers.instanceMatrix.needsUpdate = true;
      }
    }

    const deckTexCache = {};
    const cliffTexCache = {};
    let activeTexBiome = null;
    function ensureBiomeTextures(biome) {
      if (activeTexBiome === biome) return;
      activeTexBiome = biome;
      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      const useGrass = ['meadow', 'forest', 'asia', 'ruins'].includes(biome);
      if (deckTexCache[biome]) deckTexCache[biome].dispose();
      deckTexCache[biome] = makeDeckTexture(pal, groundGrassImg, groundDirtImg, useGrass);
      if (!cliffTexCache[biome]) cliffTexCache[biome] = makeCliffTexture(pal);
      deckMat.map = deckTexCache[biome]; deckMat.needsUpdate = true;
      cliffMat.map = cliffTexCache[biome]; cliffMat.needsUpdate = true;
      ridgeFar.material.uniforms.uColor.value.set(pal.mountainFar);
      ridgeMid.material.uniforms.uColor.value.set(pal.mountainMid);
      ridgeNear.material.uniforms.uColor.value.set(pal.mountainNear);
      oceanMesh.visible = Boolean(pal.ocean);
      ridgeNear.visible = !pal.ocean;
      if (pal.ocean) oceanMat.color.set(pal.ocean);
    }

    // Crisp sprite loader for HD-2D player / NPC
    const spriteTexCache = {};
    function getSpriteTex(src) {
      if (!src) return null;
      if (!spriteTexCache[src]) {
        const t = texLoader.load(src);
        t.encoding = THREE.sRGBEncoding;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.anisotropy = 4;
        spriteTexCache[src] = t;
      }
      return spriteTexCache[src];
    }

    const shadowTex = makeShadowTexture();
    const shadowMatShared = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.62 });

    // Dynamic entity groups
    const propsGroup = new THREE.Group();
    const ledgesGroup = new THREE.Group();
    const thornsGroup = new THREE.Group();
    const signsGroup = new THREE.Group();
    const npcsGroup = new THREE.Group();
    const starsGroup = new THREE.Group();
    const crittersGroup = new THREE.Group();
    scene.add(propsGroup, ledgesGroup, thornsGroup, signsGroup, npcsGroup, starsGroup, crittersGroup);

    // Preload smooth textured EZ-Tree rock/flower GLBs + ruins architecture GLBs
    const sharedModels = {};
    const preloadFiles = ['ez_rock1.glb', 'ez_rock2.glb', 'ez_rock3.glb', 'ez_flower_blue.glb', 'ez_flower_white.glb', 'ez_flower_yellow.glb', 'arch.glb', 'column.glb', 'column_broken2.glb', 'bonfire.glb', 'torch.glb', 'tree_common_1.glb', 'tree_common_2.glb', 'tree_birch_1.glb', 'tree_pine_1.glb', 'tree_pine_2.glb', 'tree_autumn_1.glb', 'tree_autumn_2.glb', 'tree_birch_autumn.glb', 'tree_pine_snow_1.glb', 'tree_pine_snow_2.glb', 'tree_palm_1.glb', 'tree_palm_2.glb', 'tree_dead_1.glb', 'tree_dead_2.glb', 'bamboo_1.glb', 'bamboo_2.glb', 'cactus_1.glb', 'cactus_2.glb', 'bush_1.glb', 'bush_2.glb', 'bush_snow_1.glb'];
    const preloadPromise = Promise.all(preloadFiles.map((f) => loadTemplate(f).then((tpl) => { if (tpl) sharedModels[f] = tpl; })));

    let builtPropsBiome = null;
    let builtPropsToken = 0;
    let builtPropEntries = []; // { obj, x, z, phase }
    let activeLeafMaterials = [];

    function makeTreeVariantsForBiome(biome) {
      const variants = [];
      if (biome === 'meadow') {
        variants.push(buildEzTreeCached('meadow_oak1', 'oak_medium', { seed: 35729, bark: { type: 'Bark001', tint: 0xb8a38d }, leaves: { type: 'oak', count: 24, size: 3.35, tint: 0xdff5c8, alphaTest: 0.4 } }, 3.95));
        variants.push(buildEzTreeCached('meadow_oak2', 'oak_small', { seed: 11204, bark: { type: 'Bark001', tint: 0xccb8a2 }, leaves: { type: 'ash', count: 22, size: 3.25, tint: 0xe6f9d2, alphaTest: 0.38 } }, 3.65));
        variants.push(buildEzTreeCached('meadow_aspen', 'aspen_medium', { seed: 55102, bark: { type: 'Bark001', tint: 0xeee9e0 }, leaves: { type: 'oak', count: 24, size: 3.05, tint: 0xd2f0b8, alphaTest: 0.38 } }, 4.1));
      } else if (biome === 'forest') {
        variants.push(buildEzTreeCached('forest_pine1', 'pine_medium', { seed: 13977, bark: { type: 'Bark003', tint: 0x997c65 }, leaves: { type: 'pine', count: 34, size: 1.9, tint: 0xd2ebd0, alphaTest: 0.28 } }, 4.55));
        variants.push(buildEzTreeCached('forest_pine2', 'pine_large', { seed: 28411, bark: { type: 'Bark003', tint: 0x8f735e }, leaves: { type: 'pine', count: 34, size: 1.95, tint: 0xbedcb8, alphaTest: 0.28 } }, 4.95));
        variants.push(buildEzTreeCached('forest_oak', 'oak_medium', { seed: 44129, bark: { type: 'Bark008', tint: 0x8e8068 }, leaves: { type: 'oak', count: 24, size: 3.1, tint: 0x8fc98c, alphaTest: 0.38 } }, 3.9));
      } else if (biome === 'autumn') {
        variants.push(buildEzTreeCached('autumn_oak1', 'oak_medium', { seed: 61205, bark: { type: 'Bark001', tint: 0xa68e78 }, leaves: { type: 'oak_autumn', count: 24, size: 3.35, tint: 0xffffff, alphaTest: 0.4 } }, 4.0));
        variants.push(buildEzTreeCached('autumn_birch', 'aspen_medium', { seed: 77431, bark: { type: 'Bark001', tint: 0xf0ece4 }, leaves: { type: 'aspen', count: 24, size: 3.2, tint: 0xffe09a, alphaTest: 0.35 } }, 4.2));
        variants.push(buildEzTreeCached('autumn_crimson', 'ash_medium', { seed: 82319, bark: { type: 'Bark001', tint: 0x9c7c66 }, leaves: { type: 'oak_autumn', count: 24, size: 3.2, tint: 0xffa878, alphaTest: 0.4 } }, 3.8));
      } else if (biome === 'snow') {
        variants.push(buildEzTreeCached('snow_pine1', 'pine_medium', { seed: 13977, bark: { type: 'Bark003', tint: 0x9c8978 }, leaves: { type: 'pine_snow', count: 36, size: 1.9, tint: 0xffffff, alphaTest: 0.28 } }, 4.35));
        variants.push(buildEzTreeCached('snow_pine2', 'pine_small', { seed: 31902, bark: { type: 'Bark003', tint: 0x8f7d6e }, leaves: { type: 'pine_snow', count: 34, size: 1.85, tint: 0xf0f6ff, alphaTest: 0.28 } }, 3.85));
        variants.push(buildEzTreeCached('snow_birch', 'aspen_small', { seed: 44198, bark: { type: 'Bark001', tint: 0xebeef2 }, leaves: { type: 'pine_snow', count: 14, size: 2.0, tint: 0xe6f0fa, alphaTest: 0.35 } }, 3.6));
      } else if (biome === 'asia') {
        variants.push(buildEzTreeCached('asia_sakura1', 'oak_medium', { seed: 91234, branch: { angle: { 1: 62, 2: 52, 3: 36 }, gnarliness: { 0: 0.14, 1: 0.18, 2: 0.12, 3: 0.08 } }, bark: { type: 'Bark003', tint: 0x6b5046 }, leaves: { type: 'sakura', count: 26, size: 3.55, tint: 0xffc6d9, alphaTest: 0.34 } }, 3.95));
        variants.push(buildEzTreeCached('asia_sakura2', 'ash_small', { seed: 48291, branch: { angle: { 1: 58, 2: 48, 3: 34 } }, bark: { type: 'Bark003', tint: 0x73564c }, leaves: { type: 'sakura', count: 24, size: 3.4, tint: 0xffb8cf, alphaTest: 0.34 } }, 3.7));
      } else if (biome === 'storm') {
        variants.push(buildEzTreeCached('storm_dead1', 'oak_medium', { seed: 51923, branch: { force: { direction: { x: -0.7, y: 0.7, z: 0 }, strength: 0.05 }, gnarliness: { 0: 0.22, 1: 0.28, 2: 0.25, 3: 0.18 } }, bark: { type: 'Bark012', tint: 0x78726e }, leaves: { type: 'oak', count: 0 } }, 3.85));
        variants.push(buildEzTreeCached('storm_dead2', 'ash_small', { seed: 67812, branch: { force: { direction: { x: -0.8, y: 0.6, z: 0 }, strength: 0.06 }, gnarliness: { 0: 0.26, 1: 0.3, 2: 0.22, 3: 0.15 } }, bark: { type: 'Bark012', tint: 0x696460 }, leaves: { type: 'oak', count: 0 } }, 3.5));
      } else if (biome === 'gale') {
        variants.push(buildEzTreeCached('gale_bent1', 'ash_medium', { seed: 39182, branch: { force: { direction: { x: -0.95, y: 0.3, z: 0 }, strength: 0.09 }, gnarliness: { 0: 0.16, 1: 0.22, 2: 0.2, 3: 0.14 } }, bark: { type: 'Bark012', tint: 0x7a6558 }, leaves: { type: 'oak_autumn', count: 8, size: 2.35, tint: 0xd9a07e, alphaTest: 0.42 } }, 3.8));
        variants.push(buildEzTreeCached('gale_bent2', 'oak_small', { seed: 84129, branch: { force: { direction: { x: -0.95, y: 0.28, z: 0 }, strength: 0.1 }, gnarliness: { 0: 0.2, 1: 0.24, 2: 0.22, 3: 0.16 } }, bark: { type: 'Bark012', tint: 0x6b5a50 }, leaves: { type: 'oak', count: 0 } }, 3.45));
      } else if (biome === 'ruins') {
        variants.push(buildEzTreeCached('ruins_moss', 'oak_small', { seed: 19283, branch: { gnarliness: { 0: 0.22, 1: 0.25, 2: 0.18, 3: 0.12 } }, bark: { type: 'Bark008', tint: 0x7f8876 }, leaves: { type: 'oak', count: 16, size: 2.6, tint: 0x9ec296, alphaTest: 0.4 } }, 3.4));
      }
      return variants.filter(Boolean);
    }

    function makeBushVariant(biome) {
      const leafMap = {
        meadow: { type: 'oak', tint: 0xd6f2c0 },
        forest: { type: 'ash', tint: 0x96c794 },
        autumn: { type: 'oak_autumn', tint: 0xffd0a0 },
        snow: { type: 'pine_snow', tint: 0xf4f9ff },
        asia: { type: 'sakura', tint: 0xfff0f5 },
        ruins: { type: 'oak', tint: 0x8fb08e },
        storm: { type: 'ash', tint: 0x7c8c84 },
        gale: { type: 'oak_autumn', tint: 0xbf8c6c },
        desert: { type: 'ash', tint: 0x9cb078 },
        coast: { type: 'ash', tint: 0x9fd08e },
      };
      const cfg = leafMap[biome] || leafMap.meadow;
      return buildEzTreeCached(
        `bush_${biome}`,
        'bush_1',
        { bark: { type: 'Bark001', tint: 0x8f7a66 }, leaves: { type: cfg.type, count: 18, size: 3.0, tint: cfg.tint, alphaTest: 0.38 } },
        1.32
      );
    }

    const trailDetails = window.createTrailDetails({ scene, loadTemplate, instantiateModel,
      worldWidth, getBlockHeightAt, shadowMaterial: shadowMatShared, unitScale: PX, groundBase: GROUND_Y_BASE });
    const propShadowGeo = new THREE.PlaneGeometry(2.8, 1.4);
    function rebuildBiomeProps(biome, midProps, farTrees) {
      while (propsGroup.children.length) propsGroup.remove(propsGroup.children[0]);
      builtPropEntries = [];
      activeLeafMaterials = [];
      builtPropsBiome = biome;
      const token = ++builtPropsToken;

      // Downloaded CC0 Quaternius models provide the visible vegetation in each habitat.
      const treesByBiome = {
        meadow: ['tree_common_1.glb', 'tree_common_2.glb', 'tree_birch_1.glb'],
        forest: ['tree_pine_1.glb', 'tree_pine_2.glb', 'tree_common_1.glb'],
        autumn: ['tree_autumn_1.glb', 'tree_autumn_2.glb', 'tree_birch_autumn.glb'],
        snow: ['tree_pine_snow_1.glb', 'tree_pine_snow_2.glb'],
        desert: ['tree_palm_1.glb', 'tree_palm_2.glb'],
        coast: ['tree_palm_1.glb', 'tree_palm_2.glb'],
        asia: ['tree_birch_1.glb', 'bamboo_1.glb', 'bamboo_2.glb'],
        storm: ['tree_dead_1.glb', 'tree_dead_2.glb'],
        gale: ['tree_dead_1.glb', 'tree_autumn_1.glb'],
        ruins: ['tree_common_1.glb', 'tree_dead_1.glb'],
      };

      preloadPromise.then(() => {
        if (token !== builtPropsToken) return;
        const addHeroTree = (i, x, z, phase, scaleMult = 1.0, rotY = 0) => {
          let obj = null;
          if (biome === 'ruins' && i % 4 !== 3) {
            const rf = i % 3 === 0 ? 'arch.glb' : i % 3 === 1 ? 'column.glb' : 'column_broken2.glb';
            if (sharedModels[rf]) {
              const size = rf === 'arch.glb' ? 3.5 : rf === 'column.glb' ? 3.0 : 2.15;
              obj = instantiateModel(sharedModels[rf], { s: size * scaleMult, byMax: rf === 'column_broken2.glb' }, { liftAlbedo: 0.14 });
            }
          } else {
            const choices = treesByBiome[biome] || treesByBiome.meadow;
            const file = choices[i % choices.length];
            if (sharedModels[file]) obj = instantiateModel(sharedModels[file], { s: 4.0 * scaleMult });
          }
          if (!obj) return;
          obj.rotation.y = rotY;
          obj.traverse((child) => { if (child.isMesh) child.castShadow = true; });
          propsGroup.add(obj);
          const shadow = new THREE.Mesh(propShadowGeo, shadowMatShared);
          shadow.rotation.x = -Math.PI / 2;
          shadow.scale.setScalar(scaleMult);
          propsGroup.add(shadow);
          builtPropEntries.push({ obj, shadow, x, z, phase, sway: !(biome === 'ruins' && i % 4 !== 3) });
        };

        const addBushOrRock = (i, x, z, phase, scaleMult = 1.0, rotY = 0) => {
          let obj = null;
          if (biome === 'desert' && i % 2 === 0) {
            const file = i % 4 === 0 ? 'cactus_1.glb' : 'cactus_2.glb';
            if (sharedModels[file]) obj = instantiateModel(sharedModels[file], { s: 1.8 * scaleMult });
          } else if (i % 3 === 1 || biome === 'storm' || biome === 'gale' || biome === 'coast') {
            const rf = `ez_rock${(i % 3) + 1}.glb`;
            if (sharedModels[rf]) {
              const rockTint = biome === 'snow' ? '#e8f2fc' : biome === 'desert' ? '#e0bf96' : biome === 'autumn' ? '#d4b29c' : biome === 'storm' ? '#8c99a6' : biome === 'ruins' ? '#b0bcb4' : '#ffffff';
              obj = instantiateModel(sharedModels[rf], { s: 1.05 * scaleMult, byMax: true }, { tint: rockTint, roughness: 0.92 });
            }
          } else {
            const file = biome === 'snow' ? 'bush_snow_1.glb' : (i % 2 ? 'bush_1.glb' : 'bush_2.glb');
            if (sharedModels[file]) obj = instantiateModel(sharedModels[file], { s: 1.3 * scaleMult });
          }
          if (!obj) return;
          obj.rotation.y = rotY;
          propsGroup.add(obj);
          builtPropEntries.push({ obj, x, z, phase, sway: Boolean(obj.userData.leafMat) });
        };

        const addFlower = (i, x, z, phase, scaleMult = 1.0, rotY = 0) => {
          let obj = null;
          if (biome === 'ruins' && i % 3 === 0 && sharedModels['bonfire.glb']) {
            obj = instantiateModel(sharedModels['bonfire.glb'], { s: 0.85, byMax: true }, { roughness: 0.85 });
          } else if (biome === 'snow' || biome === 'desert' || biome === 'storm' || biome === 'gale') {
            const rf = `ez_rock${(i % 3) + 1}.glb`;
            if (sharedModels[rf]) {
              const rockTint = biome === 'snow' ? '#e8f2fc' : biome === 'desert' ? '#e0bf96' : '#96a0a8';
              obj = instantiateModel(sharedModels[rf], { s: 0.48 * scaleMult, byMax: true }, { tint: rockTint, roughness: 0.92 });
            }
          } else {
            const fChoices = biome === 'asia'
              ? ['ez_flower_white.glb', 'ez_flower_blue.glb']
              : ['ez_flower_yellow.glb', 'ez_flower_white.glb', 'ez_flower_blue.glb'];
            const ff = fChoices[i % fChoices.length];
            if (sharedModels[ff]) {
              obj = instantiateModel(sharedModels[ff], { s: 0.44 * scaleMult, byMax: true }, { roughness: 0.8 });
            }
          }
          if (!obj) return;
          obj.rotation.y = rotY;
          propsGroup.add(obj);
          builtPropEntries.push({ obj, x, z, phase, sway: !['snow', 'desert', 'storm', 'gale', 'ruins'].includes(biome) });
        };

        for (let i = 0; i < midProps.length; i++) {
          const p = midProps[i];
          const k = p.kind || 'tree';
          if (k === 'flower') addFlower(i, p.x, -0.92 - (i % 2) * 0.25, i * 1.13, 0.95 + (i % 3) * 0.12, i * 1.2);
          else if (k === 'bush') addBushOrRock(i, p.x, -1.06 - (i % 2) * 0.28, i * 1.07, 0.9 + (i % 3) * 0.14, i * 0.9);
          else addHeroTree(i, p.x, -1.32 - (i % 2) * 0.34, i * 0.95, 0.92 + (i % 3) * 0.1, i * 0.72);
        }
        for (let i = 0; i < farTrees.length; i++) {
          const ft = farTrees[i];
          addHeroTree(i + 50, ft.x, -1.9 - (i % 2) * 0.2, i * 0.87, 1.04 + (i % 2) * 0.12, i * 1.45);
        }
        for (let i = 0; i < 14; i++) {
          const x = (i / 14) * worldWidth + 85;
          if (i % 3 === 0) addBushOrRock(i + 100, x, -0.92 - (i % 2) * 0.22, i * 1.4, 0.82, i * 1.1);
          else addFlower(i + 100, x, -0.86 - (i % 3) * 0.2, i * 1.35, 0.88, i * 1.0);
        }

        window.__THREE_STATS__ = { biome, heroTrisCached: totalHeroTris, propCount: builtPropEntries.length, treeVariants: (treesByBiome[biome] || treesByBiome.meadow).length };
      });
    }

    // ================ PLAYABLE CHARACTER (EXACT GROUNDING, ZERO SINKING!) ================
    const playerShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.65), shadowMatShared.clone());
    playerShadow.rotation.order = 'ZYX';
    playerShadow.rotation.x = -Math.PI * 0.5;
    scene.add(playerShadow);

    const playerStanding = window.createTrailTraveler('guide', 3);
    const playerResting = window.createTrailTraveler('rest', 3);
    playerStanding.scale.setScalar(1.2);
    playerResting.scale.setScalar(1.2);

    const moodHaloMat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture('rgba(255,244,194,0.34)', 'rgba(255,220,160,0.0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const moodHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), moodHaloMat);
    moodHalo.position.set(0, 1.15, -0.05);
    moodHalo.renderOrder = 2;

    const playerPivot = new THREE.Group();
    playerPivot.add(moodHalo, playerStanding, playerResting);
    scene.add(playerPivot);

    // ================ POOLS: LEDGES, THORNS, SIGNS, NPCS, STARS, CRITTERS ================
    const ledgePool = [], thornPool = [], signPool = [], npcPool = [], starPool = [], critterPool = [];
    const smoothStarGeo = makeSmoothStarGeo();

    function ensureLedgeMesh(i, biome) {
      if (!ledgePool[i]) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1.15), new THREE.MeshStandardMaterial({ color: '#6b5c4a', roughness: 0.9 }));
        body.position.y = -0.16;
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.08, 1.22), new THREE.MeshStandardMaterial({ color: '#8fd455', roughness: 0.85 }));
        top.position.y = -0.04;
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.8), shadowMatShared);
        sh.rotation.x = -Math.PI * 0.5;
        g.add(body, top);
        g.userData = { body, top, sh };
        ledgesGroup.add(g); ledgesGroup.add(sh);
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
        const mat = new THREE.MeshStandardMaterial({ color: '#4f353b', roughness: 0.72 });
        for (let s = 0; s < 5; s++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56 + (s % 2) * 0.18, 16), mat);
          spike.position.set((s - 2) * 0.21, 0.24, (s % 2 - 0.5) * 0.14);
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
        const signObj = makeTrailSignpost(barkSets.Bark003.color);
        const glow = new THREE.Mesh(
          new THREE.PlaneGeometry(2.1, 2.1),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture('rgba(255,244,186,0.62)', 'rgba(255,220,120,0.0)'),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
        );
        glow.position.set(0, 0.92, -0.05);
        glow.renderOrder = 1; glow.visible = false;
        g.add(glow, signObj);
        g.userData = { glow };
        signsGroup.add(g);
        signPool[i] = g;
      }
      return signPool[i];
    }

    function ensureNpcMesh(i, role) {
      if (npcPool[i] && npcPool[i].userData.role !== role) {
        const old = npcPool[i];
        scene.remove(old);
        const geometries = new Set(), materials = new Set();
        old.traverse((child) => {
          if (!child.isMesh) return;
          geometries.add(child.geometry);
          for (const mat of (Array.isArray(child.material) ? child.material : [child.material])) materials.add(mat);
        });
        geometries.forEach((geo) => geo.dispose());
        materials.forEach((mat) => mat.dispose());
        npcPool[i] = null;
      }
      if (!npcPool[i]) {
        const g = window.createTrailTraveler(role, i, shadowMatShared);
        g.userData.role = role;
        scene.add(g);
        npcPool[i] = g;
      }
      return npcPool[i];
    }

    function ensureStarMesh(i) {
      if (!starPool[i]) {
        const g = new THREE.Group();
        const star = new THREE.Mesh(
          smoothStarGeo,
          new THREE.MeshStandardMaterial({ color: '#ffd554', emissive: '#ffaa1d', emissiveIntensity: 0.72, roughness: 0.22, metalness: 0.18 })
        );
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(1.65, 1.65),
          new THREE.MeshBasicMaterial({
            map: makeGlowTexture('rgba(255,244,170,0.75)', 'rgba(255,204,80,0.0)'),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          })
        );
        halo.position.z = -0.05;
        g.add(halo, star);
        g.userData = { spinner: star };
        starsGroup.add(g);
        starPool[i] = g;
      }
      return starPool[i];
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
      const wg = new THREE.Mesh(new THREE.PlaneGeometry(5.6 + (i % 4) * 2.0, 0.14 + (i % 3) * 0.05), new THREE.MeshBasicMaterial({ map: windRibbonTex, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }));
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
      const mm = new THREE.Mesh(new THREE.PlaneGeometry(14 + (i % 3) * 4, 5.2 + (i % 2) * 1.4), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.42, depthWrite: false }));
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
    const moteMat = new THREE.PointsMaterial({ color: '#fff6cc', map: softDotTex, size: 0.4, transparent: true, opacity: 0.8, depthWrite: false, alphaTest: 0.02 });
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
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 }));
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

    // Allocate the multi-pass effect only when explicitly enabled.
    let ssaoPass = null;
    function setAmbientOcclusion(enabled) {
      if (!enabled) {
        if (ssaoPass) {
          ssaoPass.ssaoMaterial.dispose();
          ssaoPass.noiseTexture.dispose();
          ssaoPass.dispose();
        }
        ssaoPass = null;
        return false;
      }
      if (!THREE.SSAOPass || (!renderer.capabilities.isWebGL2 && !renderer.extensions.has('WEBGL_depth_texture'))) return false;
      if (!ssaoPass) {
        try {
          const size = renderer.getDrawingBufferSize(new THREE.Vector2());
          ssaoPass = new THREE.SSAOPass(scene, camera, size.x, size.y);
          // Transparent cards (clouds, mist and glows) must not become solid
          // rectangles in the normal/depth pass used to calculate occlusion.
          const overrideVisibility = ssaoPass.overrideVisibility.bind(ssaoPass);
          ssaoPass.overrideVisibility = () => {
            overrideVisibility();
            scene.traverse((object) => {
              const materials = object.material ? (Array.isArray(object.material) ? object.material : [object.material]) : [];
              if (object.isSprite || materials.some((material) => material.transparent || material.alphaTest > 0)) object.visible = false;
            });
          };
          ssaoPass.renderToScreen = true;
          ssaoPass.kernelRadius = 8;
        } catch (error) {
          console.warn('Ambient occlusion unavailable:', error);
          ssaoPass = null;
          return false;
        }
      }
      return true;
    }

    const camState = { x: 2.2, y: 1.5, z: 16.5, lookX: 3.0, lookY: 0.9, tiltRad: 0, initialized: false };

    function resize(w, h) {
      vw = Math.max(1, w || window.innerWidth);
      vh = Math.max(1, h || window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 700 ? 1.25 : 2));
      renderer.shadowMap.enabled = vw >= 700;
      renderer.setSize(vw, vh, false);
      const aspect = vw / vh;
      camera.aspect = aspect;
      camera.fov = aspect < 0.85 ? 52 : aspect < 1.2 ? 44 : 40;
      camera.updateProjectionMatrix();
      if (ssaoPass) {
        const size = renderer.getDrawingBufferSize(new THREE.Vector2());
        ssaoPass.setSize(size.x, size.y);
      }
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
        fogC.lerp(hex('#5f7284'), 0.48); fogD *= 1.45; dirI *= 0.7; starsOp *= 0.25;
      } else if (isMist) {
        topC.lerp(hex('#b8c8d4'), 0.45); midC.lerp(hex('#d4e0e8'), 0.55); horC.lerp(hex('#e8f0f4'), 0.62);
        fogC.lerp(hex('#dce6ec'), 0.72); fogD = 0.036; dirI *= 0.8; starsOp *= 0.2;
      } else if (isStorm) {
        topC.lerp(hex('#0d1420'), 0.68); midC.lerp(hex('#1e2a3c'), 0.62); horC.lerp(hex('#3c4d63'), 0.55);
        fogC.lerp(hex('#223044'), 0.62); fogD = 0.024; dirI *= 0.55; starsOp = 0;
      } else if (isWindy) {
        fogD *= 1.1;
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
      // Feed atmospheric haze color into mountain ridges so bases melt seamlessly into fog!
      ridgeFar.material.uniforms.uHaze.value.copy(horC).lerp(fogC, 0.55);
      ridgeMid.material.uniforms.uHaze.value.copy(fogC);
      ridgeNear.material.uniforms.uHaze.value.copy(fogC).lerp(hex(pal.mountainFar), 0.3);

      hemiLight.color.set(tPal.amb);
      hemiLight.groundColor.set(tPal.gnd);
      hemiLight.intensity = isStorm ? 0.58 : time === 'night' ? 0.68 : 0.74;
      dirLight.color.set(tPal.dir);
      dirLight.intensity = dirI * (isStorm ? 0.85 : 1.08);
      starMat.opacity = starsOp; skyStars.rotation.y = elapsed * 0.004;

      // Update gentle vertex-shader wind animation on EZ-Tree botanical leaves!
      const windAmpShader = isStorm ? 1.55 : isWindy ? 1.15 : 0.35;
      for (let i = 0; i < activeLeafMaterials.length; i++) {
        const sh = activeLeafMaterials[i].userData && activeLeafMaterials[i].userData.shader;
        if (sh) {
          sh.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
          sh.uniforms.uWindStrength.value.set(windAmpShader, 0, windAmpShader * 0.6);
        }
      }

      // Camera framing
      const groundHereY = worldToY(getBlockHeightAt(camX, biome));
      dirLight.position.set(14, groundHereY + 22, 16);
      dirLight.target.position.set(0, groundHereY, 0);
      dirLight.target.updateMatrixWorld();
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

      sunOrb.material.color.set(tPal.sun);
      sunOrb.position.set(time === 'sunset' ? 12.5 : time === 'night' ? -13.5 : 15.0, groundHereY + (time === 'sunset' ? 9.5 : 14.5), -64);
      sunHaloMat.opacity = isStorm ? 0.1 : isMist ? 0.2 : isRain ? 0.25 : 0.58;
      skyDome.position.y = groundHereY;
      skyStars.position.y = groundHereY;
      for (let i = 0; i < shafts.length; i++) {
        const shaft = shafts[i];
        shaft.position.set(-9 + i * 6.2 - mod(camX * PX * 0.08, 6.2), groundHereY + 5, -10 - i * 0.4);
        shaft.material.color.set(time === 'night' ? '#b3d2ff' : time === 'sunset' ? '#ffd2a2' : '#fff0c7');
        const atmosphere = isStorm ? 0.008 : isRain ? 0.018 : isMist ? 0.025 : time === 'night' ? 0.025 : 0.065;
        shaft.material.opacity = atmosphere * (reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(elapsed * 0.45 + i));
      }

      ridgeFar.position.set(-mod(camX * 0.035 * PX, 28), groundHereY + 0.3, -38);
      ridgeMid.position.set(-mod(camX * 0.08 * PX, 28), groundHereY - 0.15, -25);
      ridgeNear.position.set(-mod(camX * 0.16 * PX, 28), groundHereY - 0.65, -14);
      if (scenicWorld) {
        const hasScenicTerrain = Boolean(BIOME_PALETTES[biome]);
        ridgeFar.visible = !hasScenicTerrain;
        ridgeMid.visible = !hasScenicTerrain;
        ridgeNear.visible = !hasScenicTerrain && !pal.ocean;
        scenicWorld.update(biome, camX, groundHereY, elapsed, isStorm ? .08 : isWindy ? .055 : .018, reducedMotion);
      }
      oceanGlints.visible = oceanMesh.visible;
      if (oceanMesh.visible) {
        oceanMesh.position.y = groundHereY - 0.25;
        const waveTime = reducedMotion ? 0 : elapsed;
        waterNormal.offset.set(waveTime * .008, waveTime * .012);
        const waveHeight = (x, z) => Math.sin(x * 0.18 + waveTime * 1.6 + z * 0.25) * 0.14 + Math.cos(x * .36 - z * .3 + waveTime) * .055;
        const op = oceanGeo.attributes.position;
        for (let i = 0; i < op.count; i++) op.setY(i, waveHeight(op.getX(i), op.getZ(i)));
        op.needsUpdate = true;
        oceanGeo.computeVertexNormals();
        for (let i = 0; i < oceanGlints.count; i++) {
          const x = -24 + mod(i * 13.7 - camX * PX * .12, 48);
          const z = -5 - (i % 8) * 3.5;
          oceanGlintDummy.position.set(x, oceanMesh.position.y + waveHeight(x, z - oceanMesh.position.z) + .07, z);
          oceanGlintDummy.scale.set(.25 + (i % 4) * .12, .018, .035);
          oceanGlintDummy.updateMatrix(); oceanGlints.setMatrixAt(i, oceanGlintDummy.matrix);
        }
        oceanGlints.instanceMatrix.needsUpdate = true;
      }

      const windMult = isStorm ? 3.2 : isWindy ? 2.4 : isRain ? 1.45 : 1.0;
      const cloudCol = isStorm ? hex('#4a5c70') : isRain ? hex('#9ab0c4') : time === 'night' ? hex('#5c7094') : time === 'sunset' ? hex('#ffe0cc') : hex('#ffffff');
      const cloudOp = isStorm ? 0.9 : time === 'night' ? 0.62 : 0.9;
      for (let i = 0; i < cloudSlots.length; i++) {
        const c = cloudSlots[i];
        c.mat.color.copy(cloudCol); c.mat.opacity = cloudOp;
        c.sp.position.x = -c.span * 0.5 + mod(i * 7.8 - camX * 0.08 * PX - elapsed * c.speed * windMult, c.span);
        c.sp.position.y = groundHereY + c.baseY + Math.sin(elapsed * 0.32 + i) * 0.18;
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
      deckMat.roughness = isRain || isStorm ? .58 : .92;
      trailDetails.update({ biome, camX, elapsed, reducedMotion, weather });
      updateTrailPlants(camX, biome, elapsed, isStorm ? 0.19 : isWindy ? 0.15 : 0.07, reducedMotion);

      const swayAmp = isStorm ? 0.085 : isWindy ? 0.055 : 0.024;
      const swayFreq = isStorm ? 3.8 : isWindy ? 2.8 : 1.15;
      for (let i = 0; i < builtPropEntries.length; i++) {
        const e = builtPropEntries[i];
        const lx = wrappedDelta(e.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 26) { e.obj.visible = false; if (e.shadow) e.shadow.visible = false; continue; }
        e.obj.visible = true;
        if (e.shadow) e.shadow.visible = true;
        const gy = worldToY(getBlockHeightAt(e.x, biome));
        e.obj.position.set(lx, gy - 0.04, e.z);
        if (e.shadow) e.shadow.position.set(lx, gy + .035, e.z);
        e.obj.rotation.z = reducedMotion || !e.sway ? 0 : Math.sin(elapsed * swayFreq + e.phase) * swayAmp + (isWindy || isStorm ? -0.035 : 0);
      }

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

      for (let i = 0; i < signposts.length; i++) {
        const s = signposts[i];
        const m = ensureSignMesh(i);
        const lx = wrappedDelta(s.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(getBlockHeightAt(s.x, biome)), -0.58);
        m.userData.glow.visible = i === activeSignIdx;
      }
      for (let i = signposts.length; i < signPool.length; i++) signPool[i].visible = false;

      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        const m = ensureNpcMesh(i, npc.type);
        const lx = wrappedDelta(npc.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 24) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(npc.baseY), -0.15);
        m.rotation.y = (npc.facing || 1) < 0 ? -.45 : .35;
        m.userData.updatePose(elapsed, reducedMotion, -wrappedDelta(npc.x, camX, worldWidth));
      }
      for (let i = npcs.length; i < npcPool.length; i++) npcPool[i].visible = false;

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
        m.userData.spinner.rotation.y = elapsed * 1.9 + i;
      }
      for (let i = stars.length; i < starPool.length; i++) starPool[i].visible = false;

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

      const pWorldY = worldToY(player.y || 0);
      playerPivot.position.set(0, pWorldY, 0.2);
      playerPivot.rotation.z = -(player.slopeDeg || 0) * (Math.PI / 180) * 0.65;
      playerStanding.visible = !player.resting;
      playerResting.visible = Boolean(player.resting);
      const playerModel = player.resting ? playerResting : playerStanding;
      playerModel.rotation.y = (player.facing || 1) * 1.02;
      playerModel.userData.updatePose(elapsed, reducedMotion, 0, Math.abs(frame.playerVx || 0), player.emotion);
      playerModel.scale.set(1.2 * (player.scaleX || 1), 1.2 * (player.scaleY || 1), 1.2);
      const emoColors = { calm: '#fff4c8', happy: '#ffe66d', sad: '#8ecfff', angry: '#ff7d70', crying: '#6bd8ff' };
      moodHaloMat.color.set(emoColors[player.emotion] || '#fff4c8');
      moodHaloMat.opacity = time === 'night' ? 0.42 : 0.2;

      const shadowY = worldToY(player.shadowBaseY || 0);
      const heightOff = Math.max(0, (player.y || 0) - (player.shadowBaseY || 0));
      playerShadow.position.set(0, shadowY + 0.03, 0.2);
      playerShadow.rotation.set(-Math.PI * 0.5, 0, -(player.shadowSlopeDeg || 0) * (Math.PI / 180));
      playerShadow.scale.setScalar(Math.max(0.38, 1 - heightOff / 180));
      playerShadow.material.opacity = Math.max(0.14, 0.62 - heightOff / 180);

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
          w.mesh.material.opacity = (isStorm ? 0.36 : 0.62) * (0.72 + 0.28 * Math.sin(elapsed * 2.6 + w.phase));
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
      moteMat.size = biome === 'snow' ? 0.46 : time === 'night' ? 0.5 : 0.34;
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
      window.__THREE_PENDING_GLBS__ = pendingLoads;
      if (ssaoPass) ssaoPass.render(renderer, null);
      else renderer.render(scene, camera);
    }

    return {
      resize, render, setAmbientOcclusion,
      spawnStarBurst: () => spawnBurst(0, worldToY(60), '#ffe57f', 16, 4.2),
      spawnReleaseMotes: () => spawnBurst(0, worldToY(80), '#d8f6ff', 14, 3.0),
      triggerBiomeVeil: () => { veilAlpha = 0.65; },
      triggerLightning,
    };
  }

  window.createWorldThreeRenderer = createWorldThreeRenderer;
})();
