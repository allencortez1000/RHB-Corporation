// node tiles.mjs <page path> <width>x<height> <outPrefix> <tileHeight> [startY] [reduce] [nojs]
// Walks the page so reveals fire, then saves the whole page as tiles of <tileHeight>.
import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';

const [page_, size, prefix, tileH_, startY_ = '0', ...flags] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const tileH = Number(tileH_), startY = Number(startY_);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({
  viewport: { width: w, height: h }, deviceScaleFactor: 1,
  reducedMotion: flags.includes('reduce') ? 'reduce' : 'no-preference',
  javaScriptEnabled: !flags.includes('nojs'), hasTouch: w < 768, isMobile: w < 768,
});
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => errors.push('FAILED ' + r.url()));
await page.goto(BASE + page_, { waitUntil: 'load' });
if (!flags.includes('nojs')) await page.evaluate(() => document.fonts.ready);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
if (!flags.includes('nojs')) {
  for (let y = 0; y < total; y += Math.round(h * 0.6)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150); }
  await page.evaluate(() => scrollTo(0, 0));
}
await page.waitForTimeout(900);
let n = 0;
for (let y = startY; y < total; y += tileH) {
  n++;
  await page.screenshot({ path: `${prefix}-${n}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(tileH, total - y) } });
}
const overflow = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth, bad = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > vw + 1 || r.left < -1) && !el.closest('.drawer, .pband__pic, .bg, .actionbar, .sr-only, .skip, .dd')) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.round(r.left)}..${Math.round(r.right)}`);
  }
  return { scrollW: document.documentElement.scrollWidth, vw, bad: bad.slice(0, 8) };
});
console.log(JSON.stringify({ page: page_, size, total, tiles: n, ...overflow, errors }));
await browser.close();
