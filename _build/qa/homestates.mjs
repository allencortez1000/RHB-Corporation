import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const url = BASE + 'index.html';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
// The height is read again at every step: the pinned building story on Home adds its scroll length a moment after the page loads.
const walk = async (page, h) => { for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight); y += Math.round(h * 0.6)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); } };
// 1. normal motion: what moves, and do the counters land on the right numbers
let page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.goto(url); await page.evaluate(() => document.fonts.ready); await walk(page, 900); await page.waitForTimeout(1400);
console.log('normal: ' + JSON.stringify(await page.evaluate(() => ({
  counters: [...document.querySelectorAll('.count')].map(e => e.textContent + (e.textContent === e.nextElementSibling.textContent ? '' : ' (WRONG, want ' + e.nextElementSibling.textContent + ')')).join(' '),
  ticker: getComputedStyle(document.querySelector('.ticker__track')).animationName,
  scrollLinked: [...document.querySelectorAll('.bg__layer, .pband__img, .pband__img img')].map(e => getComputedStyle(e).animationName).join(','),
  unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e => !e.classList.contains('is-in')).length,
  timedLoops: document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity && !(a.timeline && a.timeline.constructor.name !== 'DocumentTimeline')).length }))) + (errs.length ? ' ERRORS ' + errs.join('; ') : ''));
// 2. reduced motion: nothing moves, everything is there
page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage();
await page.goto(url); await page.evaluate(() => document.fonts.ready); await walk(page, 900); await page.waitForTimeout(600);
console.log('reduced motion: ' + JSON.stringify(await page.evaluate(() => ({
  counters: [...document.querySelectorAll('.count')].map(e => e.textContent).join(' '),
  ticker: getComputedStyle(document.querySelector('.ticker__track')).animationName,
  scrollLinked: [...new Set([...document.querySelectorAll('.bg__layer, .pband__img, .pband__img img')].map(e => getComputedStyle(e).animationName))].join(','),
  running: document.getAnimations().filter(a => a.playState === 'running').length,
  hidden: [...document.querySelectorAll('[data-reveal]')].filter(e => getComputedStyle(e).opacity === '0').length,
  stepBars: [...document.querySelectorAll('.step')].map(e => getComputedStyle(e, '::before').transform).join('|') }))));
await page.evaluate(() => scrollTo(0, document.querySelector('.ticker').getBoundingClientRect().top + scrollY - 200)); await page.waitForTimeout(300);
await page.screenshot({ path: 'out/hs-reduced.png' });
// 3. JavaScript off
page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
await page.goto(url); await page.waitForTimeout(2500);   // the hero's entrance is CSS, so it plays without JavaScript too
console.log('no JavaScript: ' + JSON.stringify(await page.evaluate(() => ({
  counters: [...document.querySelectorAll('.count')].map(e => e.textContent).join(' '),
  invisible: [...document.querySelectorAll('main *, footer *')].filter(e => e.children.length === 0 && e.textContent.trim() && !e.closest('.sr-only, [aria-hidden="true"]') && (getComputedStyle(e).opacity === '0' || getComputedStyle(e).visibility === 'hidden')).filter(e => !e.closest('.story__panel:not([data-ch="intro"])')).length,
  // the building story's panels 2 to 6 stay hidden when still: they repeat sections further down the page
  heroTeasersHidden: [...document.querySelectorAll('.story__panel:not([data-ch="intro"])')].filter(e => getComputedStyle(e).visibility === 'hidden').length }))));
await browser.close();
