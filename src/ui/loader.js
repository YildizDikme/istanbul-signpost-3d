const CHARS = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789';

/**
 * Deterministic scramble intro loader.
 * Driven by performance.now() so even on 4x CPU throttled mobile it resolves
 * within ~650 ms and never blocks LCP or stalls for seconds.
 * Immediately bypassed under prefers-reduced-motion or direct inner-route visits.
 */
export function createLoader(el, word, { skip = false } = {}) {
  const root = el?.parentElement;
  if (!el || !root || skip) {
    if (root) {
      root.classList.add('done');
      root.hidden = true;
    }
    return {
      done: () => Promise.resolve(),
    };
  }

  const start = performance.now();
  const SCRAMBLE_MS = 560;
  const rand = () => CHARS[(Math.random() * CHARS.length) | 0];
  let finished = false;
  let rafId = 0;

  const renderFrame = (now) => {
    const p = Math.min(1, (now - start) / SCRAMBLE_MS);
    const revealed = finished ? Math.floor(p * word.length) : Math.min(word.length - 2, Math.floor(p * word.length));
    el.textContent = [...word]
      .map((ch, i) => (i < revealed || ch === ' ' ? ch : rand()))
      .join('');
    if (!finished || p < 1) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      el.textContent = word;
    }
  };
  rafId = requestAnimationFrame(renderFrame);

  return {
    done() {
      finished = true;
      return new Promise((resolve) => {
        const remaining = Math.max(0, SCRAMBLE_MS - (performance.now() - start));
        setTimeout(() => {
          cancelAnimationFrame(rafId);
          el.textContent = word;
          root.classList.add('done');
          setTimeout(() => {
            root.hidden = true;
          }, 420);
          resolve();
        }, Math.min(remaining, 600));
      });
    },
  };
}
