// Downloads a numbered sequence of pictures for a scroll-drawn animation: the building story on Home (lib/story.js)
// and a house model's walkthrough (lib/walk.js). new Image() + decode(), at most MAX_REQUESTS at once, in the order
// asked; first() puts frames ahead of everything still waiting, for a jump.

const MAX_REQUESTS = 6;

export const range = (a, b, step = 1) => { const r = []; for (let i = a; i <= b; i += step) r.push(i); return r; };

export function frameLoader(count, url, onReady) {
  const imgs = new Array(count);
  const state = new Uint8Array(count);   // 0 not asked, 1 queued, 2 ready, 3 failed, 4 loading
  const queue = [];
  const loading = new Set();
  const waiters = [];
  let stopped = false;

  const settle = () => {
    for (let k = waiters.length - 1; k >= 0; k--) {
      if (waiters[k].list.every(i => state[i] === 2 || state[i] === 3)) { waiters[k].done(); waiters.splice(k, 1); }
    }
  };
  const pump = () => {
    while (!stopped && loading.size < MAX_REQUESTS && queue.length) {
      const i = queue.shift();
      const img = new Image();
      img.decoding = 'async';
      img.src = url(i);
      state[i] = 4;
      loading.add(img);
      const ok = () => { if (!stopped) { imgs[i] = img; state[i] = 2; onReady(i); } };
      img.decode()
        // Some browsers refuse to decode an image that did load; it can still be drawn.
        .then(ok, () => { if (img.complete && img.naturalWidth) ok(); else state[i] = 3; })
        .finally(() => { loading.delete(img); if (!stopped) { settle(); pump(); } });
    }
  };
  const valid = i => i >= 0 && i < count;
  const add = list => {
    for (const i of list) if (valid(i) && state[i] === 0) { state[i] = 1; queue.push(i); }
    pump();
  };
  return {
    imgs,
    add,
    // these before anything else still waiting, in this order
    first(list) {
      const now = list.filter(i => valid(i) && state[i] <= 1);
      if (!now.length) return;
      const set = new Set(now);
      for (let k = queue.length - 1; k >= 0; k--) if (set.has(queue[k])) queue.splice(k, 1);
      now.forEach(i => { state[i] = 1; });
      queue.unshift(...now);
      pump();
    },
    // every frame, coarse to fine: by default each 8th, then each 4th, each 2nd, then the rest
    passes(steps = [8, 4, 2, 1]) { for (const s of steps) add(range(0, count - 1, s)); },
    whenReady(list) { return new Promise(done => { waiters.push({ list, done }); settle(); }); },
    ready: i => state[i] === 2,
    // the frame itself if it is ready, otherwise the closest one that is, from lo to hi if given
    nearest(i, lo = 0, hi = count - 1) {
      if (state[i] === 2) return i;
      for (let d = 1; i - d >= lo || i + d <= hi; d++) {
        if (i - d >= lo && state[i - d] === 2) return i - d;
        if (i + d <= hi && state[i + d] === 2) return i + d;
      }
      return -1;
    },
    stop() { stopped = true; queue.length = 0; loading.forEach(img => { img.src = ''; }); loading.clear(); },
  };
}
