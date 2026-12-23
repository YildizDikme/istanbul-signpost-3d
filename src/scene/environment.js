import * as THREE from 'three';

/**
 * Istanbul Daylight PMREM Environment.
 * Synthesizes a Marmara sky dome, Beyoğlu silhouette horizon, warm Bosphorus
 * golden-hour key panel, and studio chrome bounce panels once on boot,
 * then disposes the temporary scene for zero runtime cost.
 */
export function createEnvironment(renderer) {
  const env = new THREE.Scene();
  const disposables = [];
  const track = (o) => (disposables.push(o), o);

  // 1) Marmara & Bosphorus sky dome: cool zenith, sunlit warm horizon, limestone bounce
  const sky = new THREE.Mesh(
    track(new THREE.SphereGeometry(60, 48, 24)),
    track(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 top = vec3(0.24, 0.44, 0.78);
            vec3 horizon = vec3(1.08, 1.04, 0.98);
            vec3 ground = vec3(0.36, 0.34, 0.31);
            vec3 c = h > 0.0 ? mix(horizon, top, pow(h, 0.55)) : mix(horizon, ground, pow(-h, 0.38));
            gl_FragColor = vec4(c, 1.0);
          }`,
      })
    )
  );
  env.add(sky);

  // 2) Istanbul skyline & Galata ridge silhouettes on horizon (single InstancedMesh)
  const rand = mulberry32(34);
  const count = 64;
  const buildings = new THREE.InstancedMesh(
    track(new THREE.BoxGeometry(1, 1, 1)),
    track(new THREE.MeshBasicMaterial({ color: 0xffffff })),
    count
  );
  const dummy = new THREE.Object3D();
  const palette = ['#2a2e38', '#3c4352', '#5c626d', '#867e74', '#1d222b'].map((c) => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rand() * 0.05;
    const d = 30 + rand() * 8;
    const w = 2.4 + rand() * 4.8;
    const h = 3 + Math.pow(rand(), 1.75) * 21;
    dummy.position.set(Math.sin(a) * d, -4 + h / 2, Math.cos(a) * d);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(w, h, 3);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);
    buildings.setColorAt(i, palette[Math.floor(rand() * palette.length)]);
  }
  env.add(buildings);

  // 3) Istanbul sunlight & studio chrome softbox panels
  const panel = (w, h, colorHex, intensity, pos, look) => {
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const m = new THREE.Mesh(
      track(new THREE.PlaneGeometry(w, h)),
      track(new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }))
    );
    m.position.copy(pos);
    m.lookAt(look);
    env.add(m);
  };
  const O = new THREE.Vector3();
  panel(30, 8, 0xfff8eb, 3.1, new THREE.Vector3(0, 22, 4), O);       // Warm daylight overhead
  panel(3.2, 22, 0xfff1d6, 4.1, new THREE.Vector3(-16, 5, 9), O);    // Golden-hour left chrome key
  panel(3.2, 22, 0xdbe9ff, 2.7, new THREE.Vector3(16, 4, -6), O);    // Bosphorus cool right rim
  panel(11, 5.5, 0xffffff, 2.1, new THREE.Vector3(4, 8, 20), O);     // Front crisp fill

  // 4) Soft Marmara clouds
  const cloudGeo = track(new THREE.SphereGeometry(1, 16, 8));
  const cloudMat = track(new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfffaf0).multiplyScalar(1.22) }));
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Mesh(cloudGeo, cloudMat);
    const a = rand() * Math.PI * 2;
    c.position.set(Math.sin(a) * 28, 12 + rand() * 10, Math.cos(a) * 28);
    c.scale.set(5 + rand() * 6, 1.2 + rand(), 3);
    c.lookAt(O);
    env.add(c);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.02, 0.1, 200);
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());
  buildings.dispose();

  return rt.texture;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
