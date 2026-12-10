// Makes the floor plans shown on the house model pages, from the developer's plan sheets.
//     node _build/make-plans.mjs            all of them
//     node _build/make-plans.mjs joyce      one model
//
// The sheets are the architect's PDFs in client-photos/model-houses/floor-plans/ (not published). Each was first
// turned into a picture 7000 px wide with Windows' own PDF renderer:
//     powershell -File _build/pdf-to-png.ps1 -Pdf "<sheet>.pdf" -OutDir <folder> -Name <slug>-sheet.png -Width 7000
// This script cuts each floor out of its sheet (PLANS below: x, y, width, height in the 7000 px picture), leaving out
// the grid bubbles, the roof plan, the title block and its names and licence numbers. It draws the lines in the
// site's ink green on white, a little darker than the sheet so thin lines survive the smaller size, and writes
// public/assets/img/plan-<slug>-<floor>.webp (up to 1400 px wide) and plan-<slug>-<floor>-800.webp.
// Every floor of one model is cut to the same size, so the floors show at the same scale side by side.
// It runs the pictures through Chrome (playwright-core, as the QA scripts do).
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHEETS = join(ROOT, 'client-photos', 'model-houses', 'floor-plans');
const OUT = join(ROOT, 'public', 'assets', 'img');

// [model, floor, x, y] for each floor; SIZE[model] = [width, height] of its floors
const SIZE = { melvin: [1670, 2130], joyce: [1900, 1965], kasandra: [1801, 1945], karla: [1790, 2300], athena: [1400, 2090], hera: [1319, 2070] };
const PLANS = [
  ['melvin', 'ground', 600, 1300],
  ['joyce', 'ground', 552, 1230], ['joyce', 'second', 2648, 1150],
  ['kasandra', 'ground', 495, 1240], ['kasandra', 'second', 2594, 1245],
  ['karla', 'ground', 570, 1160], ['karla', 'second', 2735, 1160],
  ['athena', 'ground', 515, 1150], ['athena', 'second', 2080, 1150], ['athena', 'roofdeck', 3640, 1150],
  ['hera', 'ground', 501, 1145], ['hera', 'second', 2060, 1145], ['hera', 'roofdeck', 3634, 1145],
];
const INK = [0x10, 0x24, 0x1B];   // --ink in site.css
const WIDTHS = [[1400, ''], [800, '-800']];
const QUALITY = 0.9;

const only = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
const sheets = {};
for (const [slug, floor, x, y] of PLANS.filter(p => !only || p[0] === only)) {
  sheets[slug] ??= 'data:image/png;base64,' + readFileSync(join(SHEETS, `${slug}-sheet.png`)).toString('base64');
  const [w, h] = SIZE[slug];
  for (const [most, suffix] of WIDTHS) {
    const out = await page.evaluate(async ({ src, x, y, w, h, most, ink, q }) => {
      const im = new Image();
      im.src = src;
      await new Promise((ok, no) => { im.onload = ok; im.onerror = no; });
      const W = Math.min(most, w), H = Math.round(h * W / w);
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, x, y, w, h, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const lum = (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]) / 255;
        const t = Math.min(1, Math.pow(1 - lum, 0.8) * 1.3);   // how much ink: thin grey lines darkened
        p[i] = 255 + (ink[0] - 255) * t; p[i + 1] = 255 + (ink[1] - 255) * t; p[i + 2] = 255 + (ink[2] - 255) * t; p[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
      return { url: c.toDataURL('image/webp', q), W, H };
    }, { src: sheets[slug], x, y, w, h, most, ink: INK, q: QUALITY });
    const file = `plan-${slug}-${floor}${suffix}.webp`;
    const buf = Buffer.from(out.url.split(',')[1], 'base64');
    if (buf.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`Chrome did not write a WebP for ${file}`);
    writeFileSync(join(OUT, file), buf);
    console.log(`${file}  ${out.W} x ${out.H}  ${Math.round(buf.length / 1024)} KB`);
  }
}
await browser.close();
