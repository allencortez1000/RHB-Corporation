// One house model. Rendered once for each entry in MODELS (src/data/models.js).
// The heading is a black band with the model's render beside the text, whole, and its four numbers below it. Then the
// scroll story from the floor plan to the finished house, when the model has one (story: the Melvin, the Joyce, the
// Kasandra, the Karla, the Athena and the Hera). Then:
// what the house includes and where it is offered, the floor plans (not when there is a story: it shows the plan, so
// the owner had the plan section taken off the Melvin's page on 14 December 2026), the walkthrough when there is one, photographs of
// a finished house (Joyce), the price section (no prices: the approved lines, ASK in facts.js), sample interiors
// (Joyce), and the other models. The sections alternate white and mist in the order they come.
import SIZES from '../data/img-sizes.json';
import { ASK, PROJECTS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { cx, useLinks } from '../lib/links.jsx';
import { ModelTile, PriceAsk, WalkIn } from '../components/sections.jsx';
import ModelStory from '../components/ModelStory.jsx';
import { Btn, Count, Crumbs, Go, Img, K, Pending, R, RiseNow, Words, srcsetOf } from '../components/ui.jsx';
import { Zoom, useViewer } from '../components/Viewer.jsx';

// Photographs or renders, four to a row. Each opens in the viewer of its set, as picture from + i. tag: the label on
// each, if any. Photographs and renders carry no label: renders since 11 December 2026, and "Actual photo" was
// taken off on 12 December 2026, both at the owner's word.
const Gallery = ({ list, tag, open, from = 0 }) => (
  <div className="gallery gallery--4">
    {list.map(([f, alt], i) => (
      <R as="figure" kind="cover" key={f} delay={i * 90}>
        <Zoom file={f} onClick={open(from + i)} label={`Enlarge: ${alt}`}>
          <div className="frame frame--34"><Img file={f} alt={alt} sizes="(min-width: 1000px) 25vw, (min-width: 600px) 50vw, 100vw" /></div>
        </Zoom>
        {tag && <span className="tag">{tag}</span>}
      </R>
    ))}
  </div>
);
const pictures = (list, tag) => list.map(([file, alt]) => ({ file, alt, tag }));

// The floor plans, from the architect's sheets (_build/make-plans.mjs). One plan stands beside its words, like a
// project's site plan; two or three stand side by side under them, at the same scale. Each draws itself from the top
// as it scrolls into view (CSS: "a house model's floor plans" in site.css), and opens on the whole screen (Viewer.jsx).
const FLOORS = { ground: 'Ground floor', second: 'Second floor', roofdeck: 'Roof deck' };
const floorNames = plans => plans.map(([f], i) => (i ? FLOORS[f].toLowerCase() : FLOORS[f])).join(', ').replace(/, ([^,]*)$/, ' and $1');
function Plans({ m, cls }) {
  const one = m.plans.length === 1;
  const file = f => `plan-${m.slug}-${f}.webp`;
  const view = useViewer(m.plans.map(([f, alt]) => ({ file: file(f), alt, tag: 'Floor plan', caption: one ? '' : FLOORS[f] })),
    `${one ? 'Floor plan' : 'Floor plans'} of the ${m.name}`);
  const sizes = one ? '(min-width: 900px) 62vw, 100vw' : m.plans.length === 2 ? '(min-width: 700px) 46vw, 100vw' : '(min-width: 900px) 31vw, (min-width: 600px) 46vw, 100vw';
  const head = (
    <>
      <p className="eyebrow">Floor plan</p>
      <Words as="h2" id="plan-h" text={one ? 'Room by room.' : 'Floor by floor.'} />
      <R as="p" className="lede" delay={80}>{one ? 'The architect’s plan, with every room and its measurements in millimetres.' : `The architect’s plans of the ${floorNames(m.plans).toLowerCase()}, with every room and its measurements in millimetres.`}</R>
      <R as="p" className="note" delay={140}>Open a plan to see it on the whole screen.</R>
    </>
  );
  const list = m.plans.map(([f, alt], i) => (
    <R as="figure" className="plan plan--draw" key={f} delay={i * 120} style={{ '--i': i }}>
      <Zoom file={file(f)} onClick={view.open(i)} label={`Enlarge the ${FLOORS[f].toLowerCase()} plan of the ${m.name}`}>
        <Img file={file(f)} srcset={srcsetOf({ file: file(f), small: `plan-${m.slug}-${f}-800.webp` })} alt={alt} sizes={sizes} />
      </Zoom>
      <span className="tag">Floor plan</span>
      {!one && <figcaption>{FLOORS[f]}</figcaption>}
    </R>
  ));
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
      {view.viewer}
    </section>
  );
}

// The storeys, from the plans: [number, label]. A roof deck is not a storey, but the label says it is there.
const storeys = plans => {
  const n = plans.filter(([f]) => f !== 'roofdeck').length;
  return [n, (n > 1 ? 'Storeys' : 'Storey') + (plans.some(([f]) => f === 'roofdeck') ? ' and a roof deck' : '')];
};
// The projects where the six models are offered (models: true in PROJECTS)
const OFFERED = PROJECTS.filter(x => x.models);

export default function ModelPage({ m }) {
  const { page, visitUrl } = useLinks();
  const ask = `${m.name} house model`;
  const place = m.where && PROJECTS.find(x => x.slug === m.where);
  const [w, h] = SIZES[m.render.file];
  const [floors, floorsLabel] = storeys(m.plans);
  const stats = [[m.floor, 'sqm', 'Floor area'], [floors, '', floorsLabel], [m.bedrooms, '', 'Bedrooms'], [m.baths, '', m.baths > 1 ? 'Bathrooms' : 'Bathroom']];
  // the photographs, the wide one first, and the sample interiors each open in a viewer of their own
  const lead = m.lead ? [{ file: m.lead.file, alt: m.lead.alt }] : [];
  const photos = useViewer(m.photos ? [...lead, ...pictures(m.photos)] : [], `Photographs of a finished ${m.name} house`);
  const ideas = useViewer(m.ideas ? pictures(m.ideas) : [], `Sample interiors for the ${m.name}: 3D renders, not photographs`);
  // the sections after the heading alternate white and mist, whichever of them this model has
  let n = 0;
  const tone = () => cx('section', n++ % 2 && 'section--cream');
  return (
    <>
      <section className="mband on-dark" aria-labelledby="m-h">
        <div className="container mband__grid">
          <div className="mband__text">
            <Crumbs list={[['House Models', 'house-models'], [m.name, 'house-models/' + m.slug]]} />
            <p className="eyebrow">{m.isNew ? 'New house model' : 'House model'}</p>
            <RiseNow id="m-h" text={`${m.name}.`} />
            <p className="lede">{m.intro}</p>
            <p className="mband__price"><span>Price and terms</span> <a href={visitUrl(ask)}>{ASK.price}</a></p>
            <div className="mband__cta">
              <Btn to={visitUrl(ask)}>Ask about {m.name}</Btn>
              {m.walk && <Btn to={page(`house-models/${m.slug}/walkthrough`)} cls="btn--clear">Walk through it</Btn>}
            </div>
          </div>
          <figure className="mband__pic" style={{ '--ar': `${w} / ${h}` }}>
            <Img file={m.render.file} srcset={srcsetOf(m.render)} sizes="(min-width: 900px) 46vw, 100vw" alt={m.render.alt} eager />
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

      {m.story && <ModelStory m={m} />}

      <section className={tone()} aria-labelledby="in-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The house</p>
            <Words as="h2" id="in-h" text="What it includes." />
            <dl className="spec">
              <div><dt>Offered in</dt><dd><ul className="offered">{OFFERED.map(x => <li key={x.slug}><a className="link" href={page('projects/' + x.slug)}>{x.name}</a></li>)}</ul></dd></div>
              <div><dt>Floor plan</dt><dd>{m.plans ? <a className="link" href={m.story ? '#from-plan' : '#plan'}>{m.plans.length > 1 ? floorNames(m.plans) : 'Single storey'}</a> : <K what={`floor plan ng ${m.name}`} />}</dd></div>
            </dl>
            <p className="note">A model offered in a project is not a promise of a unit ready now. Ask our marketing department which units are available.</p>
            {!m.walk && <Pending what={`walkthrough video ng ${m.name}`} />}
            <Pending what={`floor area ng ${m.name}: wala sa floor plan, galing sa flyer (${m.floor} sqm)`} />
          </div>
          <ul className="ticks">{m.rooms.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
      </section>

      {m.plans && !m.story && <Plans m={m} cls={tone()} />}

      {m.walk && <WalkIn m={m} place={place} cls={n++ % 2 && 'section--cream'} />}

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
                  <Zoom file={m.lead.file} onClick={photos.open(0)} label={`Enlarge: ${m.lead.alt}`}>
                    <div className="frame frame--1610"><Img file={m.lead.file} srcset={srcsetOf(m.lead)} sizes="(min-width: 1000px) 50vw, 100vw" alt={m.lead.alt} /></div>
                  </Zoom>
                </R>
              )}
            </div>
            <Gallery list={m.photos} open={photos.open} from={lead.length} />
          </div>
          {photos.viewer}
        </section>
      )}

      <PriceAsk about={ask} keys={['price', 'reservation']} cls={n++ % 2 && 'section--cream'}
        text={`Prices, payment terms and reservation fees for the ${m.name} are handled by our marketing department, as is which units are available now.`} />

      {m.ideas && (
        <section className={tone()} aria-labelledby="ideas-h">
          <div className="container">
            <header className="section__head">
              <p className="eyebrow">Sample interiors</p>
              <Words as="h2" id="ideas-h" text="Ideas for the rooms." />
              <R as="p" className="lede" delay={80}>These four pictures are 3D renders from the developer, not photographs. They show one way the rooms could be furnished.</R>
            </header>
            <Gallery list={m.ideas} open={ideas.open} />
          </div>
          {ideas.viewer}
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
