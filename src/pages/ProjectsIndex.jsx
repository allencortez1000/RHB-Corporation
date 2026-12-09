import { F, PROJECTS } from '../data/facts.js';
import { PhotoBand, ProjectRow } from '../components/sections.jsx';

export default function ProjectsIndex() {
  const facts = (
    <dl className="spec">
      <div><dt>Subdivisions</dt><dd>3</dd></div>
      <div><dt>Towns</dt><dd>Bagac and Orion, Bataan</dd></div>
      <div><dt>Lot types</dt><dd>Inner, corner and commercial</dd></div>
      <div><dt>Developer</dt><dd>{F.name}</dd></div>
    </dl>
  );
  return (
    <>
      <PhotoBand id="projects-h" crumbs={[['Projects', 'projects']]} title="Three subdivisions in Bataan." eager card={facts}
        pic={{ file: 'hero-entrance-1600.jpg', srcset: [['hero-entrance-960.jpg', 960], ['hero-entrance-1600.jpg', 1600]], alt: 'An entrance gate with a steel sign at a Rabino development', tag: 'Actual photo' }}>
        <p className="lede">Two in Bagac and one in Orion. Each is laid out in inner, corner and commercial lots, and each has a site development plan you can study before you visit.</p>
      </PhotoBand>
      <section className="section" aria-label="The subdivisions">
        <div className="container prows">{PROJECTS.map((x, i) => <ProjectRow key={x.slug} x={x} i={i} />)}</div>
      </section>
    </>
  );
}
