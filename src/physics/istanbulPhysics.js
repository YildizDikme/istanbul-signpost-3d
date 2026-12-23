import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import gsap from 'gsap';
import { createEnvironment } from '../scene/environment.js';
import { loadIstanbulGLB } from './gltfLoader.js';
import {
  makeVapur,
  makeMarti,
  makeCay,
  makeSimit,
  makeTramvay,
  makeGalata,
  makeKopru,
  makePlaka,
  makeJeton,
} from './istanbulModels.js';

/**
 * Interactive 3D Three.js + cannon-es Physics Stage for Istanbul inner pages.
 *
 * Modes:
 *  - 'pier'      (Projects)     : Sunlit Bosphorus water deck + ferry, seagulls, tea, simit, tram, Galata, Draco signal
 *  - 'atelier'   (About)        : Beyoğlu enamel navy studio bench + street plates, Draco 3D signal, Galata, tea, simit
 *  - 'tea-table' (Contact)      : Limestone & cobalt ferry tea bench + tulip tea glasses, brass ferry tokens, simits, signal
 *  - 'bench'     (Case Studies) : Project-themed street workbench with matching 3D artifacts + Beyoğlu plates + signal
 *
 * Features:
 *  - True 3D pointer/touch grab, drag on camera plane, collide with stacks, and velocity fling
 *  - Tap empty floor to spawn a fresh 3D Istanbul artifact (capped for 60 fps)
 *  - Single clock via gsap.ticker + IntersectionObserver auto-pause offscreen
 *  - Reduced motion: runs headless settle steps and renders one crisp static 3D frame
 */

const PRESET_RECIPES = {
  pier: ['vapur', 'marti', 'cay', 'simit', 'tramvay', 'galata', 'signal-v2', 'plaka:KARAKÖY İSKELESİ', 'marti', 'jeton'],
  atelier: ['signal-v2', 'plaka:HAKKIMDA SK.', 'plaka:GALİP DEDE CAD.', 'galata', 'cay', 'simit', 'signal-v1', 'jeton'],
  'tea-table': ['cay', 'cay', 'simit', 'jeton', 'jeton', 'signal-v1', 'marti', 'plaka:BEŞİKTAŞ İSKELESİ'],
  istiklal: ['tramvay', 'signal-v2', 'plaka:İSTİKLAL CAD.', 'plaka:TÜNEL MEYDANI', 'cay', 'simit', 'tramvay'],
  galata: ['galata', 'marti', 'plaka:GALATA KULESİ SK.', 'plaka:SERDAR-I EKREM', 'cay', 'signal-v1', 'simit'],
  vapur: ['vapur', 'marti', 'marti', 'cay', 'jeton', 'simit', 'plaka:EMİNÖNÜ İSKELESİ'],
  bogaz: ['kopru', 'vapur', 'marti', 'cay', 'plaka:ORTAKÖY MEYDANI', 'simit', 'signal-v1'],
  simit: ['simit', 'simit', 'cay', 'cay', 'jeton', 'plaka:KARAKÖY CAD.', 'signal-v2'],
};

const SPAWN_POOL = {
  pier: ['vapur', 'marti', 'cay', 'simit', 'tramvay', 'galata', 'jeton'],
  atelier: ['plaka:BOĞAZKESEN CAD.', 'cay', 'simit', 'galata', 'jeton', 'marti'],
  'tea-table': ['cay', 'jeton', 'simit', 'marti'],
  istiklal: ['tramvay', 'plaka:NEVİZADE SK.', 'cay', 'simit'],
  galata: ['galata', 'marti', 'plaka:KAMONDO MERDİVENİ', 'cay'],
  vapur: ['vapur', 'marti', 'cay', 'jeton'],
  bogaz: ['kopru', 'vapur', 'marti', 'cay'],
  simit: ['simit', 'cay', 'jeton'],
};

const PALETTES = {
  pier: { bg: 0x1433bd, floor: 0x1738cc, accent: 0xf6dc35, lightWarm: 0xfff2d8, water: true },
  atelier: { bg: 0x0d225c, floor: 0x10286b, accent: 0xf6dc35, lightWarm: 0xffebd0, water: false },
  'tea-table': { bg: 0xf2f2ec, floor: 0xebebE3, accent: 0x1435b8, lightWarm: 0xfff8eb, water: false },
  bench: { bg: 0x16191f, floor: 0x1c2028, accent: 0xf6dc35, lightWarm: 0xffebd0, water: false },
};

export function createIstanbulPhysicsStage(container, options = {}) {
  const {
    mode = 'pier',
    preset = mode,
    floorHex = null,
    bgHex = null,
    onCountChange = null,
    onLabelChange = null,
  } = options;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const maxBodies = isMobile ? 11 : 18;

  const canvas = document.createElement('canvas');
  canvas.className = 'phys-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.prepend(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return {
      wave() {},
      shake() {},
      spawnRandom() {},
      reset() {},
      dispose() {},
    };
  }

  const pal = PALETTES[mode] || PALETTES.bench;
  const clearColor = bgHex != null ? new THREE.Color(bgHex) : new THREE.Color(pal.bg);
  const floorColor = floorHex != null ? new THREE.Color(floorHex) : new THREE.Color(pal.floor);

  renderer.setClearColor(clearColor, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = clearColor;
  const envTex = createEnvironment(renderer);
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 50);
  // Lower, closer editorial camera angle so 3D Istanbul objects feel monumental and physical
  camera.position.set(0, isMobile ? 5.6 : 4.2, isMobile ? 7.0 : 5.9);
  camera.lookAt(0, 0.25, 0);

  // Seamless studio fog so the floor melts edge-to-edge into the page background (no visible box edges!)
  scene.fog = new THREE.Fog(clearColor, 10, 24);

  // Istanbul Sunlight 3-Point Rig
  const hemi = new THREE.HemisphereLight(0xdceaff, 0x5c5045, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(pal.lightWarm, 2.25);
  sun.position.set(4.5, 9.5, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 24;
  sun.shadow.camera.left = -6.5;
  sun.shadow.camera.right = 6.5;
  sun.shadow.camera.top = 6.5;
  sun.shadow.camera.bottom = -6.5;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x8bb8ff, 0.9);
  rim.position.set(-6, 4.5, -4);
  scene.add(rim);

  // Infinite seamless studio floor (melts into background via Fog + shadow-catcher look)
  const floorGeo = new THREE.PlaneGeometry(46, 46);
  const floorMat = new THREE.MeshStandardMaterial({
    color: floorColor,
    roughness: pal.water ? 0.34 : 0.82,
    metalness: pal.water ? 0.14 : 0.03,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Ultra-subtle architectural coordinate hairlines (no harsh boxy grid border)
  const gridColor = mode === 'tea-table' ? 0x1435b8 : 0xffffff;
  const grid = new THREE.GridHelper(24, 18, gridColor, gridColor);
  grid.position.y = 0.003;
  grid.material.opacity = mode === 'tea-table' ? 0.075 : 0.06;
  grid.material.transparent = true;
  scene.add(grid);

  /* ── cannon-es Physics World ── */
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -14.5, 0),
    allowSleep: true,
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.solver.iterations = 8;

  const objMat = new CANNON.Material('istanbulObj');
  const wallMat = new CANNON.Material('stageWall');
  world.addContactMaterial(
    new CANNON.ContactMaterial(objMat, wallMat, {
      friction: 0.42,
      restitution: 0.36,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(objMat, objMat, {
      friction: 0.35,
      restitution: 0.32,
    })
  );

  // Floor + 4 Studio Walls tuned for wider full-bleed viewport
  const halfX = isMobile ? 2.35 : 4.5;
  const halfZ = isMobile ? 2.5 : 2.9;
  const addStaticPlane = (pos, quat) => {
    const b = new CANNON.Body({ mass: 0, material: wallMat, shape: new CANNON.Plane() });
    b.position.set(...pos);
    b.quaternion.setFromEuler(...quat);
    world.addBody(b);
  };
  addStaticPlane([0, 0, 0], [-Math.PI / 2, 0, 0]);           // Floor
  addStaticPlane([-halfX, 0, 0], [0, Math.PI / 2, 0]);       // Left wall
  addStaticPlane([halfX, 0, 0], [0, -Math.PI / 2, 0]);       // Right wall
  addStaticPlane([0, 0, -halfZ], [0, 0, 0]);                 // Back wall
  addStaticPlane([0, 0, halfZ], [0, Math.PI, 0]);            // Front wall

  /* ── Dynamic Bodies Registry ── */
  const items = [];
  const pickMeshes = [];
  let spawnCounter = 0;
  let disposed = false;

  function buildProcedural(kind) {
    if (kind.startsWith('plaka:')) return makePlaka(kind.slice(6));
    switch (kind) {
      case 'vapur': return makeVapur();
      case 'marti': return makeMarti();
      case 'cay': return makeCay();
      case 'simit': return makeSimit();
      case 'tramvay': return makeTramvay();
      case 'galata': return makeGalata();
      case 'kopru': return makeKopru();
      case 'jeton': return makeJeton();
      default: return makeSimit();
    }
  }

  function registerBody(mesh, shape, mass, label, pos) {
    if (disposed) return null;
    // Recycle oldest dynamic piece if over budget
    if (items.length >= maxBodies) {
      const old = items.shift();
      scene.remove(old.mesh);
      world.removeBody(old.body);
      const idx = pickMeshes.indexOf(old.mesh);
      if (idx >= 0) pickMeshes.splice(idx, 1);
    }

    const body = new CANNON.Body({
      mass,
      material: objMat,
      shape,
      linearDamping: 0.18,
      angularDamping: 0.24,
      sleepSpeedLimit: 0.14,
      sleepTimeLimit: 0.85,
    });
    body.position.set(pos[0], pos[1], pos[2]);
    body.quaternion.setFromEuler(
      (Math.random() - 0.5) * 0.4,
      (Math.random() - 0.5) * Math.PI * 1.2,
      (Math.random() - 0.5) * 0.35
    );
    world.addBody(body);

    mesh.position.copy(body.position);
    mesh.quaternion.copy(body.quaternion);
    mesh.userData.physicsItem = null;
    scene.add(mesh);

    const item = { mesh, body, label };
    mesh.userData.physicsItem = item;
    mesh.traverse((c) => {
      if (c.isMesh) c.userData.physicsItem = item;
    });

    items.push(item);
    pickMeshes.push(mesh);
    onCountChange?.(items.length);
    return item;
  }

  async function spawnKind(kind, pos = null) {
    const p = pos || [
      (Math.random() - 0.5) * (halfX * 1.25),
      2.6 + Math.random() * 1.6,
      (Math.random() - 0.5) * (halfZ * 1.15),
    ];

    if (kind === 'signal-v2' || kind === 'signal-v1') {
      const url = kind === 'signal-v2' ? '/models/traffic-signal-v2-opt.glb' : '/models/traffic-signal-opt.glb';
      try {
        const { mesh, halfExtents } = await loadIstanbulGLB(url, {
          targetHeight: kind === 'signal-v2' ? 1.24 : 1.05,
          tint: kind === 'signal-v1' ? '#f6dc35' : null,
        });
        const shape = new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z));
        return registerBody(mesh, shape, 2.4, 'TRAFİK SİNYALİ (GLB)', p);
      } catch {
        // Fallback if GLB fails to decode
        const fb = makeTramvay();
        return registerBody(fb.mesh, new CANNON.Box(new CANNON.Vec3(...fb.dims)), fb.mass, fb.label, p);
      }
    }

    const built = buildProcedural(kind);
    let shape;
    if (built.shape === 'cylinder') {
      shape = new CANNON.Cylinder(built.dims[0], built.dims[1], built.dims[2], 12);
    } else if (built.shape === 'sphere') {
      shape = new CANNON.Sphere(built.dims[0]);
    } else {
      shape = new CANNON.Box(new CANNON.Vec3(built.dims[0], built.dims[1], built.dims[2]));
    }
    return registerBody(built.mesh, shape, built.mass, built.label, p);
  }

  async function populateInitial() {
    const recipe = PRESET_RECIPES[preset] || PRESET_RECIPES.pier;
    const list = isMobile ? recipe.slice(0, 7) : recipe;
    const cols = Math.min(4, list.length);
    await Promise.all(
      list.map((kind, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = ((col + 0.5) / cols - 0.5) * (halfX * 1.45) + (Math.random() - 0.5) * 0.25;
        const z = (row - 0.5) * 1.15 + (Math.random() - 0.5) * 0.35;
        const y = 1.4 + row * 0.95 + (i % 3) * 0.45;
        return spawnKind(kind, [x, y, z]);
      })
    );
    if (reduce && !disposed) {
      // Headless settle so reduced-motion visitors see a composed static 3D studio still
      for (let s = 0; s < 100; s++) world.step(1 / 60);
      syncMeshes();
      renderer.render(scene, camera);
    }
  }

  /* ── 3D Pointer Grab, Drag & Fling ── */
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const hitPoint = new THREE.Vector3();
  const prevWorldPos = new THREE.Vector3();
  const throwVel = new THREE.Vector3();

  const dragBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionResponse: false });
  world.addBody(dragBody);

  let activeConstraint = null;
  let grabbedItem = null;
  let pointerDownPos = null;
  let lastDragTime = 0;

  function setNDC(e) {
    const r = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setNDC(e);
    pointerDownPos = { x: e.clientX, y: e.clientY };
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(pickMeshes, true);

    if (hits.length) {
      const hit = hits[0];
      const item = hit.object.userData.physicsItem;
      if (!item) return;

      grabbedItem = item;
      item.body.wakeUp();
      onLabelChange?.(item.label);
      canvas.classList.add('is-grabbing');
      canvas.setPointerCapture?.(e.pointerId);

      // Build camera-facing drag plane passing through hit point
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), hit.point);

      dragBody.position.set(hit.point.x, Math.max(0.45, hit.point.y), hit.point.z);
      prevWorldPos.copy(hit.point);
      throwVel.set(0, 0, 0);
      lastDragTime = performance.now();

      const localPivot = item.body.pointToLocalFrame(new CANNON.Vec3(hit.point.x, hit.point.y, hit.point.z));
      activeConstraint = new CANNON.PointToPointConstraint(item.body, localPivot, dragBody, new CANNON.Vec3(0, 0, 0), 55);
      world.addConstraint(activeConstraint);
      e.preventDefault();
    }
  }

  function onPointerMove(e) {
    setNDC(e);
    if (!grabbedItem) {
      if (e.pointerType === 'mouse') {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(pickMeshes, true);
        const item = hits[0]?.object?.userData?.physicsItem || null;
        canvas.classList.toggle('is-hover-body', !!item);
        if (item) onLabelChange?.(item.label);
      }
      return;
    }

    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
      const nx = THREE.MathUtils.clamp(hitPoint.x, -halfX + 0.35, halfX - 0.35);
      const ny = THREE.MathUtils.clamp(hitPoint.y, 0.45, 4.8);
      const nz = THREE.MathUtils.clamp(hitPoint.z, -halfZ + 0.35, halfZ - 0.35);

      const now = performance.now();
      const dt = Math.max(0.008, (now - lastDragTime) / 1000);
      throwVel.set((nx - prevWorldPos.x) / dt, (ny - prevWorldPos.y) / dt, (nz - prevWorldPos.z) / dt);
      prevWorldPos.set(nx, ny, nz);
      lastDragTime = now;

      dragBody.position.set(nx, ny, nz);
      grabbedItem.body.wakeUp();
      if (reduce) {
        world.step(1 / 60);
        syncMeshes();
        renderer.render(scene, camera);
      }
    }
  }

  function onPointerUp(e) {
    if (grabbedItem) {
      if (activeConstraint) {
        world.removeConstraint(activeConstraint);
        activeConstraint = null;
      }
      const clampedVx = THREE.MathUtils.clamp(throwVel.x * 0.42, -11, 11);
      const clampedVy = THREE.MathUtils.clamp(throwVel.y * 0.42 + 1.2, -4, 11);
      const clampedVz = THREE.MathUtils.clamp(throwVel.z * 0.42, -11, 11);
      grabbedItem.body.velocity.set(clampedVx, clampedVy, clampedVz);
      grabbedItem.body.angularVelocity.set(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 4
      );
      grabbedItem = null;
      canvas.classList.remove('is-grabbing');
      canvas.releasePointerCapture?.(e.pointerId);
      return;
    }

    // Tap on empty stage drops a fresh 3D Istanbul artifact at that spot
    if (pointerDownPos) {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (moved < 8) {
        setNDC(e);
        raycaster.setFromCamera(pointerNDC, camera);
        const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const pt = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(floorPlane, pt)) {
          const pool = SPAWN_POOL[preset] || SPAWN_POOL.pier;
          const kind = pool[spawnCounter++ % pool.length];
          spawnKind(kind, [
            THREE.MathUtils.clamp(pt.x, -halfX + 0.5, halfX - 0.5),
            3.2,
            THREE.MathUtils.clamp(pt.z, -halfZ + 0.5, halfZ - 0.5),
          ]).then(() => {
            if (reduce && !disposed) {
              for (let s = 0; s < 45; s++) world.step(1 / 60);
              syncMeshes();
              renderer.render(scene, camera);
            }
          });
        }
      }
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  /* ── Actions (Bosphorus Wave / Shake / Drop Tea / Reset) ── */
  function wakeAll() {
    items.forEach((it) => it.body.wakeUp());
  }

  function wave() {
    wakeAll();
    items.forEach((it) => {
      const waveHeight = 6.2 + Math.sin(it.body.position.x * 1.1) * 2.2;
      it.body.applyImpulse(
        new CANNON.Vec3((Math.random() - 0.5) * 3.8, waveHeight * it.body.mass, (Math.random() - 0.5) * 2.8)
      );
      it.body.angularVelocity.set(
        (Math.random() - 0.5) * 4.5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 4.5
      );
    });
    if (reduce) {
      for (let s = 0; s < 35; s++) world.step(1 / 60);
      syncMeshes();
      renderer.render(scene, camera);
    }
  }

  function tremor() {
    wakeAll();
    items.forEach((it) => {
      it.body.applyImpulse(new CANNON.Vec3(8.5 * it.body.mass, 4.5 * it.body.mass, (Math.random() - 0.5) * 4 * it.body.mass));
      it.body.angularVelocity.set(2.2, (Math.random() - 0.5) * 6, -2.5);
    });
    if (reduce) {
      for (let s = 0; s < 35; s++) world.step(1 / 60);
      syncMeshes();
      renderer.render(scene, camera);
    }
  }

  function spawnSpecific(kind) {
    wakeAll();
    spawnKind(kind).then(() => {
      if (reduce && !disposed) {
        for (let s = 0; s < 45; s++) world.step(1 / 60);
        syncMeshes();
        renderer.render(scene, camera);
      }
    });
  }

  function spawnRandom() {
    const pool = SPAWN_POOL[preset] || SPAWN_POOL.pier;
    spawnSpecific(pool[spawnCounter++ % pool.length]);
  }

  function reset() {
    while (items.length) {
      const it = items.pop();
      scene.remove(it.mesh);
      world.removeBody(it.body);
    }
    pickMeshes.length = 0;
    populateInitial();
  }

  /* ── Sync, Resize & Single-Clock Tick ── */
  function syncMeshes() {
    for (let i = 0; i < items.length; i++) {
      const { mesh, body } = items[i];
      mesh.position.copy(body.position);
      mesh.quaternion.copy(body.quaternion);
    }
  }

  let w = 0;
  let h = 0;
  function resize() {
    if (disposed) return;
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    if (r.width === w && r.height === h && renderer.getPixelRatio() === dpr) return;
    w = r.width;
    h = r.height;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (reduce) renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let visible = true;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(container);

  let elapsed = 0;
  function tick(_time, deltaMs) {
    if (disposed || !visible || reduce) return;
    const dt = Math.min(deltaMs / 1000, 1 / 25);
    elapsed += dt;

    // Gentle Bosphorus ambient breath at rest (off under reduced motion)
    if (!grabbedItem) {
      camera.position.x = Math.sin(elapsed * 0.6) * 0.34;
      camera.lookAt(0, 0.35, 0);
    }
    if (pal.water) {
      sun.position.x = 4.5 + Math.sin(elapsed * 0.55) * 0.95;
    } else {
      sun.position.x = 4.5 + Math.sin(elapsed * 0.45) * 0.6;
    }

    world.step(1 / 60, dt, 3);
    syncMeshes();
    renderer.render(scene, camera);
  }

  if (!reduce) {
    gsap.ticker.add(tick);
  }

  populateInitial();

  return {
    wave,
    shake: wave,
    tremor,
    spawnSpecific,
    spawnRandom,
    reset,
    dispose() {
      disposed = true;
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      envTex?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
