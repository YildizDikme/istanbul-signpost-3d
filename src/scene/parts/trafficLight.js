import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowTexture } from '../textures.js';

// Yukarıdan aşağı: kırmızı, sarı, yeşil (Japon tarzı "mavi-yeşil")
const COLORS = [0xff3b30, 0xffb000, 0x14d3a2];
// Döngü: yeşil -> sarı -> kırmızı (saniye)
const CYCLE = [
  { lamp: 2, duration: 4.5 },
  { lamp: 1, duration: 1.4 },
  { lamp: 0, duration: 4.5 },
];

const UNIT = 0.66; // tek lamba kutusu
const GAP = 0.06;
const STEP = UNIT + GAP;

/** Siperlik: üstü uzun, altı kısa, eğik kesilmiş açık silindir */
function hoodGeometry() {
  const r = 0.285;
  const len = 0.3;
  const L = Math.PI * 1.32;
  const geo = new THREE.CylinderGeometry(r, r, len, 40, 3, true, Math.PI - L / 2, L);
  geo.rotateX(Math.PI / 2); // ekseni +z'ye çevir
  geo.translate(0, 0, len / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + (z / len) * 0.16 * Math.max(0, y / r));
  }
  geo.computeVertexNormals();
  return geo;
}

/** Hafif kubbeli lens: küre kapağı */
function lensGeometry() {
  const base = 0.235;
  const h = 0.055;
  const Rs = (base * base + h * h) / (2 * h);
  const t = Math.asin(base / Rs);
  const geo = new THREE.SphereGeometry(Rs, 40, 8, 0, Math.PI * 2, 0, t);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -(Rs - h));
  return geo;
}

export function createTrafficLight(materials) {
  const group = new THREE.Group();
  const box = new RoundedBoxGeometry(UNIT, UNIT, 0.5, 4, 0.1);
  const lens = lensGeometry();
  const hood = hoodGeometry();
  const ring = new THREE.TorusGeometry(0.248, 0.02, 10, 48);
  const glowGeo = new THREE.PlaneGeometry(1, 1);
  const glowMap = glowTexture();

  const lamps = COLORS.map((color, i) => {
    const y = (1 - i) * STEP;

    const housing = new THREE.Mesh(box, materials.yellow);
    housing.position.y = y;
    group.add(housing);

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x050506,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: new THREE.Color(color),
      emissiveIntensity: 0,
    });
    const lensMesh = new THREE.Mesh(lens, lensMat);
    lensMesh.position.set(0, y, 0.25);
    group.add(lensMesh);

    const ringMesh = new THREE.Mesh(ring, materials.black);
    ringMesh.position.set(0, y, 0.255);
    group.add(ringMesh);

    const hoodMesh = new THREE.Mesh(hood, materials.blackDouble);
    hoodMesh.position.set(0, y, 0.25);
    group.add(hoodMesh);

    const glowMat = new THREE.MeshBasicMaterial({
      map: glowMap,
      color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, y, 0.34);
    glow.scale.setScalar(0.95);
    group.add(glow);

    return { lensMat, glowMat, level: 0 };
  });

  // Kutuları bağlayan kısa parçalar
  const link = new THREE.CylinderGeometry(0.07, 0.07, GAP + 0.04, 16);
  for (const y of [STEP / 2, -STEP / 2]) {
    const m = new THREE.Mesh(link, materials.yellow);
    m.position.y = y;
    group.add(m);
  }

  // Arka bağlantı plakası
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.24, STEP * 2 + 0.5, 0.06, 2, 0.02), materials.chrome);
  back.position.z = -0.28;
  group.add(back);

  const total = CYCLE.reduce((s, c) => s + c.duration, 0);
  let offset = 0;
  let lastT = 0;

  return {
    group,
    height: STEP * 2 + UNIT,
    /** @returns {boolean} bu karede görünür bir değişim oldu mu */
    /** Tıklayınca bir sonraki ışığa geç (küçük sürpriz) */
    skip() {
      let t = lastT;
      for (const c of CYCLE) {
        if (t < c.duration) {
          offset += c.duration - t + 0.001;
          return;
        }
        t -= c.duration;
      }
    },
    update(time, dt) {
      let t = (time + offset) % total;
      lastT = t;
      let active = 0;
      for (const c of CYCLE) {
        if (t < c.duration) {
          active = c.lamp;
          break;
        }
        t -= c.duration;
      }
      let changed = false;
      const k = 1 - Math.exp(-dt * 14);
      lamps.forEach((l, i) => {
        const target = i === active ? 1 : 0;
        if (Math.abs(target - l.level) < 0.001) return;
        l.level += (target - l.level) * k;
        l.lensMat.emissiveIntensity = l.level * 2.2;
        l.glowMat.opacity = l.level * 0.85;
        changed = true;
      });
      return changed;
    },
  };
}
