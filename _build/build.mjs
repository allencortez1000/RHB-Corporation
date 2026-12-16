// Builds the whole website into ../site:
//     npm run build        (the same as: node _build/build.mjs)
//
//  1. Reads every picture's real width and height into src/data/img-sizes.json.
//  2. Builds the browser code with Vite (React, hydrated on each page) into site/assets/js.
//  3. Builds a server copy of the same React components, and renders every page in PAGES to static HTML.
//  4. Writes sitemap.xml and robots.txt, warns about long or repeated titles and descriptions,
//     and writes KULANG.md (local only) with every placeholder, and everything the site is still waiting for.
//
// The result is plain HTML, CSS and JavaScript: site/ is the whole website, and the host needs no build command.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'site');
const SSR_OUT = join(ROOT, '_build', '.ssr');

/* ---------- 1. picture sizes ---------- */
// Read from the file itself, so width and height are never guessed and the page does not jump while pictures load.
function dims(file) {
  const b = readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3FFF, b.readUInt16LE(28) & 0x3FFF];
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3FFF), 1 + ((n >> 14) & 0x3FFF)]; }
  }
  let i = 2;
  while (i < b.length - 9) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xFF) { i++; continue; }
    if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`Cannot read the size of ${file}`);
}
const IMG = join(ROOT, 'public', 'assets', 'img');
const sizes = Object.fromEntries(readdirSync(IMG).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort().map(f => [f, dims(join(IMG, f))]));
writeFileSync(join(ROOT, 'src', 'data', 'img-sizes.json'), JSON.stringify(sizes, null, 1) + '\n');

/* ---------- 2 and 3. browser code, then the server renderer ---------- */
const shared = { root: ROOT, base: './', configFile: false, logLevel: 'warn', plugins: [react()] };
await build({
  ...shared,
  publicDir: 'public',
  build: {
    outDir: OUT, emptyOutDir: true, manifest: true, target: 'es2020',
    rollupOptions: {
      input: join(ROOT, 'src', 'entry-client.jsx'),
      output: {
        entryFileNames: 'assets/js/[name]-[hash].js',
        chunkFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/js/[name]-[hash][extname]',
      },
    },
  },
});
await build({
  ...shared,
  publicDir: false,
  build: { ssr: join(ROOT, 'src', 'entry-server.jsx'), outDir: SSR_OUT, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } } },
});
// Imported by its plain address: the page chunks import shared code back from this same file,
// and a query string here would load it twice, with two copies of the page context.
const ssr = await import(pathToFileURL(join(SSR_OUT, 'entry-server.mjs')).href);
const { PAGES, SITE_URL, TODAY, documentHtml, render, F, PROJECTS, UPCOMING, STATUS, ASK, MODELS } = ssr;

// What each page links: the hashed entry script, the chunks to preload, and the stylesheet with a fingerprint.
const manifestFile = join(OUT, '.vite', 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
rmSync(join(OUT, '.vite'), { recursive: true, force: true });
const entry = Object.values(manifest).find(c => c.isEntry);
const chunkFiles = (key, seen = new Set()) => {
  const c = manifest[key];
  if (!c || seen.has(key)) return [];
  seen.add(key);
  return [c.file, ...(c.imports || []).flatMap(k => chunkFiles(k, seen))];
};
const entryKey = Object.keys(manifest).find(k => manifest[k] === entry);
const entryDeps = chunkFiles(entryKey).slice(1);
const cssVer = createHash('sha1').update(readFileSync(join(OUT, 'assets', 'css', 'site.css'))).digest('hex').slice(0, 8);
const share = sizes['share-rabino.jpg'];

/* ---------- write the pages ---------- */
const write = (p, text) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text, 'utf8'); };
const kulang = [];
for (const p of PAGES) {
  const { html, kulang: found } = await render(p);
  found.forEach(k => kulang.push({ page: p.path, ...k }));
  const pageChunks = chunkFiles(p.module).filter(f => f !== entry.file);
  write(p.path, documentHtml(p, html, {
    css: `assets/css/site.css?v=${cssVer}`,
    js: entry.file,
    preload: [...new Set([...entryDeps, ...pageChunks])],
    share,
  }));
}
rmSync(SSR_OUT, { recursive: true, force: true });

/* ---------- 3b. what the chat knows ---------- */
// The chat (netlify/functions/chat/) answers from what the website says, and nothing else: the facts in src/data,
// then the words of every page's <main>, as plain text. Written again by every build, so the chat stays in step with
// the site. Pages with nothing to tell (the 404, the thank-you page) are left out.
const pageText = html => (html.match(/<main\b[\s\S]*?<\/main>/)?.[0] || '')
  .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/g, ' ')
  .replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g, (_, alt) => (alt ? ` [picture: ${alt}] ` : ' '))
  .replace(/<(br|\/p|\/h[1-6]|\/li|\/dt|\/dd|\/tr|\/figcaption|\/blockquote|\/div|\/section)\b[^>]*>/gi, '\n')
  .replace(/<\/(td|th)>/gi, ' | ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#x27;|&#39;|&rsquo;/g, '’').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
  .filter((l, i, a) => l !== a[i - 1])
  .join('\n');
const facts = [
  `Company: ${F.name}. ${F.tagline} Office: ${F.street}, ${F.town}, ${F.province} ${F.zip}. Phone: ${F.phone} (${F.phoneTo}). Email: ${F.email}. Office hours: ${F.hours}. Facebook: ${F.fb}. Messenger: ${F.messenger}. Visit form: /contact/#visit.`,
  `Approved words for what the website does not give: ${Object.values(ASK).join('; ')}.`,
  'Projects (subdivisions):',
  ...PROJECTS.map(x => `- ${x.name}: ${x.where}. Status: ${STATUS[x.status]}. DHSUD License to Sell no. ${[].concat(x.dhsud?.lts || []).join(' and ') || 'not posted'}, Certificate of Registration no. ${x.dhsud?.cr || 'not posted'}. House models offered: ${x.models ? 'the six house models' : 'none'}. Page: /projects/${x.slug}/`),
  'Upcoming projects (announced for 2027; each page shows its site development plan; no lot details, prices or DHSUD numbers posted yet):',
  ...UPCOMING.map(x => `- ${x.name}: ${x.where}. Status: ${STATUS[x.status]}. House models: ${x.models ? 'the six house models will be offered' : 'none yet'}. Page: /projects/${x.slug}/`),
  'House models (smallest first):',
  ...MODELS.map(m => `- ${m.name}${m.isNew ? ' (newly launched)' : ''}: ${m.floor} sqm floor area, ${m.plans.length === 3 ? 'two storeys and a roof deck' : m.plans.length === 2 ? 'two storeys' : 'single storey'}, ${m.bedrooms} bedrooms, ${m.baths} toilet and bath. Includes: ${m.rooms.join(', ')}. ${m.intro} Page: /house-models/${m.slug}/${m.walk ? ` Virtual walkthrough: /house-models/${m.slug}/walkthrough/` : ''}`),
].join('\n');
const pagesText = [];
for (const p of PAGES) {
  if (p.is404 || /thank-you/.test(p.path)) continue;
  const t = pageText(readFileSync(join(OUT, p.path), 'utf8'));
  if (t) pagesText.push(`=== PAGE /${p.path.replace(/index\.html$/, '')} (${p.title}) ===\n${t}`);
}
const knowledge = `FACTS\n${facts}\n\nTHE PAGES, WORD FOR WORD\n\n${pagesText.join('\n\n')}`;
const chatDir = join(ROOT, 'netlify', 'functions', 'chat');
mkdirSync(chatDir, { recursive: true });
writeFileSync(join(chatDir, 'knowledge.mjs'), `// Written by \`npm run build\` (_build/build.mjs) from the built pages. Do not edit: change the site, then build.\nexport const PHONE = ${JSON.stringify(F.phone)};\nexport default ${JSON.stringify(knowledge)};\n`, 'utf8');
console.log(`chat knowledge: ${pagesText.length} pages, ${Math.round(knowledge.length / 1000)}k characters`);

/* ---------- 4. sitemap, robots, checks, KULANG.md ---------- */
const clean = p => `${SITE_URL}/${p.replace(/index\.html$/, '')}`;
const indexable = PAGES.filter(p => !p.noindex);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(p => `  <url><loc>${clean(p.path)}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

const seen = new Map();
for (const p of PAGES) {
  if (p.title.length > 65) console.warn(`LONG title (${p.title.length}): ${p.path}`);
  if (p.desc.length > 165) console.warn(`LONG description (${p.desc.length}): ${p.path}`);
  for (const t of [p.title, p.desc]) {
    if (seen.has(t)) console.warn(`DUPLICATE on ${p.path} and ${seen.get(t)}: ${t}`);
    seen.set(t, p.path);
  }
}

// Every placeholder (<K>, shown on the page) and everything waited for (<Pending>, not shown), each grouped, then the
// hand-written notes from _build/kulang-notes.md. Stays on the working computer.
const groupOf = list => {
  const g = new Map();
  for (const k of list) {
    if (!g.has(k.what)) g.set(k.what, new Set());
    g.get(k.what).add(k.page);
  }
  return g;
};
const groups = groupOf(kulang.filter(k => k.shown));
const waiting = groupOf(kulang.filter(k => !k.shown));
const pretty = p => '/' + p.replace(/index\.html$/, '');
const where = pages => (pages.size > 8
  ? `footer ng bawat page, at ${[...pages].filter(p => /^(about|contact)\//.test(p)).map(pretty).join(', ')}`
  : [...pages].map(pretty).join(', '));
const notesFile = join(ROOT, '_build', 'kulang-notes.md');
const notes = existsSync(notesFile) ? readFileSync(notesFile, 'utf8') : '';
writeFileSync(join(ROOT, 'KULANG.md'), `# KULANG

Ginawa ng \`npm run build\`. Huwag i-edit dito: palitan ang \`<K what="…" />\` o \`<Pending what="…">\` sa \`src/\`, tapos i-build ulit.

## A. Mga placeholder na nakikita sa site (${groups.size})

${groups.size ? `| # | Kulang | Nasaan |
|---|---|---|
${[...groups].map(([what, pages], i) => `| ${i + 1} | ${what} | ${where(pages)} |`).join('\n')}` : 'Wala. Walang \`[KULANG: …]\` na makikita ng bisita.'}

## A.2 Hinihintay pa, hindi nakikita sa site (${waiting.size})

Wala ito sa page, o may pangungusap na walang ipinapangako (gaya ng "Not posted yet"). Kapag dumating, ilagay sa \`src/data/\` at alisin ang \`<Pending>\`.

| # | Hinihintay | Page |
|---|---|---|
${[...waiting].map(([what, pages], i) => `| ${i + 1} | ${what} | ${where(pages)} |`).join('\n')}

${notes}`, 'utf8');

console.log(`wrote ${PAGES.length} pages, sitemap.xml (${indexable.length} URLs), robots.txt, KULANG.md (${groups.size} placeholders shown, ${waiting.size} things waited for)`);
