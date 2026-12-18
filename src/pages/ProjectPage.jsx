// One subdivision. Rendered once for each entry in PROJECTS.
// The heading is a black band with the project's picture beside the text, and its facts on a white card.
// A project with no photograph (its only picture is its site plan, or it has none yet) shows the card in the picture's
// place. The site plan has a section of its own when there is one, then a second picture (more) and photographs of
// its houses (houses), when it has them; a video (video) comes first after the heading where there is one. Then the six house models where they are offered,
// and the price section: the approved lines in place of prices and lots (the owner's word, 11 December 2026), the
// marketing department's channels and the DHSUD numbers.
// What is still to come (photographs, a site plan, licence numbers) is left off the page and listed in KULANG.md.
import { useEffect, useRef, useState } from 'react';
import { MODELS } from '../data/models.js';
import { STATUS } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { AskLink, ModelTile, PriceAsk, Status } from '../components/sections.jsx';
import { Btn, Go, Crumbs, Icon, Img, Pending, R, RiseNow, Words, nos } from '../components/ui.jsx';
import { Zoom, useViewer } from '../components/Viewer.jsx';

// The project's video: its poster with a large play button in the middle (the owner's word, 18 December 2026). The
// browser's own controls show once it has started; paused, the button comes back. Without the script, the browser's
// controls only.
function ProjectVideo({ x }) {
  const { asset } = useLinks();
  const ref = useRef(null);
  const [ready, setReady] = useState(false);       // the script runs, so the button can work
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const play = () => { const v = ref.current; if (v) { v.play(); v.focus(); } };
  return (
    <R kind="cover" className={cx('pvideo', ready && !playing && 'is-paused')}>
      <video ref={ref} controls={!ready || started} playsInline preload="none" poster={asset('img/' + x.video.poster)}
        onPlay={() => { setStarted(true); setPlaying(true); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}>
        <source src={asset('vid/' + x.video.file)} type="video/mp4" />
        <a href={asset('vid/' + x.video.file)}>Download the video of {x.name}</a>
      </video>
      {ready && !playing && (
        <button type="button" className="pvideo__play" onClick={play} aria-label={`Play the video of ${x.name}`}><Icon.play /></button>
      )}
    </R>
  );
}

export default function ProjectPage({ x }) {
  const { asset, page, visitUrl } = useLinks();
  const photo = !!x.card && !x.card.plan;
  const planUrl = x.plan && asset('img/' + x.plan.img);
  // the site plan opens on the whole screen, from the picture or from the link beside it
  // aerial: a photograph of the whole site, shown in the plan's place with the plan small in its corner, so the two
  // read as one picture (the owner's wish, 17 December 2026); both open on the whole screen, the photograph first
  const air = x.plan && x.aerial;
  const planList = x.plan ? [{ file: x.plan.img, alt: x.plan.alt, tag: 'Site plan' }] : [];
  // aerial.also: a second photograph that fades in and out over the first (frame--fade), and opens after it
  const airPics = air ? [{ file: x.aerial.img, alt: x.aerial.alt }, ...(x.aerial.also ? [{ file: x.aerial.also.img, alt: x.aerial.also.alt }] : [])] : [];
  const planView = useViewer([...airPics, ...planList], air ? `The site of ${x.name}: aerial photographs and the site development plan` : `Site development plan of ${x.name}`);
  const planAt = airPics.length;
  // site: aerial photographs of the whole site where there is no site plan yet (Amica Residences 2), never labelled
  // "Site plan": the first large, the others under it, all opening on the whole screen
  const sitePics = !x.plan && x.site ? x.site.list.map(([file, small, alt]) => ({ file, small, alt })) : [];
  const siteView = useViewer(sitePics, `Aerial photographs of ${x.name}`);
  // photographs of its houses, three to a row (four with cols: 4), each opening on the whole screen
  const houseView = useViewer(x.houses ? x.houses.list.map(([file, , alt]) => ({ file, alt })) : [], `Photographs of houses in ${x.name}`);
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
            <figure className={x.card.sign || x.card.wide ? 'sband__pic sband__pic--sign' : 'sband__pic'}>
              <div className={cx(x.card.sign || x.card.wide ? 'frame frame--169 frame--still' : 'frame frame--43', x.card.also && 'frame--fade')}>
                <Img file={x.card.img} srcset={x.card.srcset} alt={x.card.alt} sizes="(min-width: 900px) 46vw, 100vw" eager />
                {/* also: a second photograph that fades in and out over the first, here only (CSS: frame--fade) */}
                {x.card.also && <Img file={x.card.also.img} srcset={x.card.also.srcset} alt={x.card.also.alt} cls="frame__also" sizes="(min-width: 900px) 46vw, 100vw" now />}
              </div>
              {x.card.tag && <span className="tag">{x.card.tag}</span>}
            </figure>
          ) : glance}
        </div>
      </section>
      {photo && <div className="container">{glance}</div>}
      {/* the owner is sending new photographs of every project; until they come, the pictures here stay */}
      <Pending what={`bagong larawan ng ${x.name}`} />
      {!photo && <Pending what={`totoong larawan ng ${x.name}`} />}

      {/* video: the developer's video of the project (18 December 2026), first after the heading; it plays only when
          pressed, with its sound, and loads nothing but its poster until then */}
      {x.video && (
        <section className={cx('section', tone())} aria-labelledby="video-h">
          <div className="container">
            <header className="section__head section__head--center">
              <p className="eyebrow">Video</p>
              <Words as="h2" id="video-h" text="A look around." />
              <R as="p" className="lede" delay={80}>{`${x.name} in a short video from the developer, from the air and on the ground. It has sound.`}</R>
            </header>
            <ProjectVideo x={x} />
          </div>
        </section>
      )}

      {x.plan ? (
        <section className={cx('section', tone())} aria-labelledby="plan-h">
          <div className="container split split--plan">
            <header className="split__text">
              <p className="eyebrow">{air ? 'The site' : 'Site development plan'}</p>
              <Words as="h2" id="plan-h" text="Where the lots are." />
              {air && <p>{x.aerial.text}</p>}
              <p>{air ? 'In the corner, the site development plan as published by the developer, with its lots and its roads.' : 'The plan as published by the developer, with its lots and its roads.'}</p>
              <p><Go to={planUrl} onClick={planView.open(planAt)}>See the plan on the whole screen</Go></p>
            </header>
            {air ? (
              <R as="figure" kind="cover" className="plan plan--aerial">
                <Zoom file={x.aerial.img} onClick={planView.open(0)} label={`Enlarge the aerial photograph of ${x.name}`}>
                  <div className={cx('frame frame--169 frame--still', x.aerial.also && 'frame--fade')}>
                    <Img file={x.aerial.img} srcset={x.aerial.srcset} alt={x.aerial.alt} sizes="(min-width: 900px) 60vw, 100vw" eager={!photo} />
                    {x.aerial.also && <Img file={x.aerial.also.img} srcset={x.aerial.also.srcset} alt={x.aerial.also.alt} cls="frame__also" sizes="(min-width: 900px) 60vw, 100vw" />}
                  </div>
                </Zoom>
                <a className="plan__inset" href={planUrl} onClick={planView.open(planAt)} aria-label={`Enlarge the site development plan of ${x.name}`}>
                  <Img file={x.plan.img} alt={x.plan.alt} sizes="(min-width: 900px) 22vw, 40vw" />
                  <span className="tag">Site plan</span>
                </a>
              </R>
            ) : (
              <R as="figure" kind="cover" className="plan">
                <Zoom file={x.plan.img} onClick={planView.open(0)} label={`Enlarge the site development plan of ${x.name}`}>
                  <Img file={x.plan.img} alt={x.plan.alt} sizes="(min-width: 900px) 60vw, 100vw" eager={!photo} />
                </Zoom>
                <span className="tag">Site plan</span>
              </R>
            )}
          </div>
          {planView.viewer}
        </section>
      ) : (
        <Pending what={`site development plan ng ${x.name}`}>
          {x.site && (
            <section className={cx('section', tone())} aria-labelledby="plan-h">
              <div className="container split split--plan">
                <header className="split__text">
                  <p className="eyebrow">The site</p>
                  <Words as="h2" id="plan-h" text="Where the lots are." />
                  <p>{x.site.text}</p>
                  <p><Go to={asset('img/' + sitePics[0].file)} onClick={siteView.open(0)}>See them on the whole screen</Go></p>
                </header>
                <div className="sitepics">
                  {sitePics.map((p, i) => (
                    <R as="figure" kind="cover" key={p.file} delay={i * 90}>
                      <Zoom file={p.file} onClick={siteView.open(i)} label={`Enlarge: ${p.alt}`}>
                        <div className="frame frame--169 frame--still"><Img file={p.file} srcset={[[p.small, 960], [p.file, 1600]]} alt={p.alt} sizes={i ? '(min-width: 900px) 30vw, 50vw' : '(min-width: 900px) 60vw, 100vw'} /></div>
                      </Zoom>
                    </R>
                  ))}
                </div>
              </div>
              {siteView.viewer}
            </section>
          )}
        </Pending>
      )}

      {x.more && (
        <section className={cx('section', tone())} aria-labelledby="more-h">
          <div className="container split split--flip">
            <R as="figure" kind="cover">
              <div className={x.more.wide ? 'frame frame--169 frame--still' : 'frame frame--43'}><Img file={x.more.img} srcset={x.more.srcset} pos={x.more.pos} alt={x.more.alt} sizes="(min-width: 900px) 50vw, 100vw" /></div>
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

      {x.houses && (
        <section className={cx('section', tone())} aria-labelledby="houses-h">
          <div className="container">
            <header className="section__head">
              <p className="eyebrow">{x.houses.eyebrow || 'The houses'}</p>
              <Words as="h2" id="houses-h" text={x.houses.title} />
              <R as="p" className="lede" delay={80}>{x.houses.text}</R>
            </header>
            <div className={cx('gallery', x.houses.cols === 4 ? 'gallery--4' : 'gallery--3')}>
              {x.houses.list.map(([file, small, alt], i) => (
                <R as="figure" kind="cover" key={file} delay={i * 90}>
                  <Zoom file={file} onClick={houseView.open(i)} label={`Enlarge: ${alt}`}>
                    <div className="frame frame--169"><Img file={file} srcset={[[small, 960], [file, 1600]]} alt={alt} sizes={x.houses.cols === 4 ? '(min-width: 1000px) 25vw, (min-width: 600px) 50vw, 100vw' : '(min-width: 1000px) 33vw, (min-width: 600px) 50vw, 100vw'} /></div>
                  </Zoom>
                </R>
              ))}
            </div>
          </div>
          {houseView.viewer}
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
