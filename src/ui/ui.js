/**
 * HTML HUD & navigation chrome layer.
 * Updates DOM strictly on change, keeps aria-current synced, and uses
 * device-appropriate hint copy (never says "scroll/click" on touch screens).
 */
export function createUI(site) {
  const $ = (id) => document.getElementById(id);

  const roleEl = $('role');
  const nameEl = $('name');
  const infoEl = $('info');
  const angleEl = $('angle');
  const hint = $('hint');
  const label = $('project-label');
  const pIndex = $('project-index');
  const pTitle = $('project-title');
  const pSub = $('project-sub');
  const links = [...document.querySelectorAll('#nav a')];

  if (roleEl) roleEl.textContent = site.role;
  if (nameEl) nameEl.textContent = site.name;
  if (infoEl && !infoEl.children.length) {
    infoEl.innerHTML = site.info
      .map(([k, v]) => `<div class="col"><span class="label">${k}</span><span class="val">${v}</span></div>`)
      .join('');
  }

  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (hint) {
    hint.textContent = isTouch
      ? 'SÜRÜKLEYEREK DÖNDÜR · TABELAYA DOKUN'
      : 'KAYDIR VEYA SÜRÜKLE · TABELAYA TIKLA';
  }

  let active = null;
  let locked = null;
  let angleText = '';
  let project = -1;
  let opacity = -1;

  const paint = (key) => {
    links.forEach((a) => {
      const on = a.dataset.section === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };

  return {
    setActive(key) {
      if (locked || key === active) return;
      active = key;
      paint(key);
    },
    lockActive(key) {
      locked = key;
      active = key;
      paint(key);
    },
    setAngle(theta) {
      if (!angleEl) return;
      const deg = Math.round(((((theta * 180) / Math.PI) % 360) + 360) % 360) % 360;
      const text = `${String(deg).padStart(3, '0')}°`;
      if (text !== angleText) angleEl.textContent = angleText = text;
    },
    setProject(index, visibility) {
      if (!label) return;
      if (index !== project) {
        project = index;
        const p = site.projects[index];
        const n = site.projects.length;
        if (pIndex) pIndex.textContent = `PROJE ${String(index + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        if (pTitle) pTitle.textContent = p.title;
        if (pSub) pSub.textContent = p.sub;
      }
      const o = Math.round(visibility * 50) / 50;
      if (o !== opacity) label.style.opacity = opacity = o;
    },
    hideHint() {
      hint?.classList.add('hidden');
    },
  };
}
