// On the Melvin's page, right after its heading: the house drawn from its floor plan to the finished house as the page
// scrolls, with the size of each room on the way. The same engine as the building story on Home (lib/story.js) and the
// same look (site.css, "Home: the building story"), with its own frames and timing (public/melvin-scroll/manifest.json,
// rendered by _build/melvin/render.mjs).
//
// Still (no JavaScript, reduced motion, ?nomotion, Save-Data): the last frame as a picture, with the first panel only.
// The sizes are also on the floor plan further down the page. See docs/melvin-story.md.
import { Fragment, useEffect, useRef, useState } from 'react';
import MANIFEST from '../../public/melvin-scroll/manifest.json';
import { cx, useLinks } from '../lib/links.jsx';
import { still } from '../lib/reveal.js';
import { DESKTOP_QUERY, startStory } from '../lib/story.js';
import { Btn, Icon } from './ui.jsx';

const D = MANIFEST.sequences.desktop;
const M = MANIFEST.sequences.mobile;
const where = (seq, id) => (seq.chapters.find(c => c.id === id) || {}).position;

// A heading split into words that rise one by one (CSS: "moving" under the building story in site.css); screen
// readers get the whole line from aria-label.
function Rise({ text, from = 0 }) {
  return (
    <h2 className="story__rise" aria-label={text}>
      {text.split(' ').map((w, k) => (
        <Fragment key={k}>{k > 0 && ' '}<span className="w" aria-hidden="true"><span style={{ '--i': from + k }}>{w}</span></span></Fragment>
      ))}
    </h2>
  );
}
const In = ({ as: T = 'div', i, className, children }) => <T className={cx('story__in', className)} style={{ '--i': i }}>{children}</T>;
// rooms and their sizes: [name, where, size]
const Facts = ({ list, from }) => (
  <ul className="story__facts">
    {list.map(([name, place, size], k) => (
      <In as="li" key={name} i={from + k}><strong>{name}</strong>{place && <span className="story__where">{place}</span>}<span className="story__size">{size}</span></In>
    ))}
  </ul>
);

// The sizes are measured on the architect's plan, wall centre to wall centre, and rounded to 10 cm; the same sizes are
// painted into the frames (ROOMS and TAGS in _build/melvin/scene.js). Change both together.
export default function ModelStory({ m }) {
  const { visitUrl, rel } = useLinks();
  const ref = useRef(null);
  const [mode, setMode] = useState('');   // '' until the script decides, then 'live' or 'static'

  useEffect(() => {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (still() || saveData || !('ResizeObserver' in window)) { setMode('static'); return undefined; }
    setMode('live');
    return startStory(ref.current, MANIFEST, rel);
  }, []);

  const content = {
    intro: (
      <>
        <In as="p" i={0} className="eyebrow">From plan to house</In>
        <Rise text={`The ${m.name}, from its plan.`} from={1} />
        <In as="p" i={6} className="story__lede">One storey with {m.floor} sqm of floor area, on a plan 8 by 10 metres, carport and yard included.</In>
      </>
    ),
    rooms: (
      <>
        <In as="p" i={0} className="eyebrow">Room by room</In>
        <Rise text="Everything on one floor." from={1} />
        <In as="p" i={5} className="story__lede">Two bedrooms, a toilet and bath, a living and dining area, a kitchen, a service area and a carport.</In>
        <In as="p" i={6} className="story__note">Sizes are measured on the architect’s plan, wall centre to wall centre, rounded to 10 cm.</In>
      </>
    ),
    bedrooms: (
      <>
        <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
        <Rise text="Two bedrooms." from={1} />
        <Facts from={3} list={[['Bedroom 1', 'At the front', '5.0 × 2.8 m'], ['Bedroom 2', 'At the back', '2.5 × 3.1 m']]} />
      </>
    ),
    living: (
      <>
        <In as="p" i={0} className="eyebrow">Living, kitchen and bath</In>
        <Rise text="Open living and kitchen." from={1} />
        <Facts from={5} list={[['Living and dining', '', '2.5 × 5.5 m'], ['Kitchen', '', '1.6 × 4.2 m'], ['Toilet and bath', '', '2.3 × 1.4 m']]} />
      </>
    ),
    outside: (
      <>
        <In as="p" i={0} className="eyebrow">Outside</In>
        <Rise text="Room for the car." from={1} />
        <Facts from={5} list={[['Carport', '', '2.9 × 5.7 m'], ['Service area', 'Beside the kitchen', '1.3 × 4.2 m'], ['Front yard', '', '5.0 × 1.6 m']]} />
      </>
    ),
    visit: (
      <>
        <Rise text={`${m.floor} sqm, ready to see.`} />
        <In i={4}><Btn to={visitUrl(`${m.name} house model`)}>Ask about {m.name}</Btn></In>
      </>
    ),
  };

  return (
    <section ref={ref} id="from-plan" className={cx('story', 'story--model', mode && `is-${mode}`)} aria-label={`The ${m.name}, from its plan to the finished house`}
      style={{ '--story-bg': MANIFEST.backgroundColor }}>
      <div className="story__stage">
        <picture className="story__poster">
          <source media={`not all and ${DESKTOP_QUERY}`} srcSet={rel(M.posters.end.replace(/^\//, ''))} width={M.width} height={M.height} />
          <img src={rel(D.posters.end.replace(/^\//, ''))} width={D.width} height={D.height} loading="lazy" decoding="async"
            alt={`3D render of the ${m.name} house model from the street: a single-storey house with a steel carport and a wood-slat fence`} />
        </picture>
        <canvas className="story__canvas" aria-hidden="true" />
        {D.chapters.filter(c => content[c.id]).map(c => (
          <div key={c.id} className="story__panel" data-ch={c.id} data-d={c.position} data-m={where(M, c.id)}>
            {content[c.id]}
          </div>
        ))}
        <p className="story__hint" aria-hidden="true"><span>Scroll to explore</span><Icon.chev /></p>
        <ol className="story__rail" aria-hidden="true">{D.chapters.map(c => <li key={c.id} />)}</ol>
      </div>
    </section>
  );
}
