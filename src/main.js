import '@fontsource/anton/400.css';
import '@fontsource/archivo/700.css';
import '@fontsource/archivo/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './style.css';
import './pages.css';

import { SITE } from './data/site.js';
import { createUI } from './ui/ui.js';
import { createCursor } from './ui/cursor.js';
import { createRouter, parseRoute } from './pages/router.js';

async function boot() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialRoute = parseRoute(location.pathname);
  const isInitialHome = initialRoute.page === 'home';

  // Ensure loader stays hidden on inner routes & reduced motion
  const loaderEl = document.getElementById('loader');
  if (loaderEl && (reduce || !isInitialHome)) {
    loaderEl.classList.add('done');
    loaderEl.hidden = true;
  }

  const ui = createUI(SITE);
  const cursor = createCursor();

  let homeCtrl = null;
  let homeLoading = null;
  let router = null;

  const director = {
    focus(key, opts) {
      return homeCtrl ? homeCtrl.focus(key, opts) : null;
    },
    unfocus() {
      return homeCtrl ? homeCtrl.unfocus() : null;
    },
    faceHome(opts) {
      homeCtrl?.faceHome(opts);
    },
    setPaused(v) {
      homeCtrl?.setPaused(v);
    },
    setInputEnabled(v) {
      homeCtrl?.setInputEnabled(v);
    },
  };

  async function ensureHomeScene() {
    if (homeCtrl) return homeCtrl;
    if (!homeLoading) {
      homeLoading = import('./homeScene.js').then(({ initHomeScene }) =>
        initHomeScene({
          ui,
          cursor,
          reduce,
          startPaused: router ? router.getCurrent().page !== 'home' : !isInitialHome,
          onNavigate: (path) => router.navigate(path),
        })
      );
    }
    homeCtrl = await homeLoading;
    return homeCtrl;
  }

  router = createRouter({ director, ui, cursor, ensureHomeScene });
  await router.hydrateInitial();

  if (isInitialHome) {
    // Dynamically import Three.js right away (non-blocking for window.load/LCP, ready before settle)
    ensureHomeScene();
  }
}

boot();
