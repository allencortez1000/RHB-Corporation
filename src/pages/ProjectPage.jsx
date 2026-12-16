// One subdivision. Rendered once for each entry in PROJECTS.
// The heading is a black band with the project's picture beside the text, and its facts on a white card.
// A project with no photograph (its only picture is its site plan, or it has none yet) shows the card in the picture's
// place. The site plan has a section of its own when there is one. Then the six house models where they are offered,
// and the price section: the approved lines in place of prices and lots (the owner's word, 11 December 2026), the
// marketing department's channels and the DHSUD numbers.
// What is still to come (photographs, a site plan, licence numbers) is left off the page and listed in KULANG.md.
import { MODELS } from '../data/models.js';
import { STATUS } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { AskLink, ModelTile, PriceAsk, Status } from '../components/sections.jsx';
import { Btn, Go, Crumbs, Img, Pending, R, RiseNow, Words, nos } from '../components/ui.jsx';
import { Zoom, useViewer } from '../components/Viewer.jsx';

export default function ProjectPage({ x }) {
  const { asset, page, visitUrl } = useLinks();
  const photo = !!x.card && !x.card.plan;
  const planUrl = x.plan && asset('img/' + x.plan.img);
  // the site plan opens on the whole screen, from the picture or from the link beside it
  const planView = useViewer(x.plan ? [{ file: x.plan.img, alt: x.plan.alt, tag: 'Site plan' }] : [], `Site development plan of ${x.name}`);
  // the sections after the heading alternate white and mist, whichever of them this project has
  let n = 0;
  const tone = () => (n++ % 2 ? 'section--cream' : '');
  const glance = (
    <aside className={cx('glance on-light', photo && 'glance--below')} aria-labelledby="pp-h">
      <h2 id="pp-h">The project at a glance</h2>
      <dl className="spec">
        <div><dt>Location</dt><dd>{x.where}</dd></div>
        <div><dt>Status</dt><dd>{STATUS[x.status]}</dd></div>
        <div><dt>Lot types</dt><dd><AskLink k="types" about={x.name} /></dd></div>
        <div><dt>Lot sizes</dt><dd><AskLink k="sizes" about={x.name} /></dd></div>
        <div><dt>Price and terms</dt><dd><AskLink k="price" about={x.name} /></dd></div>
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
            <p className="sband__status"><Status x={x} /></p>
            <p className="lede">{x.intro}</p>
            <Btn to={visitUrl(x.name)}>{x.status === 'soon' ? 'Ask about this project' : 'Book a site visit'}</Btn>
          </div>
          {photo ? (
            <figure className={x.card.sign ? 'sband__pic sband__pic--sign' : 'sband__pic'}>
              <div className={x.card.sign ? 'frame frame--169 frame--still' : 'frame frame--43'}><Img file={x.card.img} srcset={x.card.srcset} alt={x.card.alt} sizes="(min-width: 900px) 46vw, 100vw" eager /></div>
              {x.card.tag && <span className="tag">{x.card.tag}</span>}
            </figure>
          ) : glance}
        </div>
      </section>
      {photo && <div className="container">{glance}</div>}
      {/* the owner is sending new photographs of every project; until they come, the pictures here stay */}
      <Pending what={`bagong larawan ng ${x.name}`} />
      {!photo && <Pending what={`totoong larawan ng ${x.name}`} />}

      {x.plan ? (
        <section className={cx('section', tone())} aria-labelledby="plan-h">
          <div className="container split split--plan">
            <header className="split__text">
              <p className="eyebrow">Site development plan</p>
              <Words as="h2" id="plan-h" text="Where the lots are." />
              <p>The plan as published by the developer, with its lots and its roads.</p>
              <p><Go to={planUrl} onClick={planView.open(0)}>See the plan on the whole screen</Go></p>
            </header>
            <R as="figure" kind="cover" className="plan">
              <Zoom file={x.plan.img} onClick={planView.open(0)} label={`Enlarge the site development plan of ${x.name}`}>
                <Img file={x.plan.img} alt={x.plan.alt} sizes="(min-width: 900px) 60vw, 100vw" eager={!photo} />
              </Zoom>
              <span className="tag">Site plan</span>
            </R>
          </div>
          {planView.viewer}
        </section>
      ) : <Pending what={`site development plan ng ${x.name}`} />}

      {x.more && (
        <section className={cx('section', tone())} aria-labelledby="more-h">
          <div className="container split split--flip">
            <R as="figure" kind="cover">
              <div className="frame frame--43"><Img file={x.more.img} srcset={x.more.srcset} pos={x.more.pos} alt={x.more.alt} sizes="(min-width: 900px) 50vw, 100vw" /></div>
              {x.more.tag && <span className="tag">{x.more.tag}</span>}
            </R>
            <div className="split__text">
              <p className="eyebrow">Pictures</p>
              <Words as="h2" id="more-h" text={x.more.title} />
              <p>{x.more.text}</p>
            </div>
          </div>
        </section>
      )}

      {x.models && (
        <section className={cx('section', tone())} aria-labelledby="models-h">
          <div className="container">
            <header className="section__head">
              <p className="eyebrow">House models</p>
              <Words as="h2" id="models-h" text="Six models to choose from." />
              <R as="p" className="lede" delay={80}>{x.status === 'soon'
                ? `All six house models will be offered in ${x.name}. Ask our marketing department about them.`
                : `All six house models are offered in ${x.name}. Ask our marketing department which units are available now.`}</R>
            </header>
            <ul className="mtiles mtiles--more mtiles--six">
              {MODELS.map((m, i) => (
                <ModelTile key={m.slug} m={m} i={i} h="h3" sizes="(min-width: 1100px) 15vw, (min-width: 600px) 31vw, 50vw" />
              ))}
            </ul>
            <p className="section__more"><Go to={page('house-models')}>Compare the house models</Go></p>
          </div>
        </section>
      )}

      <PriceAsk about={x.name} keys={['price']} cls={tone()}
        text={`Lot availability, prices and payment terms for ${x.name} are handled by our marketing department.`}
        aside={(
          <>
            <h3>Licences and registration</h3>
            {x.dhsud ? (
              <>
                <dl className="spec">
                  <div><dt>DHSUD {Array.isArray(x.dhsud.lts) ? 'Licenses' : 'License'} to Sell</dt><dd>{nos(x.dhsud.lts)}</dd></div>
                  <div><dt>Certificate of Registration</dt><dd>{nos(x.dhsud.cr)}</dd></div>
                </dl>
                <p className="note">Issued by DHSUD Region 3. Ask the office to see the documents.</p>
              </>
            ) : (
              <Pending what={`DHSUD License to Sell No. ng ${x.name}`}>
                <Pending what={`Certificate of Registration No. ng ${x.name}`}>
                  <p>The DHSUD License to Sell and Certificate of Registration numbers of {x.name} are not posted yet.</p>
                </Pending>
              </Pending>
            )}
          </>
        )} />
    </>
  );
}
