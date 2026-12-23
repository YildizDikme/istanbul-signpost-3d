import gsap from 'gsap';

/**
 * Compact street-sign label follower for 3D signs & 3D physics stages only.
 * Native cursor ALWAYS remains visible. Never obscures regular nav links.
 * Disabled completely on touch devices and prefers-reduced-motion.
 */
export function createCursor() {
  const el = document.getElementById('cursor');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!el || !fine || reduce) {
    el?.remove();
    return { set() {}, enabled: false };
  }

  const label = el.querySelector('span');
  const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

  let domLabel = null;
  let sceneLabel = null;
  let shown = '';

  const render = () => {
    const l = domLabel ?? sceneLabel;
    el.classList.toggle('is-active', !!l);
    if (l && l !== shown) label.textContent = shown = l;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      xTo(e.clientX + 16);
      yTo(e.clientY + 16);
      el.classList.add('is-visible');
    },
    { passive: true }
  );
  document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-visible'));

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest?.('[data-cursor]');
    domLabel = t ? t.dataset.cursor : null;
    render();
  });

  return {
    enabled: true,
    set(l) {
      if (l === sceneLabel) return;
      sceneLabel = l;
      render();
    },
  };
}
