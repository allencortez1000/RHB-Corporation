// Used only by `npm run preview`, which serves the built site/ folder.
// The build itself is configured in _build/build.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// An address with no file behind it gets site/404.html with status 404, as Netlify does,
// so the 404 page can be checked locally. Every other request goes on to Vite as usual.
const SITE = new URL('./site/', import.meta.url);
const notFoundPage = {
  name: 'rhb-404',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      let path = req.url.split(/[?#]/)[0];
      try { path = decodeURIComponent(path); } catch { return next(); }
      if (path.endsWith('/')) path += 'index.html';
      if (existsSync(new URL('.' + path, SITE))) return next();
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(readFileSync(new URL('404.html', SITE)));
    });
  },
};

export default defineConfig({
  appType: 'mpa',
  build: { outDir: 'site' },
  preview: { host: '127.0.0.1' },
  plugins: [notFoundPage],
});
