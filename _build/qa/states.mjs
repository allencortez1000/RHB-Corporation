import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const url = p => BASE + p;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const log = [];
async function ctx(w, h, opts = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 768, isMobile: w < 768, ...opts });
  const page = await c.newPage();
  page.on('pageerror', e => log.push('PAGEERROR ' + e));
  page.on('console', m => { if (m.type() === 'error') log.push('CONSOLE ' + m.text()); });
  return page;
}
// 1. tablet 768 and wide 1920
let p = await ctx(768, 1024); await p.goto(url('index.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: 'out/st-768-top.png' });
await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(700); await p.screenshot({ path: 'out/st-768-mid.png' });
p = await ctx(1920, 1080); await p.goto(url('index.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: 'out/st-1920-top.png' });
p = await ctx(2560, 1440); await p.goto(url('index.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: 'out/st-2560-top.png' });
// short laptop
p = await ctx(1280, 720); await p.goto(url('index.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: 'out/st-1280x720-top.png' });

// 2. dropdown: hover, then keyboard
p = await ctx(1440, 900); await p.goto(url('index.html')); await p.waitForTimeout(300);
await p.hover('.dd .nav__link'); await p.waitForTimeout(700);
await p.screenshot({ path: 'out/st-dd-hover.png', clip: { x: 500, y: 0, width: 940, height: 420 } });
await p.mouse.move(100, 600); await p.waitForTimeout(500);
await p.focus('.dd__btn'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
const open1 = await p.getAttribute('.dd__btn', 'aria-expanded');
await p.keyboard.press('Tab'); const firstDd = await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 30));
await p.keyboard.press('Escape'); await p.waitForTimeout(400);
const open2 = await p.getAttribute('.dd__btn', 'aria-expanded');
const focusAfterEsc = await p.evaluate(() => document.activeElement.className);
const ddVisible = await p.evaluate(() => getComputedStyle(document.querySelector('.dd__panel')).visibility);
log.push(`dropdown: enter->expanded=${open1}, tab->"${firstDd}", esc->expanded=${open2}, focus=${focusAfterEsc}, visibility=${ddVisible}`);

// 3. tab order + focus ring on first elements
await p.goto(url('index.html')); await p.keyboard.press('Tab');
const skip = await p.evaluate(() => document.activeElement.textContent.trim());
await p.screenshot({ path: 'out/st-skip.png', clip: { x: 0, y: 0, width: 700, height: 140 } });
const order = [skip];
for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim().slice(0, 28))); }
log.push('tab order: ' + order.join(' | '));
await p.screenshot({ path: 'out/st-focus.png', clip: { x: 0, y: 0, width: 1440, height: 640 } });

// 4. drawer on a phone
p = await ctx(390, 844); await p.goto(url('index.html')); await p.waitForTimeout(300);
await p.click('.menu-btn'); await p.waitForTimeout(700);
await p.screenshot({ path: 'out/st-drawer.png' });
const locked = await p.evaluate(() => document.documentElement.classList.contains('drawer-open'));
await p.keyboard.press('Escape'); await p.waitForTimeout(600);
const closed = await p.evaluate(() => !document.querySelector('.drawer').classList.contains('is-open') && document.activeElement.className);
log.push(`drawer: locked=${locked}, after esc closed+focus=${closed}`);

// 5. reduced motion, desktop
p = await ctx(1440, 900, { reducedMotion: 'reduce' }); await p.goto(url('index.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
const rm = await p.evaluate(() => ({ heroPhoto: getComputedStyle(document.querySelector('.facade__img')).animationName, heroWords: [...document.querySelectorAll('.facade__h .w>span')].map(e => getComputedStyle(e).animationName).filter(n => n !== 'none').length, heroH: document.querySelector('.facade').offsetHeight, running: document.getAnimations().filter(a => a.playState === 'running').length, hidden: [...document.querySelectorAll('[data-reveal]')].filter(e => getComputedStyle(e).opacity === '0').length }));
log.push('reduced motion: ' + JSON.stringify(rm));
await p.screenshot({ path: 'out/st-reduced.png', fullPage: true, clip: { x: 0, y: 0, width: 1440, height: 1800 } });

// 6. JavaScript off
p = await ctx(1440, 900, { javaScriptEnabled: false }); await p.goto(url('index.html')); await p.waitForTimeout(600);
await p.screenshot({ path: 'out/st-nojs-1.png', fullPage: true, clip: { x: 0, y: 0, width: 1440, height: 1500 } });
await p.screenshot({ path: 'out/st-nojs-2.png', fullPage: true, clip: { x: 0, y: 3000, width: 1440, height: 1500 } });
p = await ctx(390, 844, { javaScriptEnabled: false }); await p.goto(url('house-models/index.html')); await p.waitForTimeout(600);
await p.screenshot({ path: 'out/st-nojs-m.png', fullPage: true, clip: { x: 0, y: 0, width: 390, height: 2000 } });
console.log(log.join('\n'));
await browser.close();
