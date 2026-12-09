// node sect.mjs <page> <width>x<height> <css selector> <out.png> [extraAbove]   walks to a section like a visitor, then saves it
import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const [p, size, sel, out, above = '120'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + p, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const box0 = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }, sel);
for (let y = 0; y < box0.y; y += Math.round(h * 0.6)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(110); }
await page.evaluate(v => scrollTo(0, v), Math.max(0, box0.y - Math.round(h * 0.25)));
await page.waitForTimeout(1500);
await page.addStyleTag({ content: '.site-header,.actionbar{visibility:hidden !important}' });
const box = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { y: r.top + scrollY, h: r.height, sw: document.documentElement.scrollWidth, vw: innerWidth }; }, sel);
await page.screenshot({ path: out, fullPage: true, clip: { x: 0, y: Math.max(0, box.y - +above), width: w, height: Math.min(box.h + +above * 2, 2600) } });
console.log(JSON.stringify({ p, size, sel, height: Math.round(box.h), overflow: box.sw > box.vw, errors }));
await browser.close();
