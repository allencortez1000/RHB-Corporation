// Link check, structure check and form test for every page of the built site.
import { chromium } from 'playwright-core';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = fileURLToPath(new URL('../../site', import.meta.url));
// The site as served by `npm run preview`. Set QA_BASE to check another address.
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173/';
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) pages.push(p); } })(SITE);

/* 1. every internal link, image, stylesheet and script points at a file that exists */
let links = 0, broken = [];
const used = new Set();
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/gi)].map(m => m[1]);
  for (const s of html.matchAll(/srcset="([^"]+)"/gi)) refs.push(...s[1].split(',').map(x => x.trim().split(' ')[0]));
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(ref)) continue;
    links++;
    const target = resolve(dirname(file), ref.split('#')[0].split('?')[0]);
    used.add(target.replace(/\\/g, '/'));
    if (!existsSync(target)) broken.push(`${relative(SITE, file)} -> ${ref}`);
  }
}
console.log(`links: ${links} internal references on ${pages.length} pages, broken: ${broken.length}`);
broken.forEach(b => console.log('  BROKEN ' + b));
const imgs = readdirSync(join(SITE, 'assets/img')).filter(f => !used.has(join(SITE, 'assets/img', f).replace(/\\/g, '/')));
console.log('images in assets/img not referenced by any page: ' + (imgs.join(', ') || 'none'));

/* 2. structure: one h1, title, description, canonical, alt text, lang, JSON-LD that parses */
const seenTitle = new Map(), seenDesc = new Map();
for (const file of pages) {
  const html = readFileSync(file, 'utf8'), name = relative(SITE, file).replace(/\\/g, '/');
  const problems = [];
  const h1 = (html.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) problems.push(`h1 count ${h1}`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1], desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!title) problems.push('no title'); if (!desc) problems.push('no description');
  if (seenTitle.has(title)) problems.push('duplicate title with ' + seenTitle.get(title)); seenTitle.set(title, name);
  if (seenDesc.has(desc)) problems.push('duplicate description with ' + seenDesc.get(desc)); seenDesc.set(desc, name);
  const noindex = /name="robots" content="noindex"/.test(html);
  if (!noindex && !/<link rel="canonical"/.test(html)) problems.push('no canonical');
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!html.includes(`property="${p}"`)) problems.push('no ' + p);
  if (!/<html lang="en-PH">/.test(html)) problems.push('no lang');
  const noAlt = (html.match(/<img (?![^>]*\balt=)[^>]*>/g) || []).length; if (noAlt) problems.push(`${noAlt} img without alt`);
  const emptyAlt = (html.match(/<img (?![^>]*role="presentation")[^>]*alt=""/g) || []).length; if (emptyAlt) problems.push(`${emptyAlt} img with empty alt`);
  const noSize = (html.match(/<img (?![^>]*\bwidth=)[^>]*>/g) || []).length; if (noSize) problems.push(`${noSize} img without width/height`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { problems.push('JSON-LD does not parse'); } }
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1]);
  for (let i = 1; i < levels.length; i++) if (levels[i] - levels[i - 1] > 1) { problems.push(`heading jumps h${levels[i - 1]} to h${levels[i]}`); break; }
  console.log(`${problems.length ? 'CHECK' : 'ok   '} ${name.padEnd(48)} title ${String(title.length).padStart(2)}  desc ${String(desc.length).padStart(3)}  ${problems.join('; ')}`);
}

/* 3. the form: errors in words, then the request is posted to Netlify Forms in the background.
   Netlify is not there under npm run preview, so its answer is played here: first a refusal (the form must say so and
   stay), then an acceptance (the Thank you page must open). The request itself is read to see what Netlify would get. */
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => sessionStorage.setItem('rhb-intro', '1'));
const page = await ctx.newPage();
await page.goto(BASE + 'contact/?about=' + encodeURIComponent('Amica Residences Parang (4PH)'), { waitUntil: 'load' });
const preselected = await page.inputValue('#full-interest');
const markup = await page.$eval('form.form--full', f => ({
  name: f.getAttribute('name'), action: f.getAttribute('action'), method: f.getAttribute('method'), netlify: f.getAttribute('data-netlify'),
  honeypot: f.getAttribute('netlify-honeypot'), formName: f.elements['form-name']?.value, trapHidden: f.querySelector('.form__trap')?.hidden,
  novalidate: f.noValidate,
}));
await page.click('button[type="submit"]');
await page.waitForTimeout(300);
const errors = await page.$$eval('.field.has-error .error', els => els.map(e => e.textContent));
const status1 = await page.textContent('.form__status');
const focused = await page.evaluate(() => document.activeElement.id);
await page.locator('.form').screenshot({ path: 'out/form-errors.png' });
await page.fill('#full-name', 'Juan Dela Cruz'); await page.fill('#full-mobile', '0917 123 4567'); await page.fill('#full-email', 'not-an-email');
await page.click('button[type="submit"]'); await page.waitForTimeout(200);
const emailError = await page.$$eval('.field.has-error .error', els => els.map(e => e.textContent));
await page.fill('#full-email', 'juan@example.com'); await page.fill('#full-message', 'Weekend visit please.'); await page.check('input[name="consent"]');
let posted = null, answer = 404, mailto = false;
page.on('request', r => { if (r.url().startsWith('mailto:')) mailto = true; });
await page.route('**/thank-you/', async route => {
  if (route.request().method() !== 'POST') return route.continue();
  posted = { url: route.request().url(), type: route.request().headers()['content-type'], body: route.request().postData() };
  await route.fulfill({ status: answer, contentType: 'text/html', body: answer === 200 ? '<p>ok</p>' : 'Not found' });
});
await page.click('button[type="submit"]'); await page.waitForTimeout(800);
const refused = { status: await page.textContent('.form__status'), url: page.url(), kept: await page.inputValue('#full-name'), button: await page.textContent('button[type="submit"]') };
answer = 200;
await Promise.all([page.waitForURL(/thank-you/, { timeout: 5000 }).catch(() => null), page.click('button[type="submit"]')]);
const accepted = page.url();
console.log('\nform test:');
console.log('  arriving with ?about= preselects: ' + preselected);
console.log('  the form as Netlify reads it: ' + JSON.stringify(markup));
console.log('  empty submit -> errors: ' + JSON.stringify(errors));
console.log('  status: "' + status1 + '", focus moved to: ' + focused);
console.log('  bad email -> ' + JSON.stringify(emailError));
console.log('  posted: ' + (posted ? `${posted.url} (${posted.type}): ${decodeURIComponent(posted.body).replace(/\+/g, ' ')}` : 'nothing'));
console.log('  Netlify refuses -> status: "' + refused.status + '", still on ' + refused.url.replace(BASE, '/') + ', name kept: ' + refused.kept + ', button: ' + refused.button);
console.log('  Netlify accepts -> ' + accepted.replace(BASE, '/'));
console.log('  email app opened: ' + (mailto ? 'YES (wrong)' : 'no'));

/* 4. without JavaScript the browser checks the required fields itself, and posts the form to Netlify */
const nojs = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })).newPage();
await nojs.goto(BASE + 'contact/', { waitUntil: 'load' });
const nojsForm = await nojs.$eval('form.form--full', f => ({ novalidate: f.noValidate, action: f.action, valid: f.checkValidity() }));
console.log('  without JavaScript: ' + JSON.stringify(nojsForm));
await browser.close();
