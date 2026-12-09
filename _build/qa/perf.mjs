// node perf.mjs [label] [runs]
// Loads Home as a phone on a throttled connection (4x slower CPU, about 1.6 Mbps down with 150 ms round trips),
// the way a mobile Lighthouse run does, and prints the median of several fresh visits:
// LCP (and which element), CLS, long-task time after first paint, bytes transferred, and bytes of building frames.
// Run it before and after a change to the top of Home (the hero, the building story) to compare. Needs `npm run preview` running.
import { chromium } from 'playwright-core';
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const [label = 'run', runsArg = '3'] = process.argv.slice(2);
const runs = Number(runsArg);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
for (let r = 0; r < runs; r++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0, frameBytes = 0, frames = 0;
  cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
  const urls = new Map();
  cdp.on('Network.responseReceived', e => urls.set(e.requestId, e.response.url));
  cdp.on('Network.loadingFinished', e => { const u = urls.get(e.requestId) || ''; if (/rabino-scroll\/(desktop|mobile)\//.test(u)) { frameBytes += e.encodedDataLength; frames++; } });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, lcpEl: '', cls: 0, long: 0 };
    new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__perf.lcp = e.startTime; window.__perf.lcpEl = e.element ? (e.element.tagName + (e.element.className ? '.' + String(e.element.className).split(' ')[0] : '') + ' ' + (e.element.textContent || e.url || '').trim().slice(0, 40)) : e.url; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.long += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  // let the page settle as Lighthouse does: wait for the network and the main thread to go quiet
  await page.waitForTimeout(8000);
  const m = await page.evaluate(() => window.__perf);
  results.push({ ...m, bytes, frameBytes, frames });
  await ctx.close();
}
await browser.close();
const med = k => { const v = results.map(x => x[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
console.log(JSON.stringify({
  label, runs,
  lcpMs: Math.round(med('lcp')), lcpElement: results[0].lcpEl,
  cls: +med('cls').toFixed(4), longTaskMs: Math.round(med('long')),
  transferKB: Math.round(med('bytes') / 1024), frameKB: Math.round(med('frameBytes') / 1024), frameFiles: med('frames'),
  each: results.map(x => ({ lcp: Math.round(x.lcp), cls: +x.cls.toFixed(4), kb: Math.round(x.bytes / 1024) })),
}));
