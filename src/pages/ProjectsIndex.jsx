import { F, PROJECTS, UPCOMING } from '../data/facts.js';
import { Words } from '../components/ui.jsx';
import { PhotoBand, ProjectRow } from '../components/sections.jsx';

export default function ProjectsIndex() {
  const facts = (
    <dl className="spec">
      <div><dt>Subdivisions</dt><dd>{PROJECTS.length}</dd></div>
      <div><dt>Towns</dt><dd>Bagac and Orion, Bataan</dd></div>
      <div><dt>Developer</dt><dd>{F.name}</dd></div>
    </dl>
  );
  // The heading shows the gate of Amica Residences 2, the view in which its whole sign fits a short band: the close-up
  // of the sign loses its letters under the menu and the panel. pos raises the sign clear of the panel at every width.
  return (
    <>
      <PhotoBand id="projects-h" crumbs={[['Projects', 'projects']]} title="Subdivisions in Bagac and Orion." eager card={facts}
        pic={{ file: 'hero-entrance-1600.jpg', srcset: [['hero-entrance-960.jpg', 960], ['hero-entrance-1600.jpg', 1600]], pos: '50% 60%', alt: 'The entrance of Amica Residences 2: the gate, and the steel letters of its sign among planting' }}>
        <p className="lede">Three in Bagac and two in Orion, each with its own page.</p>
      </PhotoBand>
      <section className="section" aria-label="The subdivisions">
        <div className="container prows">{PROJECTS.map((x, i) => <ProjectRow key={x.slug} x={x} i={i} />)}</div>
      </section>
      {/* the upcoming projects, after the five on sale, under a heading of their own */}
      <section className="section section--cream" aria-labelledby="soon-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">Upcoming</p>
            <Words as="h2" id="soon-h" text="Coming in 2027." />
            <p className="lede">{UPCOMING.length} more subdivisions: {UPCOMING.map(x => `${x.name} in ${x.town}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>
          </header>
          <div className="prows">{UPCOMING.map((x, i) => <ProjectRow key={x.slug} x={x} i={PROJECTS.length + i} h="h3" />)}</div>
        </div>
      </section>
    </>
  );
}
