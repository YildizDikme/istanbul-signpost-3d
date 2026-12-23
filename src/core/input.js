/**
 * Scroll / sürükleme / klavye -> dönüş açısı.
 *
 * `target` girdiyle anında değişir, `current` her karede ona doğru
 * üstel yumuşatmayla (damping) yaklaşır. Böylece fare tekerleği,
 * trackpad ve dokunmatik aynı akıcılıkta hissettirir.
 *
 * `enabled = false` iken (bir sayfa açıkken) hiçbir olayı yakalamaz,
 * preventDefault da çağırmaz: sayfaların kendi scroll'u çalışır.
 */
export class RotationInput {
  constructor({ start = 0, wheelSpeed = 0.0024, dragSpeed = 0.0065, damping = 4.2 } = {}) {
    this.current = start;
    this.target = start;
    this.velocity = 0;
    this.wheelSpeed = wheelSpeed;
    this.dragSpeed = dragSpeed;
    this.damping = damping;
    this.enabled = true;
    this.mouse = { x: 0, y: 0 }; // -1..1, paralaks için
    this.pointer = { x: -1, y: -1, type: 'mouse', moved: false };
    this.drag = null;
    this.onInteract = null;
    this.onDragChange = null;
    this.onTap = null; // (x, y) -> kısa dokunma / tıklama

    window.addEventListener('wheel', this.#onWheel, { passive: false });
    window.addEventListener('pointerdown', this.#onDown);
    window.addEventListener('pointermove', this.#onMove);
    window.addEventListener('pointerup', this.#onUp);
    window.addEventListener('pointercancel', this.#onUp);
    window.addEventListener('keydown', this.#onKey);
  }

  #interact() {
    this.onInteract?.();
  }

  #onWheel = (e) => {
    if (!this.enabled) return;
    e.preventDefault();
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 16;
    else if (e.deltaMode === 2) d *= window.innerHeight;
    d = Math.max(-320, Math.min(320, d)); // aşırı hızlı tekerlek sıçramalarını sınırla
    this.target += d * this.wheelSpeed;
    this.#interact();
  };

  #onDown = (e) => {
    if (!this.enabled || e.target.closest('a, button, nav')) return;
    this.drag = { x: e.clientX, y: e.clientY, t: performance.now(), t0: performance.now(), v: 0, dist: 0 };
    this.onDragChange?.(true);
  };

  #onMove = (e) => {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.type = e.pointerType;
    this.pointer.moved = true;
    if (!this.drag || !this.enabled) return;
    const dx = e.clientX - this.drag.x;
    const dy = e.clientY - this.drag.y;
    // Baskın eksen: yatay sürükleme ya da dikey kaydırma (mobil)
    const d = Math.abs(dx) > Math.abs(dy) ? dx : -dy;
    const now = performance.now();
    const dtMs = Math.max(1, now - this.drag.t);
    const delta = d * this.dragSpeed * (e.pointerType === 'touch' ? 1.25 : 1);
    this.target += delta;
    this.drag.v = this.drag.v * 0.6 + (delta / dtMs) * 0.4; // rad / ms
    this.drag.dist += Math.abs(dx) + Math.abs(dy);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
    this.drag.t = now;
    if (this.drag.dist > 6) this.#interact();
  };

  #onUp = (e) => {
    if (!this.drag) return;
    const { dist, t0, t, v } = this.drag;
    this.drag = null;
    this.onDragChange?.(false);
    // Neredeyse hiç kımıldamadıysa bu bir tıklama
    if (dist < 7 && performance.now() - t0 < 450) {
      this.onTap?.(e.clientX, e.clientY);
      return;
    }
    // Fırlatma (fling): bırakınca biraz daha dönmeye devam etsin
    if (performance.now() - t < 80) this.target += v * 180;
  };

  #onKey = (e) => {
    if (!this.enabled) return;
    const step = 0.45;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) this.target += step;
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) this.target -= step;
    else return;
    e.preventDefault();
    this.#interact();
  };

  update(dt) {
    const prev = this.current;
    const k = 1 - Math.exp(-dt * this.damping);
    this.current += (this.target - this.current) * k;
    if (Math.abs(this.target - this.current) < 1e-5) this.current = this.target;
    this.velocity = dt > 0 ? (this.current - prev) / dt : 0;
  }
}
