import gsap from 'gsap';

/*
 * Kavisli perde geçişi.
 *
 * Tam ekran bir SVG içinde iki path var (A = vurgu rengi, B = sayfa rengi).
 * viewBox 0..100 ve preserveAspectRatio="none" sayesinde koordinatlar
 * ekranın yüzdesi gibi çalışır. Hareket eden kenar bir quadratic eğri:
 * ortası önde gider (bulge), animasyonun ortasında en kavisli hâlini alır.
 *
 *   cover()  : perde aşağıdan yukarı çıkar, ekranı kaplar
 *   reveal() : perdenin alt kenarı yukarı kaçar, alttakini açığa çıkarır
 */
const BULGE = 22;
const FULL = 'M0 0 L100 0 L100 100 L0 100 Z';

const enterPath = (p) => {
  const t = 100 * (1 - p);
  const c = t - BULGE * Math.sin(p * Math.PI);
  return `M0 100 L0 ${t} Q50 ${c} 100 ${t} L100 100 Z`;
};

const exitPath = (p) => {
  const t = 100 * (1 - p);
  const c = t - BULGE * Math.sin(p * Math.PI);
  return `M0 0 L100 0 L100 ${t} Q50 ${c} 0 ${t} Z`;
};

export function createCurtain(svg) {
  const a = svg.querySelector('[data-layer="a"]');
  const b = svg.querySelector('[data-layer="b"]');

  const tweenPath = (el, fn, vars) => {
    const o = { p: 0 };
    el.setAttribute('d', fn(0));
    return gsap.to(o, { ...vars, p: 1, onUpdate: () => el.setAttribute('d', fn(o.p)) });
  };

  return {
    /** Ekranı kapla: önce A (vurgu), hemen ardından B (sayfa rengi) */
    cover({ accent, bg }) {
      a.setAttribute('fill', accent);
      b.setAttribute('fill', bg);
      b.setAttribute('d', '');
      return gsap
        .timeline()
        .add(tweenPath(a, enterPath, { duration: 0.95, ease: 'power3.inOut' }), 0)
        .add(tweenPath(b, enterPath, { duration: 0.95, ease: 'power3.inOut' }), 0.14);
    },

    /** Ekranı aç: önce B, sonra A yukarı kaçar */
    reveal({ accent, bg }) {
      a.setAttribute('fill', accent);
      b.setAttribute('fill', bg);
      a.setAttribute('d', FULL);
      b.setAttribute('d', FULL);
      return gsap
        .timeline({ onComplete: () => this.clear() })
        .add(tweenPath(b, exitPath, { duration: 1.0, ease: 'power3.inOut' }), 0)
        .add(tweenPath(a, exitPath, { duration: 1.0, ease: 'power3.inOut' }), 0.14);
    },

    clear() {
      a.setAttribute('d', '');
      b.setAttribute('d', '');
    },
  };
}
