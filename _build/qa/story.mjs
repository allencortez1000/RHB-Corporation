// node story.mjs [sizes…]       e.g. node story.mjs 1440x900 390x844      (default: the six test sizes)
// Checks the building story on Home (right after the hero) in the real page and takes a picture of the hero and of
// every chapter at each size, into out/story/. Needs `npm run preview` running. For each size it reports:
//   - how many frames loaded before any scrolling (none should: the hero's picture has the network to itself)
//   - for each chapter: the frame shown against the frame the scroll position asks for, which panel shows,
//     links and buttons that can take focus inside hidden panels (must be 0), and the header
//   - the panel's words against what is painted behind them (the frame, with the words' glow): the lowest
//     contrast, and every piece under the WCAG AA limit (3:1 from 24 px or 18.66 px bold, 4.5:1 below)
//   - at the last chapter: how far the panel reaches into the building (the front view and its sign)
// Then: a tablet turned from portrait to landscape, reduced motion, Save-Data, no JavaScript, the keyboard, the hero's
// "From plan to building" link and the ↓ links.
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const URL_ = BASE + 'index.html';
const MANIFEST = JSON.parse(readFileSync(new URL('../../public/rabino-scroll/manifest.json', import.meta.url), 'utf8'));
const OUT = 'out/story';
mkdirSync(OUT, { recursive: true });
const sizes = (process.argv.slice(2).length ? process.argv.slice(2) : ['1920x1080', '1440x900', '1280x720', '768x1024', '390x844', '360x740'])
  .map(s => s.split('x').map(Number));
// Where the finished building stands in the last frame, in frame pixels: [left, top, right, bottom].
// The sign and the LED screen are inside it.
const BUILDING = { desktop: [128, 130, 1460, 600], mobile: [0, 370, 720, 735] };

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const log = (...a) => console.log(...a);
const isDesktop = (w, h) => w >= 768 && w / h > 0.8;

async function open(w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 768, isMobile: w < 768, ...opts.ctx });
  // skip the logo entrance, which plays once per visit
  await ctx.addInitScript(() => { try { sessionStorage.setItem('rhb-intro', '1'); } catch {} performance.setResourceTimingBufferSize(5000); });
  if (opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL_ + (opts.query || ''), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errors };
}
const frames = page => page.evaluate(() => {
  const e = performance.getEntriesByType('resource').filter(r => /rabino-scroll\/(desktop|mobile)\//.test(r.name));
  return { n: e.length, kb: Math.round(e.reduce((s, r) => s + r.transferSize, 0) / 1024), seq: [...new Set(e.map(r => r.name.match(/rabino-scroll\/(\w+)\//)[1]))].join('+') };
});
const pinInfo = page => page.evaluate(() => {
  const stage = document.querySelector('.story__stage'), sp = stage.parentElement;
  const spacer = sp.classList.contains('pin-spacer') ? sp : null;
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'));
  const top = (spacer || stage).getBoundingClientRect().top + scrollY;
  return { pinned: !!spacer, start: top - navH, len: spacer ? spacer.offsetHeight - stage.offsetHeight : 0, stageH: stage.offsetHeight, stageW: stage.offsetWidth };
});
// waits for the scrub to settle and the panel's entrance (up to about 1.5 s) to finish
async function goTo(page, pin, p) { await page.evaluate(y => scrollTo(0, y), Math.round(pin.start + p * pin.len)); await page.waitForTimeout(2200); }
const state = page => page.evaluate(() => {
  const stage = document.querySelector('.story__stage');
  const panels = [...document.querySelectorAll('.story__panel')];
  const shown = panels.filter(el => getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.02);
  const focusableHidden = panels.filter(el => el.inert || getComputedStyle(el).visibility === 'hidden')
    .flatMap(el => [...el.querySelectorAll('a[href], button')]).filter(a => !a.closest('[inert]') && getComputedStyle(a).visibility !== 'hidden').length;
  const hd = document.querySelector('.site-header');
  return {
    frame: +stage.dataset.frame,
    shown: shown.map(el => el.dataset.ch + (+getComputedStyle(el).opacity < 1 ? '~' + (+getComputedStyle(el).opacity).toFixed(2) : '')),
    rects: Object.fromEntries(shown.map(el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [el.dataset.ch, [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].map(Math.round)]; })),
    focusableHidden,
    headerShown: hd.getBoundingClientRect().bottom > 0,
    hint: getComputedStyle(document.querySelector('.story__hint')).visibility,
    rail: [...document.querySelectorAll('.story__rail li')].findIndex(li => li.classList.contains('is-on')),
    counts: [...document.querySelectorAll('[data-count]')].map(e => e.textContent).join(' '),
  };
});
// The words of the panels on screen against what is painted behind them: every piece of text, the screen captured
// with the text made transparent (its glow stays, it is part of the background), the hardest pixel under each piece.
let reader;
async function contrast(page) {
  const rects = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('.story__panel.is-on, .story:not(.is-live) .story__panel[data-ch="intro"]')) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const e = t.parentElement;
        if (!t.textContent.trim() || e.closest('.sr-only, .btn:not(.btn--ghost)')) continue;
        const cs = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(t);
        for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2) out.push({ x: b.left, y: b.top, w: b.width, h: b.height, color: cs.color, size: parseFloat(cs.fontSize), weight: +cs.fontWeight, text: t.textContent.trim().slice(0, 24) });
      }
    }
    return out;
  });
  if (!rects.length) return 'contrast: no panel on screen';
  // a <style> put in by hand: addStyleTag waits for a load event that never comes with JavaScript off
  await page.evaluate(() => { const st = document.createElement('style'); st.id = 'qa-hide'; st.textContent = '.story__panel *{color:transparent !important;text-decoration-color:transparent !important;-webkit-text-stroke-color:transparent !important}'; document.head.append(st); });
  await page.waitForTimeout(100);
  const b64 = (await page.screenshot()).toString('base64');
  await page.evaluate(() => document.getElementById('qa-hide').remove());
  if (!reader) { reader = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage(); await reader.setContent('<canvas id="c"></canvas>'); }
  const res = await reader.evaluate(async ({ b64, rects }) => {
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
  }, { b64, rects });
  if (!res.length) return 'contrast: no panel on screen';
  const low = [...res].sort((a, b) => a.ratio - b.ratio)[0];
  const fails = res.filter(r => r.ratio < r.need);
  return `contrast lowest ${low.ratio}:1 "${low.text}" (${low.size}px, needs ${low.need})` + (fails.length ? ` FAIL ${fails.length}: ` + fails.map(f => `"${f.text}" ${f.ratio}<${f.need}`).join(', ') : ' all AA');
}

// the building's box in stage pixels, for a cover-fit frame of fw x fh drawn into a stage of sw x sh
function buildingBox(layout, sw, sh) {
  const seq = MANIFEST.sequences[layout], fw = seq.width, fh = seq.height, s = Math.max(sw / fw, sh / fh);
  const ox = (sw - fw * s) / 2, oy = (sh - fh * s) / 2, [l, t, r, b] = BUILDING[layout];
  return [ox + l * s, oy + t * s, ox + r * s, oy + b * s].map(Math.round);
}
const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

for (const [w, h] of sizes) {
  const layout = isDesktop(w, h) ? 'desktop' : 'mobile';
  const seq = MANIFEST.sequences[layout];
  const { ctx, page, errors } = await open(w, h);
  await page.waitForTimeout(2500);   // the hero's entrance
  await page.screenshot({ path: `${OUT}/${w}x${h}-0-hero.png` });
  const before = await frames(page);
  const pin = await pinInfo(page);
  log(`\n== ${w}x${h} (${layout}) pinned=${pin.pinned} pin=${pin.len}px (${(pin.len / pin.stageH * 100).toFixed(0)}% of the stage) stage=${pin.stageW}x${pin.stageH}`);
  log(`   before scrolling: ${before.n} frames${before.n ? ' (' + before.seq + ', ' + before.kb + ' KB)' : ''}`);
  // start scrolling, so the rest load, and wait until all are in
  await page.mouse.wheel(0, 40);
  await page.waitForFunction(n => performance.getEntriesByType('resource').filter(r => /rabino-scroll\/(desktop|mobile)\//.test(r.name)).length >= n, seq.frameCount, { timeout: 60000 }).catch(() => {});
  const all = await frames(page);
  log(`   after scrolling: ${all.n} frames, ${all.kb} KB`);
  for (const [k, c] of seq.chapters.entries()) {
    // the last chapter just before the pin lets go, the others at the middle of their range
    const p = k === 0 ? 0 : k === seq.chapters.length - 1 ? 0.97 : (c.range[0] + c.range[1]) / 2;
    await goTo(page, pin, p);
    const s = await state(page);
    const want = Math.round(seq.scrub.start + p * (seq.scrub.end - seq.scrub.start));
    const name = `${OUT}/${w}x${h}-${k + 1}-${c.id}.png`;
    await page.screenshot({ path: name });
    let extra = '';
    if (k === seq.chapters.length - 1 && s.rects[c.id]) {
      const bb = buildingBox(layout, pin.stageW, pin.stageH), pr = s.rects[c.id];
      extra = ` building=${bb} panel=${pr} panel-in-building=${Math.max(0, pr[3] > bb[3] ? bb[3] - pr[1] : pr[3] - pr[1])}px tall`;
    }
    log(`   ${k + 1} ${c.id.padEnd(11)} p=${p.toFixed(3)} frame ${s.frame} (want ${want}) shown=[${s.shown}] rail=${s.rail} hint=${s.hint} header=${s.headerShown ? 'shown' : 'HIDDEN'} focusable-in-hidden=${s.focusableHidden}${c.id === 'numbers' ? ' counts=' + s.counts : ''}${extra}`);
    log(`     ${await contrast(page)}`);
  }
  // after the pin: the ticker follows straight on
  await page.evaluate(y => scrollTo(0, y), Math.round(pin.start + pin.len + 200));
  await page.waitForTimeout(600);
  const after = await page.evaluate(() => { const s = document.querySelector('.story__stage').getBoundingClientRect(), t = document.querySelector('.ticker').getBoundingClientRect(); return { gap: Math.round(t.top - s.bottom), pinClass: document.documentElement.classList.contains('story-pin') }; });
  log(`   after the pin: ticker ${after.gap}px below the stage, story-pin=${after.pinClass}${errors.length ? '  ERRORS ' + errors.join(' | ') : ''}`);
  await ctx.close();
}

// A tablet turned from portrait to landscape part-way through: the sequence swaps and the story keeps its place.
{
  const { ctx, page, errors } = await open(768, 1024);
  await page.waitForTimeout(4500);
  let pin = await pinInfo(page);
  await page.mouse.wheel(0, 40);
  await goTo(page, pin, 0.5);
  const a = await state(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(2500);
  pin = await pinInfo(page);
  const y = await page.evaluate(() => scrollY);
  const b = await state(page);
  const seqs = await frames(page);
  const p = (y - pin.start) / pin.len, d = MANIFEST.sequences.desktop;
  log(`\n== rotate 768x1024 -> 1024x768: before frame ${a.frame} (phone), after frame ${b.frame} (want ${Math.round(d.scrub.start + p * (d.scrub.end - d.scrub.start))}, progress ${p.toFixed(3)}), shown=[${b.shown}], loaded ${seqs.seq}${errors.length ? ' ERRORS ' + errors.join(' | ') : ''}`);
  await page.screenshot({ path: `${OUT}/rotate-1024x768.png` });
  await ctx.close();
}

// Still versions: the last frame as a picture and the first panel only, no pin, no frames.
for (const [label, opts] of [
  ['reduced motion', { ctx: { reducedMotion: 'reduce' } }],
  ['?nomotion', { query: '?nomotion' }],
  ['Save-Data', { init: () => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }) }],
  ['no JavaScript', { ctx: { javaScriptEnabled: false } }],
]) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page, errors } = await open(w, h, opts);
    // the story is under the hero: bring it on screen
    await page.evaluate(() => document.getElementById('build').scrollIntoView());
    await page.waitForTimeout(1500);
    const s = await page.evaluate(() => {
      const img = document.querySelector('.story__poster img');
      return {
        poster: getComputedStyle(document.querySelector('.story__poster')).display !== 'none' && img.complete && img.naturalWidth > 0 ? (img.currentSrc || img.src).split('/').pop() : 'none',
        pinned: !!document.querySelector('.pin-spacer'),
        panels: [...document.querySelectorAll('.story__panel')].filter(el => getComputedStyle(el).visibility !== 'hidden').map(el => el.dataset.ch).join(','),
        frames: performance.getEntriesByType('resource').filter(r => /rabino-scroll\/(desktop|mobile)\//.test(r.name)).length,
        h1: document.querySelector('h1') ? getComputedStyle(document.querySelector('h1')).visibility : 'none',
      };
    });
    log(`== ${label} ${w}x${h}: poster=${s.poster} pinned=${s.pinned} panels=${s.panels} frames=${s.frames} h1=${s.h1}${errors.length ? ' ERRORS ' + errors.join(' | ') : ''}`);
    log(`     ${await contrast(page)}`);
    await page.screenshot({ path: `${OUT}/still-${label.replace(/\W+/g, '')}-${w}x${h}.png` });
    await ctx.close();
  }
}

// Keyboard: from the hero's last link, Tab passes the story (its first panel has no links; nothing hidden takes focus).
{
  const { ctx, page } = await open(1440, 900);
  await page.waitForTimeout(3000);
  await page.focus('.facade__next');
  await page.keyboard.press('Tab');
  const next = await page.evaluate(() => { const a = document.activeElement; return (a.closest('.story') ? 'INSIDE THE STORY: ' : '') + a.tagName + ' ' + (a.textContent || '').trim().slice(0, 40); });
  log(`\n== keyboard: Tab after "From plan to building" goes to: ${next}`);
  // the hero's link lands where the story pins, right under the header
  await page.click('.facade__next');
  await page.waitForTimeout(1500);
  const land = await page.evaluate(() => ({ top: Math.round(document.getElementById('build').getBoundingClientRect().top), header: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) }));
  log(`== "From plan to building" -> #build: its top is ${land.top}px from the top of the window (the header is ${land.header}px)`);
  // the ↓ links: Our story, Explore communities, Book a site visit
  const pin = await pinInfo(page);
  await page.mouse.wheel(0, 40);
  for (const [ch, sel, target] of [['since2014', '.go--down', 'story'], ['communities', '.go--down', 'communities'], ['visit', '.btn--down', 'book']]) {
    const c = MANIFEST.sequences.desktop.chapters.find(x => x.id === ch);
    await goTo(page, pin, ch === 'visit' ? 0.97 : (c.range[0] + c.range[1]) / 2);
    await page.click(`.story__panel[data-ch="${ch}"] ${sel}`);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(id => ({ top: Math.round(document.getElementById(id).getBoundingClientRect().top), focus: document.activeElement.id }), target);
    log(`== link in ${ch} -> #${target}: its top is ${r.top}px from the top of the window, focus on #${r.focus}`);
  }
  await ctx.close();
}
await browser.close();
