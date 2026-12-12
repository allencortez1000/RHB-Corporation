// Right after the Home hero (Facade.jsx): the office building drawn from its floor plan, walls only, to its finished
// front as the page scrolls.
// The frames, their timing and where each panel stands come from public/rabino-scroll/manifest.json;
// the words are below, drawn from the facts the rest of Home already shows. The scrolling itself is in lib/story.js.
//
// Still (no JavaScript, reduced motion, ?nomotion, Save-Data): the last frame as a picture, with the first panel only.
// The other panels repeat sections further down the page, so nothing is lost. See docs/build-story.md.
import { Fragment, useEffect, useRef, useState } from 'react';
import MANIFEST from '../../public/rabino-scroll/manifest.json';
import { F, PROJECTS, STEPS } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { still } from '../lib/reveal.js';
import { DESKTOP_QUERY, startStory } from '../lib/story.js';
import { Btn, Icon } from './ui.jsx';

const D = MANIFEST.sequences.desktop;
const M = MANIFEST.sequences.mobile;
const where = (seq, id) => (seq.chapters.find(c => c.id === id) || {}).position;

// A link to a section further down Home that glides there, and moves the focus with it.
function jump(e) {
  const id = e.currentTarget.hash.slice(1);
  const to = id && document.getElementById(id);
  if (!to) return;
  e.preventDefault();
  to.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
  if (!to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1');
  to.focus({ preventScroll: true });
}
const Down = ({ to, i }) => (
  <a className="go go--down story__in" href={`#${to}`} onClick={jump} style={{ '--i': i }}><span>{TO[to]}</span><Icon.arrow /></a>
);
const TO = { story: 'Our story', communities: 'Explore communities' };

// The entrance, played each time a panel switches on (the CSS is under "moving" in site.css): the heading's words
// rise out of a mask one by one, then each part below slides up and sharpens, --i steps of 70 ms apart.
// A heading split into words: screen readers get the whole line from aria-label, the eye gets the words.
function Rise({ as: H = 'h2', text, from = 0 }) {
  return (
    <H className="story__rise" aria-label={text}>
      {text.split(' ').map((w, k) => (
        <Fragment key={k}>{k > 0 && ' '}<span className="w" aria-hidden="true"><span style={{ '--i': from + k }}>{w}</span></span></Fragment>
      ))}
    </H>
  );
}
// One part of a panel that arrives at step i.
const In = ({ as: T = 'div', i, className, children }) => <T className={cx('story__in', className)} style={{ '--i': i }}>{children}</T>;

export default function BuildStory() {
  const { page, rel } = useLinks();
  const ref = useRef(null);
  const [mode, setMode] = useState('');   // '' until the script decides, then 'live' or 'static'

  useEffect(() => {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (still() || saveData || !('ResizeObserver' in window)) { setMode('static'); return undefined; }
    setMode('live');
    return startStory(ref.current, MANIFEST, rel);
  }, []);

  // A chapter of the manifest with no words here has no panel: "numbers" (the second and third floors rising) has had
  // none since 12 December 2026, when "The company in three numbers" came off the site. Its range stays in the
  // manifest because the renderer times the building's beats by it.
  // since2014 is only the chapter's name in the manifest: the company's start is given as August 2020 since 12 December 2026
  const content = {
    intro: (
      <>
        <In as="p" i={0} className="eyebrow">From plan to building</In>
        <Rise text="Every building starts as a plan." from={1} />
      </>
    ),
    since2014: (
      <>
        <In as="p" i={0} className="eyebrow">Since August 2020</In>
        <Rise text="Built on solid ground." from={1} />
        <In as="p" i={5}>{F.name} started in August 2020.</In>
        <Down to="story" i={6} />
      </>
    ),
    communities: (
      <>
        <In as="h2" i={0} className="eyebrow">Our communities</In>
        <ul className="story__places">
          {PROJECTS.map((x, k) => (
            <In as="li" key={x.slug} i={1 + k}>
              <a href={page('projects/' + x.slug)}><strong>{x.name}</strong><span className="story__where">{x.where}</span><span className="story__size">{x.status === 'rfo' ? 'RFO' : 'Ongoing development'}</span></a>
            </In>
          ))}
        </ul>
        <Down to="communities" i={1 + PROJECTS.length} />
      </>
    ),
    steps: (
      <>
        <Rise text="Four steps, in order." />
        <ol className="story__steps">
          {STEPS.map(([t], k) => <In as="li" key={t} i={3 + k}><span className="story__sn" aria-hidden="true">{k + 1}</span>{t}</In>)}
        </ol>
      </>
    ),
    visit: (
      <>
        <Rise text="Come see it for yourself." />
        <In i={4}><Btn to="#book" cls="btn--down" onClick={jump}>Book a site visit</Btn></In>
      </>
    ),
  };

  return (
    <section ref={ref} id="build" className={cx('story', mode && `is-${mode}`)} aria-label="From plan to building: Rabino Home Builders"
      style={{ '--story-bg': MANIFEST.backgroundColor }}>
      <div className="story__stage">
        <picture className="story__poster">
          <source media={`not all and ${DESKTOP_QUERY}`} srcSet={rel(M.posters.end.replace(/^\//, ''))} width={M.width} height={M.height} />
          <img src={rel(D.posters.end.replace(/^\//, ''))} width={D.width} height={D.height} loading="lazy" decoding="async"
            alt="3D render of a three-storey building with the Rabino Home Builders Corporation sign above its entrance" />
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
