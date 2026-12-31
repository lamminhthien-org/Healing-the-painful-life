(() => {
  'use strict';

  /* =========================================================================
   * WorldThreeRenderer — Full Three.js 3D / 2.5D serene side-scrolling engine
   * Drop-in companion to WorldCanvasRenderer sharing 100% of game physics,
   * biomes, time cycles, weather, audio triggers, and HUD controls.
   * ========================================================================= */

  const PX = 0.02; // 50px = 1.0 Three.js world unit
  const TRACK_BACK_Z = -4.2;
  const TRACK_FRONT_Z = 1.35;
  const TRACK_PATH_BACK_Z = -1.25;
  const TRACK_PATH_FRONT_Z = 0.55;
  const TRACK_CLIFF_DROP = 18.0; // Deep enough to never expose sky beneath cliff on tall mobile portrait screens
  const TRACK_SEGMENTS = 84;
  const TRACK_SPAN_HALF = 19; // units each side of camera center

  const mod = (n, m) => ((n % m) + m) % m;
  function wrappedDelta(worldX, camX, worldWidth) {
    let dx = mod(worldX - camX, worldWidth);
    if (dx > worldWidth * 0.5) dx -= worldWidth;
    return dx;
  }

  function hex(c) {
    return new THREE.Color(c);
  }

  function mixHex(a, b, t) {
    return new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
  }

  // Curated cohesive palettes for all 10 biomes x 3 times of day
  const BIOME_PALETTES = {
    meadow: {
      deck: '#68b447', deckFar: '#8fd868', path: '#d8be8f', cliff: '#7a593d', lip: '#9ee073',
      mountainFar: '#6ea19a', mountainMid: '#558b5c', foliageA: '#4e9f46', foliageB: '#73be52', trunk: '#6b4a33',
      accent: '#f7d154', particle: '#fff6cc', ocean: null,
      dawn: { skyTop: '#5caee4', skyMid: '#a9dcf6', skyHor: '#ffe5c4', fog: '#dbeff2', fogD: 0.015, sun: '#fff4d4', sunGlow: '#ffd898', amb: '#dff0ff', dir: '#fff3d6', dirI: 1.15, stars: 0 },
      sunset: { skyTop: '#4e529a', skyMid: '#c27690', skyHor: '#ffb273', fog: '#dfa88a', fogD: 0.017, sun: '#ffd394', sunGlow: '#ff965a', amb: '#f6d2dc', dir: '#ffc086', dirI: 1.05, stars: 0.35 },
      night: { skyTop: '#081128', skyMid: '#15254d', skyHor: '#2d4572', fog: '#1b2f58', fogD: 0.019, sun: '#e4eeff', sunGlow: '#9ec2ff', amb: '#5270a6', dir: '#b4d0ff', dirI: 0.65, stars: 1.0 },
    },
    forest: {
      deck: '#3f7844', deckFar: '#5a995d', path: '#8b6f4e', cliff: '#4c3a2b', lip: '#6eb06b',
      mountainFar: '#3d6b66', mountainMid: '#2d573e', foliageA: '#235933', foliageB: '#387d44', trunk: '#4b3322',
      accent: '#b7dc78', particle: '#e9ffbe', ocean: null,
      dawn: { skyTop: '#48887d', skyMid: '#80b9a2', skyHor: '#e4ebbf', fog: '#bcd6bf', fogD: 0.021, sun: '#fff5c8', sunGlow: '#dcedb4', amb: '#cfe8d8', dir: '#f7f2c8', dirI: 1.0, stars: 0 },
      sunset: { skyTop: '#3c446c', skyMid: '#8a6d7c', skyHor: '#df9d6c', fog: '#9c8678', fogD: 0.023, sun: '#ffd18e', sunGlow: '#ef8f56', amb: '#d2b4be', dir: '#ffba7a', dirI: 0.92, stars: 0.35 },
      night: { skyTop: '#071222', skyMid: '#12293e', skyHor: '#244658', fog: '#142a3d', fogD: 0.025, sun: '#dcf0ff', sunGlow: '#8cc6e8', amb: '#3e6274', dir: '#9ed2f0', dirI: 0.58, stars: 1.0 },
    },
    desert: {
      deck: '#d9a459', deckFar: '#f0cc8c', path: '#f2d9a6', cliff: '#a06a3b', lip: '#f5d494',
      mountainFar: '#cfa279', mountainMid: '#be8858', foliageA: '#4f8c49', foliageB: '#6ba854', trunk: '#7f5734',
      accent: '#f2c14e', particle: '#ffe4a8', ocean: null,
      dawn: { skyTop: '#7cc7ee', skyMid: '#cce9f6', skyHor: '#fce6bf', fog: '#f2e0be', fogD: 0.013, sun: '#fff7d6', sunGlow: '#ffd88a', amb: '#fff0d8', dir: '#fff2cf', dirI: 1.25, stars: 0 },
      sunset: { skyTop: '#5e528f', skyMid: '#cb7a70', skyHor: '#ffb870', fog: '#dca17e', fogD: 0.015, sun: '#ffd996', sunGlow: '#ff904d', amb: '#f6cbd0', dir: '#ffbf80', dirI: 1.15, stars: 0.32 },
      night: { skyTop: '#0d1632', skyMid: '#1c2b56', skyHor: '#3c4c73', fog: '#243158', fogD: 0.017, sun: '#e8efff', sunGlow: '#aac4f5', amb: '#546894', dir: '#bfd4ff', dirI: 0.65, stars: 1.0 },
    },
    snow: {
      deck: '#d4e6f5', deckFar: '#f2f9ff', path: '#b7d0e6', cliff: '#6b8299', lip: '#ffffff',
      mountainFar: '#8eb4d1', mountainMid: '#a7c6de', foliageA: '#2f6369', foliageB: '#eaf6ff', trunk: '#53433b',
      accent: '#bfe8ff', particle: '#ffffff', ocean: null,
      dawn: { skyTop: '#5f98c7', skyMid: '#a1d0ec', skyHor: '#edf9ff', fog: '#d7ecf7', fogD: 0.016, sun: '#ffffff', sunGlow: '#c9ecff', amb: '#e6f4ff', dir: '#ffffff', dirI: 1.2, stars: 0 },
      sunset: { skyTop: '#485b8e', skyMid: '#9d8cb8', skyHor: '#f8d2cc', fog: '#d7c4d0', fogD: 0.017, sun: '#ffe3d6', sunGlow: '#f2b2b8', amb: '#e6d8e8', dir: '#ffdad0', dirI: 1.05, stars: 0.32 },
      night: { skyTop: '#0a162e', skyMid: '#1a3254', skyHor: '#3e5e87', fog: '#1e365c', fogD: 0.018, sun: '#ebf5ff', sunGlow: '#b2d6ff', amb: '#6485ad', dir: '#cce4ff', dirI: 0.72, stars: 1.0 },
    },
    autumn: {
      deck: '#c9763c', deckFar: '#e69f61', path: '#e8bc84', cliff: '#6c3e26', lip: '#efab6e',
      mountainFar: '#a87c6c', mountainMid: '#945d42', foliageA: '#cf4a26', foliageB: '#eba02c', trunk: '#583724',
      accent: '#ff8a3d', particle: '#f28b38', ocean: null,
      dawn: { skyTop: '#7cbce3', skyMid: '#c6e2f2', skyHor: '#ffe2be', fog: '#edd5b8', fogD: 0.016, sun: '#fff0c4', sunGlow: '#ffcb80', amb: '#ffe8d2', dir: '#ffe9be', dirI: 1.15, stars: 0 },
      sunset: { skyTop: '#563c6e', skyMid: '#b5615c', skyHor: '#f5a55e', fog: '#c78a6a', fogD: 0.018, sun: '#ffd086', sunGlow: '#f2783d', amb: '#e6b8b0', dir: '#ffb06c', dirI: 1.08, stars: 0.32 },
      night: { skyTop: '#12152e', skyMid: '#26244a', skyHor: '#4f3e5c', fog: '#2a2748', fogD: 0.019, sun: '#ffead2', sunGlow: '#d4b4a8', amb: '#5c527a', dir: '#ffd4b8', dirI: 0.62, stars: 1.0 },
    },
    coast: {
      deck: '#dfc58c', deckFar: '#f4e3b8', path: '#f7ead0', cliff: '#9c835d', lip: '#f9e9c4',
      mountainFar: '#5ea7c2', mountainMid: '#4c92a6', foliageA: '#3d8f4f', foliageB: '#66b55a', trunk: '#7d5a3b',
      accent: '#7ce2ff', particle: '#e8faff', ocean: '#2d8db8',
      dawn: { skyTop: '#4aa8e0', skyMid: '#98d6f5', skyHor: '#ffead4', fog: '#cbe9f5', fogD: 0.012, sun: '#fff8db', sunGlow: '#ffdfa0', amb: '#dff4ff', dir: '#fff6da', dirI: 1.2, stars: 0 },
      sunset: { skyTop: '#4a5c9a', skyMid: '#bc7f96', skyHor: '#ffb885', fog: '#d7a99a', fogD: 0.014, sun: '#ffd79e', sunGlow: '#ff9666', amb: '#efd0dc', dir: '#ffc594', dirI: 1.08, stars: 0.3 },
      night: { skyTop: '#07142b', skyMid: '#132d52', skyHor: '#2a5178', fog: '#143054', fogD: 0.016, sun: '#e8f4ff', sunGlow: '#9ecfff', amb: '#4c729c', dir: '#b4d8ff', dirI: 0.66, stars: 1.0 },
    },
    asia: {
      deck: '#7fa168', deckFar: '#a8c48d', path: '#dfd5c2', cliff: '#5b564a', lip: '#b6d09c',
      mountainFar: '#8a9eb5', mountainMid: '#688276', foliageA: '#f5a6be', foliageB: '#558e4c', trunk: '#59423a',
      accent: '#ffc2d6', particle: '#ffd1df', ocean: null,
      dawn: { skyTop: '#7cbde6', skyMid: '#c6dbf5', skyHor: '#ffe5e4', fog: '#e8dce6', fogD: 0.016, sun: '#fff6ea', sunGlow: '#ffd4da', amb: '#f6e8f0', dir: '#fff0e6', dirI: 1.12, stars: 0 },
      sunset: { skyTop: '#564d88', skyMid: '#b57b98', skyHor: '#ffbca8', fog: '#d4aab2', fogD: 0.018, sun: '#ffd7bc', sunGlow: '#f29ea6', amb: '#ecd0dc', dir: '#ffc4b0', dirI: 1.02, stars: 0.34 },
      night: { skyTop: '#0c1328', skyMid: '#1e284d', skyHor: '#3c4068', fog: '#202648', fogD: 0.02, sun: '#f2e8f5', sunGlow: '#cca8cc', amb: '#5c5884', dir: '#e0c8e8', dirI: 0.64, stars: 1.0 },
    },
    storm: {
      deck: '#455464', deckFar: '#627485', path: '#6a7886', cliff: '#2a333e', lip: '#76899a',
      mountainFar: '#313d4c', mountainMid: '#232c38', foliageA: '#2a3742', foliageB: '#3e4e5c', trunk: '#262b30',
      accent: '#9ecbff', particle: '#b8d4f0', ocean: null,
      dawn: { skyTop: '#1b2433', skyMid: '#314054', skyHor: '#65778c', fog: '#3a4a5e', fogD: 0.022, sun: '#c4d8ed', sunGlow: '#7b98b8', amb: '#687b92', dir: '#b0cae8', dirI: 0.68, stars: 0 },
      sunset: { skyTop: '#1e1c30', skyMid: '#433852', skyHor: '#8c686e', fog: '#483f54', fogD: 0.024, sun: '#d4b4a8', sunGlow: '#9e7076', amb: '#72627a', dir: '#cfaea6', dirI: 0.62, stars: 0.1 },
      night: { skyTop: '#060a14', skyMid: '#0e1626', skyHor: '#1e2b42', fog: '#10192b', fogD: 0.026, sun: '#9cb8d8', sunGlow: '#527094', amb: '#2c3d58', dir: '#7c9ec4', dirI: 0.42, stars: 0.35 },
    },
    ruins: {
      deck: '#55615c', deckFar: '#72807a', path: '#858882', cliff: '#383d3b', lip: '#8a968f',
      mountainFar: '#5a6670', mountainMid: '#424d54', foliageA: '#435249', foliageB: '#667068', trunk: '#4f504a',
      accent: '#ffad5e', particle: '#d2d8de', ocean: null,
      dawn: { skyTop: '#566270', skyMid: '#7d8a98', skyHor: '#bfc6cc', fog: '#9aa4ae', fogD: 0.023, sun: '#e8eef2', sunGlow: '#b8c4cc', amb: '#a8b2bc', dir: '#e4eaf0', dirI: 0.78, stars: 0 },
      sunset: { skyTop: '#3e3d52', skyMid: '#75666e', skyHor: '#c2a08c', fog: '#8a7a7a', fogD: 0.024, sun: '#f0cdb0', sunGlow: '#c28c6e', amb: '#a49090', dir: '#e6c2a6', dirI: 0.74, stars: 0.2 },
      night: { skyTop: '#0d121c', skyMid: '#1c2433', skyHor: '#333d4f', fog: '#1f2836', fogD: 0.025, sun: '#ccd8e6', sunGlow: '#7e90a6', amb: '#48566a', dir: '#a8bad0', dirI: 0.48, stars: 0.85 },
    },
    gale: {
      deck: '#5c4e43', deckFar: '#7b6859', path: '#8a735e', cliff: '#3a2e26', lip: '#947c66',
      mountainFar: '#5d4745', mountainMid: '#453536', foliageA: '#4a3d34', foliageB: '#6e5642', trunk: '#362922',
      accent: '#f0a870', particle: '#d9ae8a', ocean: null,
      dawn: { skyTop: '#292c38', skyMid: '#52444d', skyHor: '#b3755a', fog: '#6c5450', fogD: 0.02, sun: '#f2c49c', sunGlow: '#c97e58', amb: '#987c76', dir: '#f0bc94', dirI: 0.84, stars: 0 },
      sunset: { skyTop: '#241a2e', skyMid: '#643440', skyHor: '#d6744c', fog: '#7e4846', fogD: 0.021, sun: '#ffba7c', sunGlow: '#e8683a', amb: '#a86c68', dir: '#ffad70', dirI: 0.86, stars: 0.15 },
      night: { skyTop: '#0b0c18', skyMid: '#1c1b2c', skyHor: '#3d303c', fog: '#201c2c', fogD: 0.022, sun: '#d4c4c0', sunGlow: '#8c6e68', amb: '#463b4d', dir: '#bda8a6', dirI: 0.46, stars: 0.7 },
    },
  };

  function makeDeckTexture(palette) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, palette.deckFar);
    grad.addColorStop(0.54, palette.deck);
    grad.addColorStop(0.56, palette.path);
    grad.addColorStop(0.84, palette.path);
    grad.addColorStop(0.87, palette.deck);
    grad.addColorStop(1, palette.lip);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    // Subtle organic grain & pebbles
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const r = 1 + (i % 3);
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)';
      g.fillRect(x, y, r * 2, r);
    }
    // Soft lane edge strokes & Sonic Rivals-style receding perspective curb marks
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fillRect(0, 140, 256, 4);
    g.fillStyle = 'rgba(0,0,0,0.09)';
    g.fillRect(0, 214, 256, 4);
    // Subtle perpendicular Z-depth lines across the deck to accentuate 3/4 track perspective
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.fillRect(0, 0, 8, 256);
    g.fillStyle = 'rgba(0,0,0,0.06)';
    g.fillRect(128, 0, 6, 256);
    // Alternating beveled front-edge curb blocks along lip
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(0, 240, 128, 16);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(128, 240, 128, 16);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function makeCliffTexture(palette) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, palette.lip);
    grad.addColorStop(0.08, palette.cliff);
    grad.addColorStop(1, mixHex(palette.cliff, '#0e1116', 0.55).getStyle());
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    // Soft layered geological strata (smooth & organic, no blocky bricks)
    for (let y = 20; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.08)';
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) {
        g.lineTo(x, y + Math.sin((x / 256) * Math.PI * 2 + y * 0.1) * 5);
      }
      g.lineTo(256, y + 14);
      g.lineTo(0, y + 14);
      g.closePath();
      g.fill();
    }
    // Crisp overhang drop shadow directly beneath the grassy lip
    const lipShadow = g.createLinearGradient(0, 14, 0, 52);
    lipShadow.addColorStop(0, 'rgba(0,0,0,0.28)');
    lipShadow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = lipShadow;
    g.fillRect(0, 14, 256, 38);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  function makeSoftDotTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.45, 'rgba(255,255,255,0.65)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeGlowTexture(innerRgba, outerRgba) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    r.addColorStop(0, innerRgba);
    r.addColorStop(0.45, outerRgba);
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeMistBankTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    const blobs = [
      [75, 68, 68], [130, 58, 72], [185, 70, 62], [120, 78, 60],
    ];
    for (const [bx, by, br] of blobs) {
      const grad = g.createRadialGradient(bx, by, 4, bx, by, br);
      grad.addColorStop(0, 'rgba(255,255,255,0.42)');
      grad.addColorStop(0.6, 'rgba(235,244,250,0.18)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(10,18,24,0.52)');
    grad.addColorStop(0.65, 'rgba(10,18,24,0.22)');
    grad.addColorStop(1, 'rgba(10,18,24,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeRippleTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(220,242,255,0.85)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(32, 32, 22, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(220,242,255,0.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(32, 32, 13, 0, Math.PI * 2);
    g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Stylized low-poly 3D prop factory per biome (distinct silhouettes!)
  function buildProp3D(kind, biome, seed, palette) {
    const group = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: palette.trunk, roughness: 0.92, metalness: 0.02 });
    const folAMat = new THREE.MeshStandardMaterial({ color: palette.foliageA, roughness: 0.85, metalness: 0.02 });
    const folBMat = new THREE.MeshStandardMaterial({ color: palette.foliageB, roughness: 0.85, metalness: 0.02 });
    const accentMat = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.72, metalness: 0.05 });

    const s = 0.86 + ((seed * 37) % 10) * 0.036;

    if (kind === 'tree' || kind === 'farTree') {
      if (biome === 'forest') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 7), trunkMat);
        trunk.position.y = 0.75;
        group.add(trunk);
        for (let t = 0; t < 4; t++) {
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(1.15 - t * 0.22, 1.35 - t * 0.14, 7),
            t % 2 === 0 ? folAMat : folBMat
          );
          cone.position.y = 1.55 + t * 0.78;
          cone.rotation.y = t * 0.6 + seed;
          group.add(cone);
        }
      } else if (biome === 'desert' || biome === 'coast') {
        // Curved palm tree with drooping fronds
        const segs = 5;
        const lean = biome === 'coast' ? 0.22 : (seed % 2 === 0 ? 0.14 : -0.12);
        let px = 0;
        let py = 0;
        for (let i = 0; i < segs; i++) {
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.14 - i * 0.014, 0.18 - i * 0.014, 0.72, 7), trunkMat);
          seg.position.set(px + lean * i * 0.22, py + 0.34, 0);
          seg.rotation.z = -lean * (0.4 + i * 0.22);
          group.add(seg);
          px += Math.sin(lean * (0.4 + i * 0.22)) * 0.62;
          py += Math.cos(lean * (0.4 + i * 0.22)) * 0.62;
        }
        const crownX = px + lean * 0.22;
        const crownY = py + 0.14;
        // Coconuts tucked beneath the crown
        const nutMat = new THREE.MeshStandardMaterial({ color: '#5c3d24', roughness: 0.85 });
        for (let c = 0; c < 3; c++) {
          const ca = (c / 3) * Math.PI * 2;
          const nut = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), nutMat);
          nut.position.set(crownX + Math.sin(ca) * 0.16, crownY - 0.22, Math.cos(ca) * 0.16);
          group.add(nut);
        }
        // Two lush drooping tiers of broad tapered palm fronds
        for (let tier = 0; tier < 2; tier++) {
          const count = tier === 0 ? 6 : 5;
          for (let f = 0; f < count; f++) {
            const ang = (f / count) * Math.PI * 2 + tier * 0.52 + seed * 0.35;
            const frondPivot = new THREE.Group();
            frondPivot.position.set(crownX, crownY - tier * 0.08, 0);
            frondPivot.rotation.y = ang;
            const len = tier === 0 ? 1.55 : 1.18;
            const leaf = new THREE.Mesh(
              new THREE.ConeGeometry(0.32, len, 4),
              (f + tier) % 2 === 0 ? folAMat : folBMat
            );
            leaf.scale.set(1.0, 1.0, 0.24);
            leaf.rotation.x = Math.PI * 0.5;
            leaf.position.set(0, 0, len * 0.46);
            frondPivot.rotation.x = tier === 0 ? 0.42 : -0.18;
            frondPivot.add(leaf);
            group.add(frondPivot);
          }
        }
      } else if (biome === 'snow') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 1.1, 7), trunkMat);
        trunk.position.y = 0.55;
        group.add(trunk);
        const snowMat = new THREE.MeshStandardMaterial({ color: '#f2f9ff', roughness: 0.75 });
        for (let t = 0; t < 3; t++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(1.12 - t * 0.24, 1.3 - t * 0.12, 7), folAMat);
          cone.position.y = 1.35 + t * 0.8;
          group.add(cone);
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.84 - t * 0.19, 0.62 - t * 0.06, 7), snowMat);
          cap.position.y = 1.78 + t * 0.8;
          group.add(cap);
        }
      } else if (biome === 'asia') {
        if (seed % 2 === 0) {
          // Slender bamboo cluster
          const bambooMat = new THREE.MeshStandardMaterial({ color: '#588c4b', roughness: 0.65 });
          for (let b = 0; b < 3; b++) {
            const ox = (b - 1) * 0.34;
            const oz = (b % 2) * 0.18 - 0.09;
            const h = 3.2 + (b % 2) * 0.75;
            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, h, 6), bambooMat);
            stalk.position.set(ox, h * 0.5, oz);
            stalk.rotation.z = (b - 1) * 0.06;
            group.add(stalk);
            const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), folBMat);
            leaves.position.set(ox * 1.1, h - 0.15, oz);
            leaves.scale.set(1.25, 0.68, 0.9);
            group.add(leaves);
          }
        } else {
          // Pink sakura cherry blossom tree
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.9, 7), trunkMat);
          trunk.position.y = 0.95;
          trunk.rotation.z = 0.08 * (seed % 3 - 1);
          group.add(trunk);
          const offsets = [[0, 2.35, 0, 1.15], [-0.75, 2.05, 0.2, 0.78], [0.78, 2.15, -0.15, 0.82], [0.15, 2.75, 0.12, 0.72]];
          for (const [cx, cy, cz, cr] of offsets) {
            const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), folAMat);
            puff.position.set(cx, cy, cz);
            puff.scale.set(1.15, 0.72, 1.0);
            group.add(puff);
          }
        }
      } else if (biome === 'autumn') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.85, 7), trunkMat);
        trunk.position.y = 0.92;
        group.add(trunk);
        const puffs = [[0, 2.45, 0, 1.12, folAMat], [-0.68, 2.0, 0.25, 0.78, folBMat], [0.72, 2.1, -0.2, 0.8, folAMat], [0, 2.95, -0.1, 0.68, folBMat]];
        for (const [cx, cy, cz, cr, m] of puffs) {
          const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), m);
          mesh.position.set(cx, cy, cz);
          group.add(mesh);
        }
      } else if (biome === 'storm' || biome === 'gale') {
        // Windswept gnarled tree
        const lean = biome === 'gale' ? -0.44 : -0.18;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 2.7, 6), trunkMat);
        trunk.position.set(lean * 0.9, 1.25, 0);
        trunk.rotation.z = lean;
        group.add(trunk);
        for (let b = 0; b < 4; b++) {
          const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.085, 1.25, 5), trunkMat);
          branch.position.set(lean * 1.4 - 0.15 + b * 0.12, 1.7 + b * 0.34, (b % 2 - 0.5) * 0.22);
          branch.rotation.z = lean * 1.5 + (b % 2 === 0 ? -0.55 : 0.45);
          group.add(branch);
        }
        if (biome === 'gale') {
          const scrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), folBMat);
          scrub.position.set(lean * 2.2, 2.55, 0);
          scrub.scale.set(1.5, 0.48, 0.75);
          group.add(scrub);
        }
      } else if (biome === 'ruins') {
        // Weathered broken ancient stone pillar / arch fragment
        const stoneMat = new THREE.MeshStandardMaterial({ color: '#787e7a', roughness: 0.95 });
        const mossMat = new THREE.MeshStandardMaterial({ color: '#4d6150', roughness: 0.92 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), stoneMat);
        base.position.y = 0.175;
        group.add(base);
        const colH = 1.6 + (seed % 3) * 0.75;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, colH, 8), stoneMat);
        col.position.y = 0.35 + colH * 0.5;
        col.rotation.z = (seed % 2 === 0 ? 0.04 : -0.05);
        group.add(col);
        const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mossMat);
        moss.position.set(0.26, 0.45, 0.26);
        moss.scale.set(1.2, 0.55, 1.0);
        group.add(moss);
        if (seed % 3 === 0) {
          // Gentle warm ember brazier beside ruin column
          const emberMat = new THREE.MeshBasicMaterial({ color: '#ffae52' });
          const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), emberMat);
          flame.position.set(0.75, 0.72, 0.2);
          flame.userData.isEmber = true;
          group.add(flame);
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.52, 6), stoneMat);
          bowl.position.set(0.75, 0.26, 0.2);
          group.add(bowl);
        }
      } else {
        // Meadow lush round-crown tree
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 1.65, 7), trunkMat);
        trunk.position.y = 0.82;
        group.add(trunk);
        const crowns = [[0, 2.25, 0, 1.08, folAMat], [-0.62, 1.98, 0.22, 0.72, folBMat], [0.64, 2.02, -0.18, 0.74, folBMat]];
        for (const [cx, cy, cz, cr, m] of crowns) {
          const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), m);
          mesh.position.set(cx, cy, cz);
          group.add(mesh);
        }
      }
    } else if (kind === 'bush') {
      if (biome === 'desert') {
        // Saguaro cactus or sandstone rock
        if (seed % 2 === 0) {
          const cMat = new THREE.MeshStandardMaterial({ color: '#4c8c4a', roughness: 0.8 });
          const main = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.25, 7), cMat);
          main.position.y = 0.62;
          group.add(main);
          const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.52, 6), cMat);
          armL.position.set(-0.24, 0.78, 0);
          armL.rotation.z = 0.55;
          group.add(armL);
        } else {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), new THREE.MeshStandardMaterial({ color: '#be8a58', roughness: 0.94 }));
          rock.position.y = 0.26;
          rock.scale.set(1.3, 0.72, 1.0);
          group.add(rock);
        }
      } else if (biome === 'storm' || biome === 'ruins' || biome === 'gale') {
        const rMat = new THREE.MeshStandardMaterial({ color: biome === 'ruins' ? '#68706c' : '#4a4e54', roughness: 0.95 });
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), rMat);
        rock.position.y = 0.26;
        rock.scale.set(1.25, 0.75, 0.9);
        group.add(rock);
      } else if (biome === 'snow') {
        const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), new THREE.MeshStandardMaterial({ color: '#ecf6ff', roughness: 0.72 }));
        mound.position.y = 0.25;
        mound.scale.set(1.35, 0.62, 1.0);
        group.add(mound);
      } else {
        const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), folAMat);
        b1.position.set(0, 0.34, 0);
        b1.scale.set(1.2, 0.8, 0.9);
        group.add(b1);
        const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), folBMat);
        b2.position.set(0.36, 0.28, 0.14);
        group.add(b2);
      }
    } else if (kind === 'flower') {
      if (biome === 'asia' && seed % 2 === 0) {
        // Warm glowing Japanese stone lantern (toro)
        const sMat = new THREE.MeshStandardMaterial({ color: '#9c9890', roughness: 0.92 });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.56, 6), sMat);
        base.position.y = 0.28;
        group.add(base);
        const lightBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.MeshBasicMaterial({ color: '#ffe0a3' }));
        lightBox.position.y = 0.66;
        group.add(lightBox);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), sMat);
        roof.position.y = 0.88;
        roof.rotation.y = Math.PI * 0.25;
        group.add(roof);
      } else {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 5), folAMat);
        stem.position.y = 0.21;
        group.add(stem);
        const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), accentMat);
        blossom.position.y = 0.44;
        group.add(blossom);
      }
    }

    group.scale.setScalar(s);
    return group;
  }

  function createWorldThreeRenderer(canvas, opts) {
    if (typeof THREE === 'undefined' || !canvas) return null;

    const {
      worldWidth,
      groundOffsetFn,
      getBlockHeightAt,
      getSlopeAngleDeg,
      playerAssets,
      critterAssets,
      signAsset,
      onLightning,
    } = opts;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch (_) {
      return null;
    }

    let vw = Math.max(1, window.innerWidth);
    let vh = Math.max(1, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputEncoding = THREE.LinearEncoding;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2('#dbeff2', 0.015);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(38, vw / vh, 0.5, 220);
    camera.position.set(0, 2.3, 18.2);
    camera.lookAt(0, 0.25, -1.2);

    // Balanced Lighting (rich velvety colors with zero daytime blowout)
    const hemiLight = new THREE.HemisphereLight('#dff0ff', '#5d7a52', 0.56);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight('#fff3d6', 0.82);
    dirLight.position.set(14, 20, 12);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight('#b4d8ff', 0.22);
    rimLight.position.set(-14, 8, -10);
    scene.add(rimLight);
    const lightningLight = new THREE.DirectionalLight('#d8ebff', 0);
    lightningLight.position.set(0, 24, 6);
    scene.add(lightningLight);

    // Sky Dome Shader
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: hex('#5caee4') },
        uMid: { value: hex('#a9dcf6') },
        uHor: { value: hex('#ffe5c4') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t1 = smoothstep(-0.18, 0.16, h);
          float t2 = smoothstep(0.14, 0.62, h);
          vec3 col = mix(uHor, uMid, t1);
          col = mix(col, uTop, t2);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(125, 24, 16), skyMat);
    scene.add(skyDome);

    // Starfield
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = (i * 2.39996) % (Math.PI * 2);
      const ph = Math.acos(0.12 + ((i * 73) % 100) * 0.0085);
      const r = 96;
      starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      starPos[i * 3 + 1] = Math.cos(ph) * r;
      starPos[i * 3 + 2] = -Math.abs(Math.sin(ph) * Math.sin(th)) * r - 12;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const softDotTex = makeSoftDotTexture();
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', map: softDotTex, size: 1.05, transparent: true, opacity: 0, fog: false, depthWrite: false, alphaTest: 0.02 });
    const skyStars = new THREE.Points(starGeo, starMat);
    scene.add(skyStars);

    // Sun / Moon orb + glow sprite
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 24, 18),
      new THREE.MeshBasicMaterial({ color: '#fff4d4', fog: false, toneMapped: false })
    );
    sunOrb.position.set(16, 13, -64);
    scene.add(sunOrb);
    const sunHaloMat = new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,248,214,0.88)', 'rgba(255,216,144,0.32)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    const sunHalo = new THREE.Sprite(sunHaloMat);
    sunHalo.scale.set(16, 16, 1);
    sunOrb.add(sunHalo);

    // Coastal shimmering ocean plane (shown in 'coast' biome)
    const oceanGeo = new THREE.PlaneGeometry(140, 28, 36, 6);
    oceanGeo.rotateX(-Math.PI * 0.5);
    const oceanMat = new THREE.MeshStandardMaterial({ color: '#2d8db8', roughness: 0.25, metalness: 0.28, transparent: true, opacity: 0.88 });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(0, -1.85, -18);
    oceanMesh.visible = false;
    scene.add(oceanMesh);

    // Distant Parallax Mountain Ridges (2 layered 3D silhouettes)
    const mtnFarGroup = new THREE.Group();
    const mtnMidGroup = new THREE.Group();
    const mtnFarMat = new THREE.MeshStandardMaterial({ color: '#6ea19a', roughness: 0.95, metalness: 0.0 });
    const mtnMidMat = new THREE.MeshStandardMaterial({ color: '#558b5c', roughness: 0.95, metalness: 0.0 });
    const mtnPeakCount = 16;
    for (let i = 0; i < mtnPeakCount; i++) {
      const r = 6.5 + ((i * 29) % 5) * 1.4;
      const h = 8.5 + ((i * 43) % 7) * 1.65;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mtnFarMat);
      cone.position.set((i - mtnPeakCount * 0.5) * 7.8, h * 0.5 - 3.6, -34 - (i % 2) * 3.5);
      cone.rotation.y = i * 0.8;
      mtnFarGroup.add(cone);

      const r2 = 4.8 + ((i * 19) % 4) * 1.2;
      const h2 = 5.4 + ((i * 31) % 6) * 0.95;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(r2, h2, 6), mtnMidMat);
      cone2.position.set((i - mtnPeakCount * 0.5) * 6.2 + 2.5, h2 * 0.5 - 3.1, -17.5 - (i % 2) * 2.2);
      cone2.rotation.y = i * 1.1;
      mtnMidGroup.add(cone2);
    }
    scene.add(mtnFarGroup);
    scene.add(mtnMidGroup);

    // 3D Volumetric Fluffy Cloud Puffs
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0.0, transparent: true, opacity: 0.92 });
    const cloudSlots = [];
    for (let i = 0; i < 11; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const pm = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (p === 1 ? 0.55 : 0.1), 1), cloudMat);
        pm.position.set((p - (puffs - 1) * 0.5) * 1.15, (p === 1 ? 0.35 : 0), (p % 2) * 0.2);
        pm.scale.set(1.25, 0.72, 0.75);
        cg.add(pm);
      }
      const scale = 0.8 + ((i * 17) % 5) * 0.16;
      cg.scale.setScalar(scale);
      const baseZ = -22 - (i % 3) * 8;
      const baseY = 6.2 + (i % 4) * 1.65;
      cg.position.set(-28 + i * 5.8, baseY, baseZ);
      cloudSlots.push({ group: cg, baseY, baseZ, speed: 0.35 + (i % 4) * 0.16, span: 68 });
      cloudsGroup.add(cg);
    }
    scene.add(cloudsGroup);

    // Ambient Sky Birds (daytime clear/windy)
    const birdsGroup = new THREE.Group();
    const birdSlots = [];
    const birdMat = new THREE.MeshBasicMaterial({ color: '#2b3a4a', side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const bg = new THREE.Group();
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.1), birdMat);
      wL.position.x = -0.2;
      const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.1), birdMat);
      wR.position.x = 0.2;
      bg.add(wL, wR);
      bg.position.set(-18 + i * 6.8, 5.2 + (i % 3) * 1.2, -14 - (i % 2) * 4);
      birdSlots.push({ g: bg, wL, wR, speed: 1.4 + (i % 3) * 0.45, phase: i * 1.7 });
      birdsGroup.add(bg);
    }
    scene.add(birdsGroup);

    // Sculpted 3D Ribbon Terrain (deck + front cliff wall)
    const deckGeo = new THREE.BufferGeometry();
    const deckVertCount = (TRACK_SEGMENTS + 1) * 2;
    const deckPositions = new Float32Array(deckVertCount * 3);
    const deckUVs = new Float32Array(deckVertCount * 2);
    const deckIndices = [];
    for (let i = 0; i < TRACK_SEGMENTS; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      deckIndices.push(a, b, c, b, d, c);
    }
    deckGeo.setAttribute('position', new THREE.BufferAttribute(deckPositions, 3));
    deckGeo.setAttribute('uv', new THREE.BufferAttribute(deckUVs, 2));
    deckGeo.setIndex(deckIndices);
    const deckMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02 });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    scene.add(deckMesh);

    const cliffGeo = new THREE.BufferGeometry();
    const cliffPositions = new Float32Array(deckVertCount * 3);
    const cliffUVs = new Float32Array(deckVertCount * 2);
    cliffGeo.setAttribute('position', new THREE.BufferAttribute(cliffPositions, 3));
    cliffGeo.setAttribute('uv', new THREE.BufferAttribute(cliffUVs, 2));
    cliffGeo.setIndex(deckIndices);
    const cliffMat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0.02 });
    const cliffMesh = new THREE.Mesh(cliffGeo, cliffMat);
    scene.add(cliffMesh);

    // Cached per-biome textures
    const deckTexCache = {};
    const cliffTexCache = {};
    let activeTexBiome = null;
    function ensureBiomeTextures(biome) {
      if (activeTexBiome === biome) return;
      activeTexBiome = biome;
      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      if (!deckTexCache[biome]) deckTexCache[biome] = makeDeckTexture(pal);
      if (!cliffTexCache[biome]) cliffTexCache[biome] = makeCliffTexture(pal);
      deckMat.map = deckTexCache[biome];
      deckMat.needsUpdate = true;
      cliffMat.map = cliffTexCache[biome];
      cliffMat.needsUpdate = true;
      mtnFarMat.color.set(pal.mountainFar);
      mtnMidMat.color.set(pal.mountainMid);
      oceanMesh.visible = Boolean(pal.ocean);
      if (pal.ocean) oceanMat.color.set(pal.ocean);
    }

    // Texture loader for HD-2D crisp sprites (player, sign, critters)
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
    const shadowMatShared = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 });

    // Dynamic entity groups rebuilt cleanly only when biome changes
    const propsGroup = new THREE.Group();
    const fgGroup = new THREE.Group();
    const ledgesGroup = new THREE.Group();
    const thornsGroup = new THREE.Group();
    const signsGroup = new THREE.Group();
    const npcsGroup = new THREE.Group();
    const starsGroup = new THREE.Group();
    const crittersGroup = new THREE.Group();
    scene.add(propsGroup, ledgesGroup, thornsGroup, signsGroup, npcsGroup, starsGroup, crittersGroup, fgGroup);

    let builtPropsBiome = null;
    let builtPropEntries = []; // { obj, x, z, baseScale, kind, swayPhase }
    let fgEntries = [];

    function rebuildBiomeProps(biome, midProps, farTrees) {
      while (propsGroup.children.length) propsGroup.remove(propsGroup.children[0]);
      while (fgGroup.children.length) fgGroup.remove(fgGroup.children[0]);
      builtPropEntries = [];
      fgEntries = [];
      builtPropsBiome = biome;
      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;

      // Primary midProps anchored on the rear track shoulder (Z = -1.6 to -3.6)
      for (let i = 0; i < midProps.length; i++) {
        const p = midProps[i];
        const obj = buildProp3D(p.kind || 'tree', biome, i + 1, pal);
        const z = p.kind === 'flower' ? -0.95 - (i % 2) * 0.45 : -1.85 - (i % 3) * 0.65;
        propsGroup.add(obj);
        builtPropEntries.push({ obj, x: p.x, z, kind: p.kind || 'tree', phase: i * 1.13, scale: obj.scale.x });
      }
      // Extra background Z-lane trees for lush 3D forest/biome depth
      for (let i = 0; i < farTrees.length; i++) {
        const ft = farTrees[i];
        const obj = buildProp3D('farTree', biome, i + 51, pal);
        const z = -3.45 - (i % 2) * 0.52;
        obj.scale.multiplyScalar(1.08);
        propsGroup.add(obj);
        builtPropEntries.push({ obj, x: ft.x, z, kind: 'farTree', phase: i * 0.87, scale: obj.scale.x });
      }
      // Grounded accent shrubs/flowers tucked strictly behind the track edge on the rear shoulder (ZERO floating on cliff!)
      for (let i = 0; i < 12; i++) {
        const kind = i % 3 === 0 ? 'bush' : 'flower';
        const obj = buildProp3D(kind, biome, i + 99, pal);
        obj.scale.multiplyScalar(kind === 'bush' ? 0.78 : 0.92);
        fgGroup.add(obj);
        fgEntries.push({ obj, offset: (i / 12) * worldWidth + 85, z: -1.35 - (i % 2) * 0.4, phase: i * 1.4 });
      }
    }

    // Playable Character (crisp HD-2D billboard inside 3D lighting & shadows)
    const playerShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.72), shadowMatShared.clone());
    playerShadow.rotation.x = -Math.PI * 0.5;
    scene.add(playerShadow);

    const playerMat = new THREE.MeshBasicMaterial({
      map: getSpriteTex(playerAssets.idle),
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
    });
    const playerMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.8), playerMat);
    const playerPivot = new THREE.Group();
    playerMesh.position.y = 1.54;
    playerPivot.add(playerMesh);
    scene.add(playerPivot);

    // Subtle emotion glow aura behind player
    const moodHaloMat = new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,244,194,0.42)', 'rgba(255,220,160,0.0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const moodHalo = new THREE.Sprite(moodHaloMat);
    moodHalo.scale.set(3.2, 3.2, 1);
    moodHalo.position.set(0, 1.5, -0.15);
    playerPivot.add(moodHalo);

    // Object pools for dynamic entities (ledges, thorns, signposts, npcs, stars, critters)
    const ledgePool = [];
    const thornPool = [];
    const signPool = [];
    const npcPool = [];
    const starPool = [];
    const critterPool = [];

    function ensureLedgeMesh(i, biome) {
      if (!ledgePool[i]) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.42, 1.65), new THREE.MeshStandardMaterial({ color: '#6b5c4a', roughness: 0.9 }));
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 1.72), new THREE.MeshStandardMaterial({ color: '#8fd455', roughness: 0.85 }));
        top.position.y = 0.24;
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), shadowMatShared);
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
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65 + (s % 2) * 0.22, 5), mat);
          spike.position.set((s - 2) * 0.24, 0.28, (s % 2 - 0.5) * 0.2);
          spike.rotation.z = (s - 2) * -0.18;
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
        const sprite = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), mat);
        sprite.position.y = 0.72;
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: makeGlowTexture('rgba(255,244,186,0.75)', 'rgba(255,220,120,0.0)'),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }));
        glow.scale.set(2.4, 2.4, 1);
        glow.position.y = 0.9;
        glow.visible = false;
        g.add(sprite, glow);
        g.userData = { glow };
        signsGroup.add(g);
        signPool[i] = g;
      }
      return signPool[i];
    }

    function ensureNpcMesh(i) {
      if (!npcPool[i]) {
        const g = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ map: getSpriteTex(playerAssets.idle), transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, color: '#e6f5ec' });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 3.36), mat);
        mesh.position.y = 1.44;
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: makeGlowTexture('rgba(190,235,255,0.45)', 'rgba(170,220,255,0.0)'),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }));
        halo.scale.set(2.7, 2.7, 1);
        halo.position.y = 1.3;
        g.add(halo, mesh);
        npcPool[i] = g;
      }
      return npcPool[i];
    }

    function ensureStarMesh(i) {
      if (!starPool[i]) {
        const g = new THREE.Group();
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 0),
          new THREE.MeshStandardMaterial({ color: '#ffe57f', emissive: '#ffbf3b', emissiveIntensity: 0.65, roughness: 0.25, metalness: 0.35 })
        );
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: makeGlowTexture('rgba(255,244,170,0.85)', 'rgba(255,204,80,0.0)'),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }));
        halo.scale.set(1.9, 1.9, 1);
        g.add(crystal, halo);
        g.userData = { crystal };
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

    // ===================== 3D WEATHER SYSTEMS =====================
    // 1. Rain Streaks (LineSegments)
    const rainCount = 460;
    const rainPos = new Float32Array(rainCount * 6);
    const rainData = [];
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 38;
      const ry = Math.random() * 18 - 2;
      const rz = -10 + Math.random() * 14;
      rainData.push({ x: rx, y: ry, z: rz, sp: 16 + Math.random() * 9 });
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: '#cce4fa', transparent: true, opacity: 0.58, depthWrite: false });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    scene.add(rainLines);

    // 2. Rain Ripples on Track Deck
    const rippleTex = makeRippleTexture();
    const ripples = [];
    const ripplesGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const rm = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.65),
        new THREE.MeshBasicMaterial({ map: rippleTex, transparent: true, opacity: 0, depthWrite: false })
      );
      rm.rotation.x = -Math.PI * 0.5;
      ripplesGroup.add(rm);
      ripples.push({ mesh: rm, x: (Math.random() - 0.5) * 20, z: -1.6 + Math.random() * 2.6, t: Math.random() });
    }
    scene.add(ripplesGroup);

    // 3. Wind Ribbons (Sweeping translucent horizontal trails)
    const windGroup = new THREE.Group();
    const windRibbons = [];
    const windRibbonTex = makeGlowTexture('rgba(255,255,255,0.9)', 'rgba(235,248,255,0.0)');
    for (let i = 0; i < 14; i++) {
      const wg = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6 + (i % 4) * 2.0, 0.14 + (i % 3) * 0.05),
        new THREE.MeshBasicMaterial({ map: windRibbonTex, transparent: true, opacity: 0.68, depthWrite: false, side: THREE.DoubleSide })
      );
      wg.position.set(-22 + i * 3.1, 0.8 + (i % 5) * 1.3, -2.5 + (i % 4) * 1.0);
      windGroup.add(wg);
      windRibbons.push({ mesh: wg, sp: 11 + (i % 5) * 2.8, phase: i * 0.9 });
    }
    windGroup.visible = false;
    scene.add(windGroup);

    // 4. Layered Mist Banks (volumetric dreamy fog planes)
    const mistGroup = new THREE.Group();
    const mistTex = makeMistBankTexture();
    const mistPlanes = [];
    for (let i = 0; i < 12; i++) {
      const mm = new THREE.Mesh(
        new THREE.PlaneGeometry(14 + (i % 3) * 4, 5.2 + (i % 2) * 1.4),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.42, depthWrite: false })
      );
      mm.position.set(-24 + i * 4.6, 0.4 + (i % 3) * 1.0, -4.5 - (i % 3) * 4.2);
      mistGroup.add(mm);
      mistPlanes.push({ mesh: mm, sp: 0.55 + (i % 4) * 0.18 });
    }
    mistGroup.visible = false;
    scene.add(mistGroup);

    // 5. Passive Biome Motes (pollen, snow, leaves, sakura petals, fireflies, sand wisps)
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    const moteVel = [];
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 28;
      motePos[i * 3 + 1] = -0.5 + Math.random() * 10;
      motePos[i * 3 + 2] = -6 + Math.random() * 9;
      moteVel.push({ sp: 0.5 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2 });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({ color: '#fff6cc', map: softDotTex, size: 0.42, transparent: true, opacity: 0.82, depthWrite: false, alphaTest: 0.02 });
    const motesPoints = new THREE.Points(moteGeo, moteMat);
    scene.add(motesPoints);

    // 6. 3D Jagged Lightning Bolt Mesh
    let lightningTimer = 0;
    let lightningFlash = 0;
    let lightningCooldown = 3.2;
    const boltMat = new THREE.LineBasicMaterial({ color: '#eef7ff', transparent: true, opacity: 0, depthWrite: false });
    const boltGeo = new THREE.BufferGeometry();
    const boltVerts = new Float32Array(12 * 3);
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltVerts, 3));
    const boltLine = new THREE.Line(boltGeo, boltMat);
    boltLine.visible = false;
    scene.add(boltLine);

    function triggerLightning() {
      const startX = -8 + Math.random() * 16;
      let cx = startX;
      let cy = 12.5;
      const cz = -12 - Math.random() * 8;
      for (let i = 0; i < 12; i++) {
        boltVerts[i * 3] = cx;
        boltVerts[i * 3 + 1] = cy;
        boltVerts[i * 3 + 2] = cz;
        cx += (Math.random() - 0.5) * 1.85;
        cy -= 1.35;
      }
      boltGeo.attributes.position.needsUpdate = true;
      lightningTimer = 0.28;
      lightningFlash = 1.0;
      boltLine.visible = true;
      if (typeof onLightning === 'function') onLightning();
    }

    // Star Burst / Release Motes FX
    const burstParticles = [];
    const burstGroup = new THREE.Group();
    scene.add(burstGroup);
    function spawnBurst(worldX, worldY, colorHex, count, speed) {
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const m = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 })
        );
        m.position.set(worldX, worldY, 0.2);
        burstGroup.add(m);
        burstParticles.push({
          m,
          vx: Math.cos(ang) * speed * (0.6 + Math.random() * 0.7),
          vy: Math.sin(ang) * speed * (0.6 + Math.random() * 0.7) + 1.2,
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.0,
        });
      }
    }

    let veilAlpha = 0;
    let lastBiomeSeen = null;
    const baseYOffset = () => -((vh - groundOffsetFn()) * 0.5 - vh * 0.22) * PX;
    // Simpler grounded baseline so ground sits neatly in lower 28% of screen
    const GROUND_Y_BASE = -1.65;

    function worldToY(gameHeightPx) {
      return GROUND_Y_BASE + gameHeightPx * PX;
    }

    function updateTerrain(camX, biome) {
      const startX = -TRACK_SPAN_HALF;
      const dxStep = (TRACK_SPAN_HALF * 2) / TRACK_SEGMENTS;
      const uScale = 0.14;
      for (let i = 0; i <= TRACK_SEGMENTS; i++) {
        const lx = startX + i * dxStep;
        const gameX = camX + lx / PX;
        const gy = worldToY(getBlockHeightAt(gameX, biome));
        const u = (gameX * PX) * uScale;

        // Top deck (back -> front)
        const vIdx = i * 2;
        deckPositions[vIdx * 3] = lx;
        deckPositions[vIdx * 3 + 1] = gy + 0.08;
        deckPositions[vIdx * 3 + 2] = TRACK_BACK_Z;
        deckUVs[vIdx * 2] = u;
        deckUVs[vIdx * 2 + 1] = 0;

        deckPositions[(vIdx + 1) * 3] = lx;
        deckPositions[(vIdx + 1) * 3 + 1] = gy;
        deckPositions[(vIdx + 1) * 3 + 2] = TRACK_FRONT_Z;
        deckUVs[(vIdx + 1) * 2] = u;
        deckUVs[(vIdx + 1) * 2 + 1] = 1;

        // Front cliff face (top lip -> deep bottom)
        cliffPositions[vIdx * 3] = lx;
        cliffPositions[vIdx * 3 + 1] = gy;
        cliffPositions[vIdx * 3 + 2] = TRACK_FRONT_Z;
        cliffUVs[vIdx * 2] = u;
        cliffUVs[vIdx * 2 + 1] = 0;

        cliffPositions[(vIdx + 1) * 3] = lx;
        cliffPositions[(vIdx + 1) * 3 + 1] = gy - TRACK_CLIFF_DROP;
        cliffPositions[(vIdx + 1) * 3 + 2] = TRACK_FRONT_Z;
        cliffUVs[(vIdx + 1) * 2] = u;
        cliffUVs[(vIdx + 1) * 2 + 1] = 1;
      }
      deckGeo.attributes.position.needsUpdate = true;
      deckGeo.attributes.uv.needsUpdate = true;
      deckGeo.computeVertexNormals();
      cliffGeo.attributes.position.needsUpdate = true;
      cliffGeo.attributes.uv.needsUpdate = true;
      cliffGeo.computeVertexNormals();
    }

    // Smoothed Sonic Rivals-inspired 3/4 angled camera state
    const camState = { x: -1.6, y: 3.9, z: 16.0, lookX: 1.4, lookY: -0.35, tiltRad: 0 };

    function resize(w, h) {
      vw = Math.max(1, w || window.innerWidth);
      vh = Math.max(1, h || window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(vw, vh, false);
      const aspect = vw / vh;
      camera.aspect = aspect;
      // Gently pull back camera on narrow mobile portrait screens so framing stays serene
      camera.fov = aspect < 0.85 ? 52 : aspect < 1.2 ? 44 : 38;
      camera.updateProjectionMatrix();
    }

    function spawnStarBurst() {
      spawnBurst(0, 0.2, '#ffe57f', 16, 4.2);
    }
    function spawnReleaseMotes() {
      spawnBurst(0, 0.5, '#d8f6ff', 14, 3.0);
    }
    function triggerBiomeVeil() {
      veilAlpha = 0.65;
    }

    function render(frame) {
      if (!frame) return;
      const {
        dt = 0.016,
        elapsed = 0,
        biome = 'meadow',
        time = 'dawn',
        weather = 'clear',
        reducedMotion = false,
        camX = 0,
        anchorX = vw * 0.36,
        midProps = [],
        farTrees = [],
        ledges = [],
        thorns = [],
        npcs = [],
        signposts = [],
        snails = [],
        bees = [],
        frogs = [],
        stars = [],
        player = {},
        activeSignIdx = -1,
      } = frame;

      const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.meadow;
      const tPal = pal[time] || pal.dawn;
      ensureBiomeTextures(biome);

      if (lastBiomeSeen !== biome || builtPropsBiome !== biome) {
        rebuildBiomeProps(biome, midProps, farTrees);
        if (lastBiomeSeen && lastBiomeSeen !== biome) veilAlpha = 0.55;
        lastBiomeSeen = biome;
      }

      // Dynamic Sky & Weather atmosphere blending
      const isRain = weather === 'rain';
      const isWindy = weather === 'windy';
      const isMist = weather === 'mist';
      const isStorm = weather === 'storm';

      let topC = hex(tPal.skyTop);
      let midC = hex(tPal.skyMid);
      let horC = hex(tPal.skyHor);
      let fogC = hex(tPal.fog);
      let fogD = tPal.fogD;
      let dirI = tPal.dirI;
      let starsOp = tPal.stars;

      if (isRain) {
        topC.lerp(hex('#334456'), 0.42);
        midC.lerp(hex('#4e6073'), 0.40);
        horC.lerp(hex('#7e90a0'), 0.38);
        fogC.lerp(hex('#5f7284'), 0.48);
        fogD *= 1.45;
        dirI *= 0.65;
        starsOp *= 0.25;
      } else if (isMist) {
        topC.lerp(hex('#b8c8d4'), 0.45);
        midC.lerp(hex('#d4e0e8'), 0.55);
        horC.lerp(hex('#e8f0f4'), 0.62);
        fogC.lerp(hex('#dce6ec'), 0.72);
        fogD = 0.042;
        dirI *= 0.78;
        starsOp *= 0.2;
      } else if (isStorm) {
        topC.lerp(hex('#0d1420'), 0.68);
        midC.lerp(hex('#1e2a3c'), 0.62);
        horC.lerp(hex('#3c4d63'), 0.55);
        fogC.lerp(hex('#223044'), 0.62);
        fogD = 0.028;
        dirI *= 0.45;
        starsOp = 0;
      } else if (isWindy) {
        fogD *= 1.15;
      }

      // Apply subtle lightning flash across sky & lights
      if (lightningTimer > 0) {
        lightningTimer = Math.max(0, lightningTimer - dt);
        lightningFlash = Math.max(0, lightningFlash - dt * 4.5);
        const f = lightningFlash;
        topC.lerp(hex('#d4e8ff'), f * 0.45);
        midC.lerp(hex('#e0efff'), f * 0.5);
        horC.lerp(hex('#eef6ff'), f * 0.55);
        lightningLight.intensity = f * 2.8;
        boltMat.opacity = Math.min(1, lightningTimer * 6);
      } else {
        lightningLight.intensity = 0;
        boltLine.visible = false;
      }

      if (isStorm && !reducedMotion) {
        lightningCooldown -= dt;
        if (lightningCooldown <= 0) {
          triggerLightning();
          lightningCooldown = 3.5 + Math.random() * 4.5;
        }
      }

      skyMat.uniforms.uTop.value.copy(topC);
      skyMat.uniforms.uMid.value.copy(midC);
      skyMat.uniforms.uHor.value.copy(horC);
      fog.color.copy(fogC);
      fog.density = fogD;
      hemiLight.color.set(tPal.amb);
      dirLight.color.set(tPal.dir);
      dirLight.intensity = dirI * 0.72;
      starMat.opacity = starsOp;
      skyStars.rotation.y = elapsed * 0.004;

      sunOrb.material.color.set(tPal.sun);
      sunOrb.position.y = time === 'sunset' ? 4.8 : time === 'night' ? 12.0 : 11.4;
      sunOrb.position.x = time === 'sunset' ? 11.5 : time === 'night' ? -13.5 : 15.0;
      sunHaloMat.opacity = isStorm ? 0.16 : isMist ? 0.28 : isRain ? 0.35 : 0.85;

      // Coastal waves
      if (oceanMesh.visible) {
        const op = oceanGeo.attributes.position;
        for (let i = 0; i < op.count; i++) {
          const ox = op.getX(i);
          const oz = op.getZ(i);
          op.setY(i, Math.sin(ox * 0.18 + elapsed * 1.6 + oz * 0.25) * 0.16);
        }
        op.needsUpdate = true;
      }

      // Sonic Rivals-inspired 2.5D angled 3/4 camera: elevated slightly looking down across track width,
      // angled gently forward toward the upcoming path, with subtle calm slope bank/tilt (±2.2°)
      const speedRatio = Math.min(1, Math.abs(frame.playerVx || 0) / 310);
      const facing = player.facing || 1;
      const playerGameY = player.y || 0;
      const isPortrait = vw / vh < 0.85;
      const targetCamZ = player.resting ? 14.8 : (isPortrait ? 16.8 : 15.8) + speedRatio * 1.1;
      const targetCamX = -facing * (player.resting ? 1.1 : 2.1 + speedRatio * 0.8);
      const targetLookX = facing * (player.resting ? 0.6 : 1.35 + speedRatio * 0.6);
      const targetCamY = (isPortrait ? 3.5 : 3.95) + Math.min(1.0, playerGameY * PX * 0.35);
      const targetLookY = -0.32 + Math.min(0.65, playerGameY * PX * 0.25);
      const slopeDeg = getSlopeAngleDeg(camX, biome) || 0;
      const targetTiltRad = player.resting ? 0 : Math.max(-2.2, Math.min(2.2, slopeDeg * 0.14)) * (Math.PI / 180);

      const lerp = Math.min(1, dt * 3.5);
      camState.x += (targetCamX - camState.x) * lerp;
      camState.y += (targetCamY - camState.y) * lerp;
      camState.z += (targetCamZ - camState.z) * lerp;
      camState.lookX += (targetLookX - camState.lookX) * lerp;
      camState.lookY += (targetLookY - camState.lookY) * lerp;
      camState.tiltRad += (targetTiltRad - camState.tiltRad) * Math.min(1, dt * 2.8);
      camera.position.set(camState.x, camState.y, camState.z);
      camera.lookAt(camState.lookX, camState.lookY, -1.55);
      camera.rotateZ(camState.tiltRad);

      // Parallax mountains, clouds, birds
      mtnFarGroup.position.x = -mod(camX * 0.04 * PX, 7.8);
      mtnMidGroup.position.x = -mod(camX * 0.11 * PX, 6.2);

      const windMult = isStorm ? 3.2 : isWindy ? 2.4 : isRain ? 1.45 : 1.0;
      cloudMat.color.copy(isStorm ? hex('#3a4859') : isRain ? hex('#8294a6') : time === 'night' ? hex('#425678') : time === 'sunset' ? hex('#ffd0b8') : hex('#ffffff'));
      cloudMat.opacity = isStorm ? 0.94 : time === 'night' ? 0.56 : 0.92;
      for (let i = 0; i < cloudSlots.length; i++) {
        const c = cloudSlots[i];
        const rx = -c.span * 0.5 + mod(i * 6.2 - camX * 0.08 * PX - elapsed * c.speed * windMult, c.span);
        c.group.position.x = rx;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.35 + i) * 0.22;
      }

      birdsGroup.visible = (weather === 'clear' || weather === 'windy') && time !== 'night';
      if (birdsGroup.visible) {
        for (let i = 0; i < birdSlots.length; i++) {
          const b = birdSlots[i];
          b.g.position.x = -20 + mod(i * 6.8 + elapsed * b.speed * (isWindy ? 1.7 : 1.0) - camX * 0.05 * PX, 40);
          b.g.position.y = 5.4 + (i % 3) * 1.15 + Math.sin(elapsed * 1.8 + b.phase) * 0.22;
          const flap = Math.sin(elapsed * 7.5 + b.phase) * 0.55;
          b.wL.rotation.z = flap;
          b.wR.rotation.z = -flap;
        }
      }

      // Terrain ribbon
      updateTerrain(camX, biome);

      // Grounded Biome Props (strictly sampled at terrain height right underneath their X!)
      const swayAmp = isStorm ? 0.14 : isWindy ? 0.095 : 0.025;
      const swayFreq = isStorm ? 4.2 : isWindy ? 3.1 : 1.3;
      for (let i = 0; i < builtPropEntries.length; i++) {
        const e = builtPropEntries[i];
        const dxPx = wrappedDelta(e.x, camX, worldWidth);
        const lx = dxPx * PX;
        if (Math.abs(lx) > 22) {
          e.obj.visible = false;
          continue;
        }
        e.obj.visible = true;
        const gy = worldToY(getBlockHeightAt(e.x, biome));
        // Tuck -0.09 into terrain surface so ZERO props ever float on slopes
        e.obj.position.set(lx, gy - 0.09, e.z);
        const sway = reducedMotion ? 0 : Math.sin(elapsed * swayFreq + e.phase) * swayAmp + (isWindy || isStorm ? -0.055 : 0);
        e.obj.rotation.z = sway;
      }

      // Grounded accent shrubs/flowers strictly on the rear deck shoulder
      for (let i = 0; i < fgEntries.length; i++) {
        const f = fgEntries[i];
        const dxPx = wrappedDelta(f.offset, camX, worldWidth);
        const lx = dxPx * PX;
        if (Math.abs(lx) > 22) {
          f.obj.visible = false;
          continue;
        }
        f.obj.visible = true;
        const gy = worldToY(getBlockHeightAt(f.offset, biome));
        f.obj.position.set(lx, gy - 0.05, f.z);
        f.obj.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * swayFreq * 1.15 + f.phase) * swayAmp * 1.1;
      }

      // Ledges
      for (let i = 0; i < ledges.length; i++) {
        const l = ledges[i];
        const g = ensureLedgeMesh(i, biome);
        const cx = l.x + l.w * 0.5;
        const lx = wrappedDelta(cx, camX, worldWidth) * PX;
        if (Math.abs(lx) > 20) {
          g.visible = false;
          g.userData.sh.visible = false;
          continue;
        }
        g.visible = true;
        g.userData.sh.visible = true;
        const wU = Math.max(0.8, l.w * PX);
        g.scale.set(wU, 1, 1);
        g.position.set(lx, worldToY(l.y) - 0.24, 0);
        const groundBelow = worldToY(getBlockHeightAt(cx, biome));
        g.userData.sh.position.set(lx, groundBelow + 0.05, 0);
        g.userData.sh.scale.set(wU * 0.9, 1, 1);
      }
      for (let i = ledges.length; i < ledgePool.length; i++) {
        ledgePool[i].visible = false;
        ledgePool[i].userData.sh.visible = false;
      }

      // Thorns
      for (let i = 0; i < thorns.length; i++) {
        const th = thorns[i];
        const m = ensureThornMesh(i);
        const cx = th.x + th.w * 0.5;
        const lx = wrappedDelta(cx, camX, worldWidth) * PX;
        if (Math.abs(lx) > 20) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(th.baseY) - 0.06, 0.15);
        m.rotation.z = -(getSlopeAngleDeg(cx, biome) * Math.PI) / 180;
      }
      for (let i = thorns.length; i < thornPool.length; i++) thornPool[i].visible = false;

      // Signposts
      for (let i = 0; i < signposts.length; i++) {
        const s = signposts[i];
        const m = ensureSignMesh(i);
        const lx = wrappedDelta(s.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 20) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(getBlockHeightAt(s.x, biome)) - 0.05, -0.55);
        m.userData.glow.visible = i === activeSignIdx;
      }
      for (let i = signposts.length; i < signPool.length; i++) signPool[i].visible = false;

      // Companion NPCs
      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        const m = ensureNpcMesh(i);
        const lx = wrappedDelta(npc.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 20) { m.visible = false; continue; }
        m.visible = true;
        m.position.set(lx, worldToY(npc.baseY) - 0.04, -0.25);
        m.scale.x = npc.facing || 1;
      }
      for (let i = npcs.length; i < npcPool.length; i++) npcPool[i].visible = false;

      // Collectible Stars (real glowing rotating 3D crystals!)
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const m = ensureStarMesh(i);
        if (st.collected) { m.visible = false; continue; }
        const lx = wrappedDelta(st.x, camX, worldWidth) * PX;
        if (Math.abs(lx) > 20) { m.visible = false; continue; }
        m.visible = true;
        const groundAtStar = getBlockHeightAt(st.x, biome);
        const bob = Math.sin(elapsed * 2.4 + (st.phase || 0)) * 0.16;
        m.position.set(lx, worldToY(Math.max(st.y, groundAtStar + 52)) + bob, 0.1);
        m.userData.crystal.rotation.y = elapsed * 2.1 + i;
        m.userData.crystal.rotation.x = Math.sin(elapsed * 1.4 + i) * 0.25;
      }
      for (let i = stars.length; i < starPool.length; i++) starPool[i].visible = false;

      // Critters (snails, bees, frogs)
      let cIdx = 0;
      const drawCritList = (list, yFn, f1, f2, rate, sz) => {
        if (!Array.isArray(list)) return;
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          const lx = wrappedDelta(it.x, camX, worldWidth) * PX;
          if (Math.abs(lx) > 19) continue;
          const texSrc = Math.floor(elapsed * rate + i) % 2 === 0 ? f1 : f2;
          const m = ensureCritterMesh(cIdx++, texSrc);
          m.visible = true;
          m.position.set(lx, yFn(it), 0.25);
          m.scale.set(sz * (it.facing || 1), sz, 1);
        }
      };
      if (critterAssets) {
        drawCritList(snails, (s) => worldToY(getBlockHeightAt(s.x, biome)) + 0.25, critterAssets.snail[0], critterAssets.snail[1], 3, 0.8);
        drawCritList(bees, (b) => worldToY(getBlockHeightAt(b.x, biome) + (b.baseY || 90)) + Math.sin(elapsed * 3.1 + (b.phase || 0)) * 0.18, critterAssets.bee[0], critterAssets.bee[1], 10, 0.65);
        drawCritList(frogs, (f) => worldToY(getBlockHeightAt(f.x, biome) + (f.y || 0)) + 0.26, critterAssets.frog[0], critterAssets.frog[1], 4, 0.78);
      }
      for (let i = cIdx; i < critterPool.length; i++) critterPool[i].visible = false;

      // Playable Character (HD-2D grounded in 3D space!)
      const pTex = getSpriteTex(playerAssets[player.sprite || 'idle'] || playerAssets.idle);
      if (playerMat.map !== pTex) playerMat.map = pTex;
      const pWorldX = (anchorX - vw * 0.5) * PX;
      const pWorldY = worldToY(player.y || 0);
      playerPivot.position.set(pWorldX, pWorldY + 0.04, 0.46);
      playerPivot.rotation.z = -(player.slopeDeg || 0) * (Math.PI / 180) * 0.65;
      playerMesh.scale.set((player.facing || 1) * (player.scaleX || 1), player.scaleY || 1, 1);
      // Soft emotion tint glow
      const emoColors = { calm: '#fff4c8', happy: '#ffe66d', sad: '#8ecfff', angry: '#ff7d70', crying: '#6bd8ff' };
      moodHaloMat.color.set(emoColors[player.emotion] || '#fff4c8');
      moodHaloMat.opacity = time === 'night' ? 0.52 : 0.28;

      const shadowY = worldToY(player.shadowBaseY || 0);
      const heightOff = Math.max(0, (player.y || 0) - (player.shadowBaseY || 0));
      const sScale = Math.max(0.38, 1 - heightOff / 180);
      playerShadow.position.set(pWorldX, shadowY + 0.06, 0.44);
      playerShadow.scale.setScalar(sScale);
      playerShadow.material.opacity = Math.max(0.14, 0.72 - heightOff / 180);

      // Update Weather: Rain & Storm
      rainLines.visible = isRain || isStorm;
      ripplesGroup.visible = isRain || isStorm;
      if (rainLines.visible) {
        const slant = isStorm ? -0.45 : -0.14;
        const speedMult = isStorm ? 1.55 : 1.0;
        const len = isStorm ? 1.35 : 0.92;
        for (let i = 0; i < rainCount; i++) {
          const r = rainData[i];
          r.y -= r.sp * speedMult * dt;
          r.x += slant * r.sp * speedMult * dt;
          if (r.y < -3.0) { r.y = 14 + Math.random() * 4; r.x = (Math.random() - 0.5) * 38; }
          const idx = i * 6;
          rainPos[idx] = r.x;
          rainPos[idx + 1] = r.y;
          rainPos[idx + 2] = r.z;
          rainPos[idx + 3] = r.x + slant * len;
          rainPos[idx + 4] = r.y - len;
          rainPos[idx + 5] = r.z;
        }
        rainGeo.attributes.position.needsUpdate = true;
        rainMat.opacity = isStorm ? 0.72 : 0.56;

        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          rp.t += dt * (isStorm ? 2.4 : 1.7);
          if (rp.t > 1) { rp.t = 0; rp.x = (Math.random() - 0.5) * 18; rp.z = -1.5 + Math.random() * 2.5; }
          const gy = worldToY(getBlockHeightAt(camX + rp.x / PX, biome));
          rp.mesh.position.set(rp.x, gy + 0.05, rp.z);
          const sc = 0.25 + rp.t * 1.15;
          rp.mesh.scale.set(sc, sc, 1);
          rp.mesh.material.opacity = (1 - rp.t) * 0.58;
        }
      }

      // Update Weather: Wind Ribbons
      windGroup.visible = isWindy || isStorm;
      if (windGroup.visible) {
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          w.mesh.position.x -= w.sp * (isStorm ? 1.4 : 1.0) * dt;
          if (w.mesh.position.x < -22) w.mesh.position.x = 22;
          w.mesh.material.opacity = (isStorm ? 0.36 : 0.68) * (0.72 + 0.28 * Math.sin(elapsed * 2.6 + w.phase));
        }
      }

      // Update Weather: Layered Mist Banks
      mistGroup.visible = isMist;
      if (mistGroup.visible) {
        for (let i = 0; i < mistPlanes.length; i++) {
          const m = mistPlanes[i];
          m.mesh.position.x -= m.sp * dt;
          if (m.mesh.position.x < -28) m.mesh.position.x = 28;
        }
      }

      // Ambient biome motes (pollen / snow / sakura / autumn leaves / fireflies)
      moteMat.color.set(time === 'night' && !isStorm ? '#ffe985' : pal.particle);
      moteMat.size = biome === 'snow' ? 0.52 : time === 'night' ? 0.56 : 0.38;
      for (let i = 0; i < moteCount; i++) {
        const mv = moteVel[i];
        let mx = motePos[i * 3] - (isWindy ? 5.2 : isStorm ? 7.5 : biome === 'snow' ? 0.7 : 0.45) * mv.sp * dt;
        let my = motePos[i * 3 + 1] - (biome === 'snow' ? 1.4 : biome === 'autumn' || biome === 'asia' ? 0.65 : -0.15) * mv.sp * dt + Math.sin(elapsed * 1.4 + mv.ph) * 0.008;
        if (mx < -15) mx = 15;
        if (my < -2.2) my = 8.5;
        if (my > 9.5) my = -1.2;
        motePos[i * 3] = mx;
        motePos[i * 3 + 1] = my;
      }
      moteGeo.attributes.position.needsUpdate = true;

      // Update Star Bursts / Release Motes
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          burstGroup.remove(p.m);
          burstParticles.splice(i, 1);
          continue;
        }
        p.m.position.x += p.vx * dt;
        p.m.position.y += p.vy * dt;
        p.vy -= 4.2 * dt;
        p.m.rotation.z += dt * 4;
        p.m.material.opacity = Math.max(0, p.life / p.maxLife);
      }

      if (veilAlpha > 0) veilAlpha = Math.max(0, veilAlpha - dt * 1.6);

      renderer.render(scene, camera);
    }

    return {
      resize,
      render,
      spawnStarBurst,
      spawnReleaseMotes,
      triggerBiomeVeil,
      triggerLightning,
    };
  }

  window.createWorldThreeRenderer = createWorldThreeRenderer;
})();
