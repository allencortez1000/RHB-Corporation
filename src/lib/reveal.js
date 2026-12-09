// Reveals: one shared IntersectionObserver, plus a sweep on scroll, resize and load that catches
// anything the observer missed, so nothing can stay hidden. See docs/behaviour.md.
import { useEffect, useRef, useState } from 'react';

// True when the page must stay still: reduced motion, or ?nomotion in the address.
export function still() {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('nomotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const waiting = new Map();
let io = null;

function fire(el) {
  const cb = waiting.get(el);
  if (!cb) return;
  waiting.delete(el);
  if (io) io.unobserve(el);
  cb();
}

function sweep() {
  const vh = innerHeight;
  waiting.forEach((_, el) => { if (el.getBoundingClientRect().top < vh) fire(el); });
}

function observer() {
  if (io) return io;
  io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) fire(e.target); }), { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  let t = 0;
  const later = () => { if (!t) t = setTimeout(() => { t = 0; sweep(); }, 160); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  addEventListener('load', sweep);
  return io;
}

// State: -1 not decided yet (server render), 0 waiting off screen, 1 revealed with its effect, 2 shown at once.
export function useReveal() {
  const ref = useRef(null);
  const [state, setState] = useState(-1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (still() || !('IntersectionObserver' in window)) { setState(2); return undefined; }
    // Anything already on screen when the page loads is shown at once, without the effect.
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) { setState(2); return undefined; }
    setState(0);
    waiting.set(el, () => setState(1));
    observer().observe(el);
    return () => { waiting.delete(el); if (io) io.unobserve(el); };
  }, []);
  return [ref, state];
}

export const revealClass = state => (state > 0 ? (state === 2 ? 'is-in no-anim' : 'is-in') : '');
