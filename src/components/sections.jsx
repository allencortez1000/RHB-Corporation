// Pieces shared between pages: the photograph band, the ticker, the communities on Home and the project rows, a project's status, the
// house model tiles, the price section with the approved words and the marketing department's channels, the way into
// a walkthrough, the four steps.
import { useEffect, useRef, useState } from 'react';
import { ASK, F, PROJECTS, STATUS, STEPS, TICKER } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { revealClass, still, useReveal } from '../lib/reveal.js';
import { Btn, Crumbs, Email, Go, Icon, Img, Pending, R, Ridge, RiseNow, Words, nos, srcsetOf } from './ui.jsx';

// A photograph band: the photograph full bleed with the ridge line at its foot, and a black panel with the heading
// rising out of the ground into it. Used for the Home hero, the heading of most inner pages, and a band on Home.
// pic = { file, alt, tag, srcset, sizes, pos }: pos is the CSS object-position, when the subject is not centred.
// card is the content of the white card on the right. children follow the heading inside the panel.
// anchor is an id for the whole section, for links that lead to it.
export function PhotoBand({ pic, h: H = 'h1', id, anchor, title, crumbs, eyebrow, card, cls, eager, children }) {
  return (
    <section className={cx('pband on-dark', cls)} id={anchor} aria-labelledby={id}>
      <figure className="pband__pic">
        <div className="pband__img" style={pic.pos ? { '--pos': pic.pos } : undefined}>
          <Img file={pic.file} alt={pic.alt} srcset={pic.srcset} sizes={pic.sizes || '100vw'} eager={eager} />
        </div>
        <Ridge />
        {pic.tag && <figcaption className="tag pband__tag">{pic.tag}</figcaption>}
      </figure>
      <div className="pband__row">
        <div className="pband__panel">
          {crumbs && <Crumbs list={crumbs} />}
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {/* at the top of a page the words rise as it opens; further down, as the band comes into view */}
          {H === 'h1' ? <RiseNow id={id} text={title} /> : <Words as={H} id={id} text={title} />}
          {children}
        </div>
        {card && <div className="pband__card on-light">{card}</div>}
      </div>
    </section>
  );
}

export function Ticker() {
  const ref = useRef(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const items = TICKER.map((t, i) => <li key={i} className={i % 2 ? 'is-outline' : undefined}><Icon.ridge /><span>{t}</span></li>);
  return (
    <section ref={ref} className={cx('ticker on-dark', paused && 'is-paused')} aria-label="Projects and places">
      <p className="sr-only">{PROJECTS.map(x => `${x.name} in ${x.where}. `).join('')}Six house models. In business since August 2020.</p>
      {/* --n sets the time of one pass, so the line keeps its speed when words are added */}
      <div className="ticker__track" aria-hidden="true" style={{ '--n': TICKER.length }}><ul>{items}</ul><ul>{items}</ul></div>
    </section>
  );
}

// A project's development status (STATUS in facts.js), as a small label.
export const Status = ({ x }) => <span className={`status status--${x.status}`}>{STATUS[x.status]}</span>;

// One of the approved lines in place of a price or a lot (ASK in facts.js): a link to the site visit form, with the
// project or model already chosen in it.
export function AskLink({ k, about }) {
  const { visitUrl } = useLinks();
  return <a className="link" href={visitUrl(about)}>{ASK[k]}</a>;
}

// A project's picture on its card and its row, with its label. A project with no picture yet shows its name on a
// plain ground, and waits for the owner's photographs.
function ProjectPic({ x, sizes }) {
  if (!x.card) {
    return (
      <Pending what={`totoong larawan ng ${x.name}`}>
        <div className="frame frame--43 frame--none"><p className="frame__wait"><Icon.ridge /><span>Photographs to follow</span></p></div>
      </Pending>
    );
  }
  return (
    <>
      <div className={cx('frame', x.card.sign || x.card.wide ? 'frame--169 frame--still' : 'frame--43', x.card.plan && 'frame--plan')}>
        <Img file={x.card.img} srcset={x.card.srcset} alt={x.card.alt} sizes={sizes} />
      </div>
      {x.card.tag && <span className="tag">{x.card.tag}</span>}
    </>
  );
}

// Our communities on Home: a panorama carousel. The five subdivisions stand on the inside of a ring seen from its
// middle, so the one in front is the farthest and the others curve in towards the edges. Below the ring, the one in
// front: its number, name, place and status, and the link to its page; then the arrows and a dot for each.
// The cards stand round a ring seen from outside: the one in front is the nearest and the largest, and its details
// come out from under it, in a panel like a drawer. The others curve away to both sides, dimmed. The ring has ten
// places, each showing one of the five in turn, and every card moves along the ring, so going round never jumps. Turn
// it with the arrows, the dots, the arrow keys, a drag or a swipe, or by clicking a card at the side; clicking the card
// in front opens its page. The cards are pictures only, hidden from screen readers; the dots name every subdivision,
// and the panel names the one in front. Pictures are 16:9, so no sign loses letters; a site plan is shown whole.
// It also turns by itself, one community every AUTO ms, while it is on screen; the gold bar of the one in front fills
// as the time runs. It waits while the pointer is on the card in front, the details or the controls, while the
// keyboard is in it, during a drag, and while the tab is hidden; the pause button stops it until pressed again, and
// while it turns, the details are not read out at every change. Not with reduced motion: there it only moves when asked.
// See docs/design-system.md.
const RING = 10;
const AUTO = 5000;   // also the length of ccar-fill in site.css
const wrap = (n, m) => ((n % m) + m) % m;
const two = k => String(k).padStart(2, '0');

export function Communities({ onFront }) {
  const { page } = useLinks();
  const [pos, setPos] = useState(0);                // which place of the ring is in front; grows without end
  const [drag, setDrag] = useState(0);              // places moved by a drag still under way, fractional
  const drug = useRef(null);
  const [ref, state] = useReveal();
  const [auto, setAuto] = useState(false);          // it may turn by itself: known after the first paint
  const [stopped, setStopped] = useState(false);    // the pause button
  const [hold, setHold] = useState({ away: true }); // what makes it wait for now: over, focus, away (off screen), hidden
  const wait = (k, v) => setHold(h => (h[k] === v ? h : { ...h, [k]: v }));
  const n = PROJECTS.length, at = wrap(pos, n), x = PROJECTS[at];
  const playing = auto && !stopped && !drag && !Object.values(hold).some(Boolean);
  useEffect(() => { setAuto(!still() && 'IntersectionObserver' in window); }, []);
  useEffect(() => { onFront?.(at); }, [at, onFront]);
  useEffect(() => {
    const el = ref.current;
    if (!auto || !el) return undefined;
    const io = new IntersectionObserver(([e]) => wait('away', !e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const vis = () => wait('hidden', document.hidden);
    vis();
    document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [auto, ref]);
  // each move, by itself or by the visitor, starts the time again
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setPos(q => q + 1), AUTO);
    return () => clearTimeout(t);
  }, [playing, pos]);
  const go = to => setPos(p => p + to);
  const show = k => setPos(p => { let d = wrap(k - wrap(p, n), n); if (d > n / 2) d -= n; return p + d; });

  // a drag or a swipe: the ring follows the pointer, then settles on the nearest card. A drag is not a click.
  const down = e => {
    if (e.button !== 0 || e.target.closest('.ccar__info')) return;
    const px = e.currentTarget.querySelector('.ccar__card')?.offsetWidth || 300;
    drug.current = { x: e.clientX, px, moved: false };
    const move = ev => {
      const d = drug.current, dx = ev.clientX - d.x;
      if (Math.abs(dx) > 6) d.moved = true;
      if (d.moved) setDrag(dx / (d.px * 1.1));
    };
    const up = ev => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      const d = drug.current, steps = Math.round((ev.clientX - d.x) / (d.px * 1.1));
      setDrag(0);
      if (d.moved) setPos(p => p - steps);
      setTimeout(() => { if (drug.current === d) drug.current = null; }, 0);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  const key = e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  };
  const p = pos - drag;
  return (
    <div ref={ref} data-reveal="ccar" className={cx('ccar', revealClass(state), playing && 'is-playing')} role="region" aria-roledescription="carousel" aria-label="Our communities" onKeyDown={key}
      onPointerOver={e => { if (e.pointerType === 'mouse') wait('over', !!e.target.closest('.ccar__card.is-on, .ccar__info, .ccar__nav')); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') wait('over', false); }}
      onFocus={e => { if (e.target.matches(':focus-visible') && !e.target.closest('.ccar__play')) wait('focus', true); }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) || e.relatedTarget?.closest('.ccar__play')) wait('focus', false); }}>
      <div className={cx('ccar__stage', drag && 'is-dragging')} onPointerDown={down}
        onClickCapture={e => { if (drug.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}>
        <div className="ccar__ring">
          {Array.from({ length: RING }, (_, j) => {
            const d = wrap(j - p + RING / 2, RING) - RING / 2;   // where this place stands from the front, in places
            const y = PROJECTS[wrap(j, n)];
            const c = y.ccar || y.card;   // a picture of its own for the carousel, where it has one
            const far = Math.abs(d);
            return (
              <a key={j} className={cx('ccar__card', far < 0.5 && 'is-on', far > 2.4 && 'is-off')} href={page('projects/' + y.slug)}
                tabIndex={-1} aria-hidden="true" draggable={false}
                style={{ '--d': d.toFixed(3), '--c': Math.max(0, 1 - far).toFixed(3), zIndex: 10 - Math.round(far) }}
                onClick={e => { if (Math.round(d) !== 0) { e.preventDefault(); setPos(q => q + Math.round(d)); } }}>
                {c
                  ? <span className={cx('ccar__pic', c.plan && 'ccar__pic--plan')}><Img file={c.img} srcset={c.srcset} alt="" sizes="(min-width: 960px) 640px, 80vw" />{c.tag && <span className="tag">{c.tag}</span>}</span>
                  : <span className="ccar__pic ccar__pic--none"><Pending what={`totoong larawan ng ${y.name}`}><span className="ccar__wait"><Icon.ridge /><span>Photographs to follow</span></span></Pending></span>}
              </a>
            );
          })}
        </div>
        <div className="ccar__info" aria-live={playing ? 'off' : 'polite'}>
          <div key={at} className="ccar__info-in">
            <p className="ccar__tags" style={{ '--i': 0 }}>
              <Status x={x} />
              {x.dhsud && <span className="ccar__chip">DHSUD {Array.isArray(x.dhsud.lts) ? 'Licenses' : 'License'} to Sell</span>}
              {x.models && <span className="ccar__chip">Six house models</span>}
            </p>
            <h3 className="ccar__name" style={{ '--i': 1 }}>{x.name}</h3>
            <p className="ccar__where" style={{ '--i': 2 }}><Icon.pin />{x.where}</p>
            <p className="ccar__go" style={{ '--i': 2 }}><Btn to={page('projects/' + x.slug)}>Explore community<span className="sr-only">: {x.name}</span></Btn></p>
          </div>
        </div>
      </div>
      <div className="ccar__nav">
        <div className="ccar__ctrl">
          <button type="button" className="ccar__arrow ccar__arrow--prev" onClick={() => go(-1)} aria-label="Previous community"><Icon.arrow /></button>
          <span className="ccar__n" aria-hidden="true">{two(at + 1)}</span>
          <ul className="ccar__dots">
            {PROJECTS.map((y, k) => (
              <li key={y.slug}><button type="button" className={cx('ccar__dot', k === at && 'is-on')} onClick={() => show(k)} aria-current={k === at ? 'true' : undefined}><span className="sr-only">{y.name}</span></button></li>
            ))}
          </ul>
          <span className="ccar__n" aria-hidden="true">{two(n)}</span>
          <button type="button" className="ccar__arrow" onClick={() => go(1)} aria-label="Next community"><Icon.arrow /></button>
        </div>
        {auto && (
          <button type="button" className="ccar__play" onClick={() => setStopped(s => !s)} aria-label={stopped ? 'Play the carousel' : 'Pause the carousel'}>
            {stopped ? <Icon.play /> : <Icon.pause />}
          </button>
        )}
      </div>
    </div>
  );
}

// Behind Our communities on Home: the picture of the community in front of the carousel (at), whole, in black and white
// under the dark tint, as behind "Come see it for yourself."; one layer for each, the one in front fading in.
export function CommunitiesBg({ at }) {
  return (
    <div className="bg bg--whole bg--ccar" aria-hidden="true">
      {PROJECTS.map((y, k) => (y.ccar || y.card) && (
        <div key={y.slug} className={cx('bg__layer', k === at && 'is-on')}>
          <Img file={(y.ccar || y.card).img} srcset={(y.ccar || y.card).srcset} alt="" sizes="100vw" />
        </div>
      ))}
      <span className="bg__tint bg__tint--dark" />
    </div>
  );
}

// One project row on Projects: a picture with its label, and a black plate. The rows are the page's sections, so their names are h2.
export function ProjectRow({ x, i, h: H = 'h2' }) {
  const { page } = useLinks();
  return (
    <article className={cx('prow', i % 2 && 'prow--flip', (x.card?.sign || x.card?.wide) && 'prow--sign')}>
      <R as="figure" kind="cover" className="prow__media"><ProjectPic x={x} sizes="(min-width: 900px) 56vw, 100vw" /></R>
      <R className="prow__plate on-dark" delay={120}>
        <H className="prow__name">{x.name}</H>
        <p className="prow__where"><Icon.pin />{x.where}</p>
        <dl className="spec">
          <div><dt>Status</dt><dd>{STATUS[x.status]}</dd></div>
          <div><dt>Lot types</dt><dd><AskLink k="types" about={x.name} /></dd></div>
          <div><dt>Lot sizes</dt><dd><AskLink k="sizes" about={x.name} /></dd></div>
          <div><dt>DHSUD {Array.isArray(x.dhsud?.lts) ? 'Licenses' : 'License'} to Sell</dt><dd>{x.dhsud ? nos(x.dhsud.lts) : <Pending what={`DHSUD License to Sell No. ng ${x.name}`}>Not posted yet</Pending>}</dd></div>
        </dl>
        <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
      </R>
    </article>
  );
}

// A house model's tile: its render cropped square (m.render.pos keeps the house in it), with the name and the size
// straight on the picture, over a shade that rises from its foot. The whole tile is one link.
// h is the level of the name: h2 on House Models, h3 where the tiles sit under a section heading.
export function ModelTile({ m, i = 0, sizes, eager, h: H = 'h2' }) {
  const { page } = useLinks();
  return (
    <R as="li" className="mtile" delay={i * 90}>
      <a className="mtile__a" href={page('house-models/' + m.slug)}>
        <div className="mtile__pic"><Img file={m.render.file} srcset={srcsetOf(m.render)} sizes={sizes} alt="" pos={m.render.pos} eager={eager} /></div>
        <div className="mtile__text">
          {m.isNew && <span className="mtile__new">New</span>}
          <H className="mtile__name">{m.name}</H>
          <p className="mtile__facts">
            {m.floor} sqm<span aria-hidden="true"> · </span>{m.bedrooms} bedrooms<span aria-hidden="true"> · </span>{m.baths} {m.baths > 1 ? 'baths' : 'bath'}
          </p>
        </div>
        <Icon.arrow />
      </a>
    </R>
  );
}

// The marketing department's phone, email and Messenger, as a list. who: say under the number whom it rings.
export function Reach({ who = true }) {
  return (
    <dl className="spec">
      <div><dt>Phone</dt><dd><a className="link" href={`tel:${F.tel}`}>{F.phone}</a>{who && <span className="spec__more">{F.phoneTo}</span>}</dd></div>
      <div><dt>Email</dt><dd><a className="link" href={`mailto:${F.email}`}><Email /></a></dd></div>
      <div><dt>Messenger</dt><dd><a className="link" href={F.messenger} rel="noopener">Send a message</a></dd></div>
    </dl>
  );
}

// The price section of a project, a house model and How to Buy. The owner had prices, payment terms and reservation
// fees taken off (11 December 2026): in their place, the approved lines (keys of ASK) as wide links to the site visit
// form, about this project or model. Beside them, the marketing department's channels, and anything else given as aside.
export function PriceAsk({ about, keys, text, cls, aside }) {
  const { visitUrl } = useLinks();
  return (
    <section className={cx('section', cls)} aria-labelledby="price-h">
      <div className="container split split--even">
        <div className="split__text">
          <p className="eyebrow">Price and terms</p>
          <Words as="h2" id="price-h" text="Ask our marketing department." />
          <p>{text}</p>
          <ul className="ask">
            {keys.map((k, i) => (
              <R as="li" key={k} delay={i * 90}><a className="ask__a" href={visitUrl(about)}><span>{ASK[k]}</span><Icon.arrow /></a></R>
            ))}
          </ul>
        </div>
        <R className="licence">
          <h3>{F.phoneTo}</h3>
          <Reach who={false} />
          {aside}
        </R>
      </div>
    </section>
  );
}

// The way into a model's virtual walkthrough: a still from the video, and the button. The still is a second link to
// the same page, so it is left out of the tab order and of what a screen reader lists.
export function WalkIn({ m, place, cls }) {
  const { page } = useLinks();
  const url = page(`house-models/${m.slug}/walkthrough`);
  return (
    <section className={cx('section walkin', cls)} aria-labelledby="walk-h">
      <div className="container split split--flip">
        <R as="figure" kind="cover" className="walkin__pic">
          <a href={url} tabIndex={-1} aria-hidden="true">
            <div className="frame frame--169"><Img file={m.walk.still.file} srcset={srcsetOf(m.walk.still)} alt="" sizes="(min-width: 900px) 56vw, 100vw" /></div>
            <span className="walkin__go"><Icon.arrow /></span>
          </a>
          <span className="tag">Virtual walkthrough</span>
        </R>
        <div className="split__text">
          <p className="eyebrow">Virtual walkthrough</p>
          <Words as="h2" id="walk-h" text={`Step inside the ${m.name}.`} />
          <p>Go room by room through a finished {m.name} house{place && ` in ${place.name}`}, from the street to the bathroom. The furniture is virtual staging, added to show how the rooms can be used.</p>
          <Btn to={url}>Start the walkthrough</Btn>
        </div>
      </div>
    </section>
  );
}

// The four steps, joined by a dashed path that draws itself as they appear.
export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map(([t, d], i) => (
        <R as="li" key={t} className="step" delay={i * 110}>
          <span className="step__n" aria-hidden="true">{i + 1}</span>
          <h3>{t}</h3>
          <p>{d}</p>
        </R>
      ))}
    </ol>
  );
}
