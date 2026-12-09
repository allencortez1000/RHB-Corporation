// node foot.mjs <page> <width>x<height> <outPrefix>
// Walks to the footer the way a visitor would, then saves: <prefix>-view.png (the screen as the footer arrives)
// and <prefix>-full.png (the whole footer).
import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const [p, size, prefix] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + p, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const top = await page.evaluate(() => Math.round(document.querySelector('.site-footer').getBoundingClientRect().top + scrollY));
for (let y = 0; y < top; y += Math.round(h * 0.7)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(90); }
await page.evaluate(v => scrollTo(0, v), top - Math.round(h * 0.12));
await page.waitForTimeout(1600);
await page.addStyleTag({ content: '.site-header,.actionbar{visibility:hidden !important}' });
await page.screenshot({ path: `${prefix}-view.png` });
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = top; y < total; y += Math.round(h * 0.6)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150); }
await page.waitForTimeout(900);
const box = await page.evaluate(() => { const f = document.querySelector('.site-footer').getBoundingClientRect(); return { y: f.top + scrollY, h: f.height, sw: document.documentElement.scrollWidth, vw: innerWidth }; });
await page.screenshot({ path: `${prefix}-full.png`, fullPage: true, clip: { x: 0, y: box.y - 60, width: w, height: box.h + 60 } });
const info = await page.evaluate(() => ({
  title: document.querySelector('.foot-cta__h') && document.querySelector('.foot-cta__h').getAttribute('aria-label'),
  words: document.querySelectorAll('.foot-cta__h .w').length,
  hidden: [...document.querySelectorAll('.site-footer [data-reveal]')].filter(e => !e.classList.contains('is-in')).length,
  bgAnimated: !!document.querySelector('.foot-cta .bg__layer') && getComputedStyle(document.querySelector('.foot-cta .bg__layer')).animationName,
}));
console.log(JSON.stringify({ p, size, footerH: Math.round(box.h), overflow: box.sw > box.vw, ...info, errors }));
await browser.close();
