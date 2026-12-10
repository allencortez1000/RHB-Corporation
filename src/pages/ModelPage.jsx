// One house model. Rendered once for each entry in MODELS (src/data/models.js).
// The heading is a green band with the model's render beside the text, whole, and its four numbers below it. Then:
// what the house includes, the walkthrough when there is one, photographs of a finished house (Joyce), the price and
// terms, sample interiors (Joyce), and the other models. The sections alternate white and mist in the order they come.
import SIZES from '../data/img-sizes.json';
import { PROJECTS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { cx, useLinks } from '../lib/links.jsx';
import { ModelTile, Terms, WalkIn } from '../components/sections.jsx';
import { Btn, Count, Crumbs, Go, Img, K, R, RiseNow, Words, srcsetOf } from '../components/ui.jsx';

const Gallery = ({ list, tag }) => (
  <div className="gallery gallery--4">
    {list.map(([f, alt], i) => (
      <R as="figure" kind="cover" key={f} delay={i * 90}>
        <div className="frame frame--34"><Img file={f} alt={alt} sizes="(min-width: 1000px) 25vw, (min-width: 600px) 50vw, 100vw" /></div>
        <span className="tag">{tag}</span>
      </R>
    ))}
  </div>
);

// The floor plans, from the architect's sheets (_build/make-plans.mjs). One plan stands beside its words, like a
// project's site plan; two or three stand side by side under them, at the same scale. Each draws itself from the top
// as it scrolls into view (CSS: "a house model's floor plans" in site.css), and opens at full size.
const FLOORS = { ground: 'Ground floor', second: 'Second floor', roofdeck: 'Roof deck' };
const floorNames = plans => plans.map(([f], i) => (i ? FLOORS[f].toLowerCase() : FLOORS[f])).join(', ').replace(/, ([^,]*)$/, ' and $1');
function Plans({ m, cls }) {
  const { asset } = useLinks();
  const one = m.plans.length === 1;
  const sizes = one ? '(min-width: 900px) 62vw, 100vw' : m.plans.length === 2 ? '(min-width: 700px) 46vw, 100vw' : '(min-width: 900px) 31vw, (min-width: 600px) 46vw, 100vw';
  const head = (
    <>
      <p className="eyebrow">Floor plan</p>
      <Words as="h2" id="plan-h" text={one ? 'Room by room.' : 'Floor by floor.'} />
      <R as="p" className="lede" delay={80}>{one ? 'The architect’s plan, with every room and its measurements in millimetres.' : `The architect’s plans of the ${floorNames(m.plans).toLowerCase()}, with every room and its measurements in millimetres.`}</R>
      <R as="p" className="note" delay={140}>Open a plan to see it at full size.</R>
    </>
  );
  const list = m.plans.map(([f, alt], i) => {
    const file = `plan-${m.slug}-${f}.webp`;
    return (
      <R as="figure" className="plan plan--draw" key={f} delay={i * 120} style={{ '--i': i }}>
        <a href={asset('img/' + file)} aria-label={`Open the ${FLOORS[f].toLowerCase()} plan of the ${m.name} at full size`}>
          <Img file={file} srcset={srcsetOf({ file, small: `plan-${m.slug}-${f}-800.webp` })} alt={alt} sizes={sizes} />
        </a>
        <span className="tag">Floor plan</span>
        {!one && <figcaption>{FLOORS[f]}</figcaption>}
      </R>
    );
  });
  return (
    <section className={cls} id="plan" aria-labelledby="plan-h">
      {one ? (
        <div className="container split split--plan">
          <header className="split__text">{head}</header>
          {list}
        </div>
      ) : (
        <div className="container">
          <header className="section__head">{head}</header>
          <div className={`plans plans--${m.plans.length}`}>{list}</div>
        </div>
      )}
    </section>
  );
}

const TITLES = { 'in-house': 'Pay it in-house.', 'pag-ibig': 'With a Pag-IBIG loan.' };
// The line under the title, from the terms themselves: 'Pay the down payment over 12 months, then the balance to the
// developer over 5 or 10 years.'
const span = (list, unit) => {
  const n = list.map(([t]) => parseInt(t, 10));
  return `${n.length > 1 ? `${n[0]} to ${n[n.length - 1]}` : n[0]} ${unit}`;
};
const lede = p => {
  const first = p.reservation ? 'Reserve, pay the down payment' : 'Pay the down payment';
  const over = p.downMonths ? ` over ${span(p.downMonths, 'months')}` : '';
  const years = p.balanceTerms.map(([t]) => parseInt(t, 10));
  return p.kind === 'pag-ibig'
    ? `${first}${over}, then pay the rest through a Pag-IBIG housing loan over ${span(p.balanceTerms, 'years')}.`
    : `${first}${over}, then pay the balance to the developer over ${years.join(' or ')} years.`;
};

export default function ModelPage({ m }) {
  const { page, visitUrl } = useLinks();
  const ask = `${m.name} house model`;
  const place = m.where && PROJECTS.find(x => x.slug === m.where);
  const [w, h] = SIZES[m.render.file];
  const stats = [[m.floor, 'sqm', 'Floor area'], [m.lot, 'sqm', 'Lot area'], [m.bedrooms, '', 'Bedrooms'], [m.baths, '', m.baths > 1 ? 'Bathrooms' : 'Bathroom']];
  // the sections after the heading alternate white and mist, whichever of them this model has
  let n = 0;
  const tone = () => cx('section', n++ % 2 && 'section--mist');
  return (
    <>
      <section className="mband on-dark" aria-labelledby="m-h">
        <div className="container mband__grid">
          <div className="mband__text">
            <Crumbs list={[['House Models', 'house-models'], [m.name, 'house-models/' + m.slug]]} />
            <p className="eyebrow">{m.isNew ? 'New house model' : 'House model'}</p>
            <RiseNow id="m-h" text={`${m.name}.`} />
            <p className="lede">{m.intro}</p>
            <p className="mband__price"><span>{m.from ? 'Starting at' : 'Total contract price'}</span> <strong className="peso">{m.price}</strong></p>
            <div className="mband__cta">
              <Btn to={visitUrl(ask)}>Ask about {m.name}</Btn>
              {m.walk && <Btn to={page(`house-models/${m.slug}/walkthrough`)} cls="btn--clear">Walk through it</Btn>}
            </div>
          </div>
          <figure className="mband__pic" style={{ '--ar': `${w} / ${h}` }}>
            <Img file={m.render.file} srcset={srcsetOf(m.render)} sizes="(min-width: 900px) 46vw, 100vw" alt={m.render.alt} eager />
            <span className="tag">3D render</span>
          </figure>
        </div>
        <div className="container">
          <ul className="stats mband__stats">
            {stats.map(([v, u, l], i) => (
              <R as="li" key={l} delay={i * 80}>
                <span className="stats__n">{/^\d+(\.\d+)?$/.test(String(v)) ? <Count n={v} /> : v}{u && <small>{u}</small>}</span>
                <span className="stats__l">{l}</span>
              </R>
            ))}
          </ul>
        </div>
      </section>

      <section className={tone()} aria-labelledby="in-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The house</p>
            <Words as="h2" id="in-h" text="What it includes." />
            <dl className="spec">
              <div><dt>Where it is built</dt><dd>{place ? <><a className="link" href={page('projects/' + place.slug)}>{place.name}</a>, {place.where}</> : <K what={`saang project itinatayo ang ${m.name}`} />}</dd></div>
              <div><dt>Floor plan</dt><dd>{m.plans ? <a className="link" href="#plan">{m.plans.length > 1 ? floorNames(m.plans) : 'Single storey'}</a> : <K what={`floor plan ng ${m.name}`} />}</dd></div>
            </dl>
          </div>
          <ul className="ticks">{m.rooms.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
      </section>

      {m.plans && <Plans m={m} cls={tone()} />}

      {m.walk && <WalkIn m={m} place={place} cls={n++ % 2 && 'section--mist'} />}

      {m.photos && (
        <section className={tone()} aria-labelledby="photos-h">
          <div className="container">
            <div className="photos__top">
              <header className="section__head">
                <p className="eyebrow">The finished house</p>
                <Words as="h2" id="photos-h" text="Outside and in." />
                <R as="p" className="lede" delay={80}>Photographs of a finished {m.name} house.</R>
              </header>
              {m.lead && (
                <R as="figure" kind="cover" className="photos__lead">
                  <div className="frame frame--1610"><Img file={m.lead.file} srcset={srcsetOf(m.lead)} sizes="(min-width: 1000px) 50vw, 100vw" alt={m.lead.alt} /></div>
                  <span className="tag">Actual photo</span>
                </R>
              )}
            </div>
            <Gallery list={m.photos} tag="Actual photo" />
          </div>
        </section>
      )}

      <section className={tone()} aria-labelledby="price-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Price and terms</p>
            <Words as="h2" id="price-h" text={m.pay ? TITLES[m.pay.kind] : 'Ask for the computation.'} />
            <R as="p" className="lede" delay={80}>{m.pay ? lede(m.pay) : `The office gives the down payment and the monthly amounts for the ${m.name} on request.`}</R>
          </header>
          <Terms m={m} />
          <p className="note">Prices and terms can change. Ask the office for the current computation before you reserve.</p>
          {!m.pay && <p className="terms__ask"><Btn to={visitUrl(ask)} cls="btn--ghost">Ask for the computation</Btn></p>}
        </div>
      </section>

      {m.ideas && (
        <section className={tone()} aria-labelledby="ideas-h">
          <div className="container">
            <header className="section__head">
              <p className="eyebrow">Sample interiors</p>
              <Words as="h2" id="ideas-h" text="Ideas for the rooms." />
              <R as="p" className="lede" delay={80}>These four pictures are 3D renders from the developer, not photographs. They show one way the rooms could be furnished.</R>
            </header>
            <Gallery list={m.ideas} tag="3D render" />
          </div>
        </section>
      )}

      <section className={tone()} aria-labelledby="more-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">House models</p>
            <Words as="h2" id="more-h" text="The other models." />
          </header>
          <ul className="mtiles mtiles--more">
            {MODELS.filter(x => x !== m).map((x, i) => (
              <ModelTile key={x.slug} m={x} i={i} h="h3" sizes="(min-width: 1100px) 19vw, (min-width: 600px) 31vw, 50vw" />
            ))}
          </ul>
          <p className="section__more"><Go to={page('house-models')}>All house models</Go></p>
        </div>
      </section>
    </>
  );
}
