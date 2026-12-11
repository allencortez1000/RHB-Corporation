// The two simple pages: Thank you, and Page not found.
import { F } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { Btn, Go, Img, R, Ridge, RiseNow } from '../components/ui.jsx';

export function ThankYou() {
  const { page } = useLinks();
  return (
    <section className="plain">
      <div className="container plain__grid">
        <div className="plain__text">
          <p className="eyebrow">Request sent</p>
          <RiseNow text="Thank you." />
          <p className="lede">Your request has reached our office, and we will get in touch to arrange your visit. If it is urgent, call our marketing department on <a className="link nowrap" href={`tel:${F.tel}`}>{F.phone}</a>.</p>
          <div className="plain__links">
            <Btn to={page('projects')}>View projects</Btn>
            <Btn to={page('house-models')} cls="btn--ghost">See the house models</Btn>
          </div>
        </div>
        <R as="figure" kind="cover" className="plain__pic">
          <div className="frame frame--43"><Img file="bagac-land-aerial.jpg" alt="Aerial photograph of tree-covered land in Bagac with hills behind" sizes="(min-width: 900px) 45vw, 100vw" eager /></div>
          <span className="tag">Actual photo</span>
        </R>
      </div>
    </section>
  );
}

export function NotFound() {
  const { page } = useLinks();
  return (
    <section className="plain plain--404">
      <div className="container plain__grid">
        <div className="plain__text">
          <p className="eyebrow">Page not found</p>
          <RiseNow text="This page is not here." />
          <p className="lede">The address may be mistyped, or the page may have moved. These will get you back on track.</p>
          <div className="plain__links">
            <Btn to={page('projects')}>View projects</Btn>
            <Btn to={page('how-to-buy')} cls="btn--ghost">How to buy</Btn>
            <Go to={page('contact')}>Contact the office</Go>
          </div>
        </div>
        <p className="plain__404" aria-hidden="true">404<Ridge /></p>
      </div>
    </section>
  );
}
