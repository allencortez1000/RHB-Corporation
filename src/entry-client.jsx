// In the browser: React takes over the prerendered HTML of this page (hydration).
// Everything React adds is an enhancement: with JavaScript off, the page already shows all of its content.
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { PAGES } from './data/pages.js';

document.documentElement.classList.add('js-live');
const p = PAGES.find(x => x.path === document.body.dataset.page);
if (p) {
  p.load().then(Body => {
    hydrateRoot(document.getElementById('app'), <App p={p} Body={Body} />);
  });
}
