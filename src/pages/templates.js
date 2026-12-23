import { SITE, getProjectIndex } from '../data/site.js';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const pad2 = (n) => String(n).padStart(2, '0');

export function renderHomeMain() {
  const links = SITE.projects
    .map((p) => `<li><a href="/projects/${esc(p.slug)}/">${esc(p.title)}: ${esc(p.summary)}</a></li>`)
    .join('');

  // Home visual stage is 100% pure 3D Istanbul street pole + minimal 4-corner Swiss chrome;
  // semantic landmark & directory remain accessible to screen readers & crawlers.
  return `
    <section class="sr-only" aria-label="İstanbul Studio Özeti ve Çalışma Dizini">
      <h2>${esc(SITE.pages.home.summaryHeading)}</h2>
      <p>${esc(SITE.pages.home.summaryBody)}</p>
      <ul>${links}</ul>
    </section>
  `;
}

export function renderProjectsMain() {
  const c = SITE.pages.projects;
  const N = SITE.projects.length;

  const rows = SITE.projects
    .map((p, i) => {
      const roles = p.role.join(' · ');
      return `
        <li class="work-row" style="--row-bg:${esc(p.color)};--row-ink:${esc(p.ink)}">
          <a
            class="work-row__link"
            href="/projects/${esc(p.slug)}/"
            data-preview-img="${esc(p.imageSm)}"
            data-preview-alt="${esc(p.alt)}"
            data-preview-color="${esc(p.color)}"
          >
            <div class="work-row__mobile-media">
              <img
                src="${esc(p.imageSm)}"
                srcset="${esc(p.imageSm)} 640w, ${esc(p.image)} 960w"
                sizes="100vw"
                alt="${esc(p.alt)}"
                width="${p.imgW}"
                height="${p.imgH}"
                loading="${i < 2 ? 'eager' : 'lazy'}"
                decoding="async"
              />
            </div>
            <span class="work-row__num">${pad2(i + 1)}</span>
            <div class="work-row__main">
              <h3 class="work-row__title">${esc(p.title)}</h3>
              <p class="work-row__sub">${esc(p.sub)}</p>
            </div>
            <div class="work-row__meta">
              <span class="work-row__roles">${esc(roles)}</span>
              <span class="work-row__place">${esc(p.place)} · ${esc(p.year)}</span>
            </div>
            <span class="work-row__arrow" aria-hidden="true">↗</span>
          </a>
        </li>`;
    })
    .join('');

  return `
    <div class="stage-page stage-page--projects">
      <!-- ACT 1: FULL-BLEED 100svh 3D BOSPHORUS PIER PHYSICS WORLD -->
      <section class="full-stage full-stage--pier" aria-labelledby="projects-h1">
        <div class="stage-watermark" aria-hidden="true">BOĞAZ · PROJELER</div>

        <div
          class="physics-stage physics-stage--full"
          role="region"
          data-physics-stage
          data-physics-mode="pier"
          data-physics-preset="pier"
          data-cursor="TUT / FIRLAT"
          aria-label="Vapur, martı, çay bardağı, simit, tramvay, Galata Kulesi ve 3D trafik sinyalinin yer aldığı tam ekran etkileşimli 3D Boğaz İskelesi fizik sahnesi"
        ></div>

        <div class="stage-hud stage-hud--top">
          <div class="stage-hud__left">
            <p class="kicker">${esc(c.label)} · ${pad2(N)} ÇALIŞMA</p>
            <h1 id="projects-h1" class="stage-title" tabindex="-1">${esc(c.title)}</h1>
          </div>
          <div class="stage-hud__right">
            <p class="coords-tag">${esc(SITE.coords)}</p>
            <p class="stage-hud__note">${esc(c.physicsHint)}</p>
          </div>
        </div>

        <div class="stage-hud stage-hud--bottom">
          <div class="stage-controls" role="group" aria-label="Boğaz İskelesi 3D fizik kontrolleri">
            <span class="stage-readout" data-phys-label>VAPUR · MARTI · ÇAY · SİMİT · SİNYAL</span>
            <button type="button" class="enamel-btn enamel-btn--yellow" data-phys-action="wave">
              <span class="enamel-btn__label">Dalga gönder</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="spawn">
              <span class="enamel-btn__label">Nesne bırak</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="reset">
              <span class="enamel-btn__label">Sıfırla</span>
            </button>
          </div>
          <a class="stage-scroll-cue" href="#work-index">ARŞİV (${pad2(N)}) ↓</a>
        </div>
      </section>

      <!-- ACT 2: FULL-BLEED MONUMENTAL SWISS TYPOGRAPHIC ARCHIVE INDEX -->
      <section id="work-index" class="work-index-band" aria-labelledby="archive-heading">
        <div class="work-index-head">
          <p class="kicker">SEÇİLİ VAKA ÇALIŞMALARI</p>
          <h2 id="archive-heading" class="work-index-head__title">Her satır kendi İstanbul sahnesine açılır.</h2>
          <p class="work-index-head__note">${esc(c.lead)}</p>
        </div>

        <ol class="work-list" data-work-list>${rows}</ol>

        <!-- Velocity-tilted floating preview for desktop hover -->
        <div class="work-preview" data-work-preview aria-hidden="true">
          <img src="${esc(SITE.projects[0].imageSm)}" alt="" width="640" height="427" />
        </div>
      </section>

      <!-- ACT 3: EDGE-TO-EDGE TRANSITION FOOTER -->
      <footer class="band-footer">
        <a class="band-footer__portal" href="/about/">
          <span class="kicker">SONRAKİ DURAK · BEYOĞLU ATÖLYESİ</span>
          <span class="band-footer__mega">HAKKIMDA SK. <span class="band-footer__arrow" aria-hidden="true">→</span></span>
        </a>
        <div class="band-footer__bar">
          <span>${esc(SITE.city)} · ${esc(SITE.coords)}</span>
          <div class="band-footer__links">
            <a class="text-link" href="/contact/">İletişim</a>
            <a class="text-link text-link--back" href="/">← 3D Direğe dön</a>
          </div>
        </div>
      </footer>
    </div>
  `;
}

export function renderCaseStudyMain(project) {
  const idx = getProjectIndex(project.slug);
  const next = SITE.projects[(idx + 1) % SITE.projects.length];
  const N = SITE.projects.length;
  const focusPos = `${(project.mirrorFocus[0] * 100).toFixed(0)}% ${(project.mirrorFocus[1] * 100).toFixed(0)}%`;

  const storyCols = project.story
    .map(
      (s, i) => `
      <div class="manifesto-col">
        <span class="manifesto-col__num">${pad2(i + 1)}</span>
        <h3 class="manifesto-col__title">${esc(s.heading)}</h3>
        <p class="manifesto-col__text">${esc(s.text)}</p>
      </div>`
    )
    .join('');

  const frameItems = project.frames
    .map(
      (f, i) => `
      <figure class="cinema-frame cinema-frame--${i + 1}">
        <div class="cinema-frame__media">
          <img
            src="${esc(project.image)}"
            alt="${esc(f.caption)}"
            width="${project.imgW}"
            height="${project.imgH}"
            loading="lazy"
            decoding="async"
            style="object-position:${(f.pos[0] * 100).toFixed(0)}% ${(f.pos[1] * 100).toFixed(0)}%; transform:scale(${f.zoom}); transform-origin:${(f.pos[0] * 100).toFixed(0)}% ${(f.pos[1] * 100).toFixed(0)}%;"
          />
        </div>
        <figcaption class="cinema-frame__cap">
          <span class="cinema-frame__idx">KARE ${pad2(i + 1)}</span>
          <span>${esc(f.caption)}</span>
        </figcaption>
      </figure>`
    )
    .join('');

  return `
    <article class="stage-page stage-page--detail" style="--case-bg:${esc(project.color)};--case-ink:${esc(project.ink)};--case-accent:${esc(project.accent)}">
      <!-- ACT 1: FULL-BLEED 100svh CONVEX MIRROR POSTER HERO -->
      <section class="poster-hero">
        <div class="poster-hero__wordmark" aria-hidden="true">${esc(project.title)}</div>

        <div class="poster-hero__top">
          <a class="text-link text-link--back" href="/projects/">← Tüm projeler</a>
          <span class="coords-tag">${pad2(idx + 1)} / ${pad2(N)} · ${esc(project.coords)}</span>
        </div>

        <div class="poster-hero__center">
          <div class="poster-pole-strut" aria-hidden="true"></div>
          <div
            class="case-mirror"
            data-mirror-lens
            data-mirror-src="${esc(project.image)}"
            data-mirror-fx="${project.mirrorFocus[0]}"
            data-mirror-fy="${project.mirrorFocus[1]}"
            data-cursor="SU DALGASI"
          >
            <img
              class="case-mirror__fallback"
              src="${esc(project.imageSm)}"
              srcset="${esc(project.imageSm)} 640w, ${esc(project.image)} 960w"
              sizes="(max-width: 720px) 300px, 460px"
              alt="${esc(project.alt)}"
              width="${project.imgW}"
              height="${project.imgH}"
              fetchpriority="high"
              decoding="sync"
              style="object-position:${focusPos}"
            />
            <canvas class="case-mirror__canvas" aria-hidden="true"></canvas>
            <div class="case-mirror__rim" aria-hidden="true"></div>
          </div>
        </div>

        <div class="poster-hero__bottom">
          <div class="poster-hero__title-col">
            <p class="case-sub">${esc(project.sub)}</p>
            <h1 class="poster-h1" tabindex="-1">${esc(project.title)}</h1>
            <p class="poster-summary">${esc(project.summary)}</p>
          </div>
          <dl class="poster-specs">
            <div><dt>MÜŞTERİ</dt><dd>${esc(project.client)}</dd></div>
            <div><dt>ROL</dt><dd>${esc(project.role.join(', '))}</dd></div>
            <div><dt>KONUM</dt><dd>${esc(project.place)} · ${esc(project.year)}</dd></div>
          </dl>
        </div>
      </section>

      <!-- ACT 2: FULL-WIDTH EXHIBITION MANIFESTO & 4-COLUMN HAIRLINE SPEC -->
      <section class="manifesto-band" aria-labelledby="story-heading">
        <div class="manifesto-band__lead">
          <p class="kicker">VAKA ANALİZİ · ${esc(project.place)}</p>
          <h2 id="story-heading" class="manifesto-quote">${esc(project.description)}</h2>
          <p class="photo-credit">
            Fotoğraf: <a class="text-link" href="${esc(project.photo.url)}" target="_blank" rel="noopener noreferrer">${esc(project.photo.by)}</a> (Unsplash License)
          </p>
        </div>
        <div class="manifesto-grid">${storyCols}</div>
      </section>

      <!-- ACT 3: ASYMMETRIC EDGE-TO-EDGE CINEMA FILMSTRIP -->
      <section class="cinema-band" aria-labelledby="frames-heading">
        <div class="cinema-band__head">
          <h2 id="frames-heading" class="kicker">YAKIN PLAN KARELER</h2>
          <span class="coords-tag">${esc(project.tags.join(' · '))}</span>
        </div>
        <div class="cinema-grid">${frameItems}</div>
      </section>

      <!-- ACT 4: FULL-BLEED 92svh 3D SOKAK TEZGÂHI PHYSICS WORLD -->
      <section class="full-stage full-stage--bench" aria-labelledby="case-phys-heading">
        <div class="stage-watermark" aria-hidden="true">${esc(project.title)} · 3D</div>

        <div
          class="physics-stage physics-stage--full"
          role="region"
          data-physics-stage
          data-physics-mode="bench"
          data-physics-preset="${esc(project.physicsPreset)}"
          data-physics-bg="${esc(project.color)}"
          data-cursor="TUT / FIRLAT"
          aria-label="${esc(project.title)} projesi için tam ekran etkileşimli 3D sokak fiziği sahnesi"
        ></div>

        <div class="stage-hud stage-hud--top stage-hud--compact">
          <div class="stage-hud__left">
            <p class="kicker">ETKİLEŞİMLİ 3D SOKAK TEZGÂHI</p>
            <h2 id="case-phys-heading" class="stage-sub-h2">${esc(project.physicsTitle)}</h2>
          </div>
          <p class="stage-hud__note">3D nesneleri tutup fırlat, boşluğa dokunarak yenisini bırak.</p>
        </div>

        <div class="stage-hud stage-hud--bottom">
          <div class="stage-controls" role="group" aria-label="Proje 3D sokak tezgâhı kontrolleri">
            <span class="stage-readout" data-phys-label>${esc(project.tags.join(' · '))}</span>
            <button type="button" class="enamel-btn enamel-btn--yellow" data-phys-action="shake">
              <span class="enamel-btn__label">Tezgâhı salla</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="spawn">
              <span class="enamel-btn__label">Parça ekle</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="reset">
              <span class="enamel-btn__label">Sıfırla</span>
            </button>
          </div>
        </div>
      </section>

      <!-- ACT 5: FULL-BLEED MONUMENTAL NEXT PROJECT PORTAL -->
      <footer class="next-full" style="--next-bg:${esc(next.color)};--next-ink:${esc(next.ink)}" aria-label="Sonraki proje">
        <a class="next-full__link" href="/projects/${esc(next.slug)}/">
          <div class="next-full__top">
            <span class="kicker">SONRAKİ VAKA ÇALIŞMASI</span>
            <span class="coords-tag">${esc(next.place)} · ${esc(next.year)}</span>
          </div>
          <div class="next-full__center">
            <span class="next-full__title">${esc(next.title)}</span>
            <span class="next-full__arrow" aria-hidden="true">→</span>
          </div>
          <p class="next-full__sub">${esc(next.sub)} · ${esc(next.summary)}</p>
        </a>
      </footer>
    </article>
  `;
}

export function renderAboutMain() {
  const c = SITE.pages.about;
  const a = SITE.aboutSign;

  const paragraphs = c.paragraphs.map((p) => `<p class="about-copy">${esc(p)}</p>`).join('');
  const metaRows = c.meta
    .map(([k, v]) => `<div class="ledger-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join('');
  const capRows = c.capabilities
    .map(
      (cap, i) => `
      <li class="cap-band-row">
        <span class="cap-band-row__num">${pad2(i + 1)}</span>
        <h3 class="cap-band-row__title">${esc(cap.name)}</h3>
        <p class="cap-band-row__desc">${esc(cap.detail)}</p>
      </li>`
    )
    .join('');
  const statItems = c.stats
    .map(
      (s) => `
      <li class="mega-stat">
        <span class="mega-stat__num">${pad2(s.value)}${esc(s.suffix)}</span>
        <span class="mega-stat__label">${esc(s.label)}</span>
      </li>`
    )
    .join('');

  return `
    <div class="stage-page stage-page--about">
      <!-- ACT 1: FULL-BLEED 100svh 3D BEYOĞLU ATÖLYESİ PHYSICS HERO -->
      <section class="full-stage full-stage--atelier" aria-labelledby="about-h1">
        <div class="stage-watermark" aria-hidden="true">HAKKIMDA SK.</div>

        <div
          class="physics-stage physics-stage--full"
          role="region"
          data-physics-stage
          data-physics-mode="atelier"
          data-physics-preset="atelier"
          data-cursor="TUT / FIRLAT"
          aria-label="Beyoğlu sokak plakaları, Draco 3D trafik sinyali, Galata Kulesi ve çay bardağı ile tam ekran etkileşimli 3D atölye sahnesi"
        ></div>

        <div class="stage-hud stage-hud--top">
          <div class="stage-hud__left">
            <p class="kicker">${esc(c.label)}</p>
            <h1 id="about-h1" class="stage-title" tabindex="-1">${esc(c.title)}</h1>
          </div>
          <div class="stage-hud__right">
            <p class="coords-tag">${esc(SITE.coords)}</p>
            <p class="stage-hud__note">${esc(c.physicsHint)}</p>
          </div>
        </div>

        <div class="stage-hud stage-hud--bottom">
          <div class="stage-controls" role="group" aria-label="Beyoğlu Atölyesi 3D fizik kontrolleri">
            <span class="stage-readout" data-phys-label>TRAFİK SİNYALİ (GLB) · HAKKIMDA SK.</span>
            <button type="button" class="enamel-btn enamel-btn--yellow" data-phys-action="tremor">
              <span class="enamel-btn__label">Tramvay sarsıntısı</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="spawn">
              <span class="enamel-btn__label">Parça ekle</span>
            </button>
            <button type="button" class="enamel-btn enamel-btn--light-outline" data-phys-action="reset">
              <span class="enamel-btn__label">Sıfırla</span>
            </button>
          </div>
          <a class="stage-scroll-cue" href="#about-manifesto">ATÖLYE NOTLARI ↓</a>
        </div>
      </section>

      <!-- ACT 2: EXHIBITION STATEMENT + EMBOSSED BEYOĞLU ENAMEL PLATE -->
      <section id="about-manifesto" class="about-editorial-band">
        <div class="about-editorial__lead">
          <p class="kicker">BEYOĞLU ATÖLYESİ · YAKLAŞIM</p>
          <p class="manifesto-quote">${esc(c.lead)}</p>
        </div>

        <div class="about-editorial__split">
          <div class="about-editorial__copy">${paragraphs}</div>
          <aside class="about-editorial__plate">
            <div class="enamel-plate">
              <div class="enamel-plate__head">
                <span>${esc(a.district)}</span>
                <span>${esc(a.small)}</span>
              </div>
              <div class="enamel-plate__rule"></div>
              <div class="enamel-plate__street">${esc(a.street)}</div>
              <div class="enamel-plate__no">NO: 34</div>
            </div>
            <dl class="ledger">${metaRows}</dl>
          </aside>
        </div>
      </section>

      <!-- ACT 3: EDGE-TO-EDGE CAPABILITIES & MONUMENTAL FIGURES -->
      <section class="caps-band" aria-labelledby="caps-heading">
        <div class="caps-band__head">
          <h2 id="caps-heading" class="kicker">UZMANLIK ALANLARI</h2>
          <span class="coords-tag">THREE.JS · GLSL · CANNON-ES · GSAP</span>
        </div>
        <ol class="cap-band-list">${capRows}</ol>
        <ul class="mega-stat-grid">${statItems}</ul>
      </section>

      <footer class="band-footer">
        <a class="band-footer__portal" href="/contact/">
          <span class="kicker">SONRAKİ DURAK · VAPUR İSKELESİ</span>
          <span class="band-footer__mega">BİR ÇAY İÇELİM <span class="band-footer__arrow" aria-hidden="true">→</span></span>
        </a>
        <div class="band-footer__bar">
          <p class="colophon-inline">${esc(c.colophon)}</p>
          <div class="band-footer__links">
            <a class="text-link" href="/projects/">Projeler</a>
            <a class="text-link text-link--back" href="/">← 3D Direğe dön</a>
          </div>
        </div>
      </footer>
    </div>
  `;
}

export function renderContactMain() {
  const c = SITE.pages.contact;
  const socialLinks = SITE.socials
    .map(
      (s) =>
        `<li><a class="social-pill" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} <span aria-hidden="true">↗</span></a></li>`
    )
    .join('');

  return `
    <div class="stage-page stage-page--contact">
      <!-- FULL-BLEED 100svh SUNLIT 3D ÇAY MASASI + COBALT SWISS POSTER -->
      <section class="full-stage full-stage--tea" aria-labelledby="contact-h1">
        <div class="stage-watermark stage-watermark--cobalt" aria-hidden="true">VAPUR · ÇAY</div>

        <div
          class="physics-stage physics-stage--full"
          role="region"
          data-physics-stage
          data-physics-mode="tea-table"
          data-physics-preset="tea-table"
          data-cursor="TUT / FIRLAT"
          aria-label="İnce belli çay bardakları, pirinç vapur jetonları, simitler ve 3D sinyal feneriyle tam ekran etkileşimli 3D çay masası"
        ></div>

        <div class="stage-hud stage-hud--top">
          <div class="stage-hud__left">
            <p class="kicker">${esc(c.label)}</p>
            <h1 id="contact-h1" class="stage-title stage-title--cobalt" tabindex="-1">${esc(c.title)}</h1>
          </div>
          <div class="stage-hud__right">
            <p class="contact-clock">İSTANBUL <time data-istanbul-clock>00:00:00</time> GMT+3</p>
            <div class="stage-controls stage-controls--right" role="group" aria-label="İskele Çay Masası 3D fizik kontrolleri">
              <button type="button" class="enamel-btn enamel-btn--cobalt" data-phys-action="drop-tea">
                <span class="enamel-btn__label">Bir çay bırak</span>
              </button>
              <button type="button" class="enamel-btn enamel-btn--cobalt-outline" data-phys-action="wave">
                <span class="enamel-btn__label">Masayı salla</span>
              </button>
              <button type="button" class="enamel-btn enamel-btn--cobalt-outline" data-phys-action="reset">
                <span class="enamel-btn__label">Sıfırla</span>
              </button>
            </div>
          </div>
        </div>

        <div class="contact-poster-foot">
          <div class="contact-poster-foot__mailrow">
            <a class="contact-mega-mail" href="mailto:${esc(SITE.email)}">
              <span>${esc(SITE.email)}</span>
              <span class="contact-mega-mail__arrow" aria-hidden="true">→</span>
            </a>
            <div class="contact-poster-foot__btns">
              <button type="button" class="enamel-btn enamel-btn--cobalt" data-copy-email="${esc(SITE.email)}">
                <span class="enamel-btn__label">E-postayı kopyala</span>
              </button>
              <span class="stage-readout stage-readout--cobalt" data-phys-label>İNCE BELLİ ÇAY · JETON · SİMİT</span>
            </div>
          </div>

          <footer class="contact-poster-bar">
            <ul class="social-row">${socialLinks}</ul>
            <div class="contact-poster-bar__right">
              <span class="contact-avail">${esc(c.availability)}</span>
              <a class="text-link text-link--back text-link--cobalt" href="/">← 3D Direğe dön</a>
            </div>
          </footer>
        </div>
      </section>
    </div>
  `;
}

export function render404Document() {
  const seo = SITE.seo.notFound;
  return `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0d225c" />
    <title>${esc(seo.title)}</title>
    <meta name="description" content="${esc(seo.description)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href="${SITE.url}/404.html" />
    <meta property="og:title" content="${esc(seo.title)}" />
    <meta property="og:description" content="${esc(seo.description)}" />
    <meta property="og:image" content="${SITE.url}/og.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <style>
      :root { --bg: #0d225c; --ink: #ffffff; --yellow: #f6dc35; --crimson: #b81b22; }
      * { box-sizing: border-box; }
      html, body { margin: 0; min-height: 100svh; background: var(--bg); color: var(--ink); font-family: Inter, system-ui, -apple-system, sans-serif; overflow: hidden; }
      .skip-link { position: fixed; left: -9999px; top: 16px; background: var(--yellow); color: #111; padding: 12px 18px; font-weight: 700; text-decoration: none; border-radius: 6px; z-index: 99; }
      .skip-link:focus-visible { left: 16px; outline: 3px solid #fff; outline-offset: 2px; }
      .wm { position: fixed; inset: 0; display: grid; place-items: center; font-size: clamp(8rem, 28vw, 26rem); font-weight: 900; letter-spacing: -0.05em; color: rgba(255,255,255,0.05); pointer-events: none; user-select: none; }
      main { position: relative; z-index: 2; min-height: 100svh; display: flex; flex-direction: column; justify-content: space-between; padding: clamp(20px, 4vw, 48px); }
      .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: clamp(11px, 2.8vw, 13px); letter-spacing: 0.12em; font-weight: 700; padding-bottom: 16px; border-bottom: 1.5px solid rgba(255,255,255,0.28); white-space: nowrap; }
      .deadend { display: inline-flex; align-items: center; background: var(--crimson); color: #fff; padding: 6px 14px; border-radius: 4px; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; margin-bottom: 18px; }
      h1 { margin: 0 0 16px; font-size: clamp(2.6rem, 8.5vw, 7rem); line-height: 0.9; letter-spacing: -0.04em; font-weight: 800; max-width: 14ch; }
      p { margin: 0 0 28px; font-size: clamp(16px, 1.4vw, 19px); line-height: 1.5; color: rgba(255,255,255,0.88); max-width: 48ch; }
      .actions { display: flex; flex-wrap: wrap; gap: 12px; }
      .btn { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 24px; border-radius: 999px; font-size: 14px; font-weight: 700; letter-spacing: 0.03em; text-decoration: none; transition: transform 0.25s cubic-bezier(0.16,1,0.3,1), background-color 0.25s, color 0.25s; }
      .btn--primary { background: var(--yellow); color: #111111; }
      .btn--secondary { border: 1.5px solid rgba(255,255,255,0.75); color: #ffffff; }
      @media (hover: hover) {
        .btn--primary:hover { background: #ffffff; transform: translateY(-2px); }
        .btn--secondary:hover { background: #ffffff; color: #0d225c; transform: translateY(-2px); }
      }
      .btn:focus-visible { outline: 3px solid var(--yellow); outline-offset: 3px; }
      .foot { display: flex; justify-content: space-between; font-size: 12px; letter-spacing: 0.1em; opacity: 0.72; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.2); }
      #exit-curtain { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 90; pointer-events: none; }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; transform: none !important; } }
    </style>
  </head>
  <body>
    <a class="skip-link" href="#main-content">İçeriğe geç (Skip)</a>
    <div class="wm" aria-hidden="true">404</div>
    <main id="main-content" tabindex="-1">
      <div class="top">
        <span>BEYOĞLU · İSTANBUL</span>
        <span>HATA NO: 404</span>
      </div>
      <section aria-labelledby="notfound-h1">
        <div class="deadend">ÇIKMAZ SOKAK</div>
        <h1 id="notfound-h1">Bu sokak bir yere çıkmıyor.</h1>
        <p>Aradığınız adres kaldırılmış ya da başka bir köşeye taşınmış olabilir. 3D sokak direğine veya projeler arşivine doğrudan dönebilirsiniz.</p>
        <div class="actions">
          <a class="btn btn--primary" data-curtain-go href="/?from=404">3D Sokak Direğine dön →</a>
          <a class="btn btn--secondary" data-curtain-go href="/projects/">Projeler arşivi</a>
        </div>
      </section>
      <div class="foot">
        <span>İSTANBUL STUDIO</span>
        <span>41.0282° N, 28.9744° E</span>
      </div>
    </main>
    <svg id="exit-curtain" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path id="c-a" fill="#f6dc35" d="" />
      <path id="c-b" fill="#f1f1ee" d="" />
    </svg>
    <script>
      (function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var a = document.getElementById('c-a');
        var b = document.getElementById('c-b');
        function curve(p) {
          var t = 100 * (1 - p);
          var c = t - 22 * Math.sin(p * Math.PI);
          return 'M0 100 L0 ' + t + ' Q50 ' + c + ' 100 ' + t + ' L100 100 Z';
        }
        document.querySelectorAll('[data-curtain-go]').forEach(function (link) {
          link.addEventListener('click', function (e) {
            e.preventDefault();
            var href = link.getAttribute('href');
            b.setAttribute('fill', href.indexOf('projects') > -1 ? '#1433bd' : '#f1f1ee');
            var start = performance.now();
            var dur = 520;
            function tick(now) {
              var p1 = Math.min(1, (now - start) / dur);
              var p2 = Math.min(1, Math.max(0, (now - start - 90) / dur));
              a.setAttribute('d', curve(p1));
              b.setAttribute('d', curve(p2));
              if (p2 < 1) requestAnimationFrame(tick);
              else location.href = href;
            }
            requestAnimationFrame(tick);
          });
        });
      })();
    </script>
  </body>
</html>`;
}
