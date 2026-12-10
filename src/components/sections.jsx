// Pieces shared between pages: the photograph band, the ticker, the project cards and rows,
// the Joyce price table, the four steps.
import { useEffect, useRef, useState } from 'react';
import { JOYCE, STEPS, TICKER } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Crumbs, Go, Icon, Img, K, R, Ridge, RiseNow, Words } from './ui.jsx';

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
      <p className="sr-only">Amica Residences Orion in Sabatan, Orion. Amica Residences Bataan in Parang, Bagac. D’Landsource Ville in Nag-ilog, Bagac. The Joyce house model. Inner, corner and commercial lots. Based in Orion, Bataan. In business since 2014.</p>
      <div className="ticker__track" aria-hidden="true"><ul>{items}</ul><ul>{items}</ul></div>
    </section>
  );
}

// A project card on Home: the picture, the name and the facts. The whole card is the link.
export function ProjectCard({ x, i }) {
  const { page } = useLinks();
  return (
    <R as="li" className="pcard" delay={i * 100}>
      <figure className="pcard__media">
        <div className={cx('frame frame--43', x.card.plan && 'frame--plan')}>
          <Img file={x.card.img} alt={x.card.alt} sizes="(min-width: 900px) 30vw, 100vw" />
        </div>
        <span className="tag">{x.card.tag}</span>
      </figure>
      <div className="pcard__body">
        <h3 className="pcard__name">{x.name}</h3>
        <p className="pcard__where"><Icon.pin />{x.where}</p>
        <p className="pcard__lots">{x.lotTypes}: {x.lotArea}.</p>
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
      <R as="figure" kind="cover" className="prow__media">
        <div className={cx('frame frame--43', x.card.plan && 'frame--plan')}>
          <Img file={x.card.img} alt={x.card.alt} sizes="(min-width: 900px) 56vw, 100vw" />
        </div>
        <span className="tag">{x.card.tag}</span>
      </R>
      <R className="prow__plate on-dark" delay={120}>
        <h2 className="prow__name">{x.name}</h2>
        <p className="prow__where"><Icon.pin />{x.where}</p>
        <dl className="spec">
          <div><dt>Lot types</dt><dd>{x.lotTypes}</dd></div>
          <div><dt>Lot area</dt><dd>{x.lotArea}</dd></div>
          <div><dt>DHSUD License to Sell</dt><dd>{x.dhsud ? `No. ${x.dhsud.lts}` : <K what={`DHSUD License to Sell No. ng ${x.name}`} />}</dd></div>
        </dl>
        <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
      </R>
    </article>
  );
}

// The Joyce price table. Below 700 px it becomes two cards.
export function PriceTable() {
  const heads = ['House only', 'House and lot'];
  return (
    <div className="price">
      <table className="price__table">
        <caption className="sr-only">Joyce house model: price and payment terms</caption>
        <thead><tr><th scope="col">Stage</th>{heads.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {JOYCE.rows.map(([l, a, b], i) => (
            <tr key={l} className={i === 0 ? 'price__total' : undefined}><th scope="row">{l}</th><td className="peso">{a}</td><td className="peso">{b}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="price-cards">
        {heads.map((h, c) => (
          <div key={h} className="price-card">
            <h3>{h}</h3>
            <dl>{JOYCE.rows.map((row, i) => <div key={row[0]} className={i === 0 ? 'price__total' : undefined}><dt>{row[0]}</dt><dd className="peso">{row[c + 1]}</dd></div>)}</dl>
          </div>
        ))}
      </div>
    </div>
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
