import { F, JOYCE, NUMBERS, PROJECTS } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import BuildStory from '../components/BuildStory.jsx';
import Facade from '../components/Facade.jsx';
import { PhotoBand, ProjectCard, Steps, Ticker } from '../components/sections.jsx';
import { Bg, Count, Go, Img, R, Words } from '../components/ui.jsx';

export default function Home() {
  const { page } = useLinks();
  const [, houseOnly, houseAndLot] = JOYCE.rows[0];
  return (
    <>
      <Facade />
      <BuildStory />
      <Ticker />

      <section className="facts has-bg" aria-labelledby="facts-h">
        <Bg file="facts-palms.jpg" tint="lime" />
        <div className="container">
          <h2 id="facts-h" className="facts__h">The company in three numbers</h2>
          <ul className="facts__list">
            {NUMBERS.map(([n, label], i) => (
              <li key={label} className="fact"><R as="span" kind="wipe" delay={i * 120} className="fact__num"><Count n={n} /></R><span className="fact__label">{label}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section on-dark" id="communities" aria-labelledby="comm-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Projects</p>
            <Words as="h2" id="comm-h" text="Our communities." />
            <R as="p" className="lede" delay={80}>Three subdivisions in Bagac and Orion, Bataan.</R>
          </header>
          <ul className="pcards">{PROJECTS.map((x, i) => <ProjectCard key={x.slug} x={x} i={i} />)}</ul>
          <p className="section__more"><Go to={page('projects')}>See all projects</Go></p>
        </div>
      </section>

      <section className="section section--mist model" aria-labelledby="joyce-h">
        <div className="container model__grid">
          <div className="model__pics">
            <R as="figure" kind="cover" className="model__a">
              <div className="frame frame--34"><Img file="joyce-front.jpg" alt="The front of the Joyce house model" sizes="(min-width: 900px) 30vw, 70vw" /></div>
              <span className="tag">Actual photo</span>
            </R>
            <R as="figure" kind="cover" delay={160} className="model__b">
              <div className="frame frame--43"><Img file="joyce-living-2.jpg" alt="The living area of the Joyce house model, seen from the far end" sizes="(min-width: 900px) 26vw, 60vw" /></div>
              <span className="tag">Actual photo</span>
            </R>
          </div>
          <div className="model__text">
            <p className="eyebrow">House model</p>
            <Words as="h2" id="joyce-h" text="Meet Joyce." />
            <R as="p" className="lede" delay={80}>Two bedrooms and two toilet and bath, with a carport, a terrace and a fence. Buy it as house only, or as house and lot.</R>
            <ul className="stats">
              {JOYCE.stats.map(([n, u, l], i) => (
                <R as="li" key={l} delay={i * 80}><span className="stats__n"><Count n={n} />{u && <small>{u}</small>}</span><span className="stats__l">{l}</span></R>
              ))}
            </ul>
            <div className="prices">
              <div><span className="prices__l">House only</span><span className="prices__n peso">{houseOnly}</span></div>
              <div><span className="prices__l">House and lot</span><span className="prices__n peso">{houseAndLot}</span></div>
            </div>
            <Go to={page('house-models')}>See the house model</Go>
          </div>
        </div>
      </section>

      <PhotoBand cls="pband--band" anchor="story" h="h2" id="band-h" eyebrow="About the company" title="In business since 2014."
        pic={{ file: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], alt: 'Steel letters of a sign set among planting at a Rabino development', tag: 'Actual photo' }}>
        <p>{F.name} started in 2014 as a single proprietorship and became a corporation in 2020. Today it has 120 employees, and its office is at the Bataan Freeway Center Point Bldg. in Pilar, Bataan.</p>
        <p><Go to={page('about')}>About the company</Go></p>
      </PhotoBand>

      <section className="section has-bg steps-sec" aria-labelledby="steps-h">
        <Bg file="bagac-land-aerial.jpg" tint="mist" />
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">How to buy</p>
            <Words as="h2" id="steps-h" text="Four steps, in order." />
            <R as="p" className="lede" delay={80}>The same path for a lot or a house, from your first visit to the last monthly payment.</R>
          </header>
          <Steps />
          <p className="section__more"><Go to={page('how-to-buy')}>How to buy</Go></p>
        </div>
      </section>
    </>
  );
}
