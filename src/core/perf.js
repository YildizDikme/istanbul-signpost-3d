/**
 * Uyarlanabilir çözünürlük:
 * FPS düşerse pixelRatio'yu kademeli olarak azaltır (2 -> 1.75 -> ... -> 1).
 * `?debug` ile ekranda FPS / draw call / üçgen sayısı gösterir.
 */
export class PerfMonitor {
  constructor(renderer, { maxDpr = 2, minFps = 48, debug = false } = {}) {
    this.renderer = renderer;
    this.minFps = minFps;
    this.maxDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.dpr = this.maxDpr;
    this.frames = 0;
    this.rendered = 0;
    this.acc = 0;
    this.lowStreak = 0;
    this.fps = 0;
    this.onChange = null;
    if (debug) {
      this.hud = document.createElement('div');
      this.hud.className = 'debug-hud';
      document.body.appendChild(this.hud);
    }
    renderer.setPixelRatio(this.dpr);
  }

  tick(dt, didRender) {
    this.acc += dt;
    this.frames++;
    if (didRender) this.rendered++;
    if (this.acc < 1) return;

    this.fps = this.frames / this.acc;
    // Sadece gerçekten render ettiğimiz saniyeleri değerlendir.
    // < 12 fps genelde GPU değil, tarayıcının arka plan kısmasıdır -> yok say.
    const slow = this.fps < this.minFps && this.fps > 12;
    if (this.rendered > this.frames * 0.8 && slow) this.lowStreak++;
    else this.lowStreak = 0;

    if (this.lowStreak >= 2 && this.dpr > 1) {
      this.dpr = Math.max(1, +(this.dpr - 0.25).toFixed(2));
      this.renderer.setPixelRatio(this.dpr);
      this.lowStreak = 0;
      this.onChange?.();
    }

    if (this.hud) {
      const info = this.renderer.info;
      this.hud.textContent =
        `FPS ${this.fps.toFixed(0)}  render ${this.rendered}/${this.frames}\n` +
        `DPR ${this.dpr}  calls ${info.render.calls}  tris ${info.render.triangles}\n` +
        `geo ${info.memory.geometries}  tex ${info.memory.textures}`;
    }
    this.acc = 0;
    this.frames = 0;
    this.rendered = 0;
  }
}
