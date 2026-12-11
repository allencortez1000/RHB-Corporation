// A picture opened over the page, whole, on a dark screen: the floor plans and photographs of a house model, and the
// site plan of a subdivision. See docs/behaviour.md, "Pictures that open on the screen".
//
// Each picture on the page is a link to its own file (Zoom), so with no script, a key held or the middle button, the
// browser shows the file as it would for any link. A plain click opens the viewer instead: a modal <dialog>, which keeps
// the page behind out of reach, closes with Esc (and Android's back), and gives the focus back to the picture when it
// closes. It also closes with its X, or a click beside the picture. When the set has more than one picture, the arrows,
// the arrow keys and a swipe go to the next one or back, round and round.
import { useEffect, useRef, useState } from 'react';
import SIZES from '../data/img-sizes.json';
import { useLinks } from '../lib/links.jsx';
import { Icon } from './ui.jsx';

// A picture on the page that opens in the viewer. file is in assets/img; label is what a screen reader says.
export function Zoom({ file, onClick, label, children }) {
  const { asset } = useLinks();
  return (
    <a className="zoom" href={asset('img/' + file)} onClick={onClick} aria-label={label}>
      {children}
      <span className="zoom__icon" aria-hidden="true"><Icon.expand /></span>
    </a>
  );
}

// list: one set of pictures, in order, as { file, alt, tag, caption }. Each is shown whole, as large as the screen
// allows but never larger than its file. tag is its label, as on the page ('Floor plan'); caption, if any, a few words
// beside it ('Ground floor'). name says what the set is, for screen readers ('Floor plans of the Joyce').
// Returns open(i), the click handler of the link to picture i, and viewer, the dialog, to put on the page once.
export function useViewer(list, name) {
  const { asset } = useLinks();
  const box = useRef(null);
  const press = useRef(null);   // what a press began on
  const swipe = useRef(null);   // where a one-finger touch began
  const [at, setAt] = useState(-1);
  const n = list.length;
  const src = i => asset('img/' + list[i].file);

  const open = i => e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setAt(i);
  };
  const go = d => setAt(i => (i + d + n) % n);
  const close = () => box.current?.close();

  useEffect(() => {
    if (at < 0) return;
    if (!box.current.open) box.current.showModal();
    // the pictures either side load while this one is looked at
    if (n > 1) for (const d of [1, n - 1]) new Image().src = src((at + d) % n);
  }, [at]);

  // Beside the picture is anything but the picture and the buttons. The press must begin on the same thing, so that
  // selecting or dragging from the picture never closes it.
  const onClick = e => { if (e.target === press.current && !e.target.closest('img, button')) close(); };
  const onKeyDown = e => {
    if (n < 2 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1);
  };
  const onTouchEnd = e => {
    const s = swipe.current;
    swipe.current = null;
    // not after two fingers, nor while the page is zoomed in and a finger moves around it
    if (!s || n < 2 || e.touches.length || (window.visualViewport?.scale ?? 1) > 1.02) return;
    const dx = e.changedTouches[0].clientX - s[0], dy = e.changedTouches[0].clientY - s[1];
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  const it = list[at];
  const [w, h] = it ? SIZES[it.file] : [];
  const viewer = (
    <dialog ref={box} className="viewer" aria-label={name} onClose={() => setAt(-1)} onKeyDown={onKeyDown}
      onPointerDown={e => { press.current = e.target; }} onClick={onClick}>
      {it && (
        <>
          {n > 1 && <p className="viewer__count" aria-live="polite">{at + 1} of {n}</p>}
          <button type="button" className="viewer__x" onClick={close} aria-label="Close"><Icon.close /></button>
          <div className="viewer__stage" onTouchEnd={onTouchEnd}
            onTouchStart={e => { swipe.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }}>
            <img key={it.file} className="viewer__img" src={src(at)} width={w} height={h} alt={it.alt} style={{ '--ar': w / h, '--w': w }} />
          </div>
          {n > 1 && (
            <>
              <button type="button" className="viewer__go viewer__go--prev" onClick={() => go(-1)} aria-label="Previous picture"><Icon.arrow /></button>
              <button type="button" className="viewer__go viewer__go--next" onClick={() => go(1)} aria-label="Next picture"><Icon.arrow /></button>
            </>
          )}
          {(it.tag || it.caption) && <p className="viewer__cap">{it.tag && <span className="tag">{it.tag}</span>}{it.caption && <span>{it.caption}</span>}</p>}
        </>
      )}
    </dialog>
  );
  return { open, viewer };
}
