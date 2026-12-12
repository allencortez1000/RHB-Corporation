import { F, PROJECTS } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand, Status } from '../components/sections.jsx';
import { Address, Count, Go, R, Words } from '../components/ui.jsx';

// The mission's commitments, from the company profile
const MISSION = [
  'Developing well-planned communities',
  'Maintaining professional project management',
  'Creating practical and accessible housing opportunities',
  'Developing properties with long-term value',
  'Building strong relationships with clients and business partners',
  'Supporting local economic development',
  'Establishing a trusted and sustainable corporate organization',
];

export default function About() {
  const { page } = useLinks();
  return (
    <>
      {/* the gate of Amica Residences 2: in a short band its whole sign fits, which the close-up's letters do not */}
      <PhotoBand id="about-h" crumbs={[['About', 'about']]} title="In business since August 2020." eager
        pic={{ file: 'hero-entrance-1600.jpg', srcset: [['hero-entrance-960.jpg', 960], ['hero-entrance-1600.jpg', 1600]], pos: '50% 60%', alt: 'The entrance of Amica Residences 2: the gate, and the steel letters of its sign among planting' }}>
        <p className="lede">{F.name} is a property developer in Bataan, with its office in Orion. It sells lots in its subdivisions in Bagac and Orion and builds six house models.</p>
      </PhotoBand>

      <section className="section section--cream" aria-labelledby="co-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The company</p>
            <Words as="h2" id="co-h" text="From August 2020 to today." />
          </div>
          <ol className="timeline">
            {/* the start is August 2020 (12 December 2026): the 2014 single proprietorship is no longer told */}
            <R as="li"><span className="timeline__m">August</span><span className="timeline__n"><Count n={2020} /></span><p>{F.name} started.</p></R>
            <R as="li" delay={100}><span className="timeline__n"><Count n={158} /></span><p>Employees today.</p></R>
          </ol>
        </div>
      </section>

      {/* Word for word from the company profile the owner supplied (12 December 2026); only the list's closing
          semicolons and "and" are left off */}
      <section className="section on-dark vm" aria-labelledby="vm-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Vision and mission</p>
            <Words as="h2" id="vm-h" text="Where we are going." />
          </header>
          <div className="vm__grid">
            <R className="vm__block">
              <h3 className="eyebrow">Vision</h3>
              <p className="vm__lead">To become one of the Philippines’ respected real estate development companies, recognized for creating quality homes, sustainable communities, innovative developments, and long-term property value.</p>
              <p>{F.name} envisions building a diversified property portfolio that will serve generations of Filipino families while contributing to the economic and physical development of the communities where it operates.</p>
            </R>
            <R className="vm__block" delay={120}>
              <h3 className="eyebrow">Mission</h3>
              <p className="vm__lead">Our mission is to develop and construct quality residential and commercial properties through responsible planning, professional project management, efficient construction, and customer-focused development.</p>
              <p>We are committed to:</p>
              <ul className="vm__list">
                {MISSION.map(t => <li key={t}>{t}</li>)}
              </ul>
            </R>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="do-h">
        <div className="container">
          <header className="section__head lead-right">
            <p className="eyebrow">What we do</p>
            <Words as="h2" id="do-h" text="Land and homes." />
            <R as="p" className="lede" delay={80}>Lots in Bagac and Orion, and six house models.</R>
          </header>
          <ul className="dolist">
            {PROJECTS.map((x, i) => (
              <R as="li" key={x.slug} delay={i * 80}>
                <span className="dolist__k">Subdivision</span>
                <h3>{x.name}</h3>
                <p>{x.where}.</p>
                <p><Status x={x} /></p>
                <Go to={page('projects/' + x.slug)}>See {x.name}</Go>
              </R>
            ))}
            <R as="li" delay={240}>
              <span className="dolist__k">House models</span>
              <h3>Six models</h3>
              <p>From the Melvin, 51.6 sqm with 2 bedrooms, to the Hera, 206 sqm with 4.</p>
              <Go to={page('house-models')}>See the house models</Go>
            </R>
          </ul>
        </div>
      </section>

      <section className="section section--cream" aria-labelledby="office-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">The office</p>
            <Words as="h2" id="office-h" text="Find us in Orion." />
            <address className="office"><Address /></address>
            <p><strong>Office hours:</strong> {F.hours}</p>
            <p><Go to={F.maps} rel="noopener">Open in Google Maps</Go></p>
          </div>
          <R className="licence">
            <h3>Registration</h3>
            <dl className="spec">
              <div><dt>SEC registration</dt><dd>CS202006720</dd></div>
            </dl>
          </R>
        </div>
      </section>
    </>
  );
}
