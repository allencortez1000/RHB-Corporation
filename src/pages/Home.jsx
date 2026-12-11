import { useEffect, useRef, useState } from 'react';
import { F, NUMBERS } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { useLinks } from '../lib/links.jsx';
import BuildStory from '../components/BuildStory.jsx';
import Facade from '../components/Facade.jsx';
import { Communities, PhotoBand, Steps, Ticker } from '../components/sections.jsx';
import { Bg, Count, Go, Icon, Img, R, Words, srcsetOf } from '../components/ui.jsx';

export default function Home() {
  const { page } = useLinks();
  // the house model whose render shows beside the list (the one the pointer or the keyboard is on), and the one before
  // it, which stays under the new one until it has risen over it
  const [on, setOn] = useState(0), [was, setWas] = useState(-1);
  const pick = i => { if (i !== on) { setWas(on); setOn(i); } };
  // the five renders not on show load once the section is within half a screen, so each is there before it is pointed at
  const near = useRef(null), [warm, setWarm] = useState(false);
  useEffect(() => {
    const el = near.current;
    if (!el || !('IntersectionObserver' in window)) { setWarm(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setWarm(true); io.disconnect(); } }, { rootMargin: '0px 0px 50% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <Facade />
      <BuildStory />
      <Ticker />

      <section className="facts has-bg" aria-labelledby="facts-h">
        <Bg file="facts-palms.jpg" tint="cream" />
        <div className="container">
          <h2 id="facts-h" className="facts__h">The company in three numbers</h2>
          <ul className="facts__list">
            {NUMBERS.map(([n, label], i) => (
              <li key={label} className="fact"><R as="span" kind="wipe" delay={i * 120} className="fact__num"><Count n={n} /></R><span className="fact__label">{label}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--ccar on-dark" id="communities" aria-labelledby="comm-h">
        <div className="container">
          <header className="section__head section__head--center">
            <p className="eyebrow">Projects</p>
            <Words as="h2" id="comm-h" text="Our communities." />
            <R as="p" className="lede" delay={80}>In Bagac and Orion, Bataan.</R>
          </header>
          <Communities />
          <p className="section__more section__more--center"><Go to={page('projects')}>See all projects</Go></p>
        </div>
      </section>

      {/* The house models: the six as a list, each a link to its page, and beside it the render of the one the pointer
          (or the keyboard) is on, square, as on House Models. */}
      <section ref={near} className="section section--cream model" aria-labelledby="models-h">
        <div className="container model__grid">
          <R as="figure" kind="cover" className="mstage">
            <div className="frame mstage__frame">
              {MODELS.map((m, i) => (
                <Img key={m.slug} file={m.render.file} srcset={srcsetOf(m.render)} pos={m.render.pos} alt={i === on ? m.render.alt : ''} now={warm}
                  cls={i === on ? 'mstage__img is-on' : i === was ? 'mstage__img is-was' : 'mstage__img'} sizes="(min-width: 900px) 42vw, 90vw" />
              ))}
            </div>
            </R>
          <div className="model__text">
            <p className="eyebrow">House models</p>
            <Words as="h2" id="models-h" text="Six house models." />
            <R as="p" className="lede" delay={80}>From {MODELS[0].floor} to {MODELS[MODELS.length - 1].floor} sqm, with two to four bedrooms. Each has its own page, with its rooms and its floor plans.</R>
            <ul className="mlist">
              {MODELS.map((m, i) => (
                <R as="li" key={m.slug} delay={i * 60} className={i === on ? 'is-on' : undefined}
                  onPointerEnter={() => pick(i)} onFocus={() => pick(i)}>
                  <a href={page('house-models/' + m.slug)}>
                    <span className="mlist__name">{m.name}</span>
                    <span className="mlist__facts">{m.floor} sqm, {m.bedrooms} bedrooms, {m.baths} {m.baths > 1 ? 'baths' : 'bath'}</span>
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
          the picture at the top of the band, and where a phone crops its sides, crops more of the left than of the right,
          so the letters (x 17% to 91%) stay whole. No label: its setting is not the one in the photograph of the sign. */}
      <PhotoBand cls="pband--band" anchor="story" h="h2" id="band-h" eyebrow="About the company" title="In business since 2014."
        pic={{ file: 'about-sign-1600.jpg', srcset: [['about-sign-960.jpg', 960], ['about-sign-1600.jpg', 1600]], pos: '70% 0%', alt: 'The steel letters of the Amica Residences 2 sign on a brown base, among planting, before a white wall and trees' }}>
        <p>{F.name} started in 2014 as a single proprietorship and became a corporation in 2020. Today it has 158 employees, and its office is the RHBC Corporate Building in Orion, Bataan.</p>
        <p><Go to={page('about')}>About the company</Go></p>
      </PhotoBand>

      <section className="section has-bg steps-sec" aria-labelledby="steps-h">
        <Bg file="bagac-land-aerial.jpg" tint="cream" />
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
