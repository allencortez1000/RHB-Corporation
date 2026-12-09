// Measures text contrast over a photograph: for every piece of text inside <selector>, the pixel of what is actually
// painted behind it that is hardest for that text (brightest for light text, darkest for dark text), against the text's colour.
// node contrast.mjs <page> <width>x<height> [selector=.site-footer]
import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const [p, size, sel = '.site-footer'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 })).newPage();
await page.goto(BASE + p + '?nomotion', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }));
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += Math.round(h * 0.7)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(70); }
await page.waitForTimeout(900);
const data = await page.evaluate(s => {
  const f = document.querySelector(s);
  const out = [];
  const walker = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const el = t.parentElement, cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || el.closest('.sr-only, input, select, option, .kulang, .btn, .tag, [aria-hidden="true"]')) continue;
    if (el.querySelector('.kulang') || (el.nextElementSibling && el.nextElementSibling.classList.contains('kulang'))) continue;
    const r = document.createRange(); r.selectNodeContents(t);
    // positions on the page, not on the screen
    for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2) out.push({ x: b.left, y: b.top + scrollY, w: b.width, h: b.height, color: cs.color, size: parseFloat(cs.fontSize), weight: +cs.fontWeight, text: t.textContent.trim().slice(0, 28) });
  }
  return out.sort((a, b) => a.y - b.y);
}, sel);
// paint the section with its text hidden, so only what is behind the text remains
await page.addStyleTag({ content: `${sel} *{color:transparent !important;-webkit-text-stroke-color:transparent !important;text-decoration-color:transparent !important;box-shadow:none !important} ${sel} .kulang{visibility:hidden !important} .site-header,.actionbar{visibility:hidden !important}` });
await page.waitForTimeout(200);
// Capture one screen at a time at the real window size. A full-page capture stretches the window to the page's
// height, which changes anything sized in vh (the Home hero) and moves everything below it.
const shots = [];
for (let i = 0; i < data.length;) {
  await page.evaluate(v => scrollTo(0, v), Math.max(0, data[i].y - 10));
  await page.waitForTimeout(150);
  const top = await page.evaluate(() => scrollY);
  const rects = [];
  while (i < data.length && data[i].y + data[i].h <= top + h) { rects.push({ ...data[i], y: data[i].y - top }); i++; }
  if (!rects.length) { i++; continue; }
  shots.push({ b64: (await page.screenshot()).toString('base64'), rects });
}
const reader = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
await reader.setContent('<canvas id="c"></canvas>');
const result = (await Promise.all(shots.map(one => reader.evaluate(async ({ b64, rects }) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const c = document.getElementById('c'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = (r, gg, b) => .2126 * lin(r) + .7152 * lin(gg) + .0722 * lin(b);
  return rects.map(r => {
    const x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y)), ww = Math.min(img.width - x, Math.ceil(r.w)), hh = Math.min(img.height - y, Math.ceil(r.h));
    if (ww < 1 || hh < 1) return null;
    const m = r.color.match(/[\d.]+/g).map(Number), tl = lum(m[0], m[1], m[2]);
    const d = g.getImageData(x, y, ww, hh).data; let worst = Infinity;
    for (let i = 0; i < d.length; i += 4) { const bl = lum(d[i], d[i + 1], d[i + 2]); worst = Math.min(worst, (Math.max(tl, bl) + .05) / (Math.min(tl, bl) + .05)); }
    const large = r.size >= 24 || (r.size >= 18.66 && r.weight >= 700);
    return { text: r.text, size: Math.round(r.size), ratio: +worst.toFixed(2), need: large ? 3 : 4.5 };
  }).filter(Boolean);
}, one)))).flat();
const fails = result.filter(r => r.ratio < r.need);
const worst = [...result].sort((a, b) => a.ratio - b.ratio).slice(0, 4);
console.log(`${p} ${size} ${sel}: ${result.length} pieces of text measured against what is painted behind them; below the limit: ${fails.length}`);
console.log('  lowest: ' + worst.map(r => `${r.ratio}:1 "${r.text}" (${r.size}px, needs ${r.need})`).join(' | '));
fails.slice(0, 6).forEach(r => console.log('  FAIL ' + JSON.stringify(r)));
await browser.close();
