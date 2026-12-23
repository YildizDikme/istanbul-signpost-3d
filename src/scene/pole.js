import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { rectPoints, arrowPoints, rod } from './shapes.js';
import { createPlate } from './parts/plate.js';
import { createMirror } from './parts/mirror.js';
import { createTrafficLight } from './parts/trafficLight.js';
import {
  yellowSignTexture,
  marqueeTexture,
  contactSignTexture,
  aboutPlateTexture,
  projectTexture,
  drawPhoto,
} from './textures.js';

const TAU = Math.PI * 2;
export const POLE_RADIUS = 0.28;

export function createPole(renderer, site) {
  const R = POLE_RADIUS;
  const m = createMaterials();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const root = new THREE.Group();
  const v = (x, y, z) => new THREE.Vector3(x, y, z);

  // Polished municipal steel pole
  root.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 40, 72, 1, true), m.pole));

  const clamps = [];
  const clamp = (angle, y) => clamps.push({ angle, y });

  const mount = (angle, y) => {
    const holder = new THREE.Group();
    holder.rotation.y = angle;
    holder.position.y = y;
    root.add(holder);
    return holder;
  };

  const strap = (h) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.16, 0.1), m.signBack);
    s.position.z = R + 0.03;
    return s;
  };

  const sections = {};
  const focusTargets = {};
  const addFocus = (key, { angle, yaw = 0, local, y, dist }) => {
    const c = Math.cos(-yaw);
    const s = Math.sin(-yaw);
    focusTargets[key] = {
      angle: angle + yaw,
      x: local.x * c + local.z * s,
      z: -local.x * s + local.z * c,
      y,
      dist,
    };
  };
  const pickable = (holder, pick) => (holder.userData.pick = pick);

  /* ── 1) Yellow Name Sign (HOME / ABOUT) ── */
  {
    const angle = 0;
    const y = 2.02;
    const w = 2.86;
    const h = 0.58;
    const mg = 0.032;
    const holder = mount(angle, y);
    const plate = createPlate({
      points: rectPoints(w, h),
      innerPoints: rectPoints(w - mg * 2, h - mg * 2),
      radius: 0.09,
      map: yellowSignTexture(site.signText, w - mg * 2, h - mg * 2, aniso),
      materials: m,
      rimMaterial: m.rimDark,
    });
    plate.group.position.set(0.32, 0, R + 0.11);
    holder.add(plate.group, strap(h));
    clamp(angle, y + h / 2 + 0.05);
    clamp(angle, y - h / 2 - 0.05);
    sections.home = { angle, y };
    addFocus('home', { angle, local: v(0.32, 0, R + 0.11), y, dist: 3.1 });
    pickable(holder, { route: '/about/', label: 'HAKKIMDA' });
  }

  /* ── 2) Convex Corner Mirror (PROJECTS / CASE STUDY) ── */
  const mirrorAngle = -1.0;
  const mirrorTilt = 0.18;
  const mirrorY = 0.85;
  const projectTextures = site.projects.map((p) => projectTexture(p, aniso));
  const mirror = createMirror(m, projectTextures);
  {
    const holder = mount(mirrorAngle, mirrorY);
    mirror.group.position.set(0, 0.02, R + 0.62);
    mirror.group.rotation.set(0.1, mirrorTilt, 0);
    holder.add(mirror.group);
    holder.add(rod(v(0, 0, R - 0.02), v(0, 0, R + 0.44), 0.042, m.chrome));
    holder.add(rod(v(0, -0.56, R - 0.02), v(0, -0.08, R + 0.4), 0.026, m.chrome));
    clamp(mirrorAngle, mirrorY);
    clamp(mirrorAngle, mirrorY - 0.56);
    addFocus('mirror', { angle: mirrorAngle, yaw: mirrorTilt, local: v(0, 0, R + 0.62), y: mirrorY + 0.02, dist: 1.75 });
    pickable(holder, { mirror: true, label: 'PROJEYİ AÇ' });
  }

  /* ── 3) Cobalt Marquee Arrow Sign (PROJECTS) ── */
  const arrowAngle = -0.48;
  const marquee = marqueeTexture(site.marquee, aniso);
  {
    const y = -0.68;
    const w = 2.48;
    const h = 0.52;
    const tip = 0.3;
    const mg = 0.032;
    const holder = mount(arrowAngle, y);
    const plate = createPlate({
      points: arrowPoints(w, h, tip),
      innerPoints: arrowPoints(w - mg * 2, h - mg * 2, tip - mg * 0.4),
      radius: 0.07,
      map: marquee.texture,
      materials: m,
      rimMaterial: m.rimDark,
    });
    marquee.texture.repeat.x = plate.size.width / plate.size.height / marquee.aspect;
    marquee.texture.offset.x = 0.06;
    plate.group.position.set(-0.36, 0, R + 0.11);
    holder.add(plate.group, strap(h));
    clamp(arrowAngle, y + h / 2 + 0.05);
    clamp(arrowAngle, y - h / 2 - 0.05);
    sections.projects = { angle: (mirrorAngle + arrowAngle) / 2, y: 0.2 };
    addFocus('projects', { angle: arrowAngle, local: v(-0.36, 0, R + 0.11), y, dist: 2.75 });
    pickable(holder, { route: '/projects/', label: 'PROJELER' });
  }

  /* ── 4) Three-Lamp Yellow Traffic Signal ── */
  const lightAngle = 1.3;
  const light = createTrafficLight(m);
  {
    const y = 0.48;
    const holder = mount(lightAngle, y);
    light.group.position.set(0, 0, R + 0.72);
    holder.add(light.group);
    for (const dy of [0.52, -0.52]) {
      holder.add(rod(v(0, dy, R - 0.02), v(0, dy, R + 0.44), 0.038, m.chrome));
      clamp(lightAngle, y + dy);
    }
    const hook = new THREE.CatmullRomCurve3([
      v(0, -0.92, R - 0.02),
      v(0, -1.06, R + 0.2),
      v(0, -0.96, R + 0.46),
      v(0, -0.82, R + 0.58),
    ]);
    holder.add(new THREE.Mesh(new THREE.TubeGeometry(hook, 24, 0.028, 10), m.chrome));
    clamp(lightAngle, y - 0.92);
    pickable(holder, { light: true, label: 'IŞIĞI DEĞİŞTİR' });
  }

  /* ── 5) White Direction Sign (CONTACT) ── */
  {
    const angle = 2.75;
    const y = -0.18;
    const w = 1.48;
    const h = 0.92;
    const mg = 0.02;
    const holder = mount(angle, y);
    const plate = createPlate({
      points: rectPoints(w, h),
      innerPoints: rectPoints(w - mg * 2, h - mg * 2),
      radius: 0.07,
      map: contactSignTexture(site.contactSign, w - mg * 2, h - mg * 2, aniso),
      materials: m,
      rimMaterial: m.rimLight,
    });
    plate.group.position.set(0.32, 0, R + 0.11);
    holder.add(plate.group, strap(h));
    clamp(angle, y + h / 2 + 0.05);
    clamp(angle, y - h / 2 - 0.05);
    sections.contact = { angle, y };
    addFocus('contact', { angle, local: v(0.32, 0, R + 0.11), y, dist: 2.0 });
    pickable(holder, { route: '/contact/', label: 'İLETİŞİM' });
  }

  /* ── 6) Beyoğlu Enamel Navy Street Plate (ABOUT) ── */
  {
    const angle = -2.3;
    const y = -1.48;
    const w = 1.96;
    const h = 0.66;
    const mg = 0.02;
    const holder = mount(angle, y);
    const plate = createPlate({
      points: rectPoints(w, h),
      innerPoints: rectPoints(w - mg * 2, h - mg * 2),
      radius: 0.06,
      map: aboutPlateTexture(site.aboutSign, w - mg * 2, h - mg * 2, aniso),
      materials: m,
      rimMaterial: m.rimLight,
    });
    plate.group.position.set(-0.28, 0, R + 0.11);
    holder.add(plate.group, strap(h));
    clamp(angle, y + h / 2 + 0.05);
    clamp(angle, y - h / 2 - 0.05);
    sections.about = { angle, y };
    addFocus('about', { angle, local: v(-0.28, 0, R + 0.11), y, dist: 2.25 });
    pickable(holder, { route: '/about/', label: 'HAKKIMDA' });
  }

  /* ── Clamps: single InstancedMesh pair ── */
  {
    const bandProfile = [
      [R + 0.002, -0.042],
      [R + 0.015, -0.038],
      [R + 0.02, -0.024],
      [R + 0.022, 0],
      [R + 0.02, 0.024],
      [R + 0.015, 0.038],
      [R + 0.002, 0.042],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const bands = new THREE.InstancedMesh(new THREE.LatheGeometry(bandProfile, 64), m.chrome, clamps.length);
    const ears = new THREE.InstancedMesh(new THREE.BoxGeometry(0.048, 0.1, 0.095), m.chrome, clamps.length);
    const d = new THREE.Object3D();
    clamps.forEach(({ angle, y }, i) => {
      d.position.set(0, y, 0);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      bands.setMatrixAt(i, d.matrix);
      const back = angle + Math.PI;
      d.position.set(Math.sin(back) * (R + 0.056), y, Math.cos(back) * (R + 0.056));
      d.rotation.set(0, back, 0);
      d.updateMatrix();
      ears.setMatrixAt(i, d.matrix);
    });
    root.add(bands, ears);
  }

  const N = site.projects.length;
  const mod = (a, n) => ((a % n) + n) % n;

  function update({ dt, time, theta, cameraY, reducedMotion = false }) {
    root.rotation.y = theta;

    if (!reducedMotion) {
      marquee.texture.offset.x = (marquee.texture.offset.x + dt * 0.11) % 1;
    }

    const lightChanged = reducedMotion ? false : light.update(time, dt);

    const mWorld = mirrorAngle + theta;
    const projectIndex = mod(Math.floor((mWorld + Math.PI) / TAU), N);
    mirror.setProject(projectIndex);
    mirror.setPan(
      reducedMotion ? 0 : Math.sin(mWorld + mirrorTilt) * 0.085,
      reducedMotion ? 0 : (cameraY - mirrorY) * 0.02
    );

    return {
      projectIndex,
      mirrorFacing: Math.cos(mWorld),
      marqueeVisible: !reducedMotion && Math.cos(arrowAngle + theta) > -0.45,
      lightChanged: lightChanged && Math.cos(lightAngle + theta) > -0.3,
    };
  }

  return {
    group: root,
    sections,
    focusTargets,
    update,
    skipLight: () => light.skip(),
    textures: [...projectTextures, marquee.texture],
    setProjectPhoto: (i, img) => drawPhoto(projectTextures[i], img, site.projects[i].mirrorFocus),
    projectCanvases: projectTextures.map((t) => t.image),
  };
}
