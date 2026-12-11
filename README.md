# Rabino Home Builders Corporation: website

The website of Rabino Home Builders Corporation, a property developer in Orion, Bataan, Philippines: its subdivisions in Bagac and Orion, its six house models (each with its own page, and a virtual walkthrough of the Melvin), how to buy, and a form to book a site visit.

Written in React and built with Vite into a static site. Every page is rendered to finished HTML at build time, so search engines, link previews and visitors without JavaScript all get the full content; React then takes over in the browser for the animations, the menus and the form.

## Quick start

Node.js 20.19 or newer.

```
npm install        once
npm run build      writes site/
npm run preview    serves site/ at http://127.0.0.1:5173/
```

`site/` is what gets published. It is committed, so the host needs no build command ([docs/deployment.md](docs/deployment.md)).

## Where things are

| Folder | Holds |
|---|---|
| `src/` | The pages, the components and the facts, in React |
| `public/` | The stylesheet, pictures and fonts, copied into `site/` unchanged |
| `_build/` | The build, the picture scripts and the check scripts |
| `site/` | The built website. Never edit it by hand: every build replaces it |
| `docs/` | How it all works |

## Before launch

- The content follows the owner's approved update requirements of 11 December 2026. No visible `[KULANG: …]` box is left ("kulang" is Filipino for "missing"). What is still waited for, such as new photographs and five walkthrough videos, is left off the pages and listed in `KULANG.md`. Nothing was guessed ([docs/open-items.md](docs/open-items.md)).
- The official domain is `https://rabinohomebuilders.estate` (`SITE_URL` in `src/data/facts.js`). The site is not published there yet: that waits for the launch checks and the owner's go-ahead.
- `netlify.toml` asks search engines not to list the staging site. Remove that block at launch.
- The site visit form is sent through Netlify Forms (`src/settings.js`). Form detection and the email notification to the office's inbox still have to be set in the Netlify dashboard, and a real test sent ([docs/deployment.md](docs/deployment.md)).

## Documentation

| Read | For |
|---|---|
| [architecture.md](docs/architecture.md) | How the site is put together and built |
| [content-guide.md](docs/content-guide.md) | Recipes for common changes |
| [pages.md](docs/pages.md) | What is on each page |
| [design-system.md](docs/design-system.md) | Colours, type, layout and motion |
| [behaviour.md](docs/behaviour.md) | What the scripts do |
| [images.md](docs/images.md) | How the pictures are made |
| [seo.md](docs/seo.md) | Search and sharing |
| [testing.md](docs/testing.md) | How to check the site, and what has been checked |
| [deployment.md](docs/deployment.md) | The repository, hosting, the form on Netlify, and going live |
| [open-items.md](docs/open-items.md) | What is decided, what is still waited for, and what is still open |
