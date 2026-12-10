// The engine of a house model's walkthrough (pages/Walkthrough.jsx): the developer's video, cut into pictures by
// _build/make-walk-frames.mjs (public/assets/walk/<slug>/), drawn on a canvas as the page scrolls. The stage stays on
// screen (position: sticky) while a tall track goes by, and the share of the track scrolled picks the picture: down
// walks forward through the house, up walks back. The picture glides after the scroll rather than jumping with each
// turn of a mouse wheel. A room button scrolls straight to its room, and a change of room cross-fades.
// With reduced motion, ?nomotion or the browser's data saver, each stop shows one picture (its `to`), and only those
// are downloaded. See docs/behaviour.md.
import { frameLoader, range } from './frames.js';
import { still } from './reveal.js';

const TAU = 0.1;          // seconds: how quickly the picture catches up with the scroll
const FADE = 320;         // ms: the cross-fade from one room to the next
const LEAD = 30;          // frames fetched first, in order, from where the visitor is
const PASSES = [16, 8, 4, 2, 1];
const SHARP = 1100;       // device pixels: a picture drawn wider than this takes the large set
const HINT_UNTIL = 0.012; // "Scroll to walk through" is gone by this progress

const clamp01 = v => Math.max(0, Math.min(1, v));

// The stop that frame k belongs to: the last one starting at or before it. The logo before the first stop belongs to
// the first.
export const stopOf = (starts, k) => { let s = 0; starts.forEach((f, i) => { if (k >= f) s = i; }); return s; };

// Starts the walkthrough inside `root` (.walk). `url(set, i)` is the address of picture i of set 's' or 'l'.
// `onStop(i)` hears each change of stop. Returns { go(stop), again(), stop() }.
export function startWalk(root, w, url, onStop) {
  const track = root.querySelector('.walk__track');
  const stage = root.querySelector('.walk__stage');
  const view = root.querySelector('.walk__view');
  const canvas = root.querySelector('.walk__canvas');
  const fill = root.querySelector('.walk__fill');
  const hint = root.querySelector('.walk__hint');
  const g = canvas.getContext('2d');

  const count = Math.round(w.length * w.fps);
  const last = count - 1;
  const starts = w.stops.map(([, from]) => Math.round(from * w.fps));
  const holds = w.stops.map(([, , to]) => Math.min(last, Math.round(to * w.fps)));
  // the frames of stop s: from its start (the first from frame 0, with the logo) to the frame before the next
  const lo = s => (s === 0 ? 0 : starts[s]);
  const hi = s => (s + 1 < starts.length ? starts[s + 1] : count) - 1;
  const calm = still() || !!(navigator.connection && navigator.connection.saveData);

  let top0 = 0, span = 1;    // the track's top on the page, and the scroll it takes to walk from end to end
  let screen = 0;            // the stage's height: one screen
  let target = 0, cur = 0;   // the frame the scroll asks for, and the one shown, gliding after it (fractions)
  let drawn = -1, drawnImg = null, drawnStop = -1;
  let fade = null;           // { img, t0 }: the picture fading out after a change of room
  let shown = -1;            // the stop onStop last heard
  let set = null, loader = null, old = null;
  let raf = 0, lastT = 0, dirty = true, dead = false, primed = -99;
  const undo = [];
  const on = (t, type, fn, opt) => { t.addEventListener(type, fn, opt); undo.push(() => t.removeEventListener(type, fn, opt)); };

  /* ---------- where the scroll is ---------- */
  function measure() {
    top0 = track.getBoundingClientRect().top + scrollY;
    // the track holds the stage's own screen, the walk, then one screen under the end of the page
    screen = stage.offsetHeight;
    span = Math.max(1, track.offsetHeight - 2 * screen);
  }
  const progress = () => clamp01((scrollY - top0) / span);
  const scrollFor = k => top0 + (k / last) * span;

  /* ---------- the pictures ---------- */
  const pick = () => (view.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > SHARP ? 'l' : 's');
  const wanted = () => (calm ? holds[stopOf(starts, Math.round(target))] : Math.round(cur));

  function load() {
    loader = frameLoader(count, i => url(set, i), i => {
      const want = wanted();
      if (drawn < 0 || Math.abs(i - want) <= Math.abs(drawn - want)) invalidate();
    });
    if (calm) {
      // only the stops' pictures: the one on screen, then outwards
      const s = stopOf(starts, Math.round(target));
      loader.first(holds.map((k, i) => [Math.abs(i - s), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
      return;
    }
    prime(Math.round(target), 1);
    loader.passes(PASSES);
  }
  // the frames from k on, in the direction of travel, before anything else still waiting
  function prime(k, dir) {
    primed = k;
    loader.first(dir < 0 ? range(Math.max(0, k - LEAD), k).reverse() : range(k, Math.min(last, k + LEAD)));
  }
  function useSet(next) {
    if (next === set) return;
    if (old) old.stop();
    old = loader;
    set = next;
    load();
  }
  // The closest picture ready to frame k, inside k's own stop if there is one, so a jump never shows the room before.
  // While a larger set fills, the set before stands in.
  const near = (l, k) => { const s = stopOf(starts, k), j = l.nearest(k, lo(s), hi(s)); return j >= 0 ? j : l.nearest(k); };
  function best(k) {
    const a = near(loader, k);
    if (old) {
      if (a === k) { old.stop(); old = null; }
      else {
        const b = near(old, k);
        if (b >= 0 && (a < 0 || Math.abs(b - k) < Math.abs(a - k))) return [b, old.imgs[b]];
      }
    }
    return a >= 0 ? [a, loader.imgs[a]] : null;
  }

  /* ---------- drawing ---------- */
  function paint(img, alpha) {
    const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.min(cw / iw, ch / ih), w2 = iw * s, h2 = ih * s;   // contained: nothing is cut off
    g.globalAlpha = alpha;
    g.drawImage(img, (cw - w2) / 2, (ch - h2) / 2, w2, h2);
    g.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    if (calm) cur = target;
    else {
      cur += (target - cur) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - cur) < 0.25) cur = target;
    }
    const want = wanted();

    // the frames just ahead of the visitor go first
    if (!calm && !loader.ready(want) && Math.abs(want - primed) >= 8) prime(want, target >= cur ? 1 : -1);

    let fading = false;
    const pic = best(want);
    if (pic) {
      const [j, img] = pic;
      const s = stopOf(starts, j);
      if (drawnImg && s !== drawnStop) fade = { img: drawnImg, t0: now };
      if (j !== drawn || dirty || fade) {
        g.globalAlpha = 1;
        paint(img, 1);
        if (fade) {
          const k = (now - fade.t0) / FADE;
          if (k < 1) { paint(fade.img, 1 - k); fading = true; } else fade = null;
        }
        drawn = j; drawnImg = img; drawnStop = s; dirty = false;
        stage.dataset.frame = j;
      }
    }

    if (fill) fill.style.setProperty('--p', (last ? cur / last : 0).toFixed(4));
    if (hint) {
      const h = clamp01(1 - progress() / HINT_UNTIL);
      hint.style.opacity = String(h);
      hint.style.visibility = h ? 'visible' : 'hidden';
    }
    const stop = stopOf(starts, want);
    if (stop !== shown) { shown = stop; onStop(stop); }

    if (!dead && (cur !== target || fading)) raf = requestAnimationFrame(frame);
  }
  function invalidate() {
    if (raf || dead) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(view.clientWidth * dpr), ch = Math.round(view.clientHeight * dpr);
    if (cw && ch && (canvas.width !== cw || canvas.height !== ch)) { canvas.width = cw; canvas.height = ch; dirty = true; }
    // a picture drawn larger now takes the large set; one drawn smaller keeps what it has
    if (set === 's' && pick() === 'l') useSet('l');
    measure();
    target = progress() * last;
    invalidate();
  }

  /* ---------- moving ---------- */
  // Once the end of the page is halfway over the last picture, the bar, the rooms and the rail go (the end has its
  // own links), so nothing hidden under it can take the focus.
  let ending = false;
  function onScroll() {
    target = progress() * last;
    const e = scrollY > top0 + span + screen / 2;
    if (e !== ending) { ending = e; root.toggleAttribute('data-end', e); }   // not a class: React owns the class
    invalidate();
  }

  // Straight to frame k: the scroll jumps there, with no glide through the rooms between, and the picture cross-fades.
  // (The site sets no smooth scrolling, so scrollTo is instant.)
  function jump(k) {
    if (!calm) prime(k, 1);
    const y = Math.ceil(scrollFor(k + 0.25));
    window.scrollTo(0, y);
    target = cur = clamp01((y - top0) / span) * last;
    invalidate();
  }

  measure();
  onScroll();
  cur = target;
  fit();
  set = pick();
  load();
  const ro = new ResizeObserver(fit);
  ro.observe(view);
  ro.observe(track);
  on(window, 'scroll', onScroll, { passive: true });
  // a page brought back from the back-forward cache, or scrolled by the browser on reload, carries on from there
  on(window, 'pageshow', () => { measure(); onScroll(); });
  invalidate();

  return {
    go: i => jump(starts[i]),
    again: () => jump(0),
    stop() {
      dead = true;
      undo.forEach(f => f());
      ro.disconnect();
      cancelAnimationFrame(raf);
      if (loader) loader.stop();
      if (old) old.stop();
    },
  };
}
