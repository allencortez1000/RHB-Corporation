import { F, PROJECTS } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand } from '../components/sections.jsx';
import { Address, Count, Go, K, R, Words } from '../components/ui.jsx';

export default function About() {
  const { page } = useLinks();
  return (
    <>
      <PhotoBand id="about-h" crumbs={[['About', 'about']]} title="In business since 2014." eager
        pic={{ file: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], alt: 'Steel letters of a sign set among planting at a Rabino development', tag: 'Actual photo' }}>
        <p className="lede">{F.name} is a property developer in Bataan. It sells lots in three subdivisions in Bagac and Orion and builds the Joyce house model, from its office in Pilar.</p>
      </PhotoBand>

      <section className="section section--mist" aria-labelledby="co-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The company</p>
            <Words as="h2" id="co-h" text="From one owner to a corporation." />
          </div>
          <ol className="timeline">
            <R as="li"><span className="timeline__n"><Count n={2014} /></span><p>Started as a single proprietorship.</p></R>
            <R as="li" delay={100}><span className="timeline__n"><Count n={2020} /></span><p>Became a corporation: {F.name}.</p></R>
            <R as="li" delay={200}><span className="timeline__n"><Count n={120} /></span><p>Employees today.</p></R>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="do-h">
        <div className="container">
          <header className="section__head lead-right">
            <p className="eyebrow">What we do</p>
            <Words as="h2" id="do-h" text="Land and homes." />
            <R as="p" className="lede" delay={80}>Lots in three subdivisions, and one house model.</R>
          </header>
          <ul className="dolist">
            {PROJECTS.map((x, i) => (
              <R as="li" key={x.slug} delay={i * 80}>
                <span className="dolist__k">Subdivision</span>
                <h3>{x.name}</h3>
                <p>{x.where}. {x.lotTypes}.</p>
                <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
              </R>
            ))}
            <R as="li" delay={240}>
              <span className="dolist__k">House model</span>
              <h3>Joyce</h3>
              <p>69 sqm floor area on an 80 sqm lot, 2 bedrooms, 2 toilet and bath.</p>
              <Go to={page('house-models')}>See the Joyce model</Go>
            </R>
          </ul>
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="office-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The office</p>
            <Words as="h2" id="office-h" text="Find us in Pilar." />
            <address className="office"><Address /></address>
            <p><strong>Office hours:</strong> <K what="oras ng opisina" /></p>
            <p><Go to={F.maps} rel="noopener">Open in Google Maps</Go></p>
          </div>
          <R className="licence">
            <h3>Registrations</h3>
            <dl className="spec">
              <div><dt>SEC registration</dt><dd><K what="SEC registration number" /></dd></div>
              <div><dt>DHSUD registration</dt><dd><K what="DHSUD registration ng developer" /></dd></div>
            </dl>
          </R>
        </div>
      </section>
    </>
  );
}
