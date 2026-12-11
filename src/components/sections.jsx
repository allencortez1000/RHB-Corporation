// Pieces shared between pages: the photograph band, the ticker, the project cards and rows, a project's status, the
// house model tiles, the price section with the approved words and the marketing department's channels, the way into
// a walkthrough, the four steps.
import { useEffect, useRef, useState } from 'react';
import { ASK, F, STATUS, STEPS, TICKER } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Btn, Crumbs, Email, Go, Icon, Img, Pending, R, Ridge, RiseNow, Words, nos, srcsetOf } from './ui.jsx';

// A photograph band: the photograph full bleed with the ridge line at its foot, and a green panel with the heading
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
        <figcaption className="tag pband__tag">{pic.tag}</figcaption>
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
      <p className="sr-only">Amica Residences Orion in Sabatan, Orion. Amica Residences 2 in Daan Pare, Orion. Amica Residences Parang (4PH) in Parang, Bagac. Amica North Residences in Atilano Ricardo, Bagac. D’Landsource Ville in Nag-ilog, Bagac. Six house models. In business since 2014.</p>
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
      <div className={cx('frame frame--43', x.card.plan && 'frame--plan')}>
        <Img file={x.card.img} srcset={x.card.srcset} alt={x.card.alt} sizes={sizes} />
      </div>
      <span className="tag">{x.card.tag}</span>
    </>
  );
}

// A project card on Home: the picture, the name, the place and the status. The whole card is the link.
export function ProjectCard({ x, i }) {
  const { page } = useLinks();
  return (
    <R as="li" className="pcard" delay={i * 100}>
      <figure className="pcard__media"><ProjectPic x={x} sizes="(min-width: 900px) 30vw, 100vw" /></figure>
      <div className="pcard__body">
        <h3 className="pcard__name">{x.name}</h3>
        <p className="pcard__where"><Icon.pin />{x.where}</p>
        <p className="pcard__status"><Status x={x} /></p>
        <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
      </div>
    </R>
  );
}

// One project row on Projects: a picture with its label, and a green plate. The rows are the page's sections, so their names are h2.
export function ProjectRow({ x, i }) {
  const { page } = useLinks();
  return (
    <article className={cx('prow', i % 2 && 'prow--flip')}>
      <R as="figure" kind="cover" className="prow__media"><ProjectPic x={x} sizes="(min-width: 900px) 56vw, 100vw" /></R>
      <R className="prow__plate on-dark" delay={120}>
        <h2 className="prow__name">{x.name}</h2>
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
        <span className="tag" aria-hidden="true">3D render</span>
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
