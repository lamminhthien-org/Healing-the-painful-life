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
    const material = (color, extra = {}) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
      mat.color.multiplyScalar(0.7);
      return mat;
    };
    const box = (parent, w, h, d, mat, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z); parent.add(mesh); return mesh;
    };
    const cylinder = (parent, top, bottom, height, mat, x, y, z, segments = 12) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), mat);
      mesh.position.set(x, y, z); parent.add(mesh); return mesh;
    };
    const tileHeight = (x, z, biome) => {
      const phase = x / width * Math.PI * 2;
      const depth = Math.max(0, Math.min(1, (-z - 5) / 32));
      const waves = 0.5 + 0.5 * Math.sin(phase * 2 + z * .12) * Math.cos(phase - z * .075);
      const folds = .16 * Math.sin(phase * 5 + z * .42) + .08 * Math.cos(phase * 9 - z * .6);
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
        const variation = 0.96 + .04 * Math.sin(x * 1.1 + z * .7);
        colors.push(color.r * variation, color.g * variation, color.b * variation);
      }
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      const landscape = new THREE.Mesh(geometry, material('#ffffff', { vertexColors: true }));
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
    function house(parent, x, y, z, scale) {
      const g = new THREE.Group(); parent.add(g); g.position.set(x, y, z); g.scale.setScalar(scale);
      const wall = material('#e8d6b7'), roof = material('#a96855'), dark = material('#6a7774');
      box(g, 1.6, 1.15, 1.1, wall, 0, .575, 0);
      const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(1.32, .7, 4), roof);
      roofMesh.rotation.y = Math.PI / 4; roofMesh.scale.z = .8; roofMesh.position.y = 1.5; g.add(roofMesh);
      box(g, .27, .43, .025, dark, -.37, .74, .56);
      box(g, .32, .62, .035, material('#80644d'), .36, .31, .56);
      cylinder(g, .1, .1, .55, wall, .4, 1.62, -.2, 6);
    }
    function windmill(parent, x, y, z) {
      const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
      const plaster = material('#e5d5b6'), wood = material('#846d52'), sail = material('#eee2c8', { side: THREE.DoubleSide });
      cylinder(g, .56, .82, 2.8, plaster, 0, 1.4, 0, 12);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(.8, .75, 12), material('#9c6957')); roof.position.y = 3.15; g.add(roof);
      box(g, .36, .7, .08, wood, 0, .35, .76);
      const rotor = new THREE.Group(); rotor.position.set(0, 2.55, .69); g.add(rotor);
      cylinder(rotor, .11, .11, .3, wood, 0, 0, .06, 10).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; rotor.add(arm);
        box(arm, .09, 1.5, .08, wood, 0, .75, 0);
        box(arm, .34, 1.12, .035, sail, .18, .96, .02);
      }
      return rotor;
    }
    function mesa(parent, x, y, z, scale) {
      const rock = material('#ba8965');
      const top = material('#dfb28b');
      const m = cylinder(parent, 1.15 * scale, 1.75 * scale, 2.4 * scale, rock, x, y + 1.2 * scale, z, 7);
      m.rotation.y = .2;
      cylinder(parent, 1.22 * scale, 1.26 * scale, .22 * scale, top, x, y + 2.42 * scale, z, 7).rotation.y = .2;
      for (let i = 0; i < 3; i++) {
        const stripe = cylinder(parent, (1.37 + i * .12) * scale, (1.4 + i * .12) * scale, .055 * scale, top, x, y + (1.85 - i * .42) * scale, z, 7);
        stripe.rotation.y = .2;
      }
    }
    function island(parent, x, z, scale, palms) {
      const g = new THREE.Group(); g.position.set(x, -.16, z); parent.add(g);
      const sand = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), material('#d8c69a'));
      sand.scale.set(4.1 * scale, .52 * scale, 2.3 * scale); g.add(sand);
      const grass = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), material('#82a879'));
      grass.scale.set(2.6 * scale, .55 * scale, 1.5 * scale); grass.position.set(-.4 * scale, .25 * scale, -.2 * scale); g.add(grass);
      for (let i = 0; i < 3; i++) {
        const p = makePalm(i + 12);
        if (!p) continue;
        p.position.set((i - 1) * 1.05 * scale, .45 * scale, (i % 2 - .5) * .8 * scale);
        p.scale.setScalar(.43 * scale); g.add(p); palms.push({ obj: p, phase: i + x });
      }
      return g;
    }
    function boat(parent, x, z, scale) {
      const group = new THREE.Group(); group.position.set(x, .15, z); group.scale.setScalar(scale); parent.add(group);
      const hullShape = new THREE.Shape(); hullShape.moveTo(-1.1, .25); hullShape.lineTo(1.1, .25); hullShape.lineTo(.72, -.15); hullShape.lineTo(-.72, -.15); hullShape.closePath();
      const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: .48, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 2 }), material('#895e48'));
      hull.position.z = -.24; group.add(hull);
      cylinder(group, .035, .045, 2.7, material('#806b55'), 0, 1.55, 0, 8);
      const sailShape = new THREE.Shape(); sailShape.moveTo(.07, .45); sailShape.lineTo(.07, 2.72); sailShape.quadraticCurveTo(.8, 1.5, 1.0, .5); sailShape.closePath();
      const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape, 16), material('#fff2d8', { side: THREE.DoubleSide })); sail.position.z = .02; group.add(sail);
      const jibShape = new THREE.Shape(); jibShape.moveTo(-.08, 2.35); jibShape.lineTo(-.08, .48); jibShape.lineTo(-.9, .48); jibShape.closePath();
      const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), material('#f0d9b4', { side: THREE.DoubleSide })); group.add(jib);
      return group;
    }
    function build(biome) {
      const group = new THREE.Group(); root.add(group);
      const animated = { trees: [], rotors: [], boats: [] };
      const tiles = [];
      const terrainGeometry = biome === 'coast' ? null : terrain(biome);
      for (let tile = 0; tile < 3; tile++) {
        const g = new THREE.Group(); group.add(g); tiles.push(g);
        if (terrainGeometry) g.add(terrainGeometry.clone());
        if (biome !== 'desert' && biome !== 'coast') {
          for (let i = 0; i < 12; i++) {
            const x = -23 + i * 4.1 + (i % 3) * .4;
            const z = -9 - (i % 4) * 3.1;
            const t = makeTree(i, biome);
            if (t) { t.position.set(x, tileHeight(x, z, biome) - .08, z); t.scale.multiplyScalar(.65 + (i % 3) * .09); g.add(t); animated.trees.push({ obj: t, phase: i * 1.8 }); }
          }
          if (biome === 'meadow') {
            for (const [x, z, scale] of [[-15,-18,.8],[12,-20,.7]]) house(g, x, tileHeight(x,z,biome)-.08, z, scale);
            animated.rotors.push(windmill(g, 5, tileHeight(5,-17,biome)-.1, -17));
          }
        } else if (biome === 'desert') {
          for (const [x,z,s] of [[-16,-25,1.4],[8,-30,1.6],[21,-23,1.1]]) mesa(g, x, tileHeight(x,z,biome)-.25, z, s);
          const oasisX = -4, oasisZ = -13, oy = tileHeight(oasisX,oasisZ,biome);
          const pool = new THREE.Mesh(new THREE.CircleGeometry(2, 32), material('#5baea8', { roughness: .3, metalness: .12 }));
          pool.rotation.x = -Math.PI / 2; pool.scale.set(1.45,.65,1); pool.position.set(oasisX,oy+.07,oasisZ); g.add(pool);
          for (let i = 0; i < 4; i++) {
            const x = oasisX + (i - 1.5) * 1.6, z = oasisZ - 1.1 - (i % 2);
            const p = makePalm(i + 31);
            if (p) { p.position.set(x,tileHeight(x,z,biome),z); p.scale.setScalar(.55 + (i % 2) * .12); g.add(p); animated.trees.push({obj:p,phase:i}); }
          }
          for(let i=0;i<4;i++) {
            const x=-21+i*12,z=-9-(i%2)*3,y=tileHeight(x,z,biome);
            const cactus = cylinder(g,.13,.2,1.35,material('#71906c'),x,y+.67,z,9);
            const arm = cylinder(g,.08,.1,.6,cactus.material,x+.25,y+.85,z,8); arm.rotation.z=-.6;
          }
        } else {
          island(g, -10, -17, 1, animated.trees);
          island(g, 15, -25, .8, animated.trees);
          const b1 = boat(g, 4, -12, 1.15), b2 = boat(g, -19, -21, .75);
          animated.boats.push({obj:b1, x:4, phase:0}, {obj:b2, x:-19, phase:1.8});
          // A small lighthouse gives the far island a readable 3D landmark.
          const lighthouse = new THREE.Group(); lighthouse.position.set(15,.22,-25); g.add(lighthouse);
          cylinder(lighthouse,.32,.48,2.1,material('#f4ead9'),0,1.05,0,12);
          cylinder(lighthouse,.4,.42,.3,material('#bb7061'),0,1.6,0,12);
          cylinder(lighthouse,.4,.4,.18,material('#746b62'),0,2.17,0,12);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(.53,.48,12),material('#b96a5a')); roof.position.y=2.45; lighthouse.add(roof);
        }
      }
      const entry = { group, tiles, animated }; cache.set(biome, entry); return entry;
    }
    function update(biome, camX, groundY, elapsed, wind, reducedMotion) {
      const supported = ['meadow', 'forest', 'desert', 'snow', 'autumn', 'asia', 'coast', 'storm', 'ruins', 'gale'].includes(biome);
      for (const [key, item] of cache) item.group.visible = supported && key === biome;
      if (!supported) return;
      const item = cache.get(biome) || build(biome);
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
