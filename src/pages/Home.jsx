import { F, NUMBERS, PROJECTS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { useLinks } from '../lib/links.jsx';
import BuildStory from '../components/BuildStory.jsx';
import Facade from '../components/Facade.jsx';
import { PhotoBand, ProjectCard, Steps, Ticker } from '../components/sections.jsx';
import { Bg, Count, Go, Icon, Img, R, Words, srcsetOf } from '../components/ui.jsx';

export default function Home() {
  const { page } = useLinks();
  // the two renders beside the list: the tall Athena, and the wide Hera over its corner
  const tall = MODELS.find(m => m.slug === 'athena'), wide = MODELS.find(m => m.slug === 'hera');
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
            <R as="p" className="lede" delay={80}>In Bagac and Orion, Bataan.</R>
          </header>
          <ul className="pcards">{PROJECTS.map((x, i) => <ProjectCard key={x.slug} x={x} i={i} />)}</ul>
          <p className="section__more"><Go to={page('projects')}>See all projects</Go></p>
        </div>
      </section>

      {/* The house models: two renders, and the six models as a list, each a link to its page. */}
      <section className="section section--mist model" aria-labelledby="models-h">
        <div className="container model__grid">
          <div className="model__pics">
            <R as="figure" kind="cover" className="model__a">
              <div className="frame frame--34"><Img file={tall.render.file} srcset={srcsetOf(tall.render)} alt={tall.render.alt} sizes="(min-width: 900px) 30vw, 70vw" /></div>
              <span className="tag">3D render</span>
            </R>
            <R as="figure" kind="cover" delay={160} className="model__b">
              <div className="frame frame--43"><Img file={wide.render.file} srcset={srcsetOf(wide.render)} alt={wide.render.alt} sizes="(min-width: 900px) 26vw, 60vw" /></div>
              <span className="tag">3D render</span>
            </R>
          </div>
          <div className="model__text">
            <p className="eyebrow">House models</p>
            <Words as="h2" id="models-h" text="Six house models." />
            <R as="p" className="lede" delay={80}>From {MODELS[0].floor} to {MODELS[MODELS.length - 1].floor} sqm, with two to four bedrooms. Each has its own page, with its rooms, its price and how to pay.</R>
            <ul className="mlist">
              {MODELS.map((m, i) => (
                <R as="li" key={m.slug} delay={i * 60}>
                  <a href={page('house-models/' + m.slug)}>
                    <span className="mlist__name">{m.name}</span>
                    <span className="mlist__facts">{m.floor} sqm, {m.bedrooms} bedrooms</span>
                    <span className="mlist__price">{m.from && <small>From </small>}<span className="peso">{m.price}</span></span>
                    <Icon.arrow />
                  </a>
                </R>
              ))}
            </ul>
            <Go to={page('house-models')}>See the house models</Go>
          </div>
        </div>
      </section>

      {/* The whole sign shows: the band is as tall as the letters need (.pband--band in site.css). pos keeps the top of
          the photograph at the top of the band, and where a phone crops its sides, crops only the left, where there is no sign. */}
      <PhotoBand cls="pband--band" anchor="story" h="h2" id="band-h" eyebrow="About the company" title="In business since 2014."
        pic={{ file: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], pos: '100% 0%', alt: 'The steel letters of the Amica Residences 2 sign, among planting at its entrance', tag: 'Actual photo' }}>
        <p>{F.name} started in 2014 as a single proprietorship and became a corporation in 2020. Today it has 158 employees, and its office is the RHBC Corporate Building in Orion, Bataan.</p>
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
