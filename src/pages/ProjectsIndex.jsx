import { F, PROJECTS } from '../data/facts.js';
import { PhotoBand, ProjectRow } from '../components/sections.jsx';

export default function ProjectsIndex() {
  const facts = (
    <dl className="spec">
      <div><dt>Subdivisions</dt><dd>{PROJECTS.length}</dd></div>
      <div><dt>Towns</dt><dd>Bagac and Orion, Bataan</dd></div>
      <div><dt>Developer</dt><dd>{F.name}</dd></div>
    </dl>
  );
  // The heading shows the sign of Amica Residences 2, so its row below, which shows its gate, does not repeat the picture.
  return (
    <>
      <PhotoBand id="projects-h" crumbs={[['Projects', 'projects']]} title="Subdivisions in Bagac and Orion." eager card={facts}
        pic={{ file: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], alt: 'The steel letters of the Amica Residences 2 sign, among planting at its entrance', tag: 'Actual photo' }}>
        <p className="lede">Three in Bagac and two in Orion, each with its own page.</p>
      </PhotoBand>
      <section className="section" aria-label="The subdivisions">
        <div className="container prows">{PROJECTS.map((x, i) => <ProjectRow key={x.slug} x={x} i={i} />)}</div>
      </section>
    </>
  );
}
