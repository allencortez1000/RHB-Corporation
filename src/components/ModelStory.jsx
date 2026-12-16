// On the page of a house model with a story (Melvin, Joyce, Kasandra, Karla, Athena, Hera), right after its heading: the house drawn from its floor
// plan to the finished house as the page scrolls, with the size of each room on the way. The same engine as the
// building story on Home (lib/story.js) and the same look (site.css, "Home: the building story"), with each house's own
// frames and timing (public/<slug>-scroll/manifest.json, rendered by _build/<slug>/render.mjs).
//
// Still (no JavaScript, reduced motion, ?nomotion, Save-Data): the last frame as a picture, with the first panel only.
// See docs/melvin-story.md, docs/joyce-story.md, docs/kasandra-story.md, docs/karla-story.md, docs/athena-story.md and docs/hera-story.md.
import { Fragment, useEffect, useRef, useState } from 'react';
import MELVIN from '../../public/melvin-scroll/manifest.json';
import JOYCE from '../../public/joyce-scroll/manifest.json';
import KASANDRA from '../../public/kasandra-scroll/manifest.json';
import KARLA from '../../public/karla-scroll/manifest.json';
import ATHENA from '../../public/athena-scroll/manifest.json';
import HERA from '../../public/hera-scroll/manifest.json';
import { cx, useLinks } from '../lib/links.jsx';
import { still } from '../lib/reveal.js';
import { DESKTOP_QUERY, startStory } from '../lib/story.js';
import { Btn, Icon } from './ui.jsx';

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
const NOTE = 'Sizes are measured on the architect’s plan, wall centre to wall centre, rounded to 10 cm.';

// Each house: its frames, the words on the poster, and one panel per chapter of its manifest (same ids, in the same
// order; the first must be intro and the last visit). The sizes are measured on the architect's plan, wall centre to
// wall centre, and rounded to 10 cm; the same sizes are painted into the frames (ROOMS and TAGS in
// _build/<slug>/scene.js). Change both together.
const STORIES = {
  melvin: {
    manifest: MELVIN,
    alt: 'a single-storey house with a steel carport and a wood-slat fence',
    content: m => ({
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
          <In as="p" i={6} className="story__note">{NOTE}</In>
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
    }),
  },
  joyce: {
    manifest: JOYCE,
    alt: 'a two-storey house with a balcony, behind a steel gate and fence',
    content: m => ({
      intro: (
        <>
          <In as="p" i={0} className="eyebrow">From plan to house</In>
          <Rise text={`The ${m.name}, from its plan.`} from={1} />
          <In as="p" i={6} className="story__lede">Two storeys with {m.floor} sqm of floor area, on a plan 6 by 9 metres, carpark included.</In>
        </>
      ),
      rooms: (
        <>
          <In as="p" i={0} className="eyebrow">Room by room</In>
          <Rise text="Two floors on a small lot." from={1} />
          <In as="p" i={6} className="story__lede">Living and dining, a kitchen and a toilet and bath downstairs; two bedrooms, a second toilet and bath and a balcony upstairs.</In>
          <In as="p" i={7} className="story__note">{NOTE}</In>
        </>
      ),
      ground: (
        <>
          <In as="p" i={0} className="eyebrow">Ground floor</In>
          <Rise text="Living, kitchen and bath." from={1} />
          <Facts from={5} list={[['Living and dining', 'With the stairs', '3.1 × 5.8 m'], ['Kitchen', 'At the back', '4.4 × 1.5 m'], ['Common CR', '', '1.4 × 2.1 m']]} />
        </>
      ),
      upstairs: (
        <>
          <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
          <Rise text="Two bedrooms upstairs." from={1} />
          <Facts from={4} list={[['Master’s bedroom', 'At the front, with the balcony', '3.1 × 3.0 m'], ['Bedroom 1', 'Over the carpark', '2.6 × 3.1 m'], ['Common CR', '', '1.4 × 1.0 m']]} />
        </>
      ),
      outside: (
        <>
          <In as="p" i={0} className="eyebrow">Outside</In>
          <Rise text="Room for the car." from={1} />
          <Facts from={5} list={[['Carpark', '', '2.8 × 5.3 m'], ['Balcony', 'Off the master’s bedroom', '3.2 × 1.6 m'], ['Service area', 'Behind the kitchen', '1.5 × 1.5 m']]} />
        </>
      ),
    }),
  },
  kasandra: {
    manifest: KASANDRA,
    alt: 'a two-storey house with a long balcony, behind a cream gate and fence',
    content: m => ({
      intro: (
        <>
          <In as="p" i={0} className="eyebrow">From plan to house</In>
          <Rise text={`The ${m.name}, from its plan.`} from={1} />
          <In as="p" i={6} className="story__lede">Two storeys with {m.floor} sqm of floor area, on a plan 6 by 8.9 metres, carpark and garden included.</In>
        </>
      ),
      rooms: (
        <>
          <In as="p" i={0} className="eyebrow">Room by room</In>
          <Rise text="Two floors, room by room." from={1} />
          <In as="p" i={6} className="story__lede">Living room, dining room, kitchen and a toilet and bath downstairs; two bedrooms, a second toilet and bath and a long balcony upstairs.</In>
          <In as="p" i={7} className="story__note">{NOTE}</In>
        </>
      ),
      ground: (
        <>
          <In as="p" i={0} className="eyebrow">Ground floor</In>
          <Rise text="Living, dining and kitchen." from={1} />
          <Facts from={5} list={[['Living room', 'At the front', '3.2 × 3.0 m'], ['Dining room', 'Open to the kitchen', '3.2 × 3.3 m'], ['Kitchen', 'With a side door', '2.8 × 3.3 m'], ['T&B', 'At the back', '2.1 × 1.2 m']]} />
        </>
      ),
      upstairs: (
        <>
          <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
          <Rise text="Two bedrooms upstairs." from={1} />
          <Facts from={4} list={[['Master’s bedroom', 'At the front', '3.2 × 3.3 m'], ['Bedroom 1', 'Onto the balcony', '2.8 × 4.1 m'], ['T&B', '', '2.0 × 1.6 m']]} />
        </>
      ),
      outside: (
        <>
          <In as="p" i={0} className="eyebrow">Outside</In>
          <Rise text="Room for the car." from={1} />
          <Facts from={5} list={[['Carpark', '', '2.8 × 4.4 m'], ['Balcony', 'Before bedroom 1, and on along the front', '2.8 × 3.5 m'], ['Garden area', 'Before the living room', '3.2 × 1.4 m']]} />
        </>
      ),
    }),
  },
  karla: {
    manifest: KARLA,
    alt: 'a two-storey house with a glass balcony, behind a fence clad in white marble',
    content: m => ({
      intro: (
        <>
          <In as="p" i={0} className="eyebrow">From plan to house</In>
          <Rise text={`The ${m.name}, from its plan.`} from={1} />
          <In as="p" i={6} className="story__lede">Two storeys with {m.floor} sqm of floor area, on a plan 8 by 9.9 metres, carpark and service area included.</In>
        </>
      ),
      rooms: (
        <>
          <In as="p" i={0} className="eyebrow">Room by room</In>
          <Rise text="Three bedrooms on two floors." from={1} />
          <In as="p" i={6} className="story__lede">Living room, dining, kitchen and a common CR downstairs; three bedrooms, a second living room, two more toilet and baths and a balcony upstairs.</In>
          <In as="p" i={7} className="story__note">{NOTE}</In>
        </>
      ),
      ground: (
        <>
          <In as="p" i={0} className="eyebrow">Ground floor</In>
          <Rise text="Living, dining and kitchen." from={1} />
          <Facts from={5} list={[['Living room', 'At the front', '3.1 × 3.8 m'], ['Dining', 'Open to the living room', '3.1 × 2.7 m'], ['Kitchen', 'Beside the dining', '3.3 × 2.8 m'], ['Common CR', 'Under the stairs', '2.0 × 1.2 m']]} />
        </>
      ),
      upstairs: (
        <>
          <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
          <Rise text="Three bedrooms upstairs." from={1} />
          <Facts from={4} list={[['Master’s bedroom', 'At the front, with its own T&B', '3.3 × 4.9 m'], ['Bedroom 1', 'Onto the balcony', '3.1 × 2.5 m'], ['Bedroom 2', 'At the back', '3.3 × 2.8 m'], ['Living room 2', 'At the top of the stairs', '3.1 × 2.8 m']]} />
        </>
      ),
      outside: (
        <>
          <In as="p" i={0} className="eyebrow">Outside</In>
          <Rise text="Room for the car." from={1} />
          <Facts from={5} list={[['Carpark', 'With the carport', '3.3 × 5.9 m'], ['Balcony', 'Along the front and the side', '1.0 m deep'], ['Service area', 'Along the side', '1.6 × 7.8 m']]} />
        </>
      ),
    }),
  },
  athena: {
    manifest: ATHENA,
    alt: 'a house of three levels with wood fins in a white frame and a pergola on the roof deck, behind a black gate',
    content: m => ({
      intro: (
        <>
          <In as="p" i={0} className="eyebrow">From plan to house</In>
          <Rise text={`The ${m.name}, from its plan.`} from={1} />
          <In as="p" i={6} className="story__lede">Two storeys and a roof deck, with {m.floor} sqm of floor area, on a lot 8 by 13.4 metres, garage and carport included.</In>
        </>
      ),
      rooms: (
        <>
          <In as="p" i={0} className="eyebrow">Room by room</In>
          <Rise text="Two floors and a roof deck." from={1} />
          <In as="p" i={6} className="story__lede">Living and dining, a kitchen and a common CR downstairs; three bedrooms, a common CR and the master’s T&amp;B upstairs; and an open roof deck on top.</In>
          <In as="p" i={7} className="story__note">{NOTE}</In>
        </>
      ),
      ground: (
        <>
          <In as="p" i={0} className="eyebrow">Ground floor</In>
          <Rise text="Living, dining and kitchen." from={1} />
          <Facts from={5} list={[['Living and dining', 'Open to the garage through glass doors', '3.6 × 5.5 m'], ['Kitchen', 'Beside the stairs', '2.3 × 4.3 m'], ['Common CR', 'At the back', '2.3 × 1.9 m']]} />
        </>
      ),
      upstairs: (
        <>
          <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
          <Rise text="Three bedrooms upstairs." from={1} />
          <Facts from={4} list={[['Master’s bedroom', 'At the front, with its own T&B', '3.6 × 4.0 m'], ['Bedroom 1', 'At the back', '2.3 × 3.9 m'], ['Bedroom 2', 'At the back', '3.6 × 2.1 m'], ['Common CR', '', '1.8 × 1.6 m']]} />
        </>
      ),
      outside: (
        <>
          <In as="p" i={0} className="eyebrow">Outside and on top</In>
          <Rise text="Room for the car, and a roof deck." from={1} />
          <Facts from={8} list={[['Garage', 'Under the master’s bedroom', '3.6 × 3.8 m'], ['Carport', 'Before the garage, to the gate', '3.6 × 3.1 m'], ['Roof deck', 'Up a third flight, with a pergola', '3.6 × 9.3 m']]} />
        </>
      ),
    }),
  },
  hera: {
    manifest: HERA,
    alt: 'a white house with an arch lined in brick, a curved brick corner and a tall grey frame, behind a black gate with the number 28',
    content: m => ({
      intro: (
        <>
          <In as="p" i={0} className="eyebrow">From plan to house</In>
          <Rise text={`The ${m.name}, from its plan.`} from={1} />
          <In as="p" i={6} className="story__lede">Two storeys and a roof deck, with {m.floor} sqm of floor area, on a lot 8 by 15 metres, garage included.</In>
        </>
      ),
      rooms: (
        <>
          <In as="p" i={0} className="eyebrow">Room by room</In>
          <Rise text="Four bedrooms on two floors." from={1} />
          <In as="p" i={6} className="story__lede">Living, dining and kitchen, bedroom 1, a T&amp;B and a powder room downstairs; the master’s bedroom, bedrooms 2 and 3 and two T&amp;B upstairs; and a roof deck on top.</In>
          <In as="p" i={7} className="story__note">{NOTE}</In>
        </>
      ),
      ground: (
        <>
          <In as="p" i={0} className="eyebrow">Ground floor</In>
          <Rise text="Living, dining and a bedroom." from={1} />
          <Facts from={5} list={[['Living area', 'At the front, onto the porch', '4.8 × 2.9 m'], ['Dining area', 'Open to the kitchen', '4.7 × 4.2 m'], ['Kitchen', 'At the back, with an island', '3.4 × 2.1 m'], ['Bedroom 1', 'On the ground floor', '3.4 × 3.1 m']]} />
        </>
      ),
      upstairs: (
        <>
          <In as="p" i={0} className="eyebrow">{m.bedrooms} bedrooms</In>
          <Rise text="Three more bedrooms upstairs." from={1} />
          <Facts from={4} list={[['Master’s bedroom', 'At the front, with its T&B and balcony', '5.6 × 2.9 m'], ['Bedroom 2', 'At the back', '3.5 × 3.1 m'], ['Bedroom 3', 'At the back', '3.4 × 3.1 m'], ['T&B', 'Off the hall', '2.4 × 2.6 m']]} />
        </>
      ),
      outside: (
        <>
          <In as="p" i={0} className="eyebrow">Outside and on top</In>
          <Rise text="Room for the car, and a roof deck." from={1} />
          <Facts from={8} list={[['Garage', 'Beside the living area, to the gate', '3.2 × 5.8 m'], ['Balcony', 'Behind the arch', '0.85 m deep'], ['Roof deck', 'Up a third flight, part under a roof', '6.8 × 11.0 m']]} />
        </>
      ),
    }),
  },
};

export default function ModelStory({ m }) {
  const { visitUrl, rel } = useLinks();
  const ref = useRef(null);
  const [mode, setMode] = useState('');   // '' until the script decides, then 'live' or 'static'
  const story = STORIES[m.slug];
  const MANIFEST = story.manifest;
  const D = MANIFEST.sequences.desktop;
  const M = MANIFEST.sequences.mobile;

  useEffect(() => {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (still() || saveData || !('ResizeObserver' in window)) { setMode('static'); return undefined; }
    setMode('live');
    return startStory(ref.current, MANIFEST, rel);
  }, [MANIFEST]);

  const content = {
    ...story.content(m),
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
            alt={`3D render of the ${m.name} house model from the street: ${story.alt}`} />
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
