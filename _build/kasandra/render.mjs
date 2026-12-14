// Renders the Kasandra story's frames from its floor plan (scene.js) into public/kasandra-scroll/.
// See docs/kasandra-story.md.
//
//   node _build/kasandra/render.mjs                         every frame, desktop and phone, as WebP
//   node _build/kasandra/render.mjs desktop                 only the desktop frames
//   node _build/kasandra/render.mjs desktop 0,120,239 out   only these frames, as PNG, into the folder out/
//   node _build/kasandra/render.mjs desktop sheet out.png   a contact sheet of the whole story, with the place of each
//                                                        chapter's panel marked, to check the framing
//
// The frame counts, sizes and chapter ranges come from public/kasandra-scroll/manifest.json. Chrome must be installed
// (Playwright drives it).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'public/kasandra-scroll');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8'));
const QUALITY = { desktop: 0.8, mobile: 0.78 };   // WebP quality
const QUALITY_FLOOR = 0.44;                        // the least a frame is stepped down to, to fit under LIMIT
const LIMIT = { desktop: 110000, mobile: 60000 }; // bytes: larger frames stutter on a slow connection (the last chapter, all
                                                   // grass and leaves, is stepped down in quality to fit)

const [layoutArg = 'both', framesArg, outArg] = process.argv.slice(2);
// where each chapter's panel stands, in frame pixels [left, top, right, bottom], as on a 1440 by 900 screen and a
// 390 by 844 one
const PANELS = {
  desktop: [[60, 560, 760, 880], [60, 40, 660, 470], [60, 40, 660, 470], [60, 40, 660, 470], [60, 40, 660, 470], [400, 760, 1200, 880]],
  mobile: [[40, 30, 680, 520], [40, 30, 680, 560], [40, 30, 680, 560], [40, 30, 680, 560], [40, 30, 680, 560], [40, 1000, 680, 1230]],
};
const layouts = layoutArg === 'both' ? ['desktop', 'mobile'] : [layoutArg];

// a small static server for the scene page, three.js and the font; only files inside the project
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[page error]', e.message));
await page.goto(`http://127.0.0.1:${port}/_build/kasandra/index.html`);
await page.evaluate(() => window.ready);

for (const layout of layouts) {
  const seq = MANIFEST.sequences[layout];
  const starts = seq.chapters.map(c => c.range[0]);
  await page.setViewportSize({ width: seq.width, height: seq.height });
  await page.evaluate(([l, w, h, s]) => window.setup(l, w, h, s), [layout, seq.width, seq.height, starts]);
  const n = seq.frameCount;
  if (framesArg === 'sheet') {
    const times = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.2, 4.5, 4.8, 5.1, 5.5, 6.0];
    const url = await page.evaluate(([t, c, s, b]) => window.sheet(t, c, s, b), [times, layout === 'desktop' ? 4 : 10, layout === 'desktop' ? 0.3 : 0.22, PANELS[layout]]);
    const file = path.resolve(outArg || `sheet-${layout}.png`);
    fs.writeFileSync(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    console.log('sheet ->', file);
    continue;
  }
  const list = framesArg ? framesArg.split(',').map(Number) : [...Array(n).keys()];
  const png = Boolean(outArg);
  const dir = png ? path.resolve(outArg) : path.join(OUT, layout);
  fs.mkdirSync(dir, { recursive: true });
  let total = 0, big = 0, largest = 0;
  const t0 = Date.now();
  for (const i of list) {
    const { url, s } = await page.evaluate(([i, n, type, q]) => window.frame(i, n, type, q), [i, n, png ? 'image/png' : 'image/webp', QUALITY[layout]]);
    let buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    // the last chapter, all grass and leaves, comes out large: step the quality down until the frame fits, to a floor
    for (let q = QUALITY[layout] - 0.06; !png && buf.length > LIMIT[layout] && q >= QUALITY_FLOOR - 1e-6; q -= 0.06) {
      const u = await page.evaluate(([t, q]) => window.encode(t, q), ['image/webp', q]);
      buf = Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
    }
    const name = png ? `${layout}-${String(i).padStart(4, '0')}.png` : `${String(i).padStart(seq.indexPad, '0')}.webp`;
    fs.writeFileSync(path.join(dir, name), buf);
    total += buf.length; largest = Math.max(largest, buf.length);
    if (!png && buf.length > LIMIT[layout]) big++;
    if (png || i % 60 === 0) console.log(`${layout} ${i}/${n - 1}  story ${s}  ${(buf.length / 1024).toFixed(1)} KB`);
  }
  console.log(`${layout}: ${list.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s, ${(total / 1048576).toFixed(2)} MB, largest ${(largest / 1024).toFixed(1)} KB${png ? '' : `, ${big} over ${LIMIT[layout] / 1000} KB`}`);
  // the still version: the last frame
  if (!png && list.includes(n - 1)) fs.copyFileSync(path.join(dir, `${String(n - 1).padStart(seq.indexPad, '0')}.webp`), path.join(OUT, `poster-${layout}-end.webp`));
}
await browser.close();
server.close();
