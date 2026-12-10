// A house model's virtual walkthrough: its video on the whole screen, played one room at a time. Scrolling, swiping,
// the arrow keys, the buttons or a click on the picture move to the next room; the room buttons go straight to a room.
// Each stop plays its part of the video and holds on its last frame (stops in src/data/models.js). The video's own
// words name the rooms, so nothing is written over it. The page has no site header or footer (immersive in
// src/data/pages.js): its bar leads back to the model and to a site visit. See docs/behaviour.md.
// Without JavaScript the video plays with the browser's own controls.
import { useCallback, useEffect, useRef, useState } from 'react';
import { walkRooms } from '../data/models.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Btn, Icon } from '../components/ui.jsx';

// One turn of a mouse wheel, or one flick of a trackpad, moves one room: after a move, the wheel is ignored until it
// has been still for QUIET ms, and for at least COOLDOWN ms.
const QUIET = 200;
const COOLDOWN = 650;

export default function Walkthrough({ m }) {
  const { asset, page, visitUrl } = useLinks();
  const w = m.walk;
  const last = w.stops.length - 1;
  const rooms = walkRooms(w);
  const vRef = useRef(null);
  const fillRef = useRef(null);
  const endRef = useRef(null);
  const at = useRef(-1);        // the stop on screen, for the event handlers; -1 is the opening screen
  const hold = useRef(null);    // the time the stop that is playing stops at; null once it holds
  const [live, setLive] = useState(false);
  const [stop, setStop] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);

  // Play stop i. When it starts where the frame on screen is, the video carries straight on; otherwise it jumps there
  // under a quick fade. The exterior, chosen again, starts after the logo.
  const go = useCallback(i => {
    const v = vRef.current;
    if (!v) return;
    const [, from, to] = w.stops[i];
    const start = i === 0 && at.current !== -1 ? w.again : from;
    at.current = i;
    hold.current = to;
    setStop(i);
    setEnded(false);
    const play = () => { const p = v.play(); if (p) p.catch(() => {}); };
    if (Math.abs(v.currentTime - start) < 0.3) { play(); return; }
    setJumping(true);
    v.addEventListener('seeked', () => { setJumping(false); play(); }, { once: true });
    v.currentTime = start;
  }, [w]);

  const step = useCallback(d => {
    const cur = at.current;
    if (cur === -1) { if (d > 0) go(0); return; }
    if (cur + d < 0) return;
    if (cur + d > last) { hold.current = null; vRef.current.pause(); setEnded(true); return; }
    go(cur + d);
  }, [go, last]);

  const toggle = () => {
    const v = vRef.current;
    if (at.current === -1) go(0);
    else if (!v.paused) v.pause();
    else if (hold.current === null) go(at.current);   // the room has played to its end: play it again
    else v.play();
  };

  // The video: holds each stop on its last frame, and moves the progress line, frame by frame while it plays.
  useEffect(() => {
    const v = vRef.current;
    setLive(true);
    let raf = 0;
    const frame = () => {
      if (hold.current !== null && v.currentTime >= hold.current - 0.02) {
        v.pause();
        v.currentTime = hold.current;    // the frame of the stop itself, never the first of the next part
        hold.current = null;
        if (at.current === last) setEnded(true);
      }
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${Math.min(1, v.currentTime / w.length)})`;
      if (!v.paused) raf = requestAnimationFrame(frame);
    };
    const on = {
      play: () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      pause: () => { setPlaying(false); cancelAnimationFrame(raf); frame(); },
      waiting: () => setWaiting(true),
      playing: () => setWaiting(false),
      canplay: () => setWaiting(false),
      error: () => setFailed(true),
    };
    Object.entries(on).forEach(([e, f]) => v.addEventListener(e, f));
    if (v.error) setFailed(true);
    return () => { cancelAnimationFrame(raf); Object.entries(on).forEach(([e, f]) => v.removeEventListener(e, f)); };
  }, [w, last]);

  // Wheel, swipe and keys, bound once: they reach the latest go, step and toggle through api.
  const api = useRef(null);
  api.current = { go, step, toggle };
  useEffect(() => {
    const step = d => api.current.step(d);
    let lastEvent = 0, lastMove = 0, locked = false, sum = 0, y0 = null, x0 = 0;
    const onWheel = e => {
      if (e.ctrlKey) return;                       // a pinch on a trackpad zooms
      const now = performance.now(), gap = now - lastEvent;
      lastEvent = now;
      if (locked && (gap < QUIET || now - lastMove < COOLDOWN)) return;
      locked = false;
      if (gap > 300) sum = 0;
      sum += e.deltaY || e.deltaX;
      if (Math.abs(sum) < 24) return;
      locked = true;
      lastMove = now;
      step(Math.sign(sum));
      sum = 0;
    };
    const onTouchStart = e => {
      if (e.touches.length !== 1) { y0 = null; return; }
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
    };
    const onTouchEnd = e => {
      if (y0 === null) return;
      const t = e.changedTouches[0], dy = t.clientY - y0, dx = t.clientX - x0;
      y0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return;   // a tap: the click handles it
      if (Math.abs(dy) >= Math.abs(dx)) step(dy < 0 ? 1 : -1); // swipe up: the next room
      else step(dx < 0 ? 1 : -1);                               // swipe left: the next room
    };
    const onKey = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); step(1); }
      else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); step(-1); }
      else if (k === 'Home') { e.preventDefault(); api.current.go(0); }
      else if (k === 'End') { e.preventDefault(); api.current.go(last); }
      else if (k === ' ' && !e.target.closest('a, button')) { e.preventDefault(); api.current.toggle(); }
    };
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchend', onTouchEnd, { passive: true });
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('wheel', onWheel);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchend', onTouchEnd);
      removeEventListener('keydown', onKey);
    };
  }, [last]);

  // The end screen takes the focus, so its buttons are next for a keyboard.
  useEffect(() => { if (ended && endRef.current) endRef.current.focus(); }, [ended]);

  const room = stop === -1 ? null : w.stops[stop][0];
  const say = stop === -1 ? '' : `${room}, ${stop + 1} of ${last + 1}`;
  return (
    <div className={cx('walk on-dark', live && 'is-live', stop === -1 && 'is-start', playing && 'is-playing', jumping && 'is-jumping', waiting && playing && 'is-waiting')}>
      <a className="walk__back" href={page(`house-models/${m.slug}`)} aria-label={`Back to the ${m.name} house model`}>
        <Icon.arrow /><span>{m.name}</span>
      </a>
      <h1 className="walk__h"><span className="sr-only">{m.name} house model: </span>Virtual walkthrough</h1>
      <a className="btn btn--sm walk__book" href={visitUrl(`${m.name} house model`)}><span>Book a site visit</span><Icon.arrow /></a>

      <div className="walk__stage" onClick={() => { if (!ended) step(1); }}>
        <video ref={vRef} className="walk__video" src={asset('video/' + w.video)} poster={asset('img/' + w.poster)}
          muted playsInline preload="auto" controls={!live} disablePictureInPicture disableRemotePlayback
          aria-label={`Video of a finished ${m.name} house${room ? `: ${room.toLowerCase()}` : ''}`} />
        <span className="walk__spin" aria-hidden="true" />
        {ended && (
          <div className="walk__end" onClick={e => e.stopPropagation()}>
            <h2 ref={endRef} tabIndex={-1}>That was the {m.name}.</h2>
            <p>{m.floor} sqm, {m.bedrooms} bedrooms, <span className="peso">{m.price}</span>{m.pay?.kind === 'in-house' ? ' with in-house financing' : ''}.</p>
            <div className="walk__end-cta">
              <Btn to={visitUrl(`${m.name} house model`)}>Book a site visit</Btn>
              <button type="button" className="btn btn--clear" onClick={() => go(0)}><span>Watch again</span><Icon.play /></button>
            </div>
            <p><a className="go" href={page(`house-models/${m.slug}`)}><span>Back to the {m.name}</span><Icon.arrow /></a></p>
          </div>
        )}
      </div>

      <div className="walk__foot">
        <div className="walk__track" aria-hidden="true">
          <span ref={fillRef} className="walk__fill" />
          {w.stops.slice(1).map(([r, from]) => <span key={from} className="walk__tick" style={{ left: `${(from / w.length) * 100}%` }} />)}
        </div>
        {live && (
          <>
            <ul className="walk__rooms" aria-label="Rooms">
              {rooms.map(([r, i]) => (
                <li key={r}><button type="button" className="walk__room" aria-current={r === room ? 'true' : undefined} onClick={() => go(i)}>{r}</button></li>
              ))}
            </ul>
            <div className="walk__ctrl">
              {stop === -1 ? (
                <button type="button" className="btn walk__start" onClick={() => go(0)}><span>Start the walkthrough</span><Icon.play /></button>
              ) : (
                <>
                  <button type="button" className="walk__btn walk__btn--prev" onClick={() => step(-1)} disabled={stop === 0} aria-label="Previous room"><Icon.chev /></button>
                  <button type="button" className="walk__btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Icon.pause /> : <Icon.play />}</button>
                  <button type="button" className="walk__btn walk__btn--next" onClick={() => step(1)} disabled={ended} aria-label="Next room"><Icon.chev /></button>
                </>
              )}
            </div>
            <p className="walk__hint">
              {failed ? 'The video could not load. Check the connection, then reload the page.'
                : ended ? 'That was the last room. Choose a room to see it again.'
                : stop === -1 ? <><span className="walk__hint--wheel">Scroll down</span><span className="walk__hint--touch">Swipe up</span> or press Start.</>
                  : <><span className="walk__hint--wheel">Scroll</span><span className="walk__hint--touch">Swipe up</span> for the next room.</>}
            </p>
          </>
        )}
      </div>
      <p className="sr-only" aria-live="polite">{say}</p>
    </div>
  );
}
