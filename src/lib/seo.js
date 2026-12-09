// Structured data and the <head> of every page. See docs/seo.md.
import { F, SITE_URL } from '../data/facts.js';
import { canonical, relPath } from './links.jsx';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// One JSON-LD block per page, holding a graph. The company facts here are written out by hand:
// change them here too when they change on the pages.
export function schema(p) {
  const org = {
    '@type': ['Organization', 'LocalBusiness'], '@id': `${SITE_URL}/#org`,
    name: F.name, url: `${SITE_URL}/`,
    logo: `${SITE_URL}/assets/img/logo-rabino.png`, image: `${SITE_URL}/assets/img/share-rabino.jpg`,
    slogan: F.tagline,
    description: 'Property developer in Bataan, Philippines, with subdivisions in Bagac and Orion and the Joyce house model.',
    foundingDate: '2014',
    numberOfEmployees: { '@type': 'QuantitativeValue', value: 120 },
    telephone: F.tel, email: F.email,
    address: { '@type': 'PostalAddress', streetAddress: F.street, addressLocality: F.town, addressRegion: F.province, postalCode: F.zip, addressCountry: 'PH' },
    areaServed: ['Bagac, Bataan', 'Orion, Bataan', 'Bataan'].map(name => ({ '@type': 'Place', name })),
    sameAs: [F.fb],
  };
  const graph = [org];
  if (p.path === 'index.html') graph.push({ '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: F.name, url: `${SITE_URL}/`, inLanguage: 'en-PH', publisher: { '@id': org['@id'] } });
  if (p.crumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', ''], ...p.crumbs].map(([name, slug], i) => ({
        '@type': 'ListItem', position: i + 1, name, item: canonical(slug ? `${slug}/index.html` : 'index.html'),
      })),
    });
  }
  if (p.schema) graph.push(...p.schema);
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// Runs before anything is drawn: marks <html> with js (not when opened from disk, where modules cannot load),
// with nomotion for ?nomotion, and with intro-on when the logo entrance should play once in this visit.
const HEAD_SCRIPT = "<script>(function(d){var c=d.documentElement,q=location.search;if(location.protocol==='file:')return;c.classList.add('js');if(/[?&]nomotion(=|&|$)/.test(q)){c.classList.add('nomotion');return}try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches,s=sessionStorage.getItem('rhb-intro');if(!r&&(!s||/[?&]intro(=|&|$)/.test(q)))c.classList.add('intro-on')}catch(e){}})(document)</script>";
// The 404 page can be shown at any address: over the web it reads its links from the site's root.
const BASE_SCRIPT = "<script>if(location.protocol!=='file:'){var b=document.createElement('base');b.href='/';document.head.appendChild(b)}</script>";

// The whole document around the rendered app. a = { css, js, preload[], share: [w, h] }.
export function documentHtml(p, app, a) {
  const r = to => relPath(p.path, to);
  const url = canonical(p.path);
  const share = p.share || 'share-rabino.jpg';
  const slug = p.path === 'index.html' ? 'home' : p.path.replace(/\/?index\.html$|\.html$/, '').replace(/\//g, '-');
  return `<!DOCTYPE html>
<html lang="en-PH">
<head>
<meta charset="utf-8">
${p.is404 ? `${BASE_SCRIPT}\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-image-preview:large">\n<link rel="canonical" href="${url}">`}
${HEAD_SCRIPT}
<link rel="preload" href="${r('assets/fonts/schibstedgrotesk-800-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r('assets/fonts/hankengrotesk-400-latin.woff2')}" as="font" type="font/woff2" crossorigin>
${(p.fonts || []).map(f => `<link rel="preload" href="${r('assets/fonts/' + f)}" as="font" type="font/woff2" crossorigin>\n`).join('')}<link rel="stylesheet" href="${r(a.css)}">
<link rel="icon" type="image/png" sizes="32x32" href="${r('assets/img/favicon-32.png')}">
<link rel="apple-touch-icon" href="${r('assets/img/favicon-180.png')}">
<meta name="theme-color" content="#123D2B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(F.name)}">
<meta property="og:locale" content="en_PH">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/assets/img/${share}">
<meta property="og:image:width" content="${a.share[0]}">
<meta property="og:image:height" content="${a.share[1]}">
<meta property="og:image:alt" content="${esc(`${F.name}: ${F.tagline}`)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${schema(p)}</script>
${a.preload.map(f => `<link rel="modulepreload" crossorigin href="${r(f)}">`).join('\n')}
<script type="module" crossorigin src="${r(a.js)}"></script>
</head>
<body class="page--${slug}" data-page="${p.path}">
<div id="app">${app}</div>
</body>
</html>
`;
}
