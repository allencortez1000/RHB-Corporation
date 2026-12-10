// One subdivision. Rendered once for each entry in PROJECTS.
// The heading is a green band with the project's picture beside the text, and its facts on a white card.
// A project whose only picture is its site plan shows the card in the picture's place, and the plan once, further down.
import { cx, useLinks } from '../lib/links.jsx';
import { Btn, Count, Crumbs, Go, Img, K, R, RiseNow, Words } from '../components/ui.jsx';

export default function ProjectPage({ x }) {
  const { asset, visitUrl } = useLinks();
  const photo = !x.card.plan;
  const planUrl = asset('img/' + x.plan.img);
  const glance = (
    <aside className={cx('glance on-light', photo && 'glance--below')} aria-labelledby="pp-h">
      <h2 id="pp-h">The project at a glance</h2>
      <dl className="spec">
        <div><dt>Location</dt><dd>{x.where}</dd></div>
        <div><dt>Lot types</dt><dd>{x.lotTypes}</dd></div>
        <div><dt>Lot area</dt><dd>{x.lotArea}</dd></div>
        <div><dt>Price and terms</dt><dd><K what={`kasalukuyang presyo at hulog ng ${x.name}`} /></dd></div>
        <div><dt>Status</dt><dd><K what={`status ng development ng ${x.name}`} /></dd></div>
        {!photo && <div><dt>Photographs</dt><dd><K what={`totoong larawan ng ${x.name}`} /></dd></div>}
      </dl>
    </aside>
  );
  return (
    <>
      <section className={cx('sband on-dark', !photo && 'sband--card')} aria-labelledby="p-h">
        <div className="container sband__grid">
          <div className="sband__text">
            <Crumbs list={[['Projects', 'projects'], [x.name, 'projects/' + x.slug]]} />
            <p className="eyebrow">{x.where}</p>
            <RiseNow id="p-h" text={x.name} />
            <p className="lede">{x.intro}</p>
            <Btn to={visitUrl(x.name)}>Book a site visit</Btn>
          </div>
          {photo ? (
            <figure className="sband__pic">
              <div className="frame frame--43"><Img file={x.card.img} alt={x.card.alt} sizes="(min-width: 900px) 46vw, 100vw" eager /></div>
              <span className="tag">{x.card.tag}</span>
            </figure>
          ) : glance}
        </div>
      </section>
      {photo && <div className="container">{glance}</div>}

      <section className="section" aria-labelledby="plan-h">
        <div className="container split split--plan">
          <header className="split__text">
            <p className="eyebrow">Site development plan</p>
            <Words as="h2" id="plan-h" text="Where the lots are." />
            <p>The plan as published by the developer. It shows the inner, corner and commercial lots, the roads and the open spaces.</p>
            <p><Go to={planUrl}>Open the plan at full size</Go></p>
          </header>
          <R as="figure" kind="cover" className="plan">
            <a href={planUrl} aria-label={`Open the site development plan of ${x.name} at full size`}>
              <Img file={x.plan.img} alt={x.plan.alt} sizes="(min-width: 900px) 60vw, 100vw" eager={!photo} />
            </a>
            <span className="tag">Site plan</span>
          </R>
        </div>
      </section>

      {x.more && (
        <section className="section section--mist" aria-labelledby="more-h">
          <div className="container split split--flip">
            <R as="figure" kind="cover">
              <div className="frame frame--43"><Img file={x.more.img} alt={x.more.alt} sizes="(min-width: 900px) 50vw, 100vw" /></div>
              <span className="tag">{x.more.tag}</span>
            </R>
            <div className="split__text">
              <p className="eyebrow">Pictures</p>
              <Words as="h2" id="more-h" text={x.more.title} />
              <p>{x.more.text}</p>
            </div>
          </div>
        </section>
      )}

      {x.near && (
        <section className="section" aria-labelledby="near-h">
          <div className="container split split--even">
            <div className="split__text">
              <p className="eyebrow">Nearby</p>
              <Words as="h2" id="near-h" text="What is close by." />
              <p>Travel times from {x.name} to places around {x.town}, in minutes.</p>
            </div>
            <ol className="near">
              {x.near.map(([pl, m], i) => (
                <R as="li" key={pl} delay={i * 60}><span className="near__place">{pl}</span><span className="near__min"><strong><Count n={m} /></strong> min</span></R>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className={x.more ? 'section' : 'section section--mist'} aria-labelledby="pay-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">Paying for a lot</p>
            <Words as="h2" id="pay-h" text="Reserve, then pay monthly." />
            <p>A reservation fee holds the lot you have chosen. The down payment and the balance are then paid in monthly instalments over the agreed term. Prices and terms differ per project and per lot type.</p>
            <p><strong>Current price list:</strong> <K what={`price list ng ${x.name}`} /></p>
            <Btn to={visitUrl(x.name)} cls="btn--ghost">Ask for the price list</Btn>
          </div>
          <R className="licence">
            <h3>Licences and registration</h3>
            <dl className="spec">
              <div><dt>DHSUD License to Sell</dt><dd>{x.dhsud ? `No. ${x.dhsud.lts}` : <K what={`DHSUD License to Sell No. ng ${x.name}`} />}</dd></div>
              <div><dt>Certificate of Registration</dt><dd>{x.dhsud ? `No. ${x.dhsud.cr}` : <K what={`Certificate of Registration No. ng ${x.name}`} />}</dd></div>
            </dl>
            <p className="note">{x.dhsud ? 'Both issued by DHSUD Region 3.' : 'Shown here once confirmed.'} Ask the office to see the documents.</p>
          </R>
        </div>
      </section>
    </>
  );
}
