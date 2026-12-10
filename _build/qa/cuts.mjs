// node _build/qa/cuts.mjs <video.mp4> [step seconds = 0.1]
// Finds the hard cuts in a walkthrough video, so its rooms can be written as stops in src/data/models.js.
// It seeks a <video> in steps and takes a small screenshot at each (320 x 180), then compares each screenshot with the one
// before it: the mean change in light, 0 to 255. Inside one shot the camera glides, so the change stays small; at a cut
// the whole picture changes at once. Reading the video's pixels through a canvas would be simpler, but it crashed or
// stalled headless Chrome on the working computer, so the screenshots are decoded here instead (PNG, with zlib).
// Prints: the video's length, every step whose change is far above the typical one (a cut starts there), and the
// mean light at each second (a title or a logo fading in or out shows as a slow rise or fall).
// The video plays nowhere and nothing is written but out/cuts/page.html. Remove out/ afterwards.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';
import { chromium } from 'playwright-core';

const [video, stepArg = '0.1'] = process.argv.slice(2);
if (!video) { console.log('usage: node _build/qa/cuts.mjs <video.mp4> [step seconds = 0.1]'); process.exit(1); }
const STEP = +stepArg;

// Light (Rec. 709 luma) of every pixel of a non-interlaced 8-bit RGB or RGBA PNG, as Chrome writes them.
function light(buf) {
  let pos = 8, w = 0, h = 0, type = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), name = buf.toString('latin1', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (name === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || data[12]) throw new Error('unsupported PNG'); }
    else if (name === 'IDAT') idat.push(data);
    else if (name === 'IEND') break;
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0;
  if (!bpp) throw new Error('PNG colour type ' + type);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0, b = y ? px[row - stride + x] : 0, c = x >= bpp && y ? px[row - stride + x - bpp] : 0;
      let v = src[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[row + x] = v & 255;
    }
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = 0.2126 * px[i * bpp] + 0.7152 * px[i * bpp + 1] + 0.0722 * px[i * bpp + 2];
  return out;
}

// A page beside the output, so it may load the video from the disk.
mkdirSync('out/cuts', { recursive: true });
writeFileSync('out/cuts/page.html', '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><video id="v" muted playsinline preload="auto" style="display:block;width:100vw;height:100vh;object-fit:contain"></video></body>');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
await page.goto(pathToFileURL(resolve('out/cuts/page.html')).href);
const length = await page.evaluate(src => new Promise((ok, fail) => {
  const v = document.getElementById('v');
  v.onloadedmetadata = () => ok(v.duration);
  v.onerror = () => fail(new Error('the video does not play in Chrome: it must be MP4 (H.264) or WebM'));
  v.src = src;
}), pathToFileURL(resolve(video)).href);

const rows = []; // [seconds, change from the step before, mean light]
let before = null;
for (let t = 0; t < length - 0.02; t += STEP) {
  await page.evaluate(t => new Promise(ok => { const v = document.getElementById('v'); v.onseeked = () => ok(); v.currentTime = t; }), t);
  const now = light(await page.screenshot());
  let change = 0, sum = 0;
  for (let i = 0; i < now.length; i++) { sum += now[i]; if (before) change += Math.abs(now[i] - before[i]); }
  rows.push([+t.toFixed(2), before ? change / now.length : 0, sum / now.length]);
  before = now;
}
await browser.close();

const typical = [...rows.slice(1)].map(r => r[1]).sort((a, b) => a - b)[Math.floor((rows.length - 1) / 2)];
const limit = Math.max(8, typical * 6);
console.log(`length ${length.toFixed(2)} s, ${rows.length} steps of ${STEP} s; typical change ${typical.toFixed(2)}, a cut is above ${limit.toFixed(2)}`);
console.log('cuts (the new shot starts at about this second):');
for (const [t, c] of rows) if (c > limit) console.log(`  ${t.toFixed(2)} s   change ${c.toFixed(1)}`);
console.log('mean light at each second:');
console.log('  ' + rows.filter(r => Math.abs(r[0] - Math.round(r[0])) < STEP / 2).map(r => `${Math.round(r[0])}s ${r[2].toFixed(0)}`).join(', '));
