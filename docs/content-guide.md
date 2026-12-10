# Content guide

How to make the common changes. Every recipe ends the same way, so that part is written once here.

## After every change

1. Rebuild: `npm run build`. Read the terminal for `LONG` or `DUPLICATE` warnings.
2. Preview with `npm run preview` (see the [README](../README.md)) and look at the changed pages at 320, 390, 768 and 1440 pixels wide.
3. Run the link and structure check ([testing.md](testing.md)).
4. Look at `git status` before committing. Only `site/`, `src/`, `public/`, `_build/`, `package.json`, `package-lock.json`, `vite.config.js`, `netlify.toml` and the documentation should ever be staged.
5. Push only when the owner asks. A push to `main` publishes the site once the host is connected ([deployment.md](deployment.md)).

## The rule that comes first

Do not invent a fact. If a price, size, licence number, address, figure or name is not known for certain, write a placeholder with `<K what="…" />` and tell the owner. This applies to small things too, such as office hours.

## Fill in a placeholder

1. Search `src/` for the placeholder's text, as `KULANG.md` lists it.
2. Replace the whole `<K what="…" />` with the real value.
3. Rebuild. The summary line should count one placeholder fewer, and `KULANG.md` loses that row.

A subdivision's DHSUD numbers are the exception: one line in `ProjectPage.jsx` serves every subdivision. Add `dhsud: { lts: '…', cr: '…' }` to its entry in `PROJECTS` instead. Put only the numbers on the site, never a picture of the certificate: it also shows tax numbers, receipts and owners' names.

## Change the company's contact details

Most of it is in `F` in `src/data/facts.js`. A few copies are written out elsewhere and must be changed by hand.

| Detail | Main place | Other copies |
|---|---|---|
| Phone | `F.phone` (as shown) and `F.tel` (as dialled, `+63…`) | The description of the Contact page in `PAGES` |
| Email | `F.email` | `Email` in `src/components/ui.jsx` (same address with wrap points), and `FORM_EMAIL` in `src/settings.js` |
| Street address | `F.street`, `F.town`, `F.province`, `F.zip` | `Street` in `src/components/ui.jsx` (same address with wrap control), `F.maps` (the search text for Google Maps), the title and description of About and the description of Contact in `PAGES`, the paragraph in the About band in `Home.jsx`, the introduction and the heading "Find us in …" in `About.jsx`, the place in `TICKER` and the hidden sentence in `Ticker` (`sections.jsx`), and the Home hero's description of the picture in `Facade.jsx` |
| Office hours | `F.hours` (as shown in the footer, on About and on Contact) | `F.open` in the same file: the same days and times for search engines, read by the structured data in `src/lib/seo.js` |
| Facebook, Messenger | `F.fb`, `F.messenger` | None |
| Tagline | `F.tagline` | The Home headline is written separately in `Facade.jsx` |

## Change the company facts (2014, 2020, 158 employees)

These are repeated, because each place words them differently. Search `src/` for the number and change every hit:

- `NUMBERS` in `facts.js`, which feeds the facts band on Home and the numbers chapter of the building story
- the About band in `Home.jsx`
- the heading and the timeline in `About.jsx`
- the description of the About page in `PAGES`
- `foundingDate` and `numberOfEmployees` in `schema()` in `src/lib/seo.js`
- "Since 2014" in `TICKER`, and the hidden sentence in `Ticker` (`sections.jsx`)

## Edit a subdivision

Change its entry in `PROJECTS`. The fields are described in [architecture.md](architecture.md). One entry feeds its own page, its line in the communities panel of the building story on Home, its card on Home, its row on Projects, the menu, the phone menu, the footer, the form's list of choices, the About page and the sitemap.

## Add a subdivision

1. If it has pictures, add lines to `_build/make-images.ps1` and run it ([images.md](images.md)). Pictures are not required: set `card` and `plan` to `null` and the pages show placeholders in their place.
2. Add an entry to `PROJECTS`, including the short `place` and `size` for the communities panel of the building story on Home. Set any field that is not known yet to `null`, as the fields table in [architecture.md](architecture.md) describes. The panel holds five places at 1280 by 720 and at 360 by 740: with a sixth, check that panel at 1440 by 900, 1280 by 720 and phone width (`_build/qa/story.mjs`).
3. Change the one sentence that states the count by town: "Three in Bagac and two in Orion, each with its own page." in `ProjectsIndex.jsx`. The "Subdivisions" line beside it counts `PROJECTS` by itself. Home, About, the first `FAQ` answer, the menu and the description of the Projects page in `PAGES` name the towns but no number, so they need no change.
4. Add its name and place to `TICKER`, and to the hidden sentence in `Ticker` (`src/components/sections.jsx`) that screen readers hear in its place. The ticker's speed follows the number of items by itself.
5. If it is in a town other than Bagac or Orion, also change the places where the towns are named: the Home hero paragraph in `Facade.jsx`, the lede of the projects section in `Home.jsx`, the opening of `About.jsx` and the lede above its list, the title and "Towns" line in `ProjectsIndex.jsx`, the first `FAQ` answer, the titles and descriptions in `PAGES`, and `description` and `areaServed` in `schema()`.
6. Rebuild and check Home, Projects, the new page, About, the menu at desktop and phone widths, and the footer. The cards on Home and the list on About are three to a row on wide screens.

If licence numbers, prices or status are not known, leave the placeholders that `ProjectPage.jsx` already writes.

## Edit a house model

Change its entry in `MODELS` (`src/data/models.js`). The comment at the top of that file describes every field, and says which flyers the prices and terms come from. One entry feeds:

- its tile and its row in "Side by side." on House Models
- its own page, `house-models/<slug>/` (`ModelPage.jsx`), and the title and description of that page in `PAGES`, which are made from its numbers
- its line in the House Models panel of the menu, and in the phone menu
- its row on Home, under "Six house models."
- the form's list of choices, as "<Name> house model"
- its walkthrough page, when it has `walk`
- How to Buy, where the list for each kind of financing names every model with that kind of `pay` (a kind no model has is left out, and the heading follows), and the Melvin's terms are the worked example

Payment terms: `pay.kind` is `'in-house'` or `'pag-ibig'`; the page's heading follows it, and the line under the heading is made from the terms. Set `reservation` to `null` when the flyer gives none: the stages then start with the down payment, and "20% of the price" is worked out from the price. When the flyer gives no terms, set `pay: null`, and the page asks for the computation instead. When a figure on a flyer does not add up, do not publish it: set that part to `null` (it shows a placeholder), add a line to the comment at the top of the file, and tell the owner.

Written out by hand, to change when the facts change:

- the number of models ("six"): the House Models heading and table caption (`HouseModels.jsx`), "Six house models." on Home, the menu panel's "Six models, side by side" (`Header.jsx`), `TICKER` and the hidden sentence in `Ticker` (`sections.jsx`), the Home hero paragraph (`Facade.jsx`), About (three places), the first `FAQ` answer, the Hera's `intro`, the descriptions of Home and House Models in `PAGES`, and `description` in `schema()`
- the smallest and largest ("from the Melvin at 51.6 sqm to the Hera at 206 sqm"): the title and description of House Models in `PAGES`, the first `FAQ` answer, and the "Six models" line on About, which also gives the lot sizes (80 to 120 sqm). The House Models heading and the sizes on Home are worked out from `MODELS`, but "with two to four bedrooms" on Home is written out
- which models are financed how: two `FAQ` answers
- the two renders beside the list on Home, chosen by slug in `Home.jsx` (one tall, one wide)
- the date of the flyers ("December 2026"), in the note under "Side by side."

Peso amounts must include the `₱` sign. The stylesheet sets them in the display typeface, because the text typeface does not contain that sign ([design-system.md](design-system.md)).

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

## Change the buying steps, the questions, or the ticker

- `STEPS`: `[title, text]` pairs. Shown on Home and on How to Buy. The layout is built for four.
- `FAQ`: `[question, answer]` pairs. Shown on How to Buy and written into the structured data. Only answer from what the company has published.
- `TICKER`: plain names and places. Odd items are drawn solid and even items in outline, so keep the pattern name, place, name, place.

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

See [images.md](images.md). In short: put the original in `client-photos/`, add or change a `Make` line in `_build/make-images.ps1`, run the script, then use the new file name in the page with `<Img file="…" alt="…" />`, real alt text and the right label ("Actual photo", "3D render", "Virtual walkthrough" or "Site plan").

## Edit the legal pages

The text of the Privacy Policy and the Terms of Use is in `src/pages/Legal.jsx`. Both pages show a placeholder asking for a legal review, and "Last updated" is a fixed date in the same file. When the client's lawyer has approved the text, remove the placeholder and set the date.

## Wire the form to a form service

See [behaviour.md](behaviour.md). It is one setting, `FORM_ENDPOINT`, in `src/settings.js`.

## Set the real domain

See the launch checklist in [open-items.md](open-items.md).
