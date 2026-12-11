// The two legal pages. The owner approved both drafts for publication on 11 December 2026 (an approval, not a lawyer's
// review). "Last updated" is fixed text: set it by hand when the text changes. "How it reaches us" must say how the
// form really sends a request (src/components/Form.jsx).
import { F } from '../data/facts.js';
import { Crumbs, Email, Street } from '../components/ui.jsx';

function Legal({ h1, crumb, children }) {
  return (
    <section className="legal-sec">
      <div className="container legal">
        <header className="legal__head">
          <Crumbs list={[crumb]} />
          <h1>{h1}</h1>
          <p className="legal__date">Last updated December 11, 2026</p>
        </header>
        <div className="legal__body prose">{children}</div>
      </div>
    </section>
  );
}

const Mail = () => <a className="link" href={`mailto:${F.email}`}><Email /></a>;
const Tel = () => <a className="link" href={`tel:${F.tel}`}>{F.phone}</a>;

export function Privacy() {
  return (
    <Legal h1="Privacy Policy" crumb={['Privacy Policy', 'privacy']}>
      <p>{F.name} respects your privacy and follows the Data Privacy Act of 2012 (Republic Act No. 10173). This policy explains what we collect through this website, why, and what you can ask of us.</p>
      <h2>What we collect</h2>
      <p>Only what you type into the site visit form: your name, your mobile number, and what you would like to see. On the Contact page you may also give your email address, a preferred date and a message.</p>
      <p>We do not use cookies, advertising trackers or analytics on this website. The site keeps one small note in your browser for the length of your visit, so the logo animation plays only once. It holds nothing about you.</p>
      <h2>Why we collect it</h2>
      <p>To answer your request: to contact you, arrange a site visit, and give you the information you asked for about our projects and house models. We do not sell your information, and we do not use it for anything you did not ask for.</p>
      <h2>How it reaches us</h2>
      <p>When you send the form, your request goes through our website host, Netlify, which keeps a copy of it, checks it for spam and passes it on to our office’s email inbox. Netlify handles it only to deliver it to us.</p>
      <p>Our website host may keep standard server records, such as the time of a visit and the address of the device that made it, to keep the site secure.</p>
      <h2>Who sees it</h2>
      <p>Only the staff of {F.name} who handle site visits and enquiries. We share it with no one else, unless the law requires it.</p>
      <h2>How long we keep it</h2>
      <p>Only as long as we need it to answer your request and to follow up on it, or as long as the law requires. After that, we delete it.</p>
      <h2>Your rights</h2>
      <p>Under the Data Privacy Act, you may ask what information we hold about you, ask us to correct it, ask us to delete it, or object to how we use it. You may also file a complaint with the National Privacy Commission.</p>
      <h2>How to reach us</h2>
      <p>Write to <Mail />, call <Tel />, or visit our office at <Street />, {F.town}, {F.province} {F.zip}.</p>
    </Legal>
  );
}

export function Terms() {
  return (
    <Legal h1="Terms of Use" crumb={['Terms of Use', 'terms']}>
      <p>These terms apply to your use of the {F.name} website. By using the site, you accept them.</p>
      <h2>Information only</h2>
      <p>This website gives general information about our projects and our house models. It is not an offer, and it does not form part of any contract. The terms of a purchase are those in the documents you sign with us.</p>
      <h2>Prices and availability</h2>
      <p>Prices, payment terms, discounts and the lots available can change without notice. Confirm them with our office before you reserve.</p>
      <h2>Pictures and plans</h2>
      <p>Every picture on this website is labelled as an actual photo, a 3D render, or a site plan. A 3D render shows how something is designed to look and may differ from what is built. Site plans are shown as published by the developer and may be revised.</p>
      <h2>Licences</h2>
      <p>The licence and registration numbers of each project are shown on its page once confirmed. Ask our office to see the documents.</p>
      <h2>Links to other sites</h2>
      <p>This site links to Facebook, Messenger and Google Maps. We are not responsible for the content or the privacy practices of those sites.</p>
      <h2>Ownership</h2>
      <p>The text, pictures, plans and logo on this website belong to {F.name}. Do not copy or reuse them without our written permission.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Republic of the Philippines.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: write to <Mail /> or call <Tel />.</p>
    </Legal>
  );
}
