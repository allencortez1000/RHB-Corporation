// Cuts a house model's walkthrough video into the pictures its page draws as the visitor scrolls
// (src/pages/Walkthrough.jsx, src/lib/walk.js).
//     node _build/make-walk-frames.mjs melvin [<video>]
//
// The video is the developer's original, kept in client-photos/video/<slug>_walkthrough.mp4 (not published). Takes
// one frame every 1/fps seconds of it (walk.fps and walk.length in src/data/models.js), and writes each twice, as WebP:
//     public/assets/walk/<slug>/l/0000.webp …   1600 x 900, for wide screens
//     public/assets/walk/<slug>/s/0000.webp …   960 x 540, for phones
// Chrome plays the video in a page 1920 x 1080; each frame is a screenshot of it, made smaller in a canvas.
// (Reading a video straight into a canvas stops this Chrome without a screen, so the screenshot goes in between.)
// About a second and a half a frame (ten minutes for the Melvin's 400): run it in the background.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MODELS } from '../src/data/models.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SETS = [['l', 1600, 900, 0.7], ['s', 960, 540, 0.7]];   // folder, width, height, WebP quality

const slug = process.argv[2];
const m = MODELS.find(x => x.slug === slug);
if (!m || !m.walk) throw new Error(`No house model "${slug}" with a walkthrough in src/data/models.js`);
const video = process.argv[3] || join(ROOT, 'client-photos', 'video', `${slug}_walkthrough.mp4`);
const { fps, length } = m.walk;
const count = Math.round(length * fps);
const out = join(ROOT, 'public', 'assets', 'walk', slug);
for (const [dir] of SETS) mkdirSync(join(out, dir), { recursive: true });

const html = join(tmpdir(), `walk-frames-${slug}.html`);
writeFileSync(html, '<!doctype html><style>html,body{margin:0;background:#000}video{display:block;width:1920px;height:1080px}</style><video id="v" muted preload="auto"></video>');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(html).href);
await page.evaluate(src => new Promise((ok, no) => {
  const v = document.getElementById('v');
  v.onloadeddata = ok;
  v.onerror = () => no(new Error('The video did not load'));
  v.src = src;
}), pathToFileURL(video).href);

let bytes = 0;
const t0 = Date.now();
for (let k = 0; k < count; k++) {
  // a hair past the frame's time, so the frame shown is the one that starts there
  await page.evaluate(t => new Promise(ok => {
    const v = document.getElementById('v');
    const done = () => { clearTimeout(late); ok(); };
    const late = setTimeout(ok, 800);
    v.onseeked = () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(done) : done());
    v.currentTime = t;
  }), k / fps + 0.001);
  const png = await page.screenshot({ type: 'png' });
  const webps = await page.evaluate(async ({ data, sets }) => {
    const im = new Image();
    im.src = 'data:image/png;base64,' + data;
    await new Promise((ok, no) => { im.onload = ok; im.onerror = no; });
    return sets.map(([, w, h, q]) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, 0, 0, w, h);
      return c.toDataURL('image/webp', q).split(',')[1];
    });
  }, { data: png.toString('base64'), sets: SETS });
  SETS.forEach(([dir], i) => {
    const buf = Buffer.from(webps[i], 'base64');
    bytes += buf.length;
    writeFileSync(join(out, dir, `${String(k).padStart(4, '0')}.webp`), buf);
  });
  if (k % 40 === 0 || k === count - 1) console.log(`${k + 1} of ${count} frames, ${Math.round(bytes / 1048576)} MB, ${Math.round((Date.now() - t0) / 1000)} s`);
}
await browser.close();
