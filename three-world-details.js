(() => {
  'use strict';

  // Existing local CC0 models, arranged as small habitats rather than a row of props.
  const HABITATS = {
    meadow: { small: ['flowers', 'flower_purple', 'wheat', 'bush_berries'], medium: ['rock_moss_1', 'wood_log'], landmarks: ['bench', 'tent'] },
    forest: { small: ['mushroom_red', 'grass', 'flower_purple'], medium: ['wood_log_moss', 'rock_moss_2', 'bush_berries'], landmarks: ['tent', 'bench'] },
    desert: { small: ['cactus_flower', 'grass', 'rock_1'], medium: ['cactus_1', 'cactus_2', 'wood_log'], landmarks: ['tent', 'bench'] },
    snow: { small: ['rock_snow_1', 'bush_snow_1'], medium: ['wood_log_snow', 'rock_snow_1'], landmarks: ['tent', 'bench'] },
    autumn: { small: ['mushroom_red', 'flower_yellow', 'wheat'], medium: ['wood_log', 'bush_berries', 'rock_moss_1'], landmarks: ['bench', 'tent'] },
    coast: { small: ['grass', 'rock_1', 'flower_yellow'], medium: ['wood_log', 'rock_2'], landmarks: ['bench', 'tent'] },
    asia: { small: ['flower_purple', 'flower_red', 'grass'], medium: ['rock_moss_1', 'bamboo_1'], landmarks: ['bench', 'windmill_lamp'] },
    storm: { small: ['rock_1', 'grass'], medium: ['wood_log', 'rock_2'], landmarks: ['tent', 'column_broken'] },
    ruins: { small: ['mushroom_red', 'grass', 'flower_yellow'], medium: ['rock_moss_2', 'column_broken'], landmarks: ['arch', 'bench'] },
    gale: { small: ['rock_2', 'wheat'], medium: ['wood_log', 'rock_1'], landmarks: ['tent', 'column_broken'] },
  };
  // Background accents use the same downloaded model library as the main scenery.
  const ACCENTS = {
    meadow: ['tree_common_1', 'tree_birch_1', 'bush_1'],
    forest: ['tree_pine_1', 'tree_common_2', 'tree_willow_1'],
    desert: ['tree_dead_1', 'cactus_2', 'rock_2'],
    snow: ['tree_pine_snow_1', 'tree_pine_snow_2', 'birch_snow'],
    autumn: ['tree_autumn_1', 'tree_birch_autumn', 'willow_autumn'],
    coast: ['tree_palm_1', 'tree_palm_2', 'rock_2'],
    asia: ['bamboo_1', 'bamboo_2', 'tree_willow_1'],
    storm: ['tree_dead_1', 'tree_dead_2', 'rock_2'],
    ruins: ['column_broken2', 'tree_willow_1', 'rock_moss_2'],
    gale: ['tree_dead_2', 'rock_2', 'wheat'],
  };
  const mod = (n, m) => ((n % m) + m) % m;
  const random = (n) => mod(Math.sin(n * 127.1 + 31.7) * 43758.5453, 1);

  window.createTrailDetails = function ({ scene, loadTemplate, instantiateModel, worldWidth, getBlockHeightAt, shadowMaterial, unitScale, groundBase }) {
    const root = new THREE.Group();
    scene.add(root);
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    let activeBiome = null, generation = 0, entries = [];

    function clear() {
      // GLTF geometry/textures belong to the template cache; only cloned materials are owned here.
      root.traverse((obj) => {
        if (!obj.isMesh || obj.material === shadowMaterial) return;
        for (const mat of (Array.isArray(obj.material) ? obj.material : [obj.material])) mat.dispose();
      });
      root.clear();
      entries = [];
    }

    function rebuild(biome) {
      activeBiome = biome;
      const token = ++generation;
      clear();
      const habitat = HABITATS[biome] || HABITATS.meadow;
      const accents = ACCENTS[biome] || ACCENTS.meadow;
      const stone = biome === 'snow' ? 'rock_snow_1' : ['forest', 'ruins', 'asia'].includes(biome) ? 'rock_moss_1' : 'rock_1';
      const files = [...new Set([...habitat.small, ...habitat.medium, ...habitat.landmarks, ...accents, stone])];
      window.__THREE_DETAILS__ = { biome, loading: true, modelCount: 0 };
      Promise.all(files.map(async (name) => [name, await loadTemplate(name + '.glb')])).then((loaded) => {
        if (generation !== token) return;
        const models = Object.fromEntries(loaded);
        const add = (name, x, z, size, angle, sway = false) => {
          if (!models[name]) return;
          const obj = instantiateModel(models[name], { s: size, byMax: true });
          obj.rotation.y = angle;
          obj.traverse((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
          root.add(obj);
          const shadow = new THREE.Mesh(shadowGeo, shadowMaterial);
          shadow.rotation.x = -Math.PI / 2;
          shadow.scale.set(size * .85, size * .55, 1);
          root.add(shadow);
          entries.push({ obj, shadow, x: mod(x, worldWidth), z, phase: angle, sway });
        };
        for (let i = 0; i < 22; i++) {
          const x = 115 + i * worldWidth / 22 + random(i) * 48;
          const choices = habitat.medium;
          add(choices[i % choices.length], x, -1.65, .55 + random(i + 9) * .65, random(i + 1) * 6.28);
          // Uneven satellite plants form a patch around a rock or fallen branch.
          for (let j = 0; j < 3; j++) {
            const seed = i * 7 + j + 50;
            const name = habitat.small[(i + j) % habitat.small.length];
            add(name, x + (random(seed) - .5) * 100, -1.05 - random(seed + 1) * .9,
              .18 + random(seed + 2) * .34, random(seed + 3) * 6.28,
              ['grass', 'wheat', 'flowers', 'flower_purple', 'flower_red', 'flower_yellow'].includes(name));
          }
        }
        // Small downloaded stones trace the edges of the path.
        for (let i = 0; i < 45; i++) {
          const seed = i + 300;
          add(stone, i * worldWidth / 45 + random(seed) * 35,
            i % 2 ? .42 + random(seed + 1) * .3 : -.85 - random(seed + 1) * .35,
            .07 + random(seed + 2) * .09, random(seed + 3) * 6.28);
        }
        // A second, deeper layer gives each landscape a distinctive silhouette.
        for (let i = 0; i < 18; i++) {
          const name = accents[i % accents.length];
          const x = 80 + i * worldWidth / 18 + random(i + 190) * 65;
          add(name, x, -3.4 - random(i + 210) * 1.3,
            name.startsWith('tree_') || name.startsWith('willow_') || name.startsWith('birch_') ? 2.2 + random(i + 220) * 1.25 : 1.05 + random(i + 220) * .7,
            random(i + 230) * 6.28);
        }
        // Rest stops are spaced far enough apart to retain open views of the landscape.
        for (let i = 0; i < 5; i++) {
          const x = 315 + i * worldWidth / 5;
          const name = habitat.landmarks[i % habitat.landmarks.length];
          add(name, x, -1.45, name === 'arch' ? 2.3 : name === 'windmill_lamp' ? 1.7 : 1.45, -.2 + random(i + 88) * .4);
        }
        window.__THREE_DETAILS__ = { biome, loading: false, modelCount: entries.length,
          modelTypes: loaded.filter(([, model]) => model).map(([name]) => name) };
      });
    }

    function update({ biome, camX, elapsed, reducedMotion, weather }) {
      if (biome !== activeBiome) rebuild(biome);
      for (const entry of entries) {
        let dx = mod(entry.x - camX + worldWidth / 2, worldWidth) - worldWidth / 2;
        entry.obj.visible = entry.shadow.visible = Math.abs(dx * unitScale) < 25;
        if (!entry.obj.visible) continue;
        const y = groundBase + getBlockHeightAt(entry.x, biome) * unitScale;
        entry.obj.position.set(dx * unitScale, y - .015, entry.z);
        entry.shadow.position.set(dx * unitScale, y + .025, entry.z);
        entry.obj.rotation.z = reducedMotion || !entry.sway ? 0 : Math.sin(elapsed * 1.4 + entry.phase) * (weather === 'windy' ? .075 : .025);
      }
    }
    return { update };
  };

  // Rounded, clothed 3D travelers with distinct silhouettes and articulated poses.
  window.createTrailTraveler = function (role = 'guide', variant = 0, shadowMaterial) {
    const root = new THREE.Group();
    if (shadowMaterial) {
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .8), shadowMaterial.clone());
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = .028;
      root.add(shadow);
    }
    const seated = role === 'rest';
    const colors = ['#627f88', '#a27561', '#768464', '#82718d'];
    const material = (color, roughness = .88) => new THREE.MeshStandardMaterial({ color, roughness });
    const coat = material(colors[variant % colors.length]);
    const skin = material(['#c99572', '#a66e50', '#e0b293'][variant % 3]);
    const pants = material('#424a50'), boot = material('#44382f'), scarf = material('#d4ad70');
    const hair = material('#42332b'), eye = material('#252729'), white = material('#eee4d6');
    const packMat = material('#77684d');
    const sphereGeo = new THREE.SphereGeometry(1, 16, 12);
    const ellipsoid = (parent, mat, x, y, z, sx, sy, sz) => {
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true;
      parent.add(mesh); return mesh;
    };
    const segment = (parent, mat, a, b, radiusA, radiusB) => {
      const direction = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusB, radiusA, direction.length(), 14), mat);
      mesh.position.copy(new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5));
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      mesh.castShadow = true; parent.add(mesh); return mesh;
    };
    const legJoints = [], armJoints = [], eyes = [], brows = [];
    const hipsY = seated ? .91 : 1.22;
    if (seated) ellipsoid(root, packMat, 0, .44, -.10, .46, .44, .34);
    for (const side of [-1, 1]) {
      const x = side * .18;
      const leg = new THREE.Group(); root.add(leg); legJoints.push(leg);
      const knee = [x, seated ? .70 : .69, seated ? .46 : .025];
      const ankle = [x, .20, seated ? .5 : .035];
      segment(leg, pants, [x, hipsY, 0], knee, .145, .12);
      ellipsoid(leg, pants, ...knee, .12, .13, .12);
      segment(leg, pants, knee, ankle, .12, .095);
      ellipsoid(leg, boot, x, .105, ankle[2] + .08, .135, .12, .24);
      for (const part of leg.children) { part.position.x -= x; part.position.y -= hipsY; }
      leg.position.set(x, hipsY, 0);
    }
    const torso = new THREE.Group(); root.add(torso); torso.position.y = hipsY;
    ellipsoid(torso, coat, 0, .45, 0, .36, .60, .23);
    // Coat opening, pockets, collar, and warm scarf.
    segment(torso, pants, [0, .08, .227], [0, .86, .20], .012, .012);
    for (const side of [-1, 1]) {
      ellipsoid(torso, coat, side * .235, .21, .19, .105, .12, .045);
      const elbow = [side * .40, seated ? .35 : .43, seated ? .22 : .02];
      const hand = [side * .27, seated ? -.03 : .10, seated ? .49 : .15];
      const arm = new THREE.Group(); torso.add(arm); armJoints.push(arm);
      segment(arm, coat, [side * .28, .80, 0], elbow, .13, .105);
      ellipsoid(arm, coat, ...elbow, .106, .12, .106);
      segment(arm, coat, elbow, hand, .105, .078);
      ellipsoid(arm, skin, ...hand, .085, .12, .067);
      for (const part of arm.children) { part.position.x -= side * .28; part.position.y -= .80; }
      arm.position.set(side * .28, .80, 0);
      segment(torso, packMat, [side * .23, .89, .16], [side * .25, .25, .205], .035, .035);
    }
    ellipsoid(torso, packMat, 0, .48, -.31, .30, .40, .17);
    segment(torso, scarf, [-.24, .99, -.26], [.24, .99, -.26], .095, .095);
    ellipsoid(torso, scarf, 0, .94, 0, .27, .105, .24);
    ellipsoid(torso, scarf, -.15, .73, .245, .07, .22, .03);
    segment(torso, skin, [0, .92, 0], [0, 1.12, 0], .105, .105);
    const head = new THREE.Group(); head.position.set(0, 1.26, 0); torso.add(head);
    ellipsoid(head, skin, 0, 0, 0, .225, .285, .213);
    ellipsoid(head, hair, 0, .145, -.045, .23, .17, .20);
    for (const side of [-1, 1]) {
      ellipsoid(head, skin, side * .22, -.015, 0, .045, .075, .04);
      eyes.push(ellipsoid(head, white, side * .082, .018, .19, .040, .026, .019));
      eyes.push(ellipsoid(head, eye, side * .082, .015, .207, .017, .021, .011));
      brows.push(ellipsoid(head, hair, side * .08, .078, .19, .053, .012, .017));
    }
    ellipsoid(head, skin, 0, -.036, .219, .038, .055, .05);
    ellipsoid(head, material('#945f4e'), 0, -.132, .186, .056, .012, .012);
    if (role === 'guide') {
      ellipsoid(head, scarf, 0, .24, -.015, .32, .045, .28);
      ellipsoid(head, scarf, 0, .30, -.02, .215, .15, .20);
    } else if (role === 'outlook') {
      ellipsoid(head, coat, 0, .21, -.02, .24, .14, .22);
      ellipsoid(head, scarf, 0, .35, -.02, .065, .07, .065);
    }
    root.rotation.y = -.25;
    root.userData.updatePose = (elapsed, reducedMotion, playerDelta, speed = 0, emotion = 'calm') => {
      torso.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * .85 + variant) * .012;
      torso.scale.y = reducedMotion ? 1 : 1 + Math.sin(elapsed * 1.6 + variant) * .007;
      head.rotation.y = Math.max(-.40, Math.min(.40, playerDelta * .012));
      head.rotation.x = emotion === 'sad' || emotion === 'crying' ? .18 : role === 'outlook' ? -.15 : .025;
      const stride = reducedMotion || seated ? 0 : Math.sin(elapsed * (speed > 220 ? 11 : 7.5)) * Math.min(1, speed / 195) * .38;
      legJoints.forEach((joint, i) => { joint.rotation.x = stride * (i ? 1 : -1); });
      armJoints.forEach((joint, i) => { joint.rotation.x = stride * (i ? -1 : 1) * .8; });
      const blink = !reducedMotion && mod(elapsed + variant * .7, 4.6) < .14;
      eyes.forEach((mesh, i) => { mesh.scale.y = blink ? .003 : (i % 2 ? .021 : .026); });
      brows.forEach((mesh, i) => { mesh.rotation.z = emotion === 'angry' ? (i ? .26 : -.26) : emotion === 'sad' || emotion === 'crying' ? (i ? -.2 : .2) : 0; });
    };
    return root;
  };
})();
