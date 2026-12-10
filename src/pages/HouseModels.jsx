// House Models: the six models as tiles, each leading to its own page (ModelPage.jsx); the way into the walkthrough;
// and the models side by side. The models and their facts are in src/data/models.js.
import { PROJECTS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { useLinks } from '../lib/links.jsx';
import { ModelTile, WalkIn } from '../components/sections.jsx';
import { Btn, Crumbs, RiseNow, Words } from '../components/ui.jsx';

const FINANCING = { 'in-house': 'In-house', 'pag-ibig': 'Pag-IBIG' };

export default function HouseModels() {
  const { page, visitUrl } = useLinks();
  const walk = MODELS.find(m => m.walk);
  const first = MODELS[0], last = MODELS[MODELS.length - 1];
  return (
    <>
      <section className="mhead on-dark" aria-labelledby="models-h">
        <div className="container">
          <div className="mhead__top">
            <div>
              <Crumbs list={[['House Models', 'house-models']]} />
              <p className="eyebrow">House models</p>
              <RiseNow id="models-h" text="Six houses to choose from." />
            </div>
            <div className="mhead__side">
              <p className="lede">From the {first.name}, {first.floor} sqm with {first.bedrooms} bedrooms, to the {last.name}, {last.floor} sqm with {last.bedrooms}. Choose one to see its rooms, its price and how to pay.</p>
              <Btn to={visitUrl()}>Book a site visit</Btn>
            </div>
          </div>
          <ul className="mtiles">
            {MODELS.map((m, i) => (
              <ModelTile key={m.slug} m={m} i={i} eager={i < 3} sizes="(min-width: 1000px) 31vw, (min-width: 600px) 47vw, 100vw" />
            ))}
          </ul>
        </div>
      </section>

      {walk && <WalkIn m={walk} place={PROJECTS.find(x => x.slug === walk.where)} />}

      <section className={walk ? 'section section--mist' : 'section'} aria-labelledby="side-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Compare</p>
            <Words as="h2" id="side-h" text="Side by side." />
          </header>
          <div className="compare" role="region" aria-labelledby="side-h" tabIndex={0}>
            <table>
              <caption className="sr-only">The six house models: sizes, rooms, price and financing</caption>
              <thead>
                <tr><th scope="col">Model</th><th scope="col">Floor area</th><th scope="col">Lot area</th><th scope="col">Bedrooms</th><th scope="col">Bathrooms</th><th scope="col">Price</th><th scope="col">Financing</th></tr>
              </thead>
              <tbody>
                {MODELS.map(m => (
                  <tr key={m.slug}>
                    <th scope="row"><a className="link" href={page('house-models/' + m.slug)}>{m.name}</a></th>
                    <td>{m.floor} sqm</td>
                    <td>{m.lot} sqm</td>
                    <td>{m.bedrooms}</td>
                    <td>{m.baths}</td>
                    <td>{m.from && 'From '}<span className="peso">{m.price}</span></td>
                    <td>{m.pay ? FINANCING[m.pay.kind] : 'Ask the office'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">Prices are total contract prices from the developer’s flyers of December 2026, and can change. Ask the office for the current computation before you reserve.</p>
        </div>
      </section>
    </>
  );
}
