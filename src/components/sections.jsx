// Pieces shared between pages: the photograph band, the ticker, the project cards and rows, the house model tiles,
// a house model's payment terms, the way into a walkthrough, the four steps.
import { useEffect, useRef, useState } from 'react';
import { STEPS, TICKER } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Btn, Crumbs, Go, Icon, Img, K, R, Ridge, RiseNow, Words, nos, srcsetOf } from './ui.jsx';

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
      <p className="sr-only">Amica Residences Orion in Sabatan, Orion. Amica Residences 2 in Daang Pare, Orion. Amica Residences Bataan in Parang, Bagac. Amica North Residences in Atilano Ricardo, Bagac. D’Landsource Ville in Nag-ilog, Bagac. Six house models. Inner, corner and commercial lots. Based in Orion, Bataan. In business since 2014.</p>
      {/* --n sets the time of one pass, so the line keeps its speed when words are added */}
      <div className="ticker__track" aria-hidden="true" style={{ '--n': TICKER.length }}><ul>{items}</ul><ul>{items}</ul></div>
    </section>
  );
}

// A project's picture on its card and its row, with its label. A project with no picture yet shows a placeholder.
function ProjectPic({ x, sizes }) {
  if (!x.card) return <div className="frame frame--43 frame--none"><K what={`totoong larawan ng ${x.name}`} /></div>;
  return (
    <>
      <div className={cx('frame frame--43', x.card.plan && 'frame--plan')}>
        <Img file={x.card.img} srcset={x.card.srcset} alt={x.card.alt} sizes={sizes} />
      </div>
      <span className="tag">{x.card.tag}</span>
    </>
  );
}

// A project card on Home: the picture, the name and the facts. The whole card is the link.
// While its lots are not known the card leaves that line out; its own page shows the placeholders.
export function ProjectCard({ x, i }) {
  const { page } = useLinks();
  return (
    <R as="li" className="pcard" delay={i * 100}>
      <figure className="pcard__media"><ProjectPic x={x} sizes="(min-width: 900px) 30vw, 100vw" /></figure>
      <div className="pcard__body">
        <h3 className="pcard__name">{x.name}</h3>
        <p className="pcard__where"><Icon.pin />{x.where}</p>
        {x.lotTypes && <p className="pcard__lots">{x.lotTypes}: {x.lotArea}.</p>}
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
          <div><dt>Lot types</dt><dd>{x.lotTypes || <K what={`lot types ng ${x.name}`} />}</dd></div>
          <div><dt>Lot area</dt><dd>{x.lotArea || <K what={`lot area ng ${x.name}`} />}</dd></div>
          <div><dt>DHSUD {Array.isArray(x.dhsud?.lts) ? 'Licenses' : 'License'} to Sell</dt><dd>{x.dhsud ? nos(x.dhsud.lts) : <K what={`DHSUD License to Sell No. ng ${x.name}`} />}</dd></div>
        </dl>
        <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
      </R>
    </article>
  );
}

// A house model's tile: its render cropped square (m.render.pos keeps the house in it), with the name, the size and
// the price straight on the picture, over a shade that rises from its foot. The whole tile is one link.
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
          <p className="mtile__price">{m.from && <span>From </span>}<strong className="peso">{m.price}</strong></p>
        </div>
        <Icon.arrow />
      </a>
    </R>
  );
}

// A house model's payment terms, as its flyer gives them: the total contract price, then the reservation (when the
// flyer gives one), the down payment and the balance (or the Pag-IBIG loan), each with its monthly amounts. Without
// published terms: the price and a placeholder.
const num = s => Number(String(s).replace(/[^\d.]/g, ''));
export function Terms({ m }) {
  const p = m.pay;
  const ibig = p?.kind === 'pag-ibig';
  // the share of the price paid before the balance, named only when it is a whole percentage (20 for every model)
  const share = p && ((num(p.reservation || 0) + num(p.down)) * 100) / num(m.price);
  const shareText = !Number.isInteger(share) ? 'Paid in monthly instalments.'
    : p.reservation ? `With the reservation, ${share}% of the price. Pay it monthly over:` : `${share}% of the price, paid monthly over:`;
  const stages = p ? [
    p.reservation && { name: 'Reservation', amount: p.reservation, text: 'Holds the house you have chosen.' },
    { name: 'Down payment', amount: p.down, text: shareText, list: p.downMonths,
      missing: <p><K what={`ilang buwan ang hulog ng down payment ng ${m.name}`} /></p> },
    { name: ibig ? 'Pag-IBIG loan' : 'Balance', amount: p.balance,
      text: ibig ? 'The loan, paid monthly to Pag-IBIG over:' : 'Paid monthly over:', list: p.balanceTerms },
  ].filter(Boolean) : [];
  return (
    <div className="terms">
      <p className="terms__total">
        <span className="terms__l">{m.from ? 'Starting at' : 'Total contract price'}</span>
        <strong className="peso">{m.price}</strong>
        {p && <span className="terms__fin">{ibig ? 'Pag-IBIG financing' : 'In-house financing'}</span>}
      </p>
      {p ? (
        <ol className="terms__steps" style={{ '--n': stages.length }}>
          {stages.map((s, i) => <Stage key={s.name} n={i + 1} {...s} />)}
        </ol>
      ) : (
        <p className="terms__none">The payment terms for {m.name} are not published yet. <K what={`hulog at financing ng ${m.name}`} /></p>
      )}
    </div>
  );
}
function Stage({ n, name, amount, text, list, missing }) {
  return (
    <R as="li" className="terms__stage" delay={(n - 1) * 110}>
      <span className="terms__n" aria-hidden="true">{n}</span>
      <h3>{name}</h3>
      <p className="terms__amt peso">{amount}</p>
      <p className="terms__text">{text}</p>
      {list ? (
        <dl className="terms__opts">
          {list.map(([t, a]) => <div key={t}><dt>{t}</dt><dd><span className="peso">{a}</span> a month</dd></div>)}
        </dl>
      ) : missing}
    </R>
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
