// The footer is the page's closing call to action, then the link columns and the legal line.
// On Contact and Thank you the form half is left out, because those pages already hold the form or its answer.
import { useEffect, useState } from 'react';
import { ALL_PROJECTS, F } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import Form from './Form.jsx';
import { Address, Bg, Email, Icon, R, Words } from './ui.jsx';

function ActionBar() {
  const { visitUrl } = useLinks();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(scrollY > innerHeight * 0.6);
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);
  return (
    <nav className={cx('actionbar', shown && 'is-shown')} aria-label="Quick contact">
      <a href={F.messenger} rel="noopener"><Icon.chat /><span>Message</span></a>
      <a href={`tel:${F.tel}`}><Icon.phone /><span>Call</span></a>
      <a className="btn btn--sm" href={visitUrl()}><span>Site visit</span><Icon.arrow /></a>
    </nav>
  );
}

export default function Footer({ p }) {
  const { page } = useLinks();
  return (
    <>
      <footer className="site-footer on-dark">
        {!p.formless && (
          <section className="foot-cta has-bg" id="book" aria-labelledby="foot-h">
            <Bg file="footer-aerial.jpg" tint="dark" mobile="bagac-land-aerial.jpg" />
            <div className="container foot-cta__grid">
              <div className="foot-cta__text">
                <p className="eyebrow">Site visits</p>
                <Words as="h2" id="foot-h" className="foot-cta__h" text="Come see it for yourself." />
                <p className="lede">Walk the land, see the lots and ask your questions on site. Tell us what you would like to see, and we will arrange a time.</p>
                <ul className="foot-cta__reach">
                  <li><a href={`tel:${F.tel}`}><Icon.phone /><span><small>Call our {F.phoneTo.toLowerCase()}</small>{F.phone}</span></a></li>
                  <li><a href={F.messenger} rel="noopener"><Icon.chat /><span><small>Send a message</small>Messenger</span></a></li>
                </ul>
              </div>
              <R className="foot-cta__panel on-light" delay={120}>
                <h3 className="foot-cta__ph">Book a site visit</h3>
                <Form kind="foot" />
              </R>
            </div>
          </section>
        )}
        <div className="container foot-cols">
          <div className="foot-col">
            <h2 className="foot-h">Projects</h2>
            <ul>
              {ALL_PROJECTS.map(x => <li key={x.slug}><a href={page('projects/' + x.slug)}>{x.name}</a></li>)}
              <li><a href={page('projects')}>All projects</a></li>
            </ul>
          </div>
          <div className="foot-col">
            <h2 className="foot-h">Company</h2>
            <ul>
              <li><a href={page('about')}>About</a></li>
              <li><a href={page('house-models')}>House Models</a></li>
              <li><a href={page('how-to-buy')}>How to Buy</a></li>
              <li><a href={page('contact')}>Contact</a></li>
            </ul>
          </div>
          <div className="foot-col">
            <h2 className="foot-h">Visit</h2>
            <address><Address /></address>
            <p><a className="link" href={F.maps} rel="noopener">Open in Google Maps</a></p>
            <p className="foot-hours"><span>Office hours</span> {F.hours}</p>
          </div>
          <div className="foot-col">
            <h2 className="foot-h">Reach us</h2>
            <ul className="foot-reach">
              <li><a href={`tel:${F.tel}`}><Icon.phone /><span>{F.phone}<small>{F.phoneTo}</small></span></a></li>
              <li><a href={`mailto:${F.email}`}><Icon.mail /><span><Email /></span></a></li>
              <li><a href={F.messenger} rel="noopener"><Icon.chat /><span>Messenger</span></a></li>
            </ul>
          </div>
        </div>
        <div className="container foot-legal">
          <p>© 2026 {F.name}</p>
          <ul>
            <li><a href={page('privacy')}>Privacy Policy</a></li>
            <li><a href={page('terms')}>Terms of Use</a></li>
          </ul>
          <p className="foot-legal__tag">{F.tagline}</p>
        </div>
      </footer>
      <ActionBar />
    </>
  );
}
