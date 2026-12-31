(() => {
  'use strict';

  // Distant scenery is real geometry, so silhouettes, lighting and parallax
  // respond to the camera just like the foreground world.
  window.createScenicWorld = function createScenicWorld(scene, makeTree, makePalm) {
    const width = 48;
    const mod = (n, m) => ((n % m) + m) % m;
    const root = new THREE.Group();
    scene.add(root);
    const cache = new Map();
    const modelCache = new Map();
    const gltfLoader = new THREE.GLTFLoader();
    function loadModel(name) {
      if (!modelCache.has(name)) modelCache.set(name, new Promise((resolve) => {
        gltfLoader.load(`assets/models/${name}.glb`, (gltf) => resolve(gltf.scene), undefined, () => resolve(null));
      }));
      return modelCache.get(name);
    }
    function placeModel(parent, model, x, y, z, scale, maxSize = 1) {
      if (!model) return null;
      const obj = model.clone(true);
      const bounds = new THREE.Box3().setFromObject(obj);
      const size = bounds.getSize(new THREE.Vector3());
      const largest = Math.max(size.x, size.y, size.z) || 1;
      obj.scale.setScalar(scale * maxSize / largest);
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }
    // Use the downloaded ground photographs directly as terrain textures.
    function surfaceTexture(source) {
      const tex = new THREE.TextureLoader().load(source);
      tex.encoding = THREE.sRGBEncoding; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 6); tex.anisotropy = 4;
      return tex;
    }
    const grassSurface = surfaceTexture('assets/textures/bark/ground_grass.jpg');
    const earthSurface = surfaceTexture('assets/textures/bark/ground_dirt.jpg');
    const contactShadowMat = new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load('assets/textures/effects/light_01.png'), color: '#182014', transparent: true, depthWrite: false, opacity: .35, polygonOffset: true, polygonOffsetFactor: -1 });
    const contactShadowGeo = new THREE.PlaneGeometry(2.5, 1.55);
    function addContactShadow(parent, x, y, z, scale) {
      const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
      shadow.rotation.x = -Math.PI / 2; shadow.position.set(x, y + .04, z); shadow.scale.setScalar(scale);
      parent.add(shadow);
    }
    const material = (color, extra = {}) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
      mat.color.multiplyScalar(0.7);
      return mat;
    };
    const tileHeight = (x, z, biome) => {
      const phase = x / width * Math.PI * 2;
      const depth = Math.max(0, Math.min(1, (-z - 5) / 32));
      const waves = 0.5 + 0.5 * Math.sin(phase * 2 + z * .12) * Math.cos(phase - z * .075);
      const folds = .21 * Math.sin(phase * 5 + z * .42) + .11 * Math.cos(phase * 9 - z * .6)
        + .06 * Math.sin(phase * 15 + z * 1.1) * Math.cos(phase * 4 - z * .35);
      if (biome === 'desert') return -0.65 + depth * 1.2 + waves * (1.1 + depth * 3.5) + folds * depth;
      const mountainScale = biome === 'snow' ? 6.7 : biome === 'asia' ? 5.3 : 4.4;
      return -0.7 + depth * 1.1 + waves * (1.3 + depth * mountainScale) + folds * depth;
    };
    function terrain(biome) {
      const geometry = new THREE.PlaneGeometry(width, 36, 96, 48);
      geometry.rotateX(-Math.PI / 2);
      const pos = geometry.attributes.position;
      const colors = [];
      const terrainColors = {
        meadow: ['#76a76e', '#577f64'], forest: ['#4e8257', '#305c4b'],
        desert: ['#d4ad7b', '#b98258'], snow: ['#c9deea', '#8eaec2'],
        autumn: ['#c88d59', '#905c42'], asia: ['#85a47b', '#647f75'],
        storm: ['#667889', '#374b5e'], ruins: ['#77887c', '#4e5e5a'], gale: ['#988170', '#5d4a4a'],
      };
      const [lowColor, highColor] = terrainColors[biome] || terrainColors.meadow;
      const low = new THREE.Color(lowColor);
      const high = new THREE.Color(highColor);
      const color = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i) - 20;
        const y = tileHeight(x, z, biome);
        pos.setXYZ(i, x, y, z);
        const t = Math.max(0, Math.min(1, (y + .3) / 6));
        color.copy(low).lerp(high, t * .8);
        const variation = 0.87 + .08 * Math.sin(x * .39 + z * .18) * Math.cos(x * .26 - z * .37) + .05 * Math.sin(x * 1.1 + z * .7);
        colors.push(color.r * variation, color.g * variation, color.b * variation);
      }
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      const landscape = new THREE.Mesh(geometry, material('#ffffff', { vertexColors: true, map: ['desert', 'storm', 'ruins', 'gale'].includes(biome) ? earthSurface : grassSurface }));
      // Continue the near edge below the trail, avoiding a gap to the sky.
      const skirtPositions = [], skirtIndices = [];
      for (let i = 0; i <= 96; i++) {
        const x = -width / 2 + i * width / 96;
        skirtPositions.push(x, tileHeight(x, -2.4, biome), -2.4, x, -9, -2.4);
        if (i < 96) { const n = i * 2; skirtIndices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
      }
      const skirtGeo = new THREE.BufferGeometry();
      skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPositions, 3));
      skirtGeo.setIndex(skirtIndices); skirtGeo.computeVertexNormals();
      landscape.add(new THREE.Mesh(skirtGeo, material(lowColor, { side: THREE.DoubleSide })));
      return landscape;
    }
    function island(parent, x, z, scale, palms, models) {
      const g = new THREE.Group(); g.position.set(x, -.16, z); parent.add(g);
      placeModel(g, models.rock_platform, 0, 0, 0, scale, 5.2);
      for (let i = 0; i < 3; i++) {
        const p = makePalm(i + 12);
        if (!p) continue;
        p.position.set((i - 1) * 1.05 * scale, .45 * scale, (i % 2 - .5) * .8 * scale);
        p.scale.setScalar(.43 * scale); g.add(p);
        palms.push({ obj: p, phase: i + x });
      }
      return g;
    }
    function boat(parent, model, x, z, scale) { return placeModel(parent, model, x, .15, z, scale, 2.8); }
    async function build(biome) {
      // Existing scene models are Quaternius CC0-1.0 (see context/42-threejs-real-glb-assets-log.md).
      // sailboat_kenney.glb is Kenney's Marine Sailboat, CC0-1.0, from
      // https://www.getcarve.app/assets/watercraft-sailboat (download endpoint: /assets/watercraft-sailboat.glb).
      const modelNames = ['tree_common_1', 'tree_pine_1', 'tree_autumn_1', 'tree_pine_snow_1', 'tree_palm_1', 'cactus_1', 'rock_platform', 'rock_1', 'tent', 'windmill_lamp', 'column', 'sailboat_kenney'];
      const loaded = await Promise.all(modelNames.map(loadModel));
      const models = Object.fromEntries(modelNames.map((name, i) => [name, loaded[i]]));
      const group = new THREE.Group(); root.add(group);
      const animated = { trees: [], rotors: [], boats: [] };
      const tiles = [];
      const terrainGeometry = biome === 'coast' ? null : terrain(biome);
      for (let tile = 0; tile < 3; tile++) {
        const g = new THREE.Group(); group.add(g); tiles.push(g);
        if (terrainGeometry) g.add(terrainGeometry.clone());
        if (biome !== 'desert' && biome !== 'coast') {
          // Detailed tree models have substantially more triangles than the old
          // low-poly placeholders; keep distant scenery affordable on phones.
          const treeCount = window.innerWidth < 700 ? 6 : 9;
          for (let i = 0; i < treeCount; i++) {
            const noise = mod(Math.sin(i * 127.1 + 3.7) * 43758.5453, 1);
            const x = -23 + i * (46 / treeCount) + noise * 1.6;
            const z = -9 - mod(i * 7.31 + noise * 9, 15);
            const t = makeTree(i, biome);
            if (t) { t.position.set(x, tileHeight(x,z,biome)-.08, z); t.scale.setScalar(.55 + noise * .38); g.add(t); }
            if (t) { addContactShadow(g, x, tileHeight(x,z,biome), z, .85); animated.trees.push({ obj: t, phase: i * 1.8 }); }
          }
          if (biome === 'meadow') {
            for (const [x, z, scale] of [[-15,-18,.8],[12,-20,.7]]) placeModel(g, models.tent, x, tileHeight(x,z,biome)-.08, z, scale, 2.2);
            placeModel(g, models.windmill_lamp, 5, tileHeight(5,-17,biome)-.1, -17, 1, 3.2);
          }
        } else if (biome === 'desert') {
          for (const [x,z,s] of [[-16,-25,1.4],[8,-30,1.6],[21,-23,1.1]]) placeModel(g, models.rock_platform, x, tileHeight(x,z,biome)-.25, z, s, 3.2);
          const oasisX = -4, oasisZ = -13, oy = tileHeight(oasisX,oasisZ,biome);
          const pool = new THREE.Mesh(new THREE.CircleGeometry(2, 32), material('#5baea8', { roughness: .3, metalness: .12 }));
          pool.rotation.x = -Math.PI / 2; pool.scale.set(1.45,.65,1); pool.position.set(oasisX,oy+.07,oasisZ); g.add(pool);
          for (let i = 0; i < 4; i++) {
            const x = oasisX + (i - 1.5) * 1.6, z = oasisZ - 1.1 - (i % 2);
            const y = tileHeight(x,z,biome), p = makePalm(i + 31);
            if (p) { p.position.set(x,y,z); p.scale.setScalar(.55 + (i % 2) * .12); g.add(p); }
            if (p) { addContactShadow(g, x, y, z, .7); animated.trees.push({obj:p,phase:i}); }
          }
          for(let i=0;i<4;i++) {
            const x=-21+i*12,z=-9-(i%2)*3,y=tileHeight(x,z,biome);
            placeModel(g, models.cactus_1, x, y, z, .42, 3.2);
          }
        } else {
          island(g, -10, -17, 1, animated.trees, models);
          island(g, 15, -25, .8, animated.trees, models);
          const b1 = boat(g, models.sailboat_kenney, 4, -12, 1.15), b2 = boat(g, models.sailboat_kenney, -19, -21, .75);
          if (b1) animated.boats.push({obj:b1, x:4, phase:0});
          if (b2) animated.boats.push({obj:b2, x:-19, phase:1.8});
          // A small lighthouse gives the far island a readable 3D landmark.
          const lighthouse = new THREE.Group(); lighthouse.position.set(15,.22,-25); g.add(lighthouse);
          placeModel(lighthouse, models.column, 0, 0, 0, .9, 2.6);
          placeModel(lighthouse, models.windmill_lamp, 0, 1.1, 0, .35, 1.2);
        }
      }
      const entry = { group, tiles, animated }; cache.set(biome, entry); return entry;
    }
    function update(biome, camX, groundY, elapsed, wind, reducedMotion) {
      const supported = ['meadow', 'forest', 'desert', 'snow', 'autumn', 'asia', 'coast', 'storm', 'ruins', 'gale'].includes(biome);
      for (const [key, item] of cache) item.group.visible = supported && key === biome;
      if (!supported) return;
      let item = cache.get(biome);
      if (!item) {
        const pending = { group: new THREE.Group(), tiles: [], animated: { trees: [], rotors: [], boats: [] } };
        pending.group.visible = false; root.add(pending.group); cache.set(biome, pending);
        build(biome).then((built) => { pending.group.removeFromParent(); cache.set(biome, built); });
        item = pending;
      }
      if (!item.tiles.length) return;
      item.group.visible = true;
      item.group.position.y = groundY;
      const shift = mod(camX * .02 * .18, width);
      for (let i = 0; i < item.tiles.length; i++) item.tiles[i].position.x = (i - 1) * width - shift;
      for (const tree of item.animated.trees) tree.obj.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 1.1 + tree.phase) * wind;
      for (const rotor of item.animated.rotors) rotor.rotation.z = reducedMotion ? 0 : -elapsed * (wind > .035 ? 1.1 : .45);
      for (const b of item.animated.boats) {
        b.obj.position.x = b.x + (reducedMotion ? 0 : Math.sin(elapsed * .22 + b.phase) * .5);
        b.obj.position.y = .15 + (reducedMotion ? 0 : Math.sin(elapsed * 1.2 + b.phase) * .09);
        b.obj.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * .9 + b.phase) * .04;
      }
    }
    return { update };
  };
})();
