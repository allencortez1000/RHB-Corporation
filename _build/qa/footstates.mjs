import { chromium } from 'playwright-core';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const url = BASE + 'index.html';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
// reduced motion: nothing moves, the headline is plain text, everything is visible
let page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage();
await page.goto(url); await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(700);
console.log('reduced motion: ' + JSON.stringify(await page.evaluate(() => ({
  wordSpans: document.querySelectorAll('.foot-cta__h .w').length,
  bgAnimation: getComputedStyle(document.querySelector('.foot-cta .bg__layer')).animationName,
  hiddenInFooter: [...document.querySelectorAll('.site-footer [data-reveal]')].filter(e => getComputedStyle(e).opacity === '0').length,
  running: document.getAnimations().filter(a => a.playState === 'running').length }))));
// JavaScript off: the footer still shows all of its content and the form can still be sent
page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
await page.goto(url); await page.waitForTimeout(500);
const f = page.locator('.site-footer');
console.log('no JavaScript: title visible=' + await page.locator('.foot-cta__h').isVisible() + ', form visible=' + await page.locator('.foot-cta form').isVisible() + ', form action=' + await page.locator('.foot-cta form').getAttribute('action'));
await f.screenshot({ path: 'out/fe-nojs.png' });
// keyboard: tab into the footer form and show the focus ring on the dark panel
page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(url); await page.locator('.foot-cta form').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
await page.focus('.foot-cta__reach a[href^="tel:"]'); const order = [];
for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => { const a = document.activeElement; return a.id || a.name || a.textContent.trim().slice(0, 22); })); }
console.log('tab order from the phone number: ' + order.join(' > '));
await page.focus('#foot-mobile'); await page.locator('.foot-cta__panel').screenshot({ path: 'out/fe-focus.png' });
await browser.close();
