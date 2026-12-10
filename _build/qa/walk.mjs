// node walk.mjs <slug> <width>x<height> [touch] [dpr=N] [nomotion]
// The walkthrough of one house model, as a visitor would use it: the top, a third and nearly two thirds of the way
// down (scrolled), the fourth room button, the end halfway up, and the end. For each, a picture in out/walk/ and a
// line: the scroll, the frame on the canvas, the room marked as current, where the picture is, the canvas's size.
// Then the pictures downloaded, by set, and any errors. touch makes it a phone (touch, mobile layout); dpr its pixel
// density. Remove out/ afterwards.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';

const [slug, size, ...flags] = process.argv.slice(2);
if (!slug || !size) { console.log('usage: node walk.mjs <slug> <width>x<height> [touch] [dpr=N] [nomotion]'); process.exit(1); }
const [w, h] = size.split('x').map(Number);
const touch = flags.includes('touch');
const dpr = Number((flags.find(f => f.startsWith('dpr=')) || 'dpr=1').slice(4));
const out = 'out/walk';
const tag = `${slug}-${size}${touch ? '-touch' : ''}${flags.includes('nomotion') ? '-still' : ''}`;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
const page = await ctx.newPage();
const errors = [];
let bytes = 0;
const sets = {};
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => errors.push('FAILED ' + r.url()));
page.on('response', async r => {
  const m = r.url().match(/\/walk\/[^/]+\/(\w)\/\d+\.webp/);
  if (!m) return;
  sets[m[1]] = (sets[m[1]] || 0) + 1;
  const b = await r.body().catch(() => null);
  if (b) bytes += b.length;
});
await page.goto(`${BASE}house-models/${slug}/walkthrough/index.html${flags.includes('nomotion') ? '?nomotion' : ''}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);

const info = () => page.evaluate(() => {
  const s = document.querySelector('.walk__stage'), cur = document.querySelector('.walk__room[aria-current]');
  const v = document.querySelector('.walk__view').getBoundingClientRect(), c = document.querySelector('.walk__canvas');
  return `scroll ${Math.round(scrollY)} of ${document.documentElement.scrollHeight - innerHeight}, frame ${s.dataset.frame}, `
    + `room ${cur && cur.textContent}, picture ${Math.round(v.width)}x${Math.round(v.height)} at ${Math.round(v.x)},${Math.round(v.y)}, `
    + `canvas ${c.width}x${c.height}${document.querySelector('.walk[data-end]') ? ', end' : ''}`;
});
const shot = async name => { await page.screenshot({ path: `${out}/${tag}-${name}.png` }); console.log(name.padEnd(10), await info()); };

const span = await page.evaluate(() => document.querySelector('.walk__track').offsetHeight - 2 * document.querySelector('.walk__stage').offsetHeight);
const screen = await page.evaluate(() => document.querySelector('.walk__stage').offsetHeight);
await shot('top');
for (const p of [0.33, 0.62]) {
  await page.evaluate(y => scrollTo(0, y), Math.round(span * p));
  await page.waitForTimeout(1600);
  await shot(`at-${Math.round(p * 100)}`);
}
await (await page.$$('.walk__room'))[3].click();
await page.waitForTimeout(1600);
await shot('room-4');
await page.evaluate(y => scrollTo(0, y), span + Math.round(screen * 0.6));
await page.waitForTimeout(1200);
await shot('end-half');
await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(1200);
await shot('end');
console.log(`pictures: ${Object.entries(sets).map(([k, n]) => `${n} of set ${k}`).join(', ') || 'none'}, ${Math.round(bytes / 1024)} KB`);
console.log('errors:', errors.length ? '\n' + errors.join('\n') : 'none');
await browser.close();
