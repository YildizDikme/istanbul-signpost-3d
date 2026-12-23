import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * Procedural 3D Istanbul Objects Library.
 * Every object returns { mesh: THREE.Group, shape: 'box'|'sphere'|'cylinder', dims, mass, label }
 * so Three.js and cannon-es stay in exact physical sync.
 */

let simitTex = null;
function getSimitTexture() {
  if (simitTex) return simitTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  // Warm molasses crust base
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#c27428');
  grad.addColorStop(0.5, '#d68934');
  grad.addColorStop(1, '#a95e1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  // Diagonal braided dough shadows
  ctx.strokeStyle = 'rgba(92, 42, 8, 0.35)';
  ctx.lineWidth = 6;
  for (let x = -128; x < 384; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 64, 128);
    ctx.stroke();
  }
  // Golden toasted sesame seeds
  let seed = 34;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 650; i++) {
    ctx.save();
    ctx.translate(rnd() * 256, rnd() * 128);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = rnd() > 0.35 ? '#f5dca4' : '#e6be74';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.3, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  simitTex = new THREE.CanvasTexture(c);
  simitTex.wrapS = simitTex.wrapT = THREE.RepeatWrapping;
  simitTex.repeat.set(3, 1);
  simitTex.colorSpace = THREE.SRGBColorSpace;
  return simitTex;
}

function plateCanvasTexture(street, district = 'BEYOĞLU') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14327d';
  ctx.fillRect(0, 0, 512, 200);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 172);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(district, 34, 58);
  ctx.textAlign = 'right';
  ctx.fillText('NO: 34', 478, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(street, 256, 134, 444);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shadowAll(group) {
  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return group;
}

/* ── 1) Şehir Hatları Vapuru (Bosphorus Ferry) ── */
export function makeVapur() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf7f6f0, roughness: 0.35, metalness: 0.08 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x162b54, roughness: 0.4, metalness: 0.12 });
  const funnelYellow = new THREE.MeshStandardMaterial({ color: 0xf6c924, roughness: 0.32, metalness: 0.1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.25, metalness: 0.3 });
  const red = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4 });

  // Lower hull + waterline
  const hull = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.28, 0.56, 3, 0.07), white);
  hull.position.y = -0.14;
  const keel = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.1, 0.52, 2, 0.03), navy);
  keel.position.y = -0.26;
  // Upper cabin deck
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.24, 0.44, 2, 0.04), white);
  cabin.position.set(-0.04, 0.09, 0);
  // Dark panoramic window strip
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.085, 0.455), dark);
  win.position.set(-0.04, 0.11, 0);
  // Bridge house
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.16, 0.36, 2, 0.03), white);
  bridge.position.set(0.22, 0.27, 0);
  // Iconic yellow Şehir Hatları funnel
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.34, 18), funnelYellow);
  funnel.position.set(-0.14, 0.36, 0);
  funnel.rotation.z = 0.08;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.07, 18), dark);
  cap.position.set(-0.155, 0.52, 0);
  cap.rotation.z = 0.08;
  // Twin life buoys
  const buoyGeo = new THREE.TorusGeometry(0.055, 0.018, 8, 16);
  for (const sz of [-0.24, 0.24]) {
    const b = new THREE.Mesh(buoyGeo, red);
    b.position.set(-0.36, 0.08, sz);
    g.add(b);
  }

  g.add(hull, keel, cabin, win, bridge, funnel, cap);
  return { mesh: shadowAll(g), shape: 'box', dims: [0.72, 0.4, 0.3], mass: 2.2, label: 'VAPUR' };
}

/* ── 2) Martı (Bosphorus Seagull) ── */
export function makeMarti() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.4 });
  const slate = new THREE.MeshStandardMaterial({ color: 0x627084, roughness: 0.45 });
  const beak = new THREE.MeshStandardMaterial({ color: 0xf2a91d, roughness: 0.35 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 14), white);
  body.rotation.z = Math.PI / 2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), white);
  head.position.set(0.24, 0.08, 0);
  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.15, 10), beak);
  bill.rotation.z = -Math.PI / 2;
  bill.position.set(0.37, 0.06, 0);

  // Swept origami wings
  const wingGeo = new RoundedBoxGeometry(0.24, 0.035, 0.48, 2, 0.012);
  const wingL = new THREE.Mesh(wingGeo, slate);
  wingL.position.set(0.02, 0.1, 0.26);
  wingL.rotation.set(0.22, -0.18, 0.08);
  const wingR = new THREE.Mesh(wingGeo, slate);
  wingR.position.set(0.02, 0.1, -0.26);
  wingR.rotation.set(-0.22, 0.18, 0.08);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.18), white);
  tail.position.set(-0.27, 0.02, 0);

  g.add(body, head, bill, wingL, wingR, tail);
  return { mesh: shadowAll(g), shape: 'box', dims: [0.42, 0.22, 0.48], mass: 0.9, label: 'MARTI' };
}

/* ── 3) İnce Belli Çay Bardağı (Tulip Tea Glass & Saucer) ── */
export function makeCay() {
  const g = new THREE.Group();
  const profile = [
    [0.0, 0.0],
    [0.16, 0.0],
    [0.19, 0.12],
    [0.145, 0.27],
    [0.175, 0.43],
    [0.2, 0.56],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.02,
    transmission: 0.45,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const teaMat = new THREE.MeshPhysicalMaterial({
    color: 0x8f1a0a,
    emissive: 0x3b0800,
    emissiveIntensity: 0.28,
    roughness: 0.12,
    clearcoat: 0.9,
  });
  const saucerMat = new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.24 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb81d24, roughness: 0.3 });

  const glass = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), glassMat);
  glass.position.y = -0.22;

  const teaProfile = [
    [0.0, 0.03],
    [0.145, 0.03],
    [0.17, 0.13],
    [0.13, 0.27],
    [0.155, 0.41],
    [0.0, 0.41],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const tea = new THREE.Mesh(new THREE.LatheGeometry(teaProfile, 22), teaMat);
  tea.position.y = -0.22;

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.21, 0.06, 26), saucerMat);
  saucer.position.y = -0.26;
  const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.014, 8, 26), rimMat);
  saucerRim.rotation.x = Math.PI / 2;
  saucerRim.position.y = -0.23;

  const spoon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.38, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6e8ed, metalness: 0.95, roughness: 0.12 })
  );
  spoon.position.set(0.22, -0.21, 0.04);
  spoon.rotation.z = Math.PI / 2.2;

  g.add(glass, tea, saucer, saucerRim, spoon);
  return { mesh: shadowAll(g), shape: 'cylinder', dims: [0.28, 0.3, 0.62], mass: 1.3, label: 'ÇAY' };
}

/* ── 4) Susamlı Simit ── */
export function makeSimit() {
  const g = new THREE.Group();
  const geo = new THREE.TorusGeometry(0.34, 0.115, 16, 36);
  const pos = geo.attributes.position;
  // Subtle braided twist modulation along the ring
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(y, x);
    const bump = 1 + 0.075 * Math.sin(a * 14 + z * 8);
    pos.setXYZ(i, x * bump, y * bump, z * bump);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    map: getSimitTexture(),
    roughness: 0.72,
    metalness: 0.02,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  return { mesh: shadowAll(g), shape: 'cylinder', dims: [0.45, 0.45, 0.24], mass: 1.0, label: 'SİMİT' };
}

/* ── 5) Nostaljik İstiklal Tramvayı ── */
export function makeTramvay() {
  const g = new THREE.Group();
  const crimson = new THREE.MeshStandardMaterial({ color: 0xb81b22, roughness: 0.28, metalness: 0.18 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.36 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.25, metalness: 0.3 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe6b93c, metalness: 0.85, roughness: 0.22 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.54, 0.54, 3, 0.05), crimson);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.195, 0.22, 0.55), cream);
  band.position.y = 0.08;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.205, 0.14, 0.558), dark);
  glass.position.y = 0.09;
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.09, 0.56, 2, 0.03), cream);
  roof.position.y = 0.3;
  // Roof pantograph arch
  const panto = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 16, Math.PI), dark);
  panto.position.set(0, 0.34, 0);
  // Front brass headlight
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), brass);
  lamp.rotation.z = Math.PI / 2;
  lamp.position.set(0.6, -0.06, 0);

  g.add(body, band, glass, roof, panto, lamp);
  return { mesh: shadowAll(g), shape: 'box', dims: [0.62, 0.36, 0.3], mass: 2.3, label: 'TRAMVAY' };
}

/* ── 6) Galata Kulesi (Miniature Tower) ── */
export function makeGalata() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xd9cbb6, roughness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.45, metalness: 0.2 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8bc40, metalness: 0.85, roughness: 0.25 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.78, 22), stone);
  shaft.position.y = -0.14;
  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.1, 22), stone);
  balcony.position.y = 0.24;
  const topDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 22), stone);
  topDrum.position.y = 0.35;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 22), roofMat);
  cone.position.y = 0.65;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.18, 10), gold);
  spire.position.y = 0.94;

  g.add(shaft, balcony, topDrum, cone, spire);
  return { mesh: shadowAll(g), shape: 'cylinder', dims: [0.27, 0.28, 1.32], mass: 2.0, label: 'GALATA' };
}

/* ── 7) Boğaz Köprüsü Pilonu ── */
export function makeKopru() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: 0.32, metalness: 0.45 });
  const road = new THREE.MeshStandardMaterial({ color: 0x2a323d, roughness: 0.55 });
  const legGeo = new THREE.BoxGeometry(0.11, 1.05, 0.11);
  const legL = new THREE.Mesh(legGeo, steel);
  legL.position.set(-0.34, 0.05, 0);
  const legR = new THREE.Mesh(legGeo, steel);
  legR.position.set(0.34, 0.05, 0);
  const beam1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.1), steel);
  beam1.position.y = 0.46;
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.1), steel);
  beam2.position.y = 0.14;
  const deck = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.09, 0.34, 2, 0.02), road);
  deck.position.y = -0.28;
  g.add(legL, legR, beam1, beam2, deck);
  return { mesh: shadowAll(g), shape: 'box', dims: [0.56, 0.54, 0.2], mass: 2.1, label: 'BOĞAZ' };
}

/* ── 8) Beyoğlu Emaye Sokak Plakası ── */
export function makePlaka(street = 'İSTİKLAL CAD.') {
  const g = new THREE.Group();
  const backMat = new THREE.MeshStandardMaterial({ color: 0x102863, roughness: 0.3, metalness: 0.25 });
  const frontMat = new THREE.MeshStandardMaterial({ map: plateCanvasTexture(street), roughness: 0.22, metalness: 0.1 });
  const plate = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.44, 0.075, 2, 0.02), [
    backMat,
    backMat,
    backMat,
    backMat,
    frontMat,
    backMat,
  ]);
  g.add(plate);
  return { mesh: shadowAll(g), shape: 'box', dims: [0.56, 0.22, 0.06], mass: 1.4, label: street };
}

/* ── 9) Vapur Jetonu (Brass Ferry Token) ── */
export function makeJeton() {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xe4b542, metalness: 0.88, roughness: 0.24 });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 24), brass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 24), brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.032;
  const groove = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.08, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x9c7218, metalness: 0.7, roughness: 0.4 })
  );
  g.add(coin, rim, groove);
  return { mesh: shadowAll(g), shape: 'cylinder', dims: [0.27, 0.27, 0.09], mass: 0.85, label: 'JETON' };
}
