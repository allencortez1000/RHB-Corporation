// House Models: the six models as tiles, each leading to its own page (ModelPage.jsx); the way into the walkthrough;
// and the models side by side. The models and their facts are in src/data/models.js. No prices: the approved line
// stands in their place (ASK in facts.js).
import { PROJECTS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { useLinks } from '../lib/links.jsx';
import { AskLink, ModelTile, WalkIn } from '../components/sections.jsx';
import { Btn, Crumbs, RiseNow, Words } from '../components/ui.jsx';

// 'Two and a roof deck', from the plans
const COUNT = ['', 'One', 'Two', 'Three'];
const floors = m => {
  const n = m.plans.filter(([f]) => f !== 'roofdeck').length;
  return COUNT[n] + (m.plans.some(([f]) => f === 'roofdeck') ? ' and a roof deck' : '');
};
const offered = PROJECTS.filter(x => x.models).map(x => x.name).join(', ').replace(/, ([^,]*)$/, ' and $1');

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
              <p className="lede">From the {first.name}, {first.floor} sqm with {first.bedrooms} bedrooms, to the {last.name}, {last.floor} sqm with {last.bedrooms}. Choose one to see its rooms and its floor plans.</p>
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

      <section className={walk ? 'section section--cream' : 'section'} aria-labelledby="side-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Compare</p>
            <Words as="h2" id="side-h" text="Side by side." />
          </header>
          <div className="compare" role="region" aria-labelledby="side-h" tabIndex={0}>
            <table>
              <caption className="sr-only">The six house models: floor area, storeys and rooms</caption>
              <thead>
                <tr><th scope="col">Model</th><th scope="col">Floor area</th><th scope="col">Storeys</th><th scope="col">Bedrooms</th><th scope="col">Bathrooms</th></tr>
              </thead>
              <tbody>
                {MODELS.map(m => (
                  <tr key={m.slug}>
                    <th scope="row"><a className="link" href={page('house-models/' + m.slug)}>{m.name}</a></th>
                    <td>{m.floor} sqm</td>
                    <td>{floors(m)}</td>
                    <td>{m.bedrooms}</td>
                    <td>{m.baths}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">Rooms and storeys as the architect’s floor plans give them. All six are offered in {offered}; ask our marketing department which units are available now.</p>
          <p className="section__more"><AskLink k="price" /></p>
        </div>
      </section>
    </>
  );
}
