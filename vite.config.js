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

// /api/chat runs the chat's Netlify function here too, with the key from .env (never committed), so the chat can be
// tried before it goes live. On Netlify the same function is served by Netlify itself (netlify.toml).
const chatApi = {
  name: 'rhb-chat',
  configurePreviewServer(server) {
    if (existsSync(new URL('./.env', import.meta.url))) process.loadEnvFile(new URL('./.env', import.meta.url));
    server.middlewares.use('/api/chat', async (req, res) => {
      const { default: handler } = await import('./netlify/functions/chat/chat.mjs');
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(`http://${req.headers.host}/api/chat`, { method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined });
      const response = await handler(request, { ip: req.socket.remoteAddress });
      res.statusCode = response.status;
      response.headers.forEach((v, k) => res.setHeader(k, v));
      if (response.body) for await (const c of response.body) res.write(c);
      res.end();
    });
  },
};

export default defineConfig({
  appType: 'mpa',
  build: { outDir: 'site' },
  preview: { host: '127.0.0.1' },
  plugins: [chatApi, notFoundPage],
});
