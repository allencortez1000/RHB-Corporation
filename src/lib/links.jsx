// Relative links from the page being rendered to another page or to a file in assets/.
// Links end in index.html, so the site also opens from a folder on disk.
import { createContext, useContext } from 'react';
import { SITE_URL } from '../data/facts.js';

export const PageContext = createContext({ path: 'index.html' });
export const usePage = () => useContext(PageContext);

export function relPath(fromFile, to) {
  const dir = fromFile.split('/').slice(0, -1);
  const parts = to.split('/');
  let i = 0;
  while (i < dir.length && i < parts.length - 1 && dir[i] === parts[i]) i++;
  return '../'.repeat(dir.length - i) + parts.slice(i).join('/');
}

export const canonical = p => `${SITE_URL}/${p.replace(/index\.html$/, '')}`;

export function useLinks() {
  const { path } = usePage();
  const rel = to => relPath(path, to);
  const page = p => rel(p ? `${p}/index.html` : 'index.html');
  const asset = p => rel(`assets/${p}`);
  // The link to the form on Contact. With a name, the form opens with that choice already selected.
  const visitUrl = about => page('contact') + (about ? `?about=${encodeURIComponent(about)}` : '') + '#visit';
  return { path, rel, page, asset, visitUrl };
}

export const cx = (...a) => a.filter(Boolean).join(' ');
