// The Home hero: the front of the office building (hero-facade, made by _build/make-images.ps1) filling the first
// screen under the header, with the heading, a line about the company and the two main buttons in white over a
// soft green shade at its foot (.facade__foot: it wraps the words, so it always reaches above the heading). No card.
// The heading's words rise one by one as the page opens (CSS only, after the logo entrance if it plays); the picture
// settles from slightly enlarged. The building story follows (BuildStory.jsx).
// Whether the picture is a photograph or a render is not confirmed yet, so its label is a placeholder.
import { Fragment } from 'react';
import { F } from '../data/facts.js';
import SIZES from '../data/img-sizes.json';
import { useLinks } from '../lib/links.jsx';
import { Btn, Icon, Img, K } from './ui.jsx';

const TITLE = 'Turning dreams into possibilities.';

export default function Facade() {
  const { asset, page, visitUrl } = useLinks();
  const phone = SIZES['hero-facade-phone.jpg'];
  return (
    <section className="facade" aria-labelledby="facade-h">
      <div className="facade__pic">
        <picture>
          {/* a screen taller than 4:5 shows only the middle of the picture: it gets the middle only */}
          <source media="(max-aspect-ratio: 4/5)" srcSet={asset('img/hero-facade-phone.jpg')} width={phone[0]} height={phone[1]} />
          <Img file="hero-facade-1672.jpg" eager cls="facade__img"
            srcset={[['hero-facade-960.jpg', 960], ['hero-facade-1672.jpg', 1671]]}
            // the picture covers the screen: on a tall screen it is as wide as 16:9 at the screen's height
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            alt="A three-storey building with glass balconies and the Rabino Home Builders Corporation sign above its entrance" />
        </picture>
        <span className="tag facade__tag"><K what="totoong larawan ba ito ng opisina, o render?" /></span>
      </div>
      <div className="facade__foot">
        <div className="container facade__in">
          <h1 id="facade-h" className="facade__h" aria-label={TITLE}>
            {TITLE.split(' ').map((w, k) => (
              <Fragment key={k}>{k > 0 && ' '}<span className="w" aria-hidden="true"><span style={{ '--i': k }}>{w}</span></span></Fragment>
            ))}
          </h1>
          <p className="facade__lede">{F.name} develops subdivisions in Bagac and Orion, Bataan, and builds the Joyce house model.</p>
          <div className="cta-row facade__cta">
            <Btn to={visitUrl()}>Book a site visit</Btn>
            <Btn to={page('projects')} cls="btn--clear">View projects</Btn>
          </div>
        </div>
      </div>
      <a className="facade__next" href="#build"><span>From plan to building</span><Icon.arrow /></a>
    </section>
  );
}
