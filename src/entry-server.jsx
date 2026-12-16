// At build time: renders each page to HTML. Used by _build/build.mjs only; never sent to visitors.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { PAGES } from './data/pages.js';
import { takeKulang } from './components/ui.jsx';

export { PAGES };
export { SITE_URL, TODAY, F, PROJECTS, UPCOMING, STATUS, ASK } from './data/facts.js';
export { MODELS } from './data/models.js';
export { documentHtml } from './lib/seo.js';

export async function render(p) {
  const Body = await p.load();
  takeKulang();
  const html = renderToString(<App p={p} Body={Body} />);
  return { html, kulang: takeKulang() };
}
