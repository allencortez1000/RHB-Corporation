// House Models: the Joyce model. Written for one model; see docs/content-guide.md before adding a second.
import { F, JOYCE } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand, PriceTable } from '../components/sections.jsx';
import { Btn, Count, Img, K, R, Words } from '../components/ui.jsx';

const PHOTOS = [
  ['joyce-front.jpg', 'The front of the Joyce house model'],
  ['joyce-living.jpg', 'The living area and stairs of the Joyce house model'],
  ['joyce-living-2.jpg', 'The living area of the Joyce house model, seen from the far end'],
  ['joyce-hallway.jpg', 'The hallway beside the stairs in the Joyce house model'],
];
const RENDERS = [
  ['interior-bedroom-render.jpg', '3D render of a sample bedroom'],
  ['interior-bedroom-2-render.jpg', '3D render of a second sample bedroom'],
  ['interior-dining-render.jpg', '3D render of a sample dining area'],
  ['interior-bathroom-render.jpg', '3D render of a sample bathroom'],
];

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

export default function HouseModels() {
  const { visitUrl } = useLinks();
  return (
    <>
      <PhotoBand id="joyce-page-h" crumbs={[['House Models', 'house-models']]} eyebrow="House model" title="Joyce." eager
        card={<><p className="card__h">The house in numbers</p><ul className="stats">
          {JOYCE.stats.map(([n, u, l]) => (
            <li key={l}><span className="stats__n"><Count n={n} />{u && <small>{u}</small>}</span><span className="stats__l">{l}</span></li>
          ))}
        </ul></>}
        pic={{ file: 'hero-house-1536.jpg', srcset: [['hero-house-960.jpg', 960], ['hero-house-1536.jpg', 1536]], alt: 'The courtyard side of the Joyce house model', tag: 'Actual photo' }}>
        <p className="lede">Joyce is a house model by {F.name} with 69 sqm of floor area on an 80 sqm lot: two bedrooms, two toilet and bath, a carport, a terrace and a fence. Buy it as house only, or as house and lot.</p>
        <Btn to={visitUrl('Joyce house model')}>Ask about Joyce</Btn>
      </PhotoBand>

      <section className="section section--mist" aria-labelledby="in-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">The finished house</p>
            <Words as="h2" id="in-h" text="Outside and in." />
            <R as="p" className="lede" delay={80}>Photographs of a finished Joyce house.</R>
          </header>
          <Gallery list={PHOTOS} tag="Actual photo" />
        </div>
      </section>

      <section className="section" aria-labelledby="feat-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">Features</p>
            <Words as="h2" id="feat-h" text="What the house includes." />
            <p><strong>Where it is built:</strong> <K what="saang project itinatayo ang Joyce" /></p>
          </div>
          <ul className="ticks">{JOYCE.features.map(f => <li key={f}>{f}</li>)}</ul>
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="price-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Price and terms</p>
            <Words as="h2" id="price-h" text="Two ways to buy." />
            <R as="p" className="lede" delay={80}>House only, or house and lot. Reserve, spread the 20% down payment over 12 months, then pay the balance over 60 months.</R>
          </header>
          <PriceTable />
          <ul className="discounts">
            <li><strong>50% down payment:</strong> 2.5% less</li>
            <li><strong>Spot cash:</strong> 5% less</li>
          </ul>
          <p className="note">Prices and terms can change. Ask the office for the current price list before you reserve.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="ideas-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Sample interiors</p>
            <Words as="h2" id="ideas-h" text="Ideas for the rooms." />
            <R as="p" className="lede" delay={80}>These four pictures are 3D renders from the developer, not photographs. They show one way the rooms could be furnished.</R>
          </header>
          <Gallery list={RENDERS} tag="3D render" />
        </div>
      </section>
    </>
  );
}
