// The engine of the building story on Home, right after the hero (components/BuildStory.jsx): the office building
// drawn frame by frame on a canvas, from its floor plan (walls only) to its finished front, as the page scrolls, pinned under the header, with one panel per chapter. All timing comes from
// public/rabino-scroll/manifest.json. GSAP and ScrollTrigger are loaded only here, in the browser, after the page is live.
// See docs/build-story.md.

// Desktop frames from 768 px wide when the screen is wider than 4:5; the phone frames otherwise.
// The stylesheet uses the same query for the panel positions: keep the two in step.
export const DESKTOP_QUERY = '(min-width: 768px) and (min-aspect-ratio: 4001/5000)';

const MAX_REQUESTS = 6;          // frames downloading at once
const LEAD = 24;                 // frames fetched first, in order: the walls starting to draw
const HINT_UNTIL = 0.02;         // "Scroll to explore" is gone by this progress

const clamp01 = v => Math.max(0, Math.min(1, v));
const range = (a, b, step = 1) => { const r = []; for (let i = a; i <= b; i += step) r.push(i); return r; };

// Whether chapter i's panel shows at progress p: inside its range, the first from the very top, the last until the
// pin ends. Its entrance and exit are CSS transitions on .is-on (site.css, "moving"), so they play at their own
// pace however fast the visitor scrolls.
export const chapterOn = ([a, b], p, first, last) => (first || p >= a) && (last || p <= b);

// Downloads one sequence: new Image() + decode(), at most MAX_REQUESTS at once, in the order asked.
function frameLoader(count, url, onReady) {
  const imgs = new Array(count);
  const state = new Uint8Array(count);   // 0 not asked, 1 queued or loading, 2 ready, 3 failed
  const queue = [];
  const loading = new Set();
  const waiters = [];
  let active = 0, stopped = false;

  const settle = () => {
    for (let k = waiters.length - 1; k >= 0; k--) {
      if (waiters[k].list.every(i => state[i] >= 2)) { waiters[k].done(); waiters.splice(k, 1); }
    }
  };
  const pump = () => {
    while (!stopped && active < MAX_REQUESTS && queue.length) {
      const i = queue.shift();
      const img = new Image();
      img.decoding = 'async';
      img.src = url(i);
      active++;
      loading.add(img);
      const ok = () => { if (!stopped) { imgs[i] = img; state[i] = 2; onReady(i); } };
      img.decode()
        // Some browsers refuse to decode an image that did load; it can still be drawn.
        .then(ok, () => { if (img.complete && img.naturalWidth) ok(); else state[i] = 3; })
        .finally(() => { loading.delete(img); active--; if (!stopped) { settle(); pump(); } });
    }
  };
  const add = list => {
    for (const i of list) if (i >= 0 && i < count && state[i] === 0) { state[i] = 1; queue.push(i); }
    pump();
  };
  return {
    imgs,
    add,
    // every frame, coarse to fine: each 8th, then each 4th, each 2nd, then the rest
    passes() { for (const s of [8, 4, 2, 1]) add(range(0, count - 1, s)); },
    whenReady(list) { return new Promise(done => { waiters.push({ list, done }); settle(); }); },
    // the frame itself if it is ready, otherwise the closest one that is
    nearest(i) {
      if (state[i] === 2) return i;
      for (let d = 1; d < count; d++) {
        if (i - d >= 0 && state[i - d] === 2) return i - d;
        if (i + d < count && state[i + d] === 2) return i + d;
      }
      return -1;
    },
    stop() { stopped = true; queue.length = 0; loading.forEach(img => { img.src = ''; }); loading.clear(); },
  };
}

// Starts the story inside the section `root`. `href(path)` turns a manifest path into a link from this page.
// Returns a function that undoes everything.
export function startStory(root, manifest, href) {
  const html = document.documentElement;
  const stage = root.querySelector('.story__stage');
  const canvas = root.querySelector('.story__canvas');
  const g = canvas.getContext('2d');
  const panels = new Map([...root.querySelectorAll('.story__panel')].map(el => [el.dataset.ch, el]));
  const hint = root.querySelector('.story__hint');
  const dots = [...root.querySelectorAll('.story__rail li')];
  const counters = [...root.querySelectorAll('[data-count]')];
  const desktop = matchMedia(DESKTOP_QUERY);

  let layout = desktop.matches ? 'desktop' : 'mobile';
  let seq = manifest.sequences[layout];
  let loader = null;
  let p = 0;                 // scroll progress through the pin, smoothed: 0 to 1
  let target = 0;
  let drawn = -1;            // the frame on the canvas now
  let dirty = true;          // the canvas was resized or swapped: draw even if the frame is the same
  let near = false;          // the story is within a screen of view
  let moved = scrollY > 2;   // the visitor has started to scroll (or the page opened part-way down)
  let loaded = false;        // the page's load event has passed
  let dead = false;
  let raf = 0, countRaf = 0;
  let st = null, gsapCtx = null, ST = null;
  const undo = [];
  const on = (t, type, fn, opt) => { t.addEventListener(type, fn, opt); undo.push(() => t.removeEventListener(type, fn, opt)); };

  const scrubFrame = q => Math.round(seq.scrub.start + q * (seq.scrub.end - seq.scrub.start));
  const frameUrl = i => href(seq.path.replace(/^\//, '').replace('{index}', String(i).padStart(seq.indexPad, '0')));
  const navH = () => parseFloat(getComputedStyle(html).getPropertyValue('--header-h')) || 72;
  // pinLength ("600%") is a share of the stage's height
  const pinPx = () => Math.round((parseFloat(seq.pinLength) / 100) * stage.offsetHeight);

  /* ---------- drawing ---------- */
  function draw() {
    raf = 0;
    if (!loader) return;
    const j = loader.nearest(target);
    if (j < 0 || (j === drawn && !dirty)) return;
    const img = loader.imgs[j];
    const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(cw / iw, ch / ih), w = iw * s, h = ih * s;   // cover, centred
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    drawn = j;
    dirty = false;
    stage.dataset.frame = j;
  }
  const invalidate = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; invalidate(); }
  }
  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  fit();

  /* ---------- panels, hint, rail ---------- */
  function countUp() {
    cancelAnimationFrame(countRaf);
    counters.forEach(el => { el.textContent = '0'; });
    const t0 = performance.now(), dur = 900;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
      counters.forEach(el => { el.textContent = String(Math.round(Number(el.dataset.count) * e)); });
      if (k < 1 && !dead) countRaf = requestAnimationFrame(tick);
    };
    countRaf = requestAnimationFrame(tick);
  }

  function update(q) {
    p = q;
    target = scrubFrame(p);
    invalidate();

    const chs = seq.chapters, last = chs.length - 1;
    let active = 0;
    chs.forEach((c, i) => {
      if (p >= c.range[0]) active = i;
      const el = panels.get(c.id);
      if (!el) return;
      const show = chapterOn(c.range, p, i === 0, i === last);
      if (el.classList.contains('is-on') === show && el.inert === !show) return;
      el.classList.toggle('is-on', show);
      el.inert = !show;
      if (show && c.id === 'numbers') countUp();
    });
    dots.forEach((d, i) => d.classList.toggle('is-on', i === active));
    const h = clamp01(1 - p / HINT_UNTIL);
    hint.style.opacity = String(h);
    hint.style.visibility = h ? 'visible' : 'hidden';
  }

  /* ---------- loading ---------- */
  // Nothing is fetched until the page has loaded, the visitor has started to scroll and the story is within a screen
  // of view, so the hero's picture above has the network to itself and a visit that stays on the hero fetches no
  // frames. Then: the frame wanted now, the first LEAD frames in order, and every frame, coarse to fine.
  function load() {
    if (loader || !near || !moved || !loaded || dead) return;
    loader = frameLoader(seq.frameCount, frameUrl, i => { if (drawn < 0 || Math.abs(i - target) <= Math.abs(drawn - target)) invalidate(); });
    loader.add([target]);
    loader.add(range(0, LEAD - 1));
    loader.passes();
  }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; io.disconnect(); load(); } }, { rootMargin: '0px 0px 100% 0px' });
  io.observe(stage);
  undo.push(() => io.disconnect());
  const intent = () => { moved = true; load(); };
  for (const type of ['wheel', 'touchstart', 'keydown', 'scroll']) on(window, type, intent, { passive: true, once: true });

  counters.forEach(el => { el.textContent = '0'; });
  update(0);

  // after the page has loaded, so nothing here competes with the first paint
  const begin = () => { loaded = true; load(); };
  if (document.readyState === 'complete') begin(); else on(window, 'load', begin, { once: true });

  /* ---------- switching between the desktop and the phone frames ---------- */
  const onLayout = () => {
    const next = desktop.matches ? 'desktop' : 'mobile';
    if (next === layout || dead) return;
    const keep = st ? st.progress : p;
    layout = next;
    seq = manifest.sequences[layout];
    target = scrubFrame(keep);
    if (loader) { loader.stop(); loader = null; load(); }   // load() does nothing yet if the story was never near
    drawn = -1;
    dirty = true;
    if (ST) {
      ST.refresh();
      // the pin is a different length now: put the visitor back at the same point of the story
      if (st && keep > 0 && keep < 1) st.scroll(st.start + keep * (st.end - st.start));
    }
    update(keep);
  };
  desktop.addEventListener('change', onLayout);
  undo.push(() => desktop.removeEventListener('change', onLayout));

  /* ---------- the pin and the scrub ---------- */
  // GSAP, then ScrollTrigger, then the pin, each in its own task, so none of them holds the page up for long.
  const nextTask = () => new Promise(r => setTimeout(r, 0));
  (async () => {
    const { gsap } = await import('gsap');
    await nextTask();
    if (dead) return;
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    await nextTask();
    if (dead) return;
    gsap.registerPlugin(ScrollTrigger);
    ST = ScrollTrigger;
    gsapCtx = gsap.context(() => {
      const prog = { v: 0 };
      const tween = gsap.to(prog, {
        v: 1,
        ease: 'none',
        onUpdate: () => update(prog.v),
        scrollTrigger: {
          trigger: stage,
          pin: stage,
          start: () => `top top+=${navH()}`,
          end: () => `+=${pinPx()}`,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: self => html.classList.toggle('story-pin', self.isActive),
        },
      });
      st = tween.scrollTrigger;
    }, root);
    // Late fonts change the page's height: measure again once they are in.
    // (ScrollTrigger measures again by itself on the load event and on resize.)
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (!dead) ScrollTrigger.refresh(); });
  })();

  return () => {
    dead = true;
    undo.forEach(f => f());
    ro.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(countRaf);
    if (loader) loader.stop();
    if (gsapCtx) gsapCtx.revert();
    html.classList.remove('story-pin');
    panels.forEach(el => { el.classList.remove('is-on'); el.inert = false; });
  };
}
