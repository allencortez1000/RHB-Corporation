// node viewer.mjs <page> <width>x<height> [touch] [dpr=N]
// The pictures that open on the screen (Viewer.jsx) on one page, such as house-models/joyce/, as a visitor would use
// them. For each set (each dialog.viewer on the page): open its first picture, then check the dialog is open, the page
// neither moved nor left, the focus is on the X, the page behind cannot scroll, the picture has loaded and is whole,
// inside the screen and clear of the buttons; go to the next picture with the arrow key, the next button and, with
// touch, a swipe; close it with Esc (the focus must come back to the picture), the X, and a click beside the picture,
// while a click on the picture leaves it open; without touch, open it with Enter and Tab to the arrows. A picture of
// each set, open, in out/viewer/. The intro is skipped, as for a visitor who has seen it. Then a click with Ctrl held
// (a new tab with the file, no viewer) and the page without scripts (the link shows the file). Remove out/ afterwards.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';

const [path, size, ...flags] = process.argv.slice(2);
if (!path || !size) { console.log('usage: node viewer.mjs <page, such as house-models/joyce/> <width>x<height> [touch] [dpr=N]'); process.exit(1); }
const [w, h] = size.split('x').map(Number);
const touch = flags.includes('touch');
const dpr = Number((flags.find(f => f.startsWith('dpr=')) || 'dpr=1').slice(4));
const out = 'out/viewer';
const tag = `${path.replace(/\/$/, '').replace(/\//g, '-') || 'home'}-${size}${touch ? '-touch' : ''}`;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
// a visitor who has seen the logo entrance in this visit: it would cover the page for its first seconds
await ctx.addInitScript(() => { try { sessionStorage.setItem('rhb-intro', '1'); } catch { /* it plays */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => errors.push('FAILED ' + r.url()));
await page.goto(BASE + path, { waitUntil: 'networkidle' });

let bad = 0;
const check = (ok, what) => { if (!ok) { bad++; console.log('  FAIL ' + what); } };
const state = () => page.evaluate(() => {
  const d = document.querySelector('dialog.viewer[open]');
  if (!d) return { open: 0, focus: document.activeElement?.className || document.activeElement?.tagName };
  const img = d.querySelector('.viewer__img');
  const r = img.getBoundingClientRect();
  const parts = [...d.querySelectorAll('.viewer__count, .viewer__x, .viewer__go, .viewer__cap > *')].map(e => e.getBoundingClientRect());
  return {
    open: document.querySelectorAll('dialog.viewer[open]').length,
    focus: document.activeElement?.className,
    overflow: getComputedStyle(document.documentElement).overflowY,
    count: d.querySelector('.viewer__count')?.textContent || '',
    cap: d.querySelector('.viewer__cap')?.textContent,
    file: img.currentSrc.split('/').pop(),
    loaded: img.complete && img.naturalWidth > 0,
    box: [r.left, r.top, r.width, r.height].map(Math.round),
    inside: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
    shape: Math.abs((r.width / r.height) / (img.naturalWidth / img.naturalHeight) - 1) < 0.01,
    clear: parts.every(b => !b.width || b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom),
    stage: (b => [b.left, b.top, b.right, b.bottom])(d.querySelector('.viewer__stage').getBoundingClientRect()),
  };
});
const settle = () => page.waitForTimeout(650);
const cdp = touch ? await ctx.newCDPSession(page) : null;
async function swipe(x0, y0, x1) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 8, y: y0 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const n = await page.locator('dialog.viewer').count();
console.log(`${path} at ${size}${touch ? ', touch' : ''}: ${n} sets`);
for (let k = 0; k < n; k++) {
  const dialog = page.locator('dialog.viewer').nth(k);
  const openers = dialog.locator('xpath=ancestor::section[1]').locator('a.zoom');
  const many = await openers.count();
  const first = openers.first();
  console.log(`set ${k + 1}, "${await dialog.getAttribute('aria-label')}": ${many} pictures, ${await dialog.locator('xpath=ancestor::section[1]').locator('.zoom__icon').count()} marks`);
  await first.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1300);   // the reveal
  // a plain click or tap on the middle of the picture, where a visitor would put it; never Playwright's own scrolling
  const fb = await first.boundingBox();
  const openIt = () => (touch ? page.touchscreen.tap(fb.x + fb.width / 2, fb.y + fb.height / 2) : page.mouse.click(fb.x + fb.width / 2, fb.y + fb.height / 2));
  const y0 = await page.evaluate(() => scrollY), url0 = page.url();

  await openIt();
  await page.waitForSelector('dialog.viewer[open]');
  await settle();
  let s = await state();
  console.log(`  open: ${s.file} ${s.loaded ? 'loaded' : 'NOT LOADED'}, box ${s.box.join(' ')} in ${w}x${h}, count "${s.count}", label "${s.cap}"`);
  check(s.open === 1, 'one dialog open');
  check(page.url() === url0, 'the page stayed');
  check(/viewer__x/.test(s.focus), `focus on the X (was ${s.focus})`);
  check(s.overflow === 'hidden', 'the page behind cannot scroll');
  check(s.loaded && s.inside && s.shape && s.clear, `the picture loaded, inside the screen, its own shape, clear of the buttons (${JSON.stringify({ loaded: s.loaded, inside: s.inside, shape: s.shape, clear: s.clear })})`);
  await page.screenshot({ path: `${out}/${tag}-${k + 1}.png` });
  if (!touch) {
    await page.mouse.move(w / 2, h / 2);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(300);
    check(await page.evaluate(() => scrollY) === y0, 'the wheel did not scroll the page behind');
  }

  if (many > 1) {
    const f1 = s.file;
    await page.keyboard.press('ArrowRight');
    await settle();
    s = await state();
    check(s.count === `2 of ${many}` && s.file !== f1 && s.loaded, `arrow key to the second (${s.count}, ${s.file})`);
    await dialog.locator('.viewer__go--next').click();
    await settle();
    s = await state();
    check(s.count === `${many > 2 ? 3 : 1} of ${many}`, `next button (${s.count})`);
    await dialog.locator('.viewer__go--prev').click();
    await settle();
    s = await state();
    check(s.count === `2 of ${many}`, `previous button (${s.count})`);
    check(/viewer__go--prev/.test(s.focus), 'focus stays on the button');
    if (touch) {
      const [l, t, r, b] = s.stage;
      await swipe(l + (r - l) * 0.8, (t + b) / 2, l + (r - l) * 0.2);
      await settle();
      s = await state();
      check(s.count === `${many > 2 ? 3 : 1} of ${many}`, `swipe to the next (${s.count})`);
    }
    console.log(`  next and back: ok, last "${s.count}" ${s.file}, label "${s.cap}"`);
  }

  // a click on the picture leaves it open
  const box = s.box;
  if (touch) await page.touchscreen.tap(box[0] + box[2] / 2, box[1] + box[3] / 2); else await page.mouse.click(box[0] + box[2] / 2, box[1] + box[3] / 2);
  await page.waitForTimeout(250);
  check((await state()).open === 1, 'a click on the picture leaves it open');

  // Esc closes, and the focus comes back to the picture on the page
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  s = await state();
  check(s.open === 0, 'Esc closes');
  check(touch || /zoom/.test(s.focus), `focus back on the picture (was ${s.focus})`);
  check(await page.evaluate(() => scrollY) === y0 && page.url() === url0, 'the page is where it was');

  // from the keyboard: Enter on the picture opens it, Tab goes round the buttons inside, Esc closes
  if (!touch) {
    await first.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    s = await state();
    check(s.open === 1 && /viewer__x/.test(s.focus), `Enter opens it, focus on the X (${s.open}, ${s.focus})`);
    await page.keyboard.press('Tab');
    s = await state();
    check(many > 1 ? /viewer__go--prev/.test(s.focus) : true, `Tab goes to the arrows (${s.focus})`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    check((await state()).open === 0, 'Esc closes it again');
  }

  // the X closes
  await openIt();
  await page.waitForSelector('dialog.viewer[open]');
  await settle();
  if (touch) await dialog.locator('.viewer__x').tap(); else await dialog.locator('.viewer__x').click();
  await page.waitForTimeout(250);
  check((await state()).open === 0, 'the X closes');

  // a click beside the picture closes: on the stage, left of the picture or under it, else on the top bar
  await openIt();
  await page.waitForSelector('dialog.viewer[open]');
  await settle();
  s = await state();
  const [sl, st, sr, sb] = s.stage, [il, it, iw, ih] = s.box;
  const spot = il - sl > 12 ? [sl + (il - sl) / 2, (st + sb) / 2] : sb - (it + ih) > 12 ? [(sl + sr) / 2, (it + ih + sb) / 2] : [w / 2, 10];
  if (touch) await page.touchscreen.tap(...spot); else await page.mouse.click(...spot);
  await page.waitForTimeout(250);
  check((await state()).open === 0, `a click beside the picture closes (at ${spot.map(Math.round).join(', ')})`);
}

// a click with Ctrl held is the browser's: a new tab with the file, and no viewer
if (n && !touch) {
  const first = page.locator('a.zoom').first();
  const [tab] = await Promise.all([ctx.waitForEvent('page'), first.click({ modifiers: ['Control'] })]);
  await tab.waitForLoadState();
  check(/\.(webp|jpg|png)$/.test(tab.url()), `Ctrl+click opens the file in a new tab (${tab.url()})`);
  check((await state()).open === 0, 'and no viewer');
  await tab.close();
  console.log('Ctrl+click: ' + tab.url().split('/').pop());
}

// without scripts the link shows the file
if (n) {
  const bare = await browser.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: false });
  const p2 = await bare.newPage();
  await p2.goto(BASE + path);
  await p2.locator('a.zoom').first().click();
  await p2.waitForURL(/\.(webp|jpg|png)$/);
  console.log('without scripts: ' + p2.url().split('/').pop());
  await bare.close();
}

console.log(errors.length ? 'errors:\n  ' + errors.join('\n  ') : 'errors: none');
console.log(bad ? `${bad} FAILED` : 'all passed');
await browser.close();
process.exit(bad || errors.length ? 1 : 0);
