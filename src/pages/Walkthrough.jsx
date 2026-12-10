// A house model's virtual walkthrough: the developer's video, cut into pictures, drawn as the page scrolls
// (src/lib/walk.js). The stage stays on screen while a tall track goes by: scrolling down walks forward through the
// house, scrolling up walks back, and the room buttons jump straight to a room. After the last room, the end of the
// page rises over the last picture. The video's own words name the rooms and note the virtual staging, so nothing is
// written over the pictures. The page has no site header or footer (immersive in src/data/pages.js): its bar leads
// back to the model and to a site visit. See docs/behaviour.md.
// Without JavaScript the page shows the first picture and says what is missing.
import { useEffect, useRef, useState } from 'react';
import { walkRooms } from '../data/models.js';
import { cx, useLinks } from '../lib/links.jsx';
import { startWalk } from '../lib/walk.js';
import { Btn, Icon } from '../components/ui.jsx';

export default function Walkthrough({ m }) {
  const { asset, page, visitUrl } = useLinks();
  const w = m.walk;
  const rooms = walkRooms(w);
  const n = w.stops.length;
  const rootRef = useRef(null);
  const api = useRef(null);
  const heard = useRef(0);       // changes of stop heard: the first is where the page opens, and is not announced
  const [stop, setStop] = useState(0);
  const [say, setSay] = useState('');
  const [live, setLive] = useState(false);
  const frame = (set, i) => asset(`walk/${m.slug}/${set}/${String(i).padStart(4, '0')}.webp`);
  const model = page(`house-models/${m.slug}`);
  const visit = visitUrl(`${m.name} house model`);

  useEffect(() => {
    const onStop = i => {
      setStop(i);
      if (heard.current++) setSay(`${w.stops[i][0]}, ${i + 1} of ${w.stops.length}`);
    };
    api.current = startWalk(rootRef.current, w, frame, onStop);
    setLive(true);
    return () => { api.current.stop(); api.current = null; };
  }, [w]);   // frame and the stops come from m, which a page never changes

  const room = w.stops[stop][0];
  return (
    <div ref={rootRef} className={cx('walk on-dark', live && 'is-live')} style={{ '--len': w.length }}>
      <div className="walk__track">
        <div className="walk__stage">
          <a className="walk__back" href={model} aria-label={`Back to the ${m.name} house model`}>
            <Icon.arrow /><span>{m.name}</span>
          </a>
          <h1 className="walk__h"><span className="sr-only">{m.name} house model: </span>Virtual walkthrough</h1>
          <a className="btn btn--sm walk__book" href={visit}><span>Book a site visit</span><Icon.arrow /></a>
          {/* a phone held upright: the room in large type above the picture, where the video's own words are small */}
          <p className="walk__now" aria-hidden="true">
            <span key={stop}><span className="walk__count">{stop + 1} of {n}</span>{room}</span>
          </p>

          <div className="walk__view" role="img" aria-label={`A finished ${m.name} house: ${room.toLowerCase()}`}>
            <img className="walk__poster" src={frame('s', 0)} srcSet={`${frame('s', 0)} 960w, ${frame('l', 0)} 1600w`} sizes="100vw"
              width="1600" height="900" alt="" role="presentation" fetchPriority="high" />
            <canvas className="walk__canvas" aria-hidden="true" />
          </div>
          <p className="walk__hint" aria-hidden="true">
            <span><span className="walk__hint--wheel">Scroll</span><span className="walk__hint--touch">Swipe up</span> to walk through</span><Icon.chev />
          </p>

          <div className="walk__rail" aria-hidden="true">
            <span className="walk__fill" />
            {w.stops.map(([r, from], i) => (
              <span key={from} className={cx('walk__dot', i < stop && 'is-past', i === stop && 'is-on')} style={{ '--at': (from / w.length).toFixed(4) }} />
            ))}
          </div>

          <nav className="walk__rooms" aria-label="Rooms">
            <ul>
              {rooms.map(([r, i]) => (
                <li key={r}>
                  <button type="button" className="walk__room" aria-current={r === room ? 'true' : undefined} onClick={() => api.current?.go(i)}>{r}</button>
                </li>
              ))}
            </ul>
          </nav>
          <noscript><p className="walk__nojs">The walkthrough needs JavaScript, which is off in this browser. The <a href={model}>{m.name}’s page</a> has its rooms and floor plan.</p></noscript>
        </div>
      </div>

      <section className="walk__end" aria-labelledby="walk-end">
        <p className="eyebrow">Virtual walkthrough</p>
        <h2 id="walk-end">That was the {m.name}.</h2>
        <p>{m.floor} sqm of floor area, {m.bedrooms} bedrooms, <span className="peso">{m.price}</span>{m.pay?.kind === 'in-house' ? ' with in-house financing' : ''}.</p>
        <div className="walk__end-cta">
          <Btn to={visit}>Book a site visit</Btn>
          <a className="btn btn--clear" href={model}><span>Back to the {m.name}</span><Icon.arrow /></a>
        </div>
        <button type="button" className="go walk__again" onClick={() => api.current?.again()}><span>Walk through again</span><Icon.arrow /></button>
        <p className="walk__note">The furniture is virtual staging, added to show how the rooms can be used. Actual lighting and colours may look different on your screen.</p>
      </section>
      <p className="sr-only" aria-live="polite">{say}</p>
    </div>
  );
}
