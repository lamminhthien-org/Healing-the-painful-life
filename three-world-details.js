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
    meadow: ['grab3d-cc0/oak-tree-light', 'grab3d-cc0/birch-tree-light', 'bush_1'],
    forest: ['grab3d-cc0/pine-tree', 'grab3d-cc0/oak-tree-light', 'tree_willow_1'],
    desert: ['terraintale-cc0/tree-bare', 'cactus_2', 'rock_2'],
    snow: ['tree_pine_snow_1', 'tree_pine_snow_2', 'birch_snow'],
    autumn: ['terraintale-cc0/tree-oak-autumn', 'terraintale-cc0/tree-bare', 'terraintale-cc0/tree-oak-autumn'],
    coast: ['grab3d-cc0/palm-tree-light', 'rock_2'],
    asia: ['bamboo_1', 'bamboo_2', 'grab3d-cc0/cherry-blossom-tree-light'],
    storm: ['terraintale-cc0/tree-bare', 'rock_2'],
    ruins: ['column_broken2', 'tree_willow_1', 'rock_moss_2'],
    gale: ['terraintale-cc0/tree-bare', 'rock_2', 'wheat'],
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
          const isTree = /(?:^|\/)(?:tree[-_]|willow_|birch_)/.test(name);
          add(name, x, -3.4 - random(i + 210) * 1.3,
            isTree ? 2.2 + random(i + 220) * 1.25 : 1.05 + random(i + 220) * .7,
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

  // CC0 rigged traveler GLB, cloned per actor so skeletons and disposable geometry stay independent.
  let travelerAssetPromise;
  function loadTravelerAsset() {
    if (!travelerAssetPromise) travelerAssetPromise = new Promise((resolve, reject) => {
      if (typeof THREE.GLTFLoader !== 'function') { reject(new Error('GLTFLoader unavailable')); return; }
      new THREE.GLTFLoader().load('assets/models/trail-traveler.glb', resolve, undefined, reject);
    });
    return travelerAssetPromise;
  }

  function cloneTravelerScene(source) {
    const copy = source.clone(true);
    const pairs = new Map();
    source.traverse((obj) => {
      const cloned = copy.getObjectByName(obj.name);
      if (cloned) pairs.set(obj, cloned);
    });
    source.traverse((obj) => {
      if (!obj.isSkinnedMesh) return;
      const cloned = pairs.get(obj);
      if (!cloned) return;
      cloned.geometry = obj.geometry.clone();
      cloned.material = Array.isArray(obj.material) ? obj.material.map((m) => m.clone()) : obj.material.clone();
      const bones = obj.skeleton.bones.map((bone) => pairs.get(bone)).filter(Boolean);
      cloned.bind(new THREE.Skeleton(bones, obj.skeleton.boneInverses), cloned.bindMatrix);
    });
    return copy;
  }

  window.createTrailTraveler = function (role = 'guide', variant = 0, shadowMaterial) {
    const root = new THREE.Group();
    if (shadowMaterial) {
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .8), shadowMaterial.clone());
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = .028;
      root.add(shadow);
    }
    let mixer = null, activeAction = null, lastElapsed = null, headBone = null;
    const actions = {};
    loadTravelerAsset().then((gltf) => {
      const actor = cloneTravelerScene(gltf.scene);
      actor.traverse((obj) => {
        if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
        if (obj.isBone && /head/i.test(obj.name)) headBone = obj;
      });
      const bounds = new THREE.Box3().setFromObject(actor);
      const height = Math.max(.001, bounds.max.y - bounds.min.y);
      actor.scale.setScalar(2.8 / height);
      actor.position.y = -bounds.min.y * actor.scale.y;
      root.add(actor);
      mixer = new THREE.AnimationMixer(actor);
      for (const clip of gltf.animations) {
        const name = clip.name.toLowerCase();
        if (name.includes('sitting')) actions.sit = mixer.clipAction(clip);
        else if (name.includes('run') && !name.includes('jump')) actions.run = mixer.clipAction(clip);
        else if (name.includes('walk')) actions.walk = mixer.clipAction(clip);
        else if (name.includes('idle')) actions.idle = mixer.clipAction(clip);
        else if (name.includes('standing')) actions.stand = mixer.clipAction(clip);
      }
      const first = actions.idle || actions.stand || Object.values(actions)[0];
      if (first) { first.play(); activeAction = first; }
    }).catch((error) => console.warn('Could not load CC0 trail traveler model:', error));

    root.rotation.y = -.25;
    root.userData.updatePose = (elapsed, reducedMotion, playerDelta, speed = 0, emotion = 'calm') => {
      if (!mixer) return;
      const seated = role === 'rest';
      const moving = Math.abs(speed) > 24;
      const next = seated
        ? (actions.sit || actions.idle || actions.stand)
        : moving
          ? (Math.abs(speed) > 205 ? (actions.run || actions.walk || actions.idle || actions.stand) : (actions.walk || actions.run || actions.idle || actions.stand))
          : (actions.idle || actions.stand || actions.walk);
      if (next && next !== activeAction) {
        next.reset().fadeIn(.22).play();
        if (activeAction) activeAction.fadeOut(.22);
        activeAction = next;
      }
      const delta = lastElapsed === null ? 0 : Math.max(0, Math.min(.05, elapsed - lastElapsed));
      mixer.update(reducedMotion ? 0 : delta);
      lastElapsed = elapsed;
      if (headBone) {
        headBone.rotation.y = Math.max(-.35, Math.min(.35, playerDelta * .01));
        headBone.rotation.x = emotion === 'sad' || emotion === 'crying' ? .13 : role === 'outlook' ? -.1 : 0;
      }
      if (activeAction) {
        const speedScale = moving && !seated ? Math.max(.72, Math.min(1.35, Math.abs(speed) / (Math.abs(speed) > 205 ? 300 : 150))) : 1;
        activeAction.timeScale = reducedMotion ? 0 : speedScale;
      }
    };
    return root;
  };
})();
