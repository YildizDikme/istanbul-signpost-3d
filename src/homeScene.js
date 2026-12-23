import * as THREE from 'three';
import gsap from 'gsap';
import { Timer } from 'three/addons/misc/Timer.js';
import { SITE } from './data/site.js';
import { createEnvironment } from './scene/environment.js';
import { createPole } from './scene/pole.js';
import { createPicker } from './scene/picking.js';
import { RotationInput } from './core/input.js';
import { CameraRig } from './core/cameraRig.js';
import { PerfMonitor } from './core/perf.js';

const TAU = Math.PI * 2;
const BG = '#f1f1ee';
const INTRO_SECONDS = 1.4;

/**
 * Isolated Home 3D Istanbul Street Pole module.
 * Dynamically imported so Three.js (~143 KB gz) never blocks initial HTML/CSS/font
 * paint or window.load on throttled mobile connections.
 */
export async function initHomeScene({ ui, cursor, onNavigate, reduce, startPaused = false }) {
  const sample = 'AİŞĞÜÖÇ0123';
  await Promise.race([
    Promise.all(
      ['400 64px Anton', '700 64px Archivo', '800 64px Archivo'].map((f) =>
        document.fonts.load(f, sample).catch(() => null)
      )
    ),
    new Promise((r) => setTimeout(r, 400)),
  ]);

  const canvas = document.getElementById('webgl');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(BG, 1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const params = new URLSearchParams(location.search);
  const perf = new PerfMonitor(renderer, { maxDpr: 2, debug: params.has('debug') });

  const scene = new THREE.Scene();
  scene.environment = createEnvironment(renderer);
  scene.environmentIntensity = 1.22;

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 60);
  const rig = new CameraRig(camera);

  const pole = createPole(renderer, SITE);
  scene.add(pole.group);
  const picker = createPicker(camera, pole.group);

  let paused = startPaused;
  let dirty = true;
  const focus = { v: 0, target: null };

  const input = new RotationInput({ start: reduce ? 0 : -1.25 });
  input.target = 0;
  input.enabled = !paused;
  input.onInteract = () => ui.hideHint();
  input.onDragChange = (d) => canvas.classList.toggle('dragging', d);

  let projectIndex = 0;
  input.onTap = (x, y) => {
    if (!input.enabled) return;
    const hit = picker.pick(x, y);
    if (!hit) return;
    ui.hideHint();
    if (hit.light) {
      pole.skipLight();
      dirty = true;
    } else if (hit.mirror) {
      onNavigate(`/projects/${SITE.projects[projectIndex].slug}/`);
    } else if (hit.route) {
      onNavigate(hit.route);
    }
  };

  const nearestTheta = (angle) => {
    const base = -angle;
    return base + Math.round((input.target - base) / TAU) * TAU;
  };

  function targetFor(section) {
    const base = -section.angle;
    const cur = input.target;
    const k0 = Math.round((cur - base) / TAU);
    let best = cur;
    let bestScore = Infinity;
    for (let k = k0 - 2; k <= k0 + 2; k++) {
      const th = base + k * TAU;
      const pose = rig.sample(th, {});
      const score = Math.abs(pose.lookY - section.y) + Math.abs(th - cur) * 0.1;
      if (score < bestScore) {
        bestScore = score;
        best = th;
      }
    }
    return best;
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    rig.layout(w, h);
    dirty = true;
  }
  window.addEventListener('resize', resize);
  perf.onChange = () => (dirty = true);
  resize();

  // Stream project mirror photos progressively (use lightweight -sm thumbnails for crisp mirror)
  SITE.projects.forEach((p, i) => {
    const mirrorSrc = p.imageSm || p.image;
    loadImage(mirrorSrc).then((img) => {
      if (!img) return;
      pole.setProjectPhoto(i, img);
      dirty = true;
      if (reduce && !paused) renderer.render(scene, camera);
    });
  });

  await Promise.race([
    loadImage(SITE.projects[0].imageSm || SITE.projects[0].image).then((img) => {
      if (img) pole.setProjectPhoto(0, img);
    }),
    new Promise((r) => setTimeout(r, 260)),
  ]);

  pole.textures.forEach((t) => renderer.initTexture(t));
  rig.update(input.current, 0, reduce ? 0 : 1, input.mouse, 1 / 60, 0, null, reduce);
  pole.update({ dt: 0, time: 0, theta: input.current, cameraY: camera.position.y, reducedMotion: reduce });
  renderer.render(scene, camera);
  canvas.classList.add('is-ready');

  const timer = new Timer();
  let introT = reduce ? 1 : 0;
  let hoverLabel = null;

  gsap.ticker.add(() => {
    timer.update(performance.now());
    const rawDt = timer.getDelta();
    const dt = Math.min(rawDt, 1 / 20);

    if (paused) {
      perf.tick(rawDt, false);
      return;
    }

    const time = timer.getElapsed();
    introT = Math.min(1, introT + dt / INTRO_SECONDS);
    const intro = reduce ? 0 : 1 - easeOutCubic(introT);

    input.update(dt);
    const theta = input.current;

    const parallaxMoving = rig.update(theta, input.velocity, intro, input.mouse, dt, focus.v, focus.target, reduce);
    const state = pole.update({ dt, time, theta, cameraY: camera.position.y, reducedMotion: reduce });
    projectIndex = state.projectIndex;

    ui.setAngle(theta);
    ui.setProject(state.projectIndex, smoothstep(0.55, 0.9, state.mirrorFacing) * (1 - focus.v));

    let bestKey = null;
    let bestFacing = 0.75;
    for (const [key, s] of Object.entries(pole.sections)) {
      const f = Math.cos(s.angle + theta);
      if (f > bestFacing) {
        bestFacing = f;
        bestKey = key;
      }
    }
    if (bestKey) ui.setActive(bestKey);

    if (input.pointer.moved && input.pointer.type === 'mouse' && cursor.enabled) {
      input.pointer.moved = false;
      const hit = input.enabled && !input.drag ? picker.pick(input.pointer.x, input.pointer.y) : null;
      const label = hit ? hit.label : null;
      if (label !== hoverLabel) {
        hoverLabel = label;
        cursor.set(label);
        canvas.classList.toggle('is-hovering', !!label);
      }
    }

    const moving = Math.abs(input.velocity) > 1e-4 || intro > 0 || (focus.v > 0 && focus.v < 1);
    const needsRender = dirty || moving || parallaxMoving || state.marqueeVisible || state.lightChanged;
    if (needsRender) {
      renderer.render(scene, camera);
      dirty = false;
    }
    perf.tick(rawDt, needsRender);
  });

  return {
    focus(key, { instant = false } = {}) {
      const f = pole.focusTargets[key] || pole.focusTargets.home;
      focus.target = f;
      input.target = nearestTheta(f.angle);
      gsap.killTweensOf(focus);
      if (instant || reduce) {
        input.current = input.target;
        focus.v = 1;
        dirty = true;
        return null;
      }
      return gsap.to(focus, { v: 1, duration: 0.95, ease: 'power3.inOut' });
    },
    unfocus() {
      gsap.killTweensOf(focus);
      if (reduce) {
        focus.v = 0;
        dirty = true;
        return null;
      }
      return gsap.to(focus, { v: 0, duration: 1.15, ease: 'power3.inOut' });
    },
    faceHome({ instant = false } = {}) {
      const target = targetFor(pole.sections.home);
      input.target = target;
      if (instant) {
        input.current = target;
        dirty = true;
      }
    },
    setPaused(v) {
      paused = v;
      dirty = true;
    },
    setInputEnabled(v) {
      input.enabled = v;
      canvas.classList.toggle('is-locked', !v);
    },
  };
}

function loadImage(src) {
  if (!src) return Promise.resolve(null);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img.decode().then(
    () => img,
    () => null
  );
}

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
