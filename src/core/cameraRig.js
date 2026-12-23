import * as THREE from 'three';

const lerp = THREE.MathUtils.lerp;

/**
 * Camera choreography around the rotating Istanbul street pole.
 * Tuned explicitly for both 1440px desktop and 390px phone so the yellow
 * name sign, convex mirror, traffic light, and blue arrow stay cleanly
 * framed inside the viewport without clipping or colliding with UI chrome.
 */
export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.baseDist = 8.4;
    this.isMobile = false;
    this.parallax = new THREE.Vector2();
    this._s = {};
  }

  layout(width, height) {
    const aspect = width / height;
    const cam = this.camera;
    this.isMobile = aspect < 0.78;
    cam.aspect = aspect;
    cam.fov = aspect < 0.78 ? 42 : aspect < 1.15 ? 36 : 29;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));

    // Generous safe-zone dimensions so zero signs clip on 390px phone or touch top bar on 1440px
    const visH = this.isMobile ? 6.4 : 4.85;
    const visW = this.isMobile ? 4.85 : 5.45;
    this.baseDist = Math.max(visH / (2 * t), visW / (2 * t * aspect));
    this.diveScale = Math.max(1, 1.18 / aspect) * (30 / cam.fov) ** 0.5;
    cam.updateProjectionMatrix();
  }

  sample(theta, out = this._s) {
    const s = theta * 0.52;
    const mobileLift = this.isMobile ? 0.14 : 0;
    out.y = 0.55 + mobileLift + 0.85 * Math.sin(s + 0.85);
    out.lookY = 0.42 + mobileLift + 0.65 * Math.sin(s + 0.35);
    out.dist = this.baseDist * (1 + 0.06 * Math.cos(theta * 0.8));
    out.x = (this.isMobile ? 0.12 : 0.24) * Math.sin(theta * 0.31);
    out.roll = (this.isMobile ? 0.02 : 0.036) * Math.sin(theta * 0.45);
    return out;
  }

  update(theta, velocity, intro, mouse, dt, focus = 0, target = null, reducedMotion = false) {
    const p = this.sample(theta);
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    const mx = reducedMotion ? 0 : mouse.x;
    const my = reducedMotion ? 0 : mouse.y;
    this.parallax.x += (mx - this.parallax.x) * k;
    this.parallax.y += (my - this.parallax.y) * k;

    const ease = reducedMotion ? 0 : intro * intro;
    let cx = p.x + this.parallax.x * 0.2;
    let cy = p.y - this.parallax.y * 0.14 + ease * 0.9;
    let cz = p.dist * (1 + 0.42 * ease);
    let lx = p.x * 0.28;
    let ly = p.lookY;
    let lz = 0;
    let roll = reducedMotion ? 0 : p.roll + THREE.MathUtils.clamp(velocity * 0.008, -0.04, 0.04);

    if (focus > 0 && target) {
      lz = target.z * focus;
      cx = lerp(cx, target.x * 0.85, focus);
      cy = lerp(cy, target.y + 0.1, focus);
      cz = lerp(cz, target.z + target.dist * this.diveScale, focus);
      lx = lerp(lx, target.x, focus);
      ly = lerp(ly, target.y, focus);
      roll *= 1 - focus;
    }

    this.camera.position.set(cx, cy, cz);
    this.camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    this.camera.lookAt(lx, ly, lz);

    return !reducedMotion && Math.abs(mx - this.parallax.x) + Math.abs(my - this.parallax.y) > 1e-4;
  }
}
