# Content guide

How to make the common changes. Every recipe ends the same way, so that part is written once here.

## After every change

1. Rebuild: `npm run build`. Read the terminal for `LONG` or `DUPLICATE` warnings.
2. Preview with `npm run preview` (see the [README](../README.md)) and look at the changed pages at 320, 390, 768 and 1440 pixels wide.
3. Run the link and structure check ([testing.md](testing.md)).
4. Look at `git status` before committing. Only `site/`, `src/`, `public/`, `_build/`, `package.json`, `package-lock.json`, `vite.config.js`, `netlify.toml` and the documentation should ever be staged.
5. Push only when the owner asks. A push to `main` publishes the site once the host is connected ([deployment.md](deployment.md)).

## The rules that come first

Do not invent a fact. If a size, licence number, address, figure, picture or name is not known for certain, do not guess. Leave it off the page with `<Pending what="…">` when the owner has decided to wait for it, or, when it must show that something is missing, write a visible placeholder with `<K what="…" />`. Either way, tell the owner. This applies to small things too, such as office hours.

The owner's update requirements of 11 December 2026 are the source of truth for the content, and win over old flyers. In particular:

- **No prices, payment terms, reservation fees, lot sizes or lot types**, anywhere on the site, in its titles and descriptions or in its structured data. In their place stand the approved lines in `ASK` (`src/data/facts.js`), word for word: "Contact Us for Pricing and Payment Terms", "Contact Us for Available Lot Sizes", "Contact Us for Available Lot Types" and "Contact Us for Reservation Fees". Each shows as a link to the site visit form (`AskLink`, and the wide links of `PriceAsk`, both in `src/components/sections.jsx`). Do not reword them.
- **House model specifications follow the architect's floor plans.** Where a flyer differs, the plans win.
- **No pictures, plans, videos or numbers that are not approved.** A subdivision photograph must be of that subdivision.

## Fill in something that was waited for

Most of what is missing is now left off the page with `<Pending what="…">` (`src/components/ui.jsx`). The visitor sees only the words inside it, which promise nothing (such as "Not posted yet"), or nothing at all. The build still lists each one in `KULANG.md`, under "A.2 Hinihintay pa, hindi nakikita sa site" ("still waited for, not shown on the site"), and counts them in its summary line.

1. Find the item's text, as `KULANG.md` lists it, in `src/`. Most are made from a project's or a model's name, so search for the start of the text: `bagong larawan ng` (new photographs), `totoong larawan ng` (a real photograph), `site development plan ng`, `DHSUD License to Sell No. ng`, `Certificate of Registration No. ng`, `walkthrough video ng`, `floor area ng`.
2. Put the real thing in its data in `src/data/`, as the recipes below describe: a picture in the project's `card`, `plan` or `more`; DHSUD numbers in `dhsud`; a walkthrough in the model's `walk`. Most `<Pending>` lines are written as the other side of that data (`x.plan ? … : <Pending … />`), so they leave by themselves.
3. Two are not: the line for new photographs of each subdivision (`bagong larawan ng`, in `ProjectPage.jsx`) and the line for the floor areas, which come from the flyers because the plans print none (`floor area ng`, in `ModelPage.jsx`). Remove each, or make it depend on the project or model, when the new photographs have come or the floor areas are confirmed.
4. Rebuild. The summary line counts one thing fewer waited for, and `KULANG.md` loses that row.

A visible placeholder, `<K what="…" />`, still exists for a fact that must show as missing. No page uses one now: the summary line reads "0 placeholders shown". To fill one in, replace the whole `<K … />` with the real value and rebuild.

A subdivision's DHSUD numbers: add `dhsud: { lts: '…', cr: '…' }` to its entry in `PROJECTS`. The row on Projects and the licence card on its page then show them in place of "Not posted yet". Put only the numbers on the site, never a picture of the certificate: it also shows tax numbers, receipts and owners' names.

## Change the company's contact details

Most of it is in `F` in `src/data/facts.js`. A few copies are written out elsewhere and must be changed by hand.

| Detail | Main place | Other copies |
|---|---|---|
| Phone | `F.phone` (as shown) and `F.tel` (as dialled, `+63…`) | The description of the Contact page in `PAGES` |
| Whom the phone rings | `F.phoneTo`, "Marketing Department": shown under the number in the footer, on Contact and in the price section, and in "Call our marketing department" in the footer and in the form's error message | "Marketing department" written out in the heading of `PriceAsk` (`sections.jsx`), on the Thank you page (`Plain.jsx`), in the notes on House Models, a model's page and a subdivision's page, and in the sentences passed to `PriceAsk` by `HowToBuy.jsx`, `ModelPage.jsx` and `ProjectPage.jsx` |
| Email | `F.email` | `Email` in `src/components/ui.jsx` (same address with wrap points). The inbox that receives the site visit requests is set in the Netlify dashboard, not in the code ([deployment.md](deployment.md)) |
| Street address | `F.street`, `F.town`, `F.province`, `F.zip` | `Street` in `src/components/ui.jsx` (same address with wrap control), `F.maps` (the search text for Google Maps), the title and description of About and the description of Contact in `PAGES`, the paragraph in the About band in `Home.jsx`, the introduction and the heading "Find us in …" in `About.jsx`, and the Home hero's description of the picture in `Facade.jsx` |
| Office hours | `F.hours` (as shown in the footer, on About and on Contact) | `F.open` in the same file: the same days and times for search engines, read by the structured data in `src/lib/seo.js` |
| Facebook, Messenger | `F.fb`, `F.messenger` | None |
| Tagline | `F.tagline` | The Home headline is written separately in `Facade.jsx` |

The office's barangay is written "Daang Pare", as in its address. Amica Residences 2's is written "Daan Pare", at the owner's word of 11 December 2026. Whether the office's address should follow is an open question ([open-items.md](open-items.md)). If the owner settles it, change `F.street`, `Street`, `F.maps` and the description of Contact in `PAGES` together.

## Change the company facts (started August 2020, 158 employees)

The company's start is given as August 2020 (since 12 December 2026; the 2014 single proprietorship is no longer told). These are repeated, because each place words them differently. Search `src/` for the number and change every hit:

- the About band in `Home.jsx`
- the heading and the timeline in `About.jsx`
- the description of the About page in `PAGES`
- `foundingDate` and `numberOfEmployees` in `schema()` in `src/lib/seo.js`
- "Since August 2020" in `TICKER`, and the hidden sentence in `Ticker` (`sections.jsx`)
- the panel "Since August 2020" of the building story (`since2014` in `BuildStory.jsx`; the chapter keeps its old name in the manifest)

## Edit a subdivision

Change its entry in `PROJECTS`. The fields are described in [architecture.md](architecture.md). One entry feeds its own page, its line in the communities panel of the building story on Home, its card on Home, its row on Projects, the menu, the phone menu, the footer, the form's list of choices, the About page, the "Offered in" list of every house model (when `models` is `true`), the note under "Side by side." on House Models, and the sitemap.

- **Status**: `status` is `'rfo'` ("Ready for Occupancy (RFO)") or `'dev'` ("Ongoing Development"), the words in `STATUS` in `facts.js`. Use only the status the owner has given. The communities panel on Home shortens them to "RFO" and "Under development" (`BuildStory.jsx`).
- **House models offered there**: `models: true` shows the six models on its page and lists it under "Offered in" on every model's page. Amica Residences Parang (4PH) has `models: false`, at the owner's word.
- **Prices, lot types and lot sizes** are never entered. Its page and its row on Projects show the approved lines from `ASK` by themselves.

## Rename a subdivision

As Amica Residences Bataan became Amica Residences Parang (4PH) on 11 December 2026:

1. Change `slug`, `name`, `title`, `desc`, `intro` and the `alt` of each of its pictures in its entry in `PROJECTS`.
2. `TICKER` and the hidden sentence in `Ticker` (`src/components/sections.jsx`) are built from `PROJECTS`, so they follow by themselves. Change the name in any picture's alt text that names it elsewhere (search `src/` for the old name; the Contact heading's photograph is one).
3. In `netlify.toml`, add a `301` redirect from the old address to the new one, so old links and search results still arrive.
4. If its pictures carry the old name in their file names, rename them in `public/assets/img/`, in the output names of their `Make` lines in `_build/make-images.ps1` ([images.md](images.md)), and in the entry. The originals under `client-photos/` keep their names.
5. Rebuild. Search `site/` and `public/` for the old name and the old slug: there should be none. Outside them, only the redirect in `netlify.toml` and a code comment in `facts.js` still hold them.

## Add a subdivision

1. If it has pictures, add lines to `_build/make-images.ps1` and run it ([images.md](images.md)). Pictures are not required: set `card` and `plan` to `null`. Its card and row then show "Photographs to follow", its page leaves the plan out, and `KULANG.md` lists both as waited for.
2. Add an entry to `PROJECTS`, including its full address in `where` (the one address used everywhere: the pages, the communities panel of the building story on Home, the ticker), its `status` and `models`. Leave out `dhsud` until the numbers are confirmed: the pages then say "Not posted yet". The fields are in [architecture.md](architecture.md). The panel holds five places at 1280 by 720 and at 360 by 740: with a sixth, check that panel at 1440 by 900, 1280 by 720 and phone width (`_build/qa/story.mjs`).
3. Change the one sentence that states the count by town: "Three in Bagac and two in Orion, each with its own page." in `ProjectsIndex.jsx`. The "Subdivisions" line beside it counts `PROJECTS` by itself. Home, About, the menu and the description of the Projects page in `PAGES` name the towns but no number, so they need no change.
4. The ticker and its hidden sentence pick up the new subdivision from `PROJECTS` by themselves, and its speed follows the number of items.
5. If it is in a town other than Bagac or Orion, also change the places where the towns are named: the Home hero paragraph in `Facade.jsx`, the lede of the projects section in `Home.jsx`, the opening of `About.jsx` and the lede above its list, the title and "Towns" line in `ProjectsIndex.jsx`, the titles and descriptions in `PAGES`, and `description` and `areaServed` in `schema()`.
6. Rebuild and check Home, Projects, the new page, About, the menu at desktop and phone widths, and the footer. The cards on Home and the list on About are three to a row on wide screens.

A project the owner has decided to leave off the site, as Amica Coast is for now, gets no entry at all.

## Edit a house model

Change its entry in `MODELS` (`src/data/models.js`). The comment at the top of that file describes every field. One entry feeds:

- its tile and its row in "Side by side." on House Models
- its own page, `house-models/<slug>/` (`ModelPage.jsx`), and the title and description of that page in `PAGES`, which are made from its numbers
- its tile under "Six models to choose from." on each subdivision page where the models are offered
- its line in the House Models panel of the menu, and in the phone menu
- its row on Home, under "Six house models."
- the form's list of choices, as "<Name> house model"
- its walkthrough page, when it has `walk`

The rooms, bedrooms and bathrooms (`rooms`, `bedrooms`, `baths`) follow the architect's floor plans: where a flyer differs, the plans win, as the owner decided on 11 December 2026. `baths` counts the toilet and baths; a powder room is only listed in `rooms`. The number of storeys is counted from `plans` (a roof deck is named, but not counted as a storey). The floor area (`floor`) is the flyer's, because the plans print none; `KULANG.md` lists each until it is confirmed.

No price, payment term, reservation fee or lot area goes in `MODELS`: the owner had them taken off on 11 December 2026. The model's page shows the approved lines from `ASK` instead. Where the six are offered is not in `MODELS` but in `PROJECTS` (`models: true`).

Written out by hand, to change when the facts change:

- the number of models ("six"): the House Models heading and table caption (`HouseModels.jsx`), "Six house models." on Home, "Six models to choose from." and the line under it on a subdivision page (`ProjectPage.jsx`), the menu panel's "Six models, side by side" (`Header.jsx`), `TICKER` and the hidden sentence in `Ticker` (`sections.jsx`), the Home hero paragraph (`Facade.jsx`), About (three places), the Hera's `intro`, the descriptions of Home and House Models in `PAGES`, and `description` in `schema()`
- the smallest and largest ("from the Melvin at 51.6 sqm to the Hera at 206 sqm"): the title and description of House Models in `PAGES`, and the "Six models" line on About. The House Models heading and the sizes on Home are worked out from `MODELS`, but "with two to four bedrooms" on Home is written out
- the render beside the list on Home: every model's own, in the order of `MODELS`; the first shows until another is pointed at

## Add a house model

1. Put the developer's render in `client-photos/model-houses/`, add two `Make` lines (1400 and 720 pixels wide, like the others) and run the script with `-Only 'model-<slug>*'` ([images.md](images.md)).
2. Add an entry to `MODELS`, in order of floor area. Set `pos` to the part of the render a square tile should keep, and look at the tile on House Models and under "The other models." on another model's page.
3. Change the places written out by hand (above).
4. Rebuild and check House Models (the tiles are three to a row on wide screens, so a seventh starts a row of its own), the new page, Home, the menu panel at 1024 and 1440 pixels, and the phone menu.

## Add or change floor plans

The plans on a model's page come from the architect's sheets, which name the owner, the architect and engineers, their licence numbers and a lot's address. None of that may be published, so only the drawing of each floor is cut out.

1. Keep the PDF in `client-photos/model-houses/floor-plans/`. Turn it into a picture 7000 pixels wide: `powershell -File _build/pdf-to-png.ps1 -Pdf "<sheet>.pdf" -OutDir client-photos/model-houses/floor-plans -Name <slug>-sheet.png`.
2. In `_build/make-plans.mjs`, set the model's floor size in `SIZE` (the same for all its floors, so they show at one scale) and where each floor starts in `PLANS`. Leave out the grid bubbles, the roof plan, the title block and anything with a name or number in it.
3. Run `node _build/make-plans.mjs <slug>`. It writes `plan-<slug>-<floor>.webp` and `-800.webp` to `public/assets/img/`. Open both and check that every label is whole and nothing private shows.
4. Add `plans` to the model's entry: `[floor, alt]` for each floor, lowest first, where floor is `'ground'`, `'second'` or `'roofdeck'` and the alt text lists the floor's rooms.
5. Rebuild. The plans section, the "Floor plan" line under "What it includes." and its link appear by themselves. Each plan opens on the whole screen (`Viewer.jsx`), with arrows from floor to floor.

## Add a walkthrough

The page at `house-models/<slug>/walkthrough/` is not a video player: the video is cut into pictures, and the page draws them as the visitor scrolls ([behaviour.md](behaviour.md)). The Melvin's is the example.

1. Keep the original in `client-photos/video/<slug>_walkthrough.mp4`. It is not published.
2. Find the cuts: `node _build/qa/cuts.mjs client-photos/video/<slug>_walkthrough.mp4` (about two minutes for 40 seconds of video; remove `out/` afterwards). It prints the second at which each new shot starts, and the light at each second, so a logo or a title fading out shows too. Watch the video once to name the room in each shot.
3. Add `walk` to the model's entry: `fps` (10), `length` (the video's seconds), `still` and `stops`. Each stop is `[room, from, to]`: the room starts at `from` (for the first, after any logo has cleared), and `to`, set just before the next cut (14.9 for a cut at 15), is the one picture that stands for the room under reduced motion. The same room may come twice, as the Melvin's kitchen does: the room buttons show it once and jump to its first stop.
4. Cut the pictures: `node _build/make-walk-frames.mjs <slug>`, in the background (about ten minutes for 40 seconds). It writes `public/assets/walk/<slug>/l/` (1600 by 900) and `s/` (960 by 540), `length × fps` pictures each. For the Melvin: 400 each, 17 MB and 9.5 MB.
5. Make a still of a good room for "Step inside" on the model's page: a PNG in `client-photos/model-houses/` and two `Make` lines, 1600 and 800 wide ([images.md](images.md)). Set it as `still` (`file`, `small`, `alt`).
6. Rebuild. The walkthrough page, the "Walk through it" button on the model's page and the "Step inside" section appear by themselves. House Models shows "Step inside" for the first model that has a walkthrough. Check the page at 1440 by 900, 1024 by 768, 390 by 844 and 844 by 390 (a phone on its side), and with `?nomotion`: the room buttons must all show, the picture must not be covered, and each room button must land on its room.

## Change the buying steps, the approved lines, or the ticker

- `STEPS`: `[title, text]` pairs. Shown on Home and on How to Buy. The layout is built for four. The owner asked on 11 December 2026 for the four steps to stay as they are.
- `ASK`: the approved lines in place of prices, terms, reservation fees and lots. Change them only when the owner approves new words. `STATUS`: the words for the two development statuses.
- `TICKER`: each subdivision's name, then its full address (`where`), taken from `PROJECTS`; then "Six house models" and "Since August 2020". Odd items are drawn solid and even items in outline, so keep the pattern name, address, name, address. The hidden sentence in `Ticker` (`src/components/sections.jsx`) is built from `PROJECTS` too.

There are no questions on the site. The questions on How to Buy, and their structured data, were taken off on 11 December 2026: the owner deferred them, and a chatbot is planned to answer questions later. Do not add them back unless the owner asks.

## Change the menu, the header or the footer

- Menu items: `NAV`. The Contact link is not in the desktop menu; the "Book a site visit" button takes that role. The phone menu adds Contact itself.
- Header and phone menu: `src/components/Header.jsx`.
- Footer: `src/components/Footer.jsx`. Its link columns are written out by hand, apart from the list of subdivisions.

## Add a page

1. Add a component in `src/pages/` that returns the page's content. Start it with a `PhotoBand` that has `crumbs`, a `title` (the only `<h1>` on the page), a photograph and `eager`. Copy the shape of `About.jsx`.
2. Add an entry to `PAGES` in `src/data/pages.js` with `path`, `module` and `load` (copy them from another entry and change the file name), `title` (65 characters at most), `desc` (165 at most), and `crumbs`.
3. To put it in the menu, add it to `NAV` and set `section` on the page entry. To put it in the footer, add a link in `Footer.jsx`.
4. Rebuild. The sitemap picks the page up by itself unless it is `noindex`.

## Change the look or the behaviour

The look is in `public/assets/css/site.css`, and the behaviour in the components in `src/` ([behaviour.md](behaviour.md)). Edit them there, never in `site/`, then **rebuild**, so that the fingerprints in every page's links change and browsers fetch the new files.

Before designing or redesigning a section, read [design-system.md](design-system.md). The owner has rejected flat, colour-only sections twice. A section should carry a real photograph in or behind it and one piece of motion, built from the patterns already in the stylesheet.

For a large design change, make one change at a time and save a copy first. The owner asked for a copy before each change when the folder had no git. The copies go in `_backups/` (local only), in a folder named by date, time and what is about to change, for example `2026-12-01_1533_bago-footer-E` ("bago" is Filipino for "before"). Git history now gives a second way back, but the owner has not said the copies may stop.

## Replace or add a picture

See [images.md](images.md). In short: put the original in `client-photos/`, add or change a `Make` line in `_build/make-images.ps1`, run the script, then use the new file name in the page with `<Img file="…" alt="…" />`, real alt text, and a label only for a plan or a walkthrough still ("Floor plan", "Site plan", "Virtual walkthrough"); photographs and renders carry none since 12 December 2026.

## Edit the legal pages

The text of the Privacy Policy and the Terms of Use is in `src/pages/Legal.jsx`. The owner approved both for publication on 11 December 2026: an approval, not a lawyer's review. "Last updated" is a fixed date in the same file: set it by hand whenever the text changes, and ask the owner to approve the change. "How it reaches us" in the Privacy Policy must say how the form really sends a request. If the form ever moves away from Netlify Forms, change it.

## The form

See [behaviour.md](behaviour.md). The form is sent through Netlify Forms, named in `src/settings.js`. Where the requests are emailed is set in the Netlify dashboard ([deployment.md](deployment.md)).

## The domain

`SITE_URL` in `src/data/facts.js` holds the official domain, `https://rabinohomebuilders.estate`. The site is not published there yet. The steps to go live are in [deployment.md](deployment.md) and the launch checklist in [open-items.md](open-items.md).
