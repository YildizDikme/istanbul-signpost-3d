import gsap from 'gsap';
import { SITE, getProject } from '../data/site.js';
import { createCurtain } from './curtain.js';
import {
  renderHomeMain,
  renderProjectsMain,
  renderCaseStudyMain,
  renderAboutMain,
  renderContactMain,
} from './templates.js';

/**
 * Clean-URL History API Router + Cinematic Curtain Transitions + Per-Page 3D Physics Lifecycle.
 *
 * Routes:
 *   /                     -> Home (Rotatable 3D Istanbul Street Pole)
 *   /projects/            -> Projects (Boğaz İskelesi 3D cannon-es Physics + Editorial Archive)
 *   /projects/<slug>/     -> Case Study (WebGL Convex Mirror + Story + 3D Sokak Tezgâhı Physics)
 *   /about/               -> About (Beyoğlu Atölyesi 3D Enamel & Signal Physics Bench)
 *   /contact/             -> Contact (İskele Çay Masası 3D Tea & Ferry Token Drop)
 */

const THEMES = {
  home: { bg: '#f1f1ee', ink: '#111111', muted: '#585854', accent: '#1433bd', btnBg: '#111111', btnFg: '#ffffff' },
  projects: { bg: '#1433bd', ink: '#ffffff', muted: 'rgba(255,255,255,0.72)', accent: '#f6dc35', btnBg: '#f6dc35', btnFg: '#111111' },
  about: { bg: '#0d225c', ink: '#ffffff', muted: 'rgba(255,255,255,0.72)', accent: '#f6dc35', btnBg: '#f6dc35', btnFg: '#111111' },
  contact: { bg: '#f2f2ec', ink: '#1435b8', muted: '#3b4e96', accent: '#1435b8', btnBg: '#1435b8', btnFg: '#ffffff' },
};

export function parseRoute(pathname = location.pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return { page: 'home', sub: null, path: '/' };
  if (clean === '/projects') return { page: 'projects', sub: null, path: '/projects/' };
  if (clean.startsWith('/projects/')) {
    const slug = clean.slice('/projects/'.length).split('/')[0];
    const project = getProject(slug);
    if (project) return { page: 'detail', sub: slug, project, path: `/projects/${slug}/` };
    return { page: 'projects', sub: null, path: '/projects/' };
  }
  if (clean === '/about') return { page: 'about', sub: null, path: '/about/' };
  if (clean === '/contact') return { page: 'contact', sub: null, path: '/contact/' };
  return { page: 'home', sub: null, path: '/' };
}

function themeFor(route) {
  if (route.page === 'detail' && route.project) {
    const p = route.project;
    return {
      bg: p.color,
      ink: p.ink,
      muted: p.ink,
      accent: p.accent || '#f6dc35',
      navBg: p.color + 'e6',
      btnBg: p.ink,
      btnFg: p.color,
    };
  }
  return THEMES[route.page] || THEMES.home;
}

function titleFor(route) {
  if (route.page === 'detail' && route.project) return `${route.project.title} | ${SITE.displayName}`;
  return SITE.seo[route.page]?.title || SITE.seo.home.title;
}

function focusKeyFor(route) {
  if (route.page === 'detail') return 'mirror';
  if (route.page === 'projects') return 'projects';
  if (route.page === 'about') return 'about';
  if (route.page === 'contact') return 'contact';
  return 'home';
}

function htmlFor(route) {
  switch (route.page) {
    case 'projects': return renderProjectsMain();
    case 'detail': return renderCaseStudyMain(route.project);
    case 'about': return renderAboutMain();
    case 'contact': return renderContactMain();
    default: return renderHomeMain();
  }
}

export function createRouter({ director, ui, cursor, ensureHomeScene }) {
  const main = document.getElementById('main-content');
  const curtain = createCurtain(document.getElementById('curtain'));
  const dim = document.getElementById('dim');
  const back = document.getElementById('back');
  const brandTitleWrap = document.getElementById('brand-title-wrap');
  const body = document.body;
  const htmlEl = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = parseRoute(location.pathname);
  let activeCleanups = [];
  let busy = false;
  let queued = null;

  function applyTheme(theme) {
    const s = htmlEl.style;
    s.setProperty('--bg', theme.bg);
    s.setProperty('--ink', theme.ink);
    s.setProperty('--muted', theme.muted);
    s.setProperty('--accent', theme.accent);
    s.setProperty('--nav-bg', theme.navBg);
    s.setProperty('--back-bg', theme.btnBg);
    s.setProperty('--back-fg', theme.btnFg);
  }

  function syncHeaderBrand(isHome) {
    if (!brandTitleWrap) return;
    if (isHome) {
      brandTitleWrap.innerHTML = `<h1 id="name">${SITE.name}</h1>`;
    } else {
      brandTitleWrap.innerHTML = `<a id="name" class="brand-link" href="/">${SITE.name}</a>`;
    }
  }

  function syncChrome(route) {
    const isHome = route.page === 'home';
    body.classList.toggle('is-home', isHome);
    body.classList.toggle('is-page', !isHome);
    htmlEl.classList.toggle('is-page', !isHome);

    syncHeaderBrand(isHome);

    if (back) {
      if (isHome) {
        back.hidden = true;
        back.setAttribute('inert', '');
      } else {
        back.hidden = false;
        back.removeAttribute('inert');
        back.href = route.page === 'detail' ? '/projects/' : '/';
        back.setAttribute('aria-label', route.page === 'detail' ? 'Projelere dön' : 'Ana sayfaya dön');
      }
    }

    const navKey = route.page === 'detail' ? 'projects' : route.page;
    ui.lockActive(isHome ? null : navKey);
    document.title = titleFor(route);
  }

  function cleanupInner() {
    while (activeCleanups.length) {
      try {
        activeCleanups.pop()();
      } catch {}
    }
  }

  async function mountInnerInteractions(route) {
    cleanupInner();
    if (route.page === 'home') return;

    // 1) Interactive WebGL Convex Mirror Lens on Case Studies
    const mirrorHost = main.querySelector('[data-mirror-lens]');
    if (mirrorHost) {
      const canvas = mirrorHost.querySelector('.case-mirror__canvas');
      if (canvas && !reduce) {
        const { createMirrorLens } = await import('./detail/mirrorLens.js');
        const lens = createMirrorLens(canvas);
        if (lens) {
          const src = mirrorHost.dataset.mirrorSrc;
          const fx = parseFloat(mirrorHost.dataset.mirrorFx || '0.5');
          const fy = parseFloat(mirrorHost.dataset.mirrorFy || '0.5');
          lens.setImage(src, [fx, fy]);
          lens.setIdle(true);
          lens.start();

          const onMove = (e) => {
            const r = mirrorHost.getBoundingClientRect();
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
            lens.look(nx * 0.16, ny * 0.16);
            if (Math.random() < 0.35) lens.drop(nx, ny, 0.35);
          };
          const onDown = (e) => {
            const r = mirrorHost.getBoundingClientRect();
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
            lens.drop(nx, ny, 0.85);
          };
          const onLeave = () => lens.look(0, 0);

          mirrorHost.addEventListener('pointermove', onMove);
          mirrorHost.addEventListener('pointerdown', onDown);
          mirrorHost.addEventListener('pointerleave', onLeave);
          activeCleanups.push(() => {
            mirrorHost.removeEventListener('pointermove', onMove);
            mirrorHost.removeEventListener('pointerdown', onDown);
            mirrorHost.removeEventListener('pointerleave', onLeave);
            lens.stop();
          });
        }
      }
    }

    // 2) Live Istanbul GMT+3 Clock (Contact page)
    const clockEl = main.querySelector('[data-istanbul-clock]');
    if (clockEl) {
      const fmt = new Intl.DateTimeFormat('tr-TR', {
        timeZone: 'Europe/Istanbul',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      const updateClock = () => (clockEl.textContent = fmt.format(new Date()));
      updateClock();
      if (!reduce) {
        const id = setInterval(updateClock, 1000);
        activeCleanups.push(() => clearInterval(id));
      }
    }

    // 3) Copy Email Button (Contact page)
    const copyBtn = main.querySelector('[data-copy-email]');
    if (copyBtn) {
      const email = copyBtn.dataset.copyEmail;
      const lbl = copyBtn.querySelector('.enamel-btn__label');
      const onClick = async () => {
        try {
          await navigator.clipboard.writeText(email);
          if (lbl) lbl.textContent = 'Kopyalandı ✓';
        } catch {
          if (lbl) lbl.textContent = email;
        }
        setTimeout(() => {
          if (lbl) lbl.textContent = 'E-postayı kopyala';
        }, 2200);
      };
      copyBtn.addEventListener('click', onClick);
      activeCleanups.push(() => copyBtn.removeEventListener('click', onClick));
    }

    // 3.5) Velocity-tilted floating photographic preview on /projects/ monumental index
    const workList = main.querySelector('[data-work-list]');
    const previewBox = main.querySelector('[data-work-preview]');
    const finePtr = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (workList && previewBox && finePtr && !reduce) {
      const pImg = previewBox.querySelector('img');
      const xTo = gsap.quickTo(previewBox, 'x', { duration: 0.55, ease: 'power3.out' });
      const yTo = gsap.quickTo(previewBox, 'y', { duration: 0.55, ease: 'power3.out' });
      const rotTo = gsap.quickTo(previewBox, 'rotate', { duration: 0.7, ease: 'power3.out' });
      let lastX = 0;
      let px = 0;
      let py = 0;

      const onMove = (e) => {
        px = e.clientX;
        py = e.clientY;
        xTo(px + 28);
        yTo(py);
        rotTo(gsap.utils.clamp(-10, 10, (px - lastX) * 0.5));
        lastX = px;
      };
      const show = (e) => {
        const src = e.currentTarget.dataset.previewImg;
        if (src && pImg && pImg.getAttribute('src') !== src) pImg.src = src;
        gsap.to(previewBox, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'expo.out', overwrite: 'auto' });
      };
      const hide = () => {
        gsap.to(previewBox, { autoAlpha: 0, scale: 0.88, duration: 0.35, ease: 'expo.out', overwrite: 'auto' });
      };
      const onScroll = () => {
        if (!workList.contains(document.elementFromPoint(px, py))) hide();
      };

      const links = [...workList.querySelectorAll('a[data-preview-img]')];
      links.forEach((a) => {
        a.addEventListener('pointerenter', show);
        a.addEventListener('focus', show);
      });
      workList.addEventListener('pointerleave', hide);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });

      activeCleanups.push(() => {
        links.forEach((a) => {
          a.removeEventListener('pointerenter', show);
          a.removeEventListener('focus', show);
        });
        workList.removeEventListener('pointerleave', hide);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', onScroll);
      });
    }

    // 4) Lazy-loaded Three.js + cannon-es 3D Physics Stage
    const stageHost = main.querySelector('[data-physics-stage]');
    if (stageHost) {
      const mode = stageHost.dataset.physicsMode || 'pier';
      const preset = stageHost.dataset.physicsPreset || mode;
      const bgHex = stageHost.dataset.physicsBg || null;
      const labelEl = main.querySelector('[data-phys-label]');

      const { createIstanbulPhysicsStage } = await import('../physics/istanbulPhysics.js');
      // Guard if user already navigated away during async import
      if (!document.body.contains(stageHost)) return;

      const stage = createIstanbulPhysicsStage(stageHost, {
        mode,
        preset,
        bgHex,
        floorHex: bgHex,
        onLabelChange: (text) => {
          if (labelEl && text) labelEl.textContent = text;
        },
      });

      const ctrlBtns = [...main.querySelectorAll('[data-phys-action]')];
      const handlers = ctrlBtns.map((btn) => {
        const act = btn.dataset.physAction;
        const fn = () => {
          if (act === 'wave') stage.wave();
          else if (act === 'shake') stage.shake();
          else if (act === 'tremor') stage.tremor();
          else if (act === 'drop-tea') stage.spawnSpecific('cay');
          else if (act === 'spawn') stage.spawnRandom();
          else if (act === 'reset') stage.reset();
        };
        btn.addEventListener('click', fn);
        return () => btn.removeEventListener('click', fn);
      });

      activeCleanups.push(() => {
        handlers.forEach((off) => off());
        stage.dispose();
      });
    }
  }

  function animateEntrance() {
    if (reduce) return;
    const heroItems = main.querySelectorAll('.stage-hud__left > *, .poster-hero__bottom > *, .poster-hero__center');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });
    }
  }

  async function transitionTo(nextRoute, { push = true } = {}) {
    if (busy) {
      queued = { route: nextRoute, push };
      return;
    }
    if (nextRoute.path === current.path) {
      if (current.page === 'home') director.faceHome();
      return;
    }

    busy = true;
    const prev = current;
    const nextTheme = themeFor(nextRoute);

    try {
      cursor.set(null);
      if (push) history.pushState({}, '', nextRoute.path);

      if (reduce) {
        // Instant calm swap under prefers-reduced-motion
        cleanupInner();
        if (nextRoute.page === 'home') await ensureHomeScene();
        director.setPaused(nextRoute.page !== 'home');
        director.setInputEnabled(nextRoute.page === 'home');
        applyTheme(nextTheme);
        main.innerHTML = htmlFor(nextRoute);
        window.scrollTo(0, 0);
        current = nextRoute;
        syncChrome(nextRoute);
        await mountInnerInteractions(nextRoute);
        main.querySelector('h1')?.focus({ preventScroll: true });
        return;
      }

      // 1) Cinematic Camera Dive (when leaving Home) + Curved Two-Layer Istanbul Curtain Cover
      if (prev.page === 'home') {
        director.setInputEnabled(false);
        director.focus(focusKeyFor(nextRoute));
        if (dim) gsap.to(dim, { opacity: 0.28, duration: 0.55, ease: 'power2.out' });
      }

      const coverTl = curtain.cover({ accent: nextTheme.accent, bg: nextTheme.bg });
      if (prev.page === 'home') coverTl.delay(0.18);
      await coverTl.then();

      // 2) Swap content cleanly behind the opaque curtain
      cleanupInner();
      if (dim) gsap.set(dim, { opacity: 0 });

      if (nextRoute.page === 'home') {
        await ensureHomeScene();
        director.setPaused(false);
        director.faceHome({ instant: true });
        director.unfocus();
      } else {
        director.setPaused(true);
      }

      applyTheme(nextTheme);
      main.innerHTML = htmlFor(nextRoute);
      window.scrollTo(0, 0);
      current = nextRoute;
      syncChrome(nextRoute);
      if (nextRoute.page === 'home') {
        ui.setActive('home');
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }

      // Start mounting 3D physics stage in parallel as curtain parts
      const mountPromise = mountInnerInteractions(nextRoute);

      // 3) Part the curved curtain to reveal the destination
      const revealTl = curtain.reveal({ accent: nextTheme.accent, bg: nextTheme.bg });
      animateEntrance();
      await revealTl.then();
      curtain.clear();

      if (nextRoute.page === 'home') {
        director.setInputEnabled(true);
      } else {
        main.querySelector('h1')?.focus({ preventScroll: true });
      }
      await mountPromise;
    } finally {
      busy = false;
      if (queued) {
        const q = queued;
        queued = null;
        transitionTo(q.route, { push: q.push });
      }
    }
  }

  // Intercept internal links cleanly (zero page reloads)
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    let url;
    try {
      url = new URL(href, location.origin);
    } catch {
      return;
    }
    if (url.origin !== location.origin) return;

    e.preventDefault();
    const target = parseRoute(url.pathname);
    transitionTo(target, { push: true });
  });

  window.addEventListener('popstate', () => {
    transitionTo(parseRoute(location.pathname), { push: false });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current.page === 'home') return;
    const dest = current.page === 'detail' ? parseRoute('/projects/') : parseRoute('/');
    transitionTo(dest, { push: true });
  });

  return {
    getCurrent: () => current,
    navigate(path) {
      transitionTo(parseRoute(path), { push: true });
    },
    async hydrateInitial() {
      const theme = themeFor(current);
      applyTheme(theme);
      // Only overwrite <main> if it wasn't already pre-rendered for this route
      if (!main.children.length) {
        main.innerHTML = htmlFor(current);
      }
      syncChrome(current);
      if (current.page !== 'home') {
        director.setPaused(true);
        director.setInputEnabled(false);
        await mountInnerInteractions(current);
      }
    },
  };
}
