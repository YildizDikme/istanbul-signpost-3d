#!/usr/bin/env node
/**
 * Post-build Static Pre-renderer for İstanbul Studio.
 * Reads the built dist/index.html shell and emits real semantic HTML files
 * for every route (/, /projects/, /projects/<slug>/, /about/, /contact/, /404.html)
 * with unique <title>, <meta name="description">, <link rel="canonical">,
 * Open Graph / Twitter metadata, JSON-LD structured data, single <h1>, and
 * full visible content — while client-side History API routing provides
 * seamless cinematic transitions with zero page reload.
 */
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../src/data/site.js';
import {
  esc,
  renderHomeMain,
  renderProjectsMain,
  renderCaseStudyMain,
  renderAboutMain,
  renderContactMain,
  render404Document,
} from '../src/pages/templates.js';

const distDir = path.resolve(process.cwd(), 'dist');
const shell = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Discover hashed Archivo 800 woff2 font files for zero-CLS preloading
const assetFiles = fs.readdirSync(path.join(distDir, 'assets'));
const preloadFontLinks = assetFiles
  .filter((f) => /^archivo-latin(?:-ext)?-800-normal-.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`)
  .join('\n    ');

function buildPageHtml({
  routePath,
  title,
  description,
  isHome,
  navKey,
  mainHtml,
  jsonLd,
  themeBg,
  themeInk,
  preloadImage = null,
}) {
  const canonical = `${SITE.url}${routePath}`;
  let html = shell;

  // Inject font + hero image preloads to eliminate font-swap CLS & cut mobile LCP
  const preloads = [
    preloadFontLinks,
    preloadImage ? `<link rel="preload" as="image" href="${esc(preloadImage)}" fetchpriority="high" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');
  if (preloads) {
    html = html.replace('</head>', `    ${preloads}\n  </head>`);
  }

  // Replace title, description, canonical, OG & Twitter tags
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+name="theme-color"[\s\S]*?\/>/,
    `<meta name="theme-color" content="${esc(themeBg)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${esc(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${esc(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`
  );

  // Body & html classes + initial theme style
  if (isHome) {
    html = html.replace('<html lang="tr">', `<html lang="tr" style="--bg:${themeBg};--ink:${themeInk}">`);
    html = html.replace('<body class="is-home">', '<body class="is-home">');
  } else {
    html = html.replace('<html lang="tr">', `<html lang="tr" class="is-page" style="--bg:${themeBg};--ink:${themeInk}">`);
    html = html.replace('<body class="is-home">', '<body class="is-page">');
    // Completely remove #loader & inline scramble script on inner pages so loaderMs is null and LCP is instant
    html = html.replace(
      /<!-- Deterministik scramble[\s\S]*?<\/script>/,
      ''
    );
    // Swap header <h1> to <a> so inner page hero <h1> is the sole <h1>
    html = html.replace(
      /<div id="brand-title-wrap">[\s\S]*?<\/div>/,
      `<div id="brand-title-wrap"><a id="name" class="brand-link" href="/">${esc(SITE.name)}</a></div>`
    );
    // Enable back button on inner routes
    const backHref = routePath.startsWith('/projects/') && routePath !== '/projects/' ? '/projects/' : '/';
    const backLabel = backHref === '/projects/' ? 'Projelere dön' : 'Ana sayfaya dön';
    html = html.replace(
      '<a id="back" class="back-btn" href="/" aria-label="Ana sayfaya dön" hidden inert>',
      `<a id="back" class="back-btn" href="${backHref}" aria-label="${backLabel}">`
    );
  }

  // Update active class & aria-current="page" on active nav item
  html = html.replace(/\sclass="active"\saria-current="page"/g, '');
  html = html.replace(
    new RegExp(`(data-section="${navKey}")`),
    `$1 class="active" aria-current="page"`
  );

  // Inject pre-rendered semantic <main> content
  html = html.replace(
    '<main id="main-content" tabindex="-1"></main>',
    `<main id="main-content" tabindex="-1">${mainHtml}</main>`
  );

  return html;
}

function writeRoute(relDir, html) {
  const dir = path.join(distDir, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

// 1) Home (/)
fs.writeFileSync(
  path.join(distDir, 'index.html'),
  buildPageHtml({
    routePath: '/',
    title: SITE.seo.home.title,
    description: SITE.seo.home.description,
    isHome: true,
    navKey: 'home',
    mainHtml: renderHomeMain(),
    themeBg: '#f1f1ee',
    themeInk: '#111111',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.displayName,
      url: `${SITE.url}/`,
      description: SITE.seo.home.description,
    },
  }),
  'utf8'
);

// 2) Projects (/projects/)
writeRoute(
  'projects',
  buildPageHtml({
    routePath: '/projects/',
    title: SITE.seo.projects.title,
    description: SITE.seo.projects.description,
    isHome: false,
    navKey: 'projects',
    mainHtml: renderProjectsMain(),
    themeBg: '#1433bd',
    themeInk: '#ffffff',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: SITE.seo.projects.title,
      url: `${SITE.url}/projects/`,
      description: SITE.seo.projects.description,
    },
  })
);

// 3) Case Studies (/projects/<slug>/)
for (const p of SITE.projects) {
  writeRoute(
    path.join('projects', p.slug),
    buildPageHtml({
      routePath: `/projects/${p.slug}/`,
      title: `${p.title} | ${SITE.displayName}`,
      description: p.seoDescription,
      isHome: false,
      navKey: 'projects',
      mainHtml: renderCaseStudyMain(p),
      themeBg: p.color,
      themeInk: p.ink,
      preloadImage: p.imageSm,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: p.title,
        description: p.seoDescription,
        datePublished: p.year,
        creator: { '@type': 'Person', name: SITE.displayName },
        url: `${SITE.url}/projects/${p.slug}/`,
      },
    })
  );
}

// 4) About (/about/)
writeRoute(
  'about',
  buildPageHtml({
    routePath: '/about/',
    title: SITE.seo.about.title,
    description: SITE.seo.about.description,
    isHome: false,
    navKey: 'about',
    mainHtml: renderAboutMain(),
    themeBg: '#0d225c',
    themeInk: '#ffffff',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: SITE.seo.about.title,
      url: `${SITE.url}/about/`,
      description: SITE.seo.about.description,
    },
  })
);

// 5) Contact (/contact/)
writeRoute(
  'contact',
  buildPageHtml({
    routePath: '/contact/',
    title: SITE.seo.contact.title,
    description: SITE.seo.contact.description,
    isHome: false,
    navKey: 'contact',
    mainHtml: renderContactMain(),
    themeBg: '#f2f2ec',
    themeInk: '#1435b8',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: SITE.seo.contact.title,
      url: `${SITE.url}/contact/`,
      description: SITE.seo.contact.description,
    },
  })
);

// 6) Designed 404 (/404.html)
fs.writeFileSync(path.join(distDir, '404.html'), render404Document(), 'utf8');

console.log('Pre-rendered routes: /, /projects/, /projects/* (5), /about/, /contact/, /404.html');
