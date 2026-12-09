// Takes the floor plan's lettering and details out of the building story's frames, leaving the walls.
// The frames come from a render in which the plan carries room names, dimensions, furniture, stairs, door arcs,
// windows and parking lines; the site shows only the walls. See docs/build-story.md, "The plan, walls only".
//
//   node _build/clean-plan-frames.mjs <srcDir> <outDir> <flatUntil> <blendUntil> <quality> [names…|all]
//
// e.g. node _build/clean-plan-frames.mjs _backups/<date>/rabino-scroll/desktop out-desktop 88 97 0.82 all
//      node _build/clean-plan-frames.mjs _backups/<date>/rabino-scroll/mobile  out-mobile  55 62 0.82 all
//      node _build/clean-plan-frames.mjs _backups/<date>/rabino-scroll out-posters 0 0 0.82 poster-desktop-plan.webp poster-mobile-plan.webp
// Always start from the untouched frames: run on frames already cleaned, it changes nothing useful.
//
// How: walls are the near-black strokes (cores darker than SEED, in pieces of at least MIN_PX pixels with solid
// 2 x 2 blocks in them, so a 1 px line never counts) and their soft edges. Everything else becomes the background
// around it: the frame with thin light marks taken out (opening: the light halo the render draws round each line),
// then thin dark marks (closing), anything still too solid (the stairs, seen at a slant) lifted to the same closing
// done at a quarter of the size, and a 5 x 5 blur. Frames up to flatUntil are cleaned fully; after it, while the
// walls rise in 3D, the cleaning fades out, to none after blendUntil (those frames are left as they are).
// Runs in Chrome through playwright-core, which decodes and encodes the WebP; about 1.4 s a desktop frame.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const [src, out, flatUntil, blendUntil, q, ...list] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const files = list.length && list[0] !== 'all' ? list.map(n => isNaN(n) ? n : String(n).padStart(4, '0') + '.webp')
  : readdirSync(src).filter(f => /^\d{4}\.webp$/.test(f) && +f.slice(0, 4) <= +blendUntil);
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage();
let before = 0, after = 0;
for (const f of files) {
  const n = /^\d{4}/.test(f) ? +f.slice(0, 4) : 0;
  const w = n <= +flatUntil ? 1 : Math.max(0, 1 - (n - +flatUntil) / (+blendUntil - +flatUntil + 1));
  if (w <= 0) continue;
  const buf = readFileSync(`${src}/${f}`);
  const b64 = await p.evaluate(async ({ data, w, q }) => {
    const SEED = 58, EDGE = 28, MIN_PX = 30, MIN_SOLID = 8, GROW = 2;
    const im = new Image(); im.src = 'data:image/webp;base64,' + data; await im.decode();
    let W = im.naturalWidth, H = im.naturalHeight; const N = W * H, c = new OffscreenCanvas(W, H), g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    const id = g.getImageData(0, 0, W, H), d = id.data;
    const disk = r2 => { const R = Math.ceil(Math.sqrt(r2)), o = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= r2) o.push([x, y]); return o; };
    // one channel-wise max (up) or min (down) pass over a disk
    const pass = (from, off, up) => {
      const to = new Uint8ClampedArray(from.length);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let r = up ? 0 : 255, gg = r, bb = r;
        for (let k = 0; k < off.length; k++) {
          const xx = Math.min(W - 1, Math.max(0, x + off[k][0])), yy = Math.min(H - 1, Math.max(0, y + off[k][1])), i = (yy * W + xx) * 4;
          if (up) { if (from[i] > r) r = from[i]; if (from[i + 1] > gg) gg = from[i + 1]; if (from[i + 2] > bb) bb = from[i + 2]; }
          else { if (from[i] < r) r = from[i]; if (from[i + 1] < gg) gg = from[i + 1]; if (from[i + 2] < bb) bb = from[i + 2]; }
        }
        const o = (y * W + x) * 4; to[o] = r; to[o + 1] = gg; to[o + 2] = bb; to[o + 3] = 255;
      }
      return to;
    };
    const small = disk(2), big = disk(20);
    let bg = pass(pass(pass(pass(d, small, false), small, true), big, true), big, false);   // open, then close
    // then a 5 x 5 box blur, so no trace of a removed mark is left
    const blur = (from, horiz) => { const to = new Uint8ClampedArray(from.length);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, gg = 0, bb = 0;
        for (let k = -2; k <= 2; k++) { const xx = horiz ? Math.min(W - 1, Math.max(0, x + k)) : x, yy = horiz ? y : Math.min(H - 1, Math.max(0, y + k)), i = (yy * W + xx) * 4; r += from[i]; gg += from[i + 1]; bb += from[i + 2]; }
        const o = (y * W + x) * 4; to[o] = r / 5; to[o + 1] = gg / 5; to[o + 2] = bb / 5; to[o + 3] = 255; }
      return to; };
    // patches too solid for that (the stairs, seen at a slant) are lifted to a coarse background: the same closing
    // at a quarter of the size, reaching about 24 px
    { const F = 4, w4 = Math.ceil(W / F), h4 = Math.ceil(H / F), sm = new Uint8ClampedArray(w4 * h4 * 4);
      for (let y = 0; y < h4; y++) for (let x = 0; x < w4; x++) { let r = 0, gg = 0, bb = 0, n = 0;
        for (let yy = y * F; yy < Math.min(H, y * F + F); yy++) for (let xx = x * F; xx < Math.min(W, x * F + F); xx++) { const i = (yy * W + xx) * 4; r += bg[i]; gg += bg[i + 1]; bb += bg[i + 2]; n++; }
        const o = (y * w4 + x) * 4; sm[o] = r / n; sm[o + 1] = gg / n; sm[o + 2] = bb / n; sm[o + 3] = 255; }
      const W0 = W, H0 = H; W = w4; H = h4;
      const coarseDisk = disk(36), C = pass(pass(sm, coarseDisk, true), coarseDisk, false);
      W = W0; H = H0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const fx = Math.min(w4 - 1, Math.max(0, (x + .5) / F - .5)), fy = Math.min(h4 - 1, Math.max(0, (y + .5) / F - .5));
        const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(w4 - 1, x0 + 1), y1 = Math.min(h4 - 1, y0 + 1), ax = fx - x0, ay = fy - y0, i = (y * W + x) * 4;
        for (let k = 0; k < 3; k++) {
          const v = (C[(y0 * w4 + x0) * 4 + k] * (1 - ax) + C[(y0 * w4 + x1) * 4 + k] * ax) * (1 - ay) + (C[(y1 * w4 + x0) * 4 + k] * (1 - ax) + C[(y1 * w4 + x1) * 4 + k] * ax) * ay;
          if (bg[i + k] < v - 6) bg[i + k] = v - 6;
        }
      } }
    bg = blur(blur(bg, true), false);
    const L = new Float32Array(N), LB = new Float32Array(N);
    for (let i = 0; i < N; i++) { L[i] = .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]; LB[i] = .2126 * bg[i * 4] + .7152 * bg[i * 4 + 1] + .0722 * bg[i * 4 + 2]; }
    // wall cores: near-black pixels, joined into pieces; small pieces are specks of lettering, dropped
    const seed = new Uint8Array(N), lab = new Int32Array(N), keep = new Uint8Array(N);
    for (let i = 0; i < N; i++) seed[i] = L[i] < SEED ? 1 : 0;
    const stack = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      if (!seed[i] || lab[i]) continue;
      let sp = 0, size = 0, solid = 0; stack[sp++] = i; lab[i] = 1; const members = [];
      while (sp) { const j = stack[--sp]; members.push(j); size++; const x = j % W, y = (j / W) | 0;
        if (x < W - 1 && y < H - 1 && seed[j + 1] && seed[j + W] && seed[j + W + 1]) solid++;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const k = yy * W + xx; if (seed[k] && !lab[k]) { lab[k] = 1; stack[sp++] = k; } } }
      if (size >= MIN_PX && solid >= MIN_SOLID) for (const j of members) keep[j] = 1;   // a 1 px line has no solid 2 x 2 block
    }
    // the walls: the kept cores, grown up to GROW px into pixels clearly darker than the background (the soft edges)
    let wall = keep;
    for (let s = 0; s < GROW; s++) {
      const nx = wall.slice();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (wall[i] || L[i] > LB[i] - EDGE) continue;
        if ((x > 0 && wall[i - 1]) || (x < W - 1 && wall[i + 1]) || (y > 0 && wall[i - W]) || (y < H - 1 && wall[i + W])) nx[i] = 1; }
      wall = nx;
    }
    for (let i = 0; i < N; i++) { if (wall[i]) continue; for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] + (bg[i * 4 + k] - d[i * 4 + k]) * w); }
    g.putImageData(id, 0, 0);
    const blob = await c.convertToBlob({ type: 'image/webp', quality: q });
    const bytes = new Uint8Array(await blob.arrayBuffer()); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }, { data: buf.toString('base64'), w, q: +q });
  const o = Buffer.from(b64, 'base64');
  writeFileSync(`${out}/${f}`, o);
  before += buf.length; after += o.length;
}
console.log(`${files.length} files, ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
await b.close();
