// Contact: the full form and the office card. /contact/#visit jumps to the form; ?about=<name> preselects a choice.
import { F } from '../data/facts.js';
import Form from '../components/Form.jsx';
import { PhotoBand } from '../components/sections.jsx';
import { Address, Email, Go, Icon, R } from '../components/ui.jsx';

export default function Contact() {
  return (
    <>
      <PhotoBand cls="pband--short" id="contact-h" crumbs={[['Contact', 'contact']]} title="Book a site visit." eager
        pic={{ file: 'footer-aerial.jpg', alt: 'Aerial photograph of coconut trees and a mountain at the Amica Residences Parang (4PH) site in Parang, Bagac', tag: 'Actual photo' }}>
        <p className="lede">Tell us what you would like to see and when. The office will get back to you to arrange the visit.</p>
      </PhotoBand>
      <section className="section section--tight-top" id="visit" aria-labelledby="form-h">
        <div className="container contact-grid">
          <div className="contact-main">
            <h2 id="form-h">Request a visit</h2>
            <Form kind="full" />
          </div>
          <R as="aside" className="contact-card on-dark" aria-labelledby="office-h">
            <h2 id="office-h">The office</h2>
            <dl className="spec">
              <div><dt>Address</dt><dd><address><Address /></address></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${F.tel}`}>{F.phone}</a><span className="spec__more">{F.phoneTo}</span></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${F.email}`}><Email /></a></dd></div>
              <div><dt>Office hours</dt><dd>{F.hours}</dd></div>
            </dl>
            <div className="contact-card__btns">
              <a className="btn btn--light" href={F.messenger} rel="noopener"><span>Message us on Messenger</span><Icon.chat /></a>
              <Go to={F.maps} rel="noopener">Open in Google Maps</Go>
            </div>
          </R>
        </div>
      </section>
    </>
  );
}
