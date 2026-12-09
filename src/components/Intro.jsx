// The logo entrance. The markup is on every page; it plays only when <html> has intro-on,
// which the small script in each page's head sets. Timings of the drawing are in the stylesheet.
import { useEffect, useRef } from 'react';
import { F, OUTLINE } from '../data/facts.js';
import { INTRO_LEAVE_MS, INTRO_MAX_MS, INTRO_MIN_MS } from '../settings.js';
import { Img } from './ui.jsx';

export default function Intro() {
  const ref = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!root.classList.contains('intro-on') || !el) return undefined;
    try { sessionStorage.setItem('rhb-intro', '1'); } catch { /* private mode: it simply plays again */ }

    let done = false;
    const timers = [];
    const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar']);
    const hold = e => e.preventDefault();
    const onKey = e => {
      if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); leave(); }
      else if (scrollKeys.has(e.key)) e.preventDefault();
    };
    const release = () => {
      removeEventListener('wheel', hold);
      removeEventListener('touchmove', hold);
      removeEventListener('keydown', onKey, true);
    };

    function leave() {
      if (done) return;
      done = true;
      const fly = el.querySelector('.intro__fly');
      const logo = el.querySelector('.intro__logo');
      const brand = document.querySelector('.brand img');
      root.classList.add('intro-leave');
      if (fly && logo && brand) {
        const a = logo.getBoundingClientRect(), b = brand.getBoundingClientRect();
        const s = b.width / a.width;
        const dx = b.left + b.width / 2 - (a.left + a.width / 2);
        const dy = b.top + b.height / 2 - (a.top + a.height / 2);
        fly.style.transition = `transform ${INTRO_LEAVE_MS}ms cubic-bezier(.7,0,.2,1)`;
        fly.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
      }
      timers.push(setTimeout(() => {
        root.classList.remove('intro-on', 'intro-leave');
        release();
      }, INTRO_LEAVE_MS + 40));
    }

    addEventListener('wheel', hold, { passive: false });
    addEventListener('touchmove', hold, { passive: false });
    addEventListener('keydown', onKey, true);
    el.addEventListener('click', leave);

    // Leave when the page and its fonts are ready, never sooner than INTRO_MIN_MS, never later than INTRO_MAX_MS.
    const loaded = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const elapsed = performance.now();
    const minWait = new Promise(r => timers.push(setTimeout(r, Math.max(0, INTRO_MIN_MS - elapsed))));
    Promise.all([loaded, fonts, minWait]).then(leave);
    timers.push(setTimeout(leave, Math.max(0, INTRO_MAX_MS - elapsed)));

    return () => { timers.forEach(clearTimeout); release(); el.removeEventListener('click', leave); };
  }, []);

  let n = 0;
  const paths = cls => (
    <g className={cls}>
      {OUTLINE.shapes.map((s, i) => <path key={i} d={s.d} pathLength="1" style={{ '--i': i, '--c': s.fill }} />)}
    </g>
  );
  return (
    <div className="intro" aria-hidden="true" ref={ref}>
      <div className="intro__cover" />
      <div className="intro__mark">
        <div className="intro__fly">
          <div className="intro__logo">
            <svg className="intro__draw" viewBox={OUTLINE.viewBox} focusable="false">{paths('intro__edge')}{paths('intro__line')}</svg>
            <Img file="logo-rabino-cutout.png" alt="" cls="intro__img" />
          </div>
        </div>
        <p className="intro__tag">
          {F.tagline.split(' ').map((w, wi) => (
            <span key={wi}>{wi > 0 && ' '}<span className="intro__word">{[...w].map((ch, ci) => <span key={ci} style={{ '--i': n++ }}>{ch}</span>)}</span></span>
          ))}
        </p>
      </div>
    </div>
  );
}
