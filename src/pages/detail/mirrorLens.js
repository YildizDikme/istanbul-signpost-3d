import * as THREE from 'three';

/*
 * Proje sayfasının kalbi: fotoğraf, direkteki dışbükey aynanın içinde.
 *
 *  - Barrel distortion: ayna kenara doğru görüntüyü sıkıştırır (uDistort 0 = düz fotoğraf)
 *  - Su: fare gezdikçe / dokununca yüzeyde halkalar yayılır. Gerçek bir
 *    simülasyon yerine 16 "damla" saklanıyor; her biri zamanla genişleyen,
 *    sönümlenen bir dalga paketi. Tek bir tam ekran üçgende hesaplanıyor.
 *  - Renk sapması (chromatic aberration), parlama ve kenar hilali
 *
 * Görünmüyorken hiç render etmez (detail.js start/stop çağırır).
 */

const MAX_DROPS = 16;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady;
  uniform vec2 uScale;
  uniform vec2 uOffset;
  uniform vec2 uPan;
  uniform float uDistort;
  uniform float uZoom;
  uniform float uTime;
  uniform float uPx;
  uniform vec4 uDrops[${MAX_DROPS}];
  varying vec2 vUv;

  vec3 photo(vec2 uv) {
    uv = clamp(uv, 0.0, 1.0);
    return texture2D(uMap, uOffset + uv * uScale).rgb;
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float alpha = (1.0 - smoothstep(1.0 - uPx * 2.0, 1.0, r)) * uReady;
    if (alpha <= 0.0) discard;

    // ── Su: dalga paketleri ──
    float h = 0.0;
    vec2 g = vec2(0.0);
    for (int i = 0; i < ${MAX_DROPS}; i++) {
      vec4 d = uDrops[i];
      float age = uTime - d.z;
      if (d.w <= 0.0 || age < 0.0 || age > 4.5) continue;
      vec2 v = p - d.xy;
      float dist = length(v) + 1e-4;
      float x = dist - age * 0.62;
      float env = exp(-x * x * 26.0) * exp(-age * 1.25) * d.w;
      float ph = x * 30.0;
      h += sin(ph) * env;
      g += (v / dist) * cos(ph) * env;
    }
    vec2 pw = p + g * 0.018;

    // ── Dışbükey ayna ──
    float rr = length(pw);
    float k = mix(1.0, 0.84 + 0.22 * rr * rr, uDistort);
    vec2 q = pw * k * uZoom;
    vec2 uv = q * 0.5 + 0.5 + uPan * (1.0 - 0.45 * rr) * uDistort;

    // Kenara doğru renk sapması
    vec2 dir = pw / (rr + 1e-4);
    float ca = (0.0004 + 0.0045 * rr * rr) * uDistort + length(g) * 0.0025;
    vec3 col;
    col.r = photo(uv + dir * ca).r;
    col.g = photo(uv).g;
    col.b = photo(uv - dir * ca).b;

    // Dalga ışığı: bir yamaç aydınlık, diğeri gölgede
    col += max(dot(g, vec2(-0.55, 0.75)), 0.0) * 0.16;
    col -= max(dot(g, vec2(0.55, -0.75)), 0.0) * 0.07;
    col += max(h, 0.0) * 0.025;

    // Kenar kararması + soğuk ton
    float vig = smoothstep(1.02, 0.42, r);
    col *= mix(1.0, mix(0.55, 1.0, vig), uDistort);
    col = mix(col, col * vec3(0.93, 0.97, 1.05), (1.0 - vig) * uDistort);

    // Parlama ve kenarda hilal şeklinde ışık
    vec2 hp = p - vec2(-0.38, 0.46) - uPan * 0.9;
    float hl = smoothstep(0.62, 0.0, length(hp * vec2(1.0, 1.35)));
    col += hl * hl * 0.16 * uDistort;
    float arc = smoothstep(0.995, 0.93, r) * smoothstep(0.83, 0.93, r);
    arc *= max(0.0, dot(p / (r + 1e-4), normalize(vec2(-0.55, 0.85))));
    col += arc * 0.34 * uDistort;

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export function createMirrorLens(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch {
    return null; // WebGL yok: altta duran <img> görünmeye devam eder
  }
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const drops = Array.from({ length: MAX_DROPS }, () => new THREE.Vector4(0, 0, -99, 0));
  const uniforms = {
    uMap: { value: null },
    uReady: { value: 0 },
    uScale: { value: new THREE.Vector2(1, 1) },
    uOffset: { value: new THREE.Vector2() },
    uPan: { value: new THREE.Vector2() },
    uDistort: { value: 1 },
    uZoom: { value: 1 },
    uTime: { value: 0 },
    uPx: { value: 0.004 },
    uDrops: { value: drops },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  const loader = new THREE.TextureLoader();
  const cache = new Map();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let currentUrl = null;
  let focus = [0.5, 0.5];

  // Kare tuvale "cover" kırpma: CSS'teki object-fit: cover + object-position ile aynı
  function fit(tex) {
    const img = tex.image;
    const a = img.naturalWidth / img.naturalHeight;
    const s = a > 1 ? [1 / a, 1] : [1, a];
    uniforms.uScale.value.set(s[0], s[1]);
    uniforms.uOffset.value.set((1 - s[0]) * focus[0], (1 - s[1]) * (1 - focus[1]));
    uniforms.uMap.value = tex;
    uniforms.uReady.value = 1;
  }

  function texture(url, onReady) {
    let t = cache.get(url);
    if (t) {
      if (t.userData.ready) onReady(t);
      else t.userData.waiting.push(onReady);
      return;
    }
    t = loader.load(url, (tex) => {
      tex.userData.ready = true;
      tex.userData.waiting.forEach((fn) => fn(tex));
      tex.userData.waiting.length = 0;
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    t.userData = { ready: false, waiting: [onReady] };
    cache.set(url, t);
  }

  // Animasyonla değiştirilen durum (gsap bu nesneyi tween'ler)
  const state = { distort: 1, zoom: 1 };
  const pan = { x: 0, y: 0, tx: 0, ty: 0 };
  const clock = new THREE.Clock();
  let dropIdx = 0;
  let nextIdle = 2;
  let running = false;
  let idle = true;
  let w = 0;
  let h = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width === w && r.height === h && renderer.getPixelRatio() === dpr) return;
    w = r.width;
    h = r.height;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    uniforms.uPx.value = 2 / (w * dpr);
  }

  function tick() {
    const dt = Math.min(clock.getDelta(), 1 / 20);
    const t = clock.elapsedTime;
    uniforms.uTime.value = t;

    // Fare bakışı: yumuşak takip
    const e = 1 - Math.exp(-dt * 4.5);
    pan.x += (pan.tx - pan.x) * e;
    pan.y += (pan.ty - pan.y) * e;
    uniforms.uPan.value.set(pan.x, pan.y);
    uniforms.uDistort.value = state.distort;
    uniforms.uZoom.value = state.zoom;

    // Boşta: arada bir kendiliğinden küçük bir damla (yağmur gibi)
    if (idle && t > nextIdle) {
      nextIdle = t + 1.6 + Math.random() * 2.2;
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(Math.random()) * 0.7;
      drop(Math.cos(a) * d, Math.sin(a) * d, 0.22 + Math.random() * 0.18);
    }
    renderer.render(scene, camera);
  }

  function drop(x, y, amp = 0.6) {
    drops[dropIdx].set(x, y, clock.elapsedTime, amp);
    dropIdx = (dropIdx + 1) % MAX_DROPS;
  }

  return {
    state,
    get ready() {
      return uniforms.uReady.value > 0;
    },
    setImage(url, f = [0.5, 0.5]) {
      focus = f;
      currentUrl = url;
      if (!url) {
        uniforms.uReady.value = 0;
        return;
      }
      texture(url, (tex) => {
        if (currentUrl === url) fit(tex);
      });
    },
    /** Görüntüyü kaydır: x, y yaklaşık -1..1 */
    look(x, y) {
      pan.tx = x;
      pan.ty = y;
    },
    drop,
    /** Boştayken kendiliğinden damla düşsün mü (azaltılmış hareket: hayır) */
    setIdle(v) {
      idle = v;
    },
    clearDrops() {
      drops.forEach((d) => d.set(0, 0, -99, 0));
    },
    resize,
    start() {
      if (running) return;
      running = true;
      resize();
      clock.getDelta();
      renderer.setAnimationLoop(tick);
    },
    stop() {
      if (!running) return;
      running = false;
      renderer.setAnimationLoop(null);
    },
    renderOnce() {
      resize();
      tick();
    },
  };
}
