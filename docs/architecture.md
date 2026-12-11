# Architecture

How the website is put together, and how the build that writes its pages works.

## The idea

`site/` is the product. It is ordinary HTML, CSS and JavaScript that any web host can serve as it is.

The pages are written in React, in `src/`. The build renders every page to finished HTML ahead of time (static prerendering), so each page arrives complete: search engines, link previews and visitors with JavaScript off all see the full content. In the browser, React then takes over the same markup ("hydration") to run the animations, the menus and the form.

The header, the footer and each fact are written once, in components and data files, and stay the same on all pages.

The built pages are committed to git. That is why the host needs no build command, and why the owner never has to run anything. Whoever maintains the site runs the build after a change and commits the result.

## Commands

Run these in the project root. Node.js 20.19 or newer is needed.

| Command | What it does |
|---|---|
| `npm install` | Installs React and Vite into `node_modules/`. Once, and after `package.json` changes |
| `npm run build` | Writes `site/`, `sitemap.xml`, `robots.txt` and `KULANG.md` |
| `npm run preview` | Serves `site/` at `http://127.0.0.1:5173/` to look at it |

## What is generated and what is written by hand

| Files | Made by | Edit by hand? |
|---|---|---|
| `src/**` | Written by hand: the pages, the components and the facts | Yes |
| `public/assets/css/site.css` | Written by hand | Yes |
| `public/assets/img/*` | `_build/make-images.ps1` and `_build/make-logo-cutout.ps1`; the floor plans (`plan-*.webp`) by `_build/make-plans.mjs` | No. Change the script and run it again |
| `public/assets/walk/<slug>/*` | `_build/make-walk-frames.mjs`, from the walkthrough video | No. Run it again |
| `public/rabino-scroll/desktop/*`, `mobile/*`, `poster-*` | `_build/building/render.mjs`, from the office building's floor plans ([build-story.md](build-story.md)) | No. Change `scene.js` and render again |
| `public/assets/fonts/*` | Downloaded once | No |
| `site/**` (pages, `assets/js/*`, copies of `public/`), `site/sitemap.xml`, `site/robots.txt` | `npm run build` | No. Emptied and rewritten on every build |
| `src/data/img-sizes.json` (local only) | `npm run build` | No. Picture sizes read from the files |
| `KULANG.md` in the project root (local only) | `npm run build` | No. Its tables come from `<K>` and `<Pending>` in `src/`; its lower half from `_build/kulang-notes.md` |

Everything in `public/` is copied into `site/` unchanged. Never edit a file inside `site/`: the next build replaces it.

## Where things are

```
src/
  settings.js          the forms' names and address for Netlify Forms, and the logo entrance timings
  data/facts.js        the company and the content that repeats across pages
  data/models.js       MODELS: the six house models, their rooms, floor plans and walkthroughs
  data/pages.js        PAGES: which pages exist, with titles and descriptions
  lib/links.jsx        relative links, canonical addresses
  lib/reveal.js        the shared "appear on scroll" observer
  lib/frames.js        downloads a numbered run of pictures, coarse to fine, for story.js and walk.js
  lib/story.js         the engine of the building story on Home: frames, pin, scrub, panels
  lib/walk.js          the engine of a walkthrough: the scroll picks the picture, room jumps, cross-fades
  lib/seo.js           the <head> of every page, and the structured data
  components/ui.jsx    small parts: icons, pictures, buttons, placeholders, what is waited for
  components/*.jsx     Intro, Header, Facade (the Home hero), BuildStory (the story after it), Footer, Form, sections, Viewer (a picture opened over the page)
  pages/*.jsx          one file per page, or per kind of page
  App.jsx              the frame of every page
  entry-server.jsx     used by the build to render a page to HTML
  entry-client.jsx     runs in the browser and hydrates the page
_build/build.mjs       the build itself
```

## Facts: `src/data/facts.js`

| Constant | Holds |
|---|---|
| `SITE_URL` | The site's address, used for canonical links, Open Graph, `sitemap.xml` and `robots.txt`: the official domain, `https://rabinohomebuilders.estate`. The site is not published there yet |
| `TODAY` | The date written as `lastmod` in the sitemap. A fixed text: change it by hand when the content changes |
| `F` | The company: `name`, `tagline`, `street`, `town`, `province`, `zip`, `phone` (as shown), `tel` (as dialled), `phoneTo` (whom the number rings: "Marketing Department"), `email`, `hours` (as shown), `open` (the same hours for the structured data), `fb`, `messenger`, `maps` |
| `ASK` | The approved lines in place of prices, terms, reservation fees and lots: `price`, `sizes`, `types`, `reservation`. Each shows as a link to the site visit form |
| `STATUS` | The words for a project's development status: `rfo` "Ready for Occupancy (RFO)", `dev` "Under Development" |
| `PROJECTS` | One entry per subdivision. See below |
| `NUMBERS` | The company in three numbers, with their labels: the facts band on Home and the building story |
| `STEPS` | The four buying steps |
| `TICKER` | The words in the moving line under the building story on Home |
| `NAV` | The four main menu items |
| `OUTLINE` | The logo's traced outlines, read from `_build/logo-outline.json` |

The house models are in their own file, `src/data/models.js`: `MODELS`, one entry per model, smallest first. The comment at the top of that file describes every field, and [content-guide.md](content-guide.md) says what each entry feeds. `walkRooms(walk)` in the same file lists a walkthrough's rooms once each, with the first stop of each.

`Street`, `Address` and `Email` in `src/components/ui.jsx` write the same street and email with line-break control, so they wrap cleanly on narrow screens. Keep them in step with `F`.

Fields of one `PROJECTS` entry:

| Field | Meaning |
|---|---|
| `slug` | Folder name and address: `projects/<slug>/` |
| `name` | Display name |
| `place` | The short form for the communities panel of the building story on Home: the barangay and town (`Sabatan, Orion`) |
| `status` | The development status, a key of `STATUS`: `'rfo'` or `'dev'`. Shown as a label in its page's heading, on the carousel on Home and in the list on About, as a line on its row on Projects and in its facts list, and shortened to "RFO" or "Under development" in the communities panel |
| `models` | `true` when the six house models are offered there: its page shows them under "Six models to choose from.", and every model's page lists it under "Offered in". `false` for Amica Residences Parang (4PH) |
| `where`, `town` | Full location line, and the town alone (used in structured data) |
| `dhsud` | Optional. `lts` and `cr`, the DHSUD License to Sell and Certificate of Registration numbers, shown on its row on Projects and on its page. `lts` is a list when there is more than one License to Sell: the label then reads "Licenses to Sell" and the numbers are joined by "and". Without `dhsud` the row says "Not posted yet" and its page says the numbers are not posted yet; both are listed in `KULANG.md` as waited for |
| `title`, `desc`, `intro` | Browser title, search description, and the opening paragraph on its page |
| `card` | The picture on its card on Home, on its row on Projects, and in the heading of its page: `img`, `alt`, `tag` (the label on the picture, such as "Actual photo"; left out for a render, which carries none), and optionally `srcset`, a list of `[file, width]` pairs when the picture comes in more than one size. `plan: true` says the picture is a site plan and not a photograph. `null` when there is no picture yet |
| `plan` | The site development plan: `img`, `alt`. `null` when there is none yet: the plan section is left out, and `KULANG.md` lists it as waited for |
| `more` | `null`, or one extra picture with text: `img`, `alt`, `tag`, `title`, `text`, and optionally `srcset` as in `card`, and `pos`, which part of the picture stays in view when its frame crops it (CSS `object-position`, such as `75% 50%`) |

There are no fields for prices, lot types or lot sizes: the owner had them taken off on 11 December 2026, and the pages show the approved lines from `ASK` instead. The fields `size`, `lotTypes`, `lotArea` and `near` (nearby places and travel times) went the same day.

`card.plan: true` changes the project's page: the heading has no photograph, and the facts card stands in its place beside the heading text. On Home the plan is shown whole on its card instead of cropped. `card: null` changes the page in the same way, and the card on Home and the row on Projects show "Photographs to follow" under the ridge mark where the picture would be. Either way `KULANG.md` lists a real photograph as waited for.

## Small parts: `src/components/ui.jsx`

| Part | What it does |
|---|---|
| `Img` | A complete `<img>` with its real width and height, lazy loading, and optional `srcset`, `sizes`, `eager`, `cls`. A picture with an empty `alt` gets `role="presentation"` |
| `Bg` | A photograph behind a section under a flat tint. See [design-system.md](design-system.md) |
| `Icon`, `Btn`, `Go` | The inline SVG icons, the pill button, and the arrow link |
| `srcsetOf(pic)` | The `srcset` list for a picture given as `{ file, small }`, with the widths read from the files |
| `Ridge` | The line of hills drawn over the foot of every heading photograph, and inside the 404 |
| `Crumbs` | The breadcrumb trail on inner pages |
| `K` | A visible placeholder that is also recorded. See "Placeholders" below |
| `Pending` | Something waited for, left off the page and recorded. See "Placeholders" below |
| `R` | Wraps an element so it appears as it scrolls into view. See [behaviour.md](behaviour.md) |
| `Words`, `Count` | A heading that rises word by word, and a number that counts up |

Links come from `useLinks()` in `src/lib/links.jsx`: `page(p)` and `asset(p)` work out a relative link from the page being rendered to another page or to a file in `assets/`, and `visitUrl(about)` links to the form on the Contact page, with that choice already selected when a name is given. They know which page is being rendered from `PageContext`, which `App.jsx` sets.

## The frame of every page

| Component | Writes |
|---|---|
| `Intro` | The logo entrance, on every page. See [behaviour.md](behaviour.md) |
| `Header` | The skip link, the header with the menu and the "Book a site visit" button, and the phone menu (the drawer). The dropdowns of Projects and House Models are one component, `Dropdown`, filled from `PANELS` |
| `Footer` | The footer, which also holds the closing form, and the fixed action bar for phones. On Contact and Thank-you the form half is left out (`formless`), because those pages already hold the form or its answer |
| `schema(p)` in `lib/seo.js` | The structured data block. See [seo.md](seo.md) |
| `documentHtml(p, …)` in `lib/seo.js` | The whole document around the page: `<head>`, the page, and the scripts |

## Pages: `src/pages/`

| File | Page |
|---|---|
| `Home.jsx` | Home. Its hero is `components/Facade.jsx`, the front of the office building; the building story follows (`components/BuildStory.jsx`, [build-story.md](build-story.md)) |
| `ProjectsIndex.jsx` | Projects |
| `ProjectPage.jsx` | One subdivision. Rendered once for each entry in `PROJECTS` |
| `HouseModels.jsx` | House Models: the six models as tiles, the way into the walkthrough, and the models side by side |
| `ModelPage.jsx` | One house model. Rendered once for each entry in `MODELS` |
| `Walkthrough.jsx` | A model's virtual walkthrough, for each model that has `walk`: pictures drawn as the page scrolls, run by `lib/walk.js`. An `immersive` page (below) |
| `HowToBuy.jsx` | How to Buy |
| `About.jsx` | About |
| `Contact.jsx` | Contact |
| `Plain.jsx` | Thank you, and the 404 page |
| `Legal.jsx` | Privacy Policy and Terms of Use |

Shared pieces in `components/sections.jsx`: `PhotoBand` draws the photograph heading of Projects, House Models, How to Buy, About and Contact, and the About band on Home ([design-system.md](design-system.md)). `Communities` draws the panorama carousel of the subdivisions on Home. `ProjectRow` draws one project row on Projects. `ModelTile` draws one house model as a tile, on House Models, under "The other models." on each model page, and under "Six models to choose from." on a subdivision page. `Status` draws a project's status as a small label. `AskLink` draws one of the approved lines from `ASK` as a link to the form, with the project or model already chosen when one is given. `Reach` lists the marketing department's phone, email and Messenger. `PriceAsk` is the price section of a subdivision page, a model page and How to Buy: the approved lines as wide gold links to the form, and beside them a card with the marketing department's channels and anything else the page passes in (the DHSUD numbers, on a subdivision page). `WalkIn` is the "Step inside" section that leads to a walkthrough. `Steps` draws the four buying steps. `Ticker` is the moving line under the Home hero.

## The page list: `src/data/pages.js`

`PAGES` is the list of pages to write. Fields of one entry:

| Field | Meaning |
|---|---|
| `path` | Where the file is written, under `site/` |
| `module`, `load` | The page's component. In the browser, only that page's code is loaded |
| `title`, `desc` | Browser title and search description. Each must be unique |
| `section` | Which menu item to underline when the visitor is inside that section |
| `crumbs` | The breadcrumb trail, also written as structured data |
| `props` | Values passed to the page component, such as which project it shows |
| `noindex` | Keep the page out of search engines and out of the sitemap |
| `is404` | Marks the 404 page. See "Addresses and links" below |
| `formless` | Leave the form half of the footer out |
| `immersive` | Write the page as `<main>` alone: no logo entrance, header or footer. The walkthrough, which has its own bar |
| `schema` | Extra structured data for this page |

## The build: `_build/build.mjs`

`npm run build` runs it. In order, it:

1. Reads the width and height of every picture in `public/assets/img/` into `src/data/img-sizes.json`, so sizes are never guessed.
2. Builds the browser code with Vite into `site/assets/js/`. Each file name carries a fingerprint of its contents, and each page gets its own small file.
3. Builds the same components for Node.js, renders every entry of `PAGES` to HTML, and wraps it with `documentHtml()`.
4. Writes `sitemap.xml` with every page that is not `noindex`, and `robots.txt`.
5. Warns in the terminal about a title over 65 characters or a description over 165 (`LONG …`), and about two pages sharing one (`DUPLICATE …`).
6. Writes `KULANG.md` in the project root, and prints the summary line.

The summary line reads: `wrote 22 pages, sitemap.xml (20 URLs), robots.txt, KULANG.md (0 placeholders shown, 22 things waited for)`. The 3D work is not part of this site.

The build is repeatable: run twice on the same inputs, it writes the same files.

## Addresses and links

- Links between pages are relative and end in `index.html`, for example `../house-models/index.html`. This lets the site open from a folder on disk as well as from a server.
- Canonical addresses, the sitemap and Open Graph use the clean form with a trailing slash, for example `https://<domain>/house-models/`.
- The 404 page can be shown at any address, so its relative links would break. A small script in its `<head>` adds `<base href="/">` when the page is served over the web, and leaves it out when the file is opened from disk.
- Opened from disk (`file:`), a page shows all of its content without the animations, because browsers do not run module scripts from disk.

## Cache fingerprints

The scripts are named after a fingerprint of their contents (`assets/js/Home-1a2b3c4d.js`), and the stylesheet is linked with one:

```html
<link rel="stylesheet" href="assets/css/site.css?v=1a2b3c4d">
```

A browser therefore never pairs new pages with an old cached copy. The fingerprint is worked out during the build, so **rebuild after every change to `site.css`**, even when no page content changed.

## Placeholders

A fact that is not known is never guessed. There are two ways to write it in a page, both in `src/components/ui.jsx`:

- `<K what="what is missing" />` puts a visible box on the page: `[KULANG: what is missing]`, gold with a dashed black border (`.kulang` in the stylesheet). "Kulang" is Filipino for "missing". No page uses one now.
- `<Pending what="what is waited for">…</Pending>` shows only what is inside it, words that promise nothing (such as "Not posted yet"), or nothing at all. It is for what the owner has decided to leave off the site until it comes: a photograph, a site plan, a licence number, a video. Since 11 December 2026 everything missing is written this way.

Both record the item and the page it is on while the build renders. At the end of the build they are grouped into two tables in `KULANG.md`: "A. Mga placeholder na nakikita sa site" (shown on the site, from `K`) and "A.2 Hinihintay pa, hindi nakikita sa site" (waited for, not shown, from `Pending`), followed by the hand-written notes from `_build/kulang-notes.md`. Both files stay on the working computer. The summary line counts both, so nothing unfinished can reach launch unnoticed.

To fill one in, put the real value or picture in its place and rebuild. See [content-guide.md](content-guide.md).

## Fixed text to remember

A few dates and numbers are written out as plain text and will not update themselves:

| What | Where |
|---|---|
| Sitemap date | `TODAY` in `src/data/facts.js` |
| "Last updated December 11, 2026" on the legal pages | `src/pages/Legal.jsx` |
| "© 2026" in the footer | `src/components/Footer.jsx` |
| Founding date and number of employees in the structured data | `schema()` in `src/lib/seo.js` |
| The number of house models ("six") | Several pages: see "Edit a house model" in [content-guide.md](content-guide.md) |
