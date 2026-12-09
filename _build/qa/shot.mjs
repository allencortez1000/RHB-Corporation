// node shot.mjs <page path under site/> <width>x<height> <out.png> [scrollY|full] [reduce] [nojs]
import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';

const [page_, size, out, mode = '0', ...flags] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({
  viewport: { width: w, height: h }, deviceScaleFactor: 1,
  reducedMotion: flags.includes('reduce') ? 'reduce' : 'no-preference',
  javaScriptEnabled: !flags.includes('nojs'),
  hasTouch: w < 768, isMobile: w < 768,
});
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => errors.push('FAILED ' + r.url()));
await page.goto(BASE + page_, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
if (mode === 'full') {
  // walk the page so every reveal has fired, then return to the top
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.7)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(700);
  await page.screenshot({ path: out, fullPage: true });
} else {
  const y = Number(mode);
  if (y) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(900); }
  await page.screenshot({ path: out });
}
const info = await page.evaluate(() => ({
  scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
  height: document.documentElement.scrollHeight,
  h1: [...document.querySelectorAll('h1')].map(e => e.textContent.trim()),
}));
console.log(JSON.stringify({ page: page_, size, mode, ...info, errors }));
await browser.close();
