# Design system

The visual rules of the site, and the parts it is built from. Everything here lives in one file: `public/assets/css/site.css`, about 1,100 lines, written by hand, with a comment heading above each part.

The design before this one, "Tatlong Bubong" (three roofs in the logo's navy, green and red), was replaced on 9 December 2026. A copy of its stylesheet, source and docs is in `_backups/2026-12-09_1411_bago-tanawin/` on the working computer.

## The concept

The working name is "Tanawin", Filipino for "view" or "landscape". The company sells land in Bagac and Orion, so the land itself is the page:

- **Real photographs, full width.** Most pages open on a photograph that runs edge to edge under the header.
- **The ridge line.** The outline of the hills is drawn across the foot of those photographs. Its front hill is the same green as the ground below, so the photograph seems to stand on the page.
- **A green ground with a panel rising out of it.** The heading sits on a solid green panel that rises from the ground into the lower left of the photograph. A white card can stand on the right.
- **Text never sits directly on a photograph.** It sits on a solid panel or card, or the photograph is covered by one flat tint first.
- **Round shapes.** Pill buttons, cards with 20 to 28 pixel corners, round markers. No triangles, no sharp plates.

The plan, written as six lines at the top of the stylesheet:

| | |
|---|---|
| Voice | Calm and open: the land you will live on |
| Idea | Standing on a lot in Bagac, looking at the mountain |
| Picture | Real photographs full bleed, with the ridge line of the hills drawn across their foot |
| Colour | Coconut green as the ground of every dark band, sunlit lime as its accent, white; red only for buttons |
| Type | Plus Jakarta Sans for everything: headings and numbers at 800, set tight; text at 400 to 600 |
| Layout | A photograph across the top; the heading on a green panel rising into its lower left; a white card on the right |

## Colour

Defined once as CSS variables at the top of the stylesheet.

| Variable | Value | Used for |
|---|---|---|
| `--green` | `#123D2B` | Coconut green. The ground of every dark band: photograph bands, the projects band on Home, the House Models heading and the heading of each model, the footer, the phone menu, plates |
| `--green-2` | `#1C5A3E` | Cards on green, the back hill of the ridge, small labels and rules on white |
| `--lime` | `#A6E22E` | Sunlight: accents on green, link underlines, the facts band on Home, the approved "Contact Us" links, the "Ready for Occupancy" label, placeholder boxes |
| `--red` | `#D4361C` | Buttons |
| `--red-dark` | `#B02C15` | A button under the pointer |
| `--ink` | `#10241B` | Text on light grounds |
| `--soft` | `#4C6157` | Secondary text on light grounds |

The walkthrough page is the one dark ground that is not green: `#08130E`, a green so deep it reads as black, so the pictures stand out.
| `--soft-on-dark` | `#CFE3D6` | Secondary text on green |
| `--white` | `#fff` | The ground of most sections, cards |
| `--mist` | `#EEF5EF` | The ground of alternate sections, light cards |
| `--error`, `--error-on-dark` | `#B42318`, `#FFB3A6` | Form error messages |
| `--line`, `--line-strong`, `--line-on-dark` | Ink or white at low strength | Thin rules |

Rules for using them:

- **Red means "press here".** It is used for buttons only.
- White on red has a contrast of 4.83 to 1, so button labels pass at any size. The red is a little deeper than the one in the logo for that reason.
- Lime is never used for text on white: it is too light. On green it reaches 7.83 to 1.
- Text over a tinted photograph was measured with what is actually painted behind it. The lowest result was 4.97 to 1, in the steps on Home. If a tint, a photograph or a text colour changes, measure again ([testing.md](testing.md)).

## Type

One family, Plus Jakarta Sans, an open-source font from Google Fonts (SIL Open Font License, `plusjakartasans-OFL.txt`), hosted in `public/assets/fonts/` so the site makes no request to another server. It became the only family on 10 December 2026. Until then the site set headings in Schibsted Grotesk and text in Hanken Grotesk, and used Plus Jakarta Sans only for the Home hero and the building story, whose words the owner had asked on 9 December to be set in a more modern font. One family now runs from the hero to the footer.

| Role | Weight | Variable |
|---|---|---|
| Display: `h1`, `h2`, buttons, large numerals, the approved "Contact Us" links | 800 (buttons and `h3`: 700). `h1` and `h2` are set at −0.04em | `--display` |
| Text: everything else | 400, 500, 600 | `--text` |

`--display` names the same family as `--text`. It stays a separate variable so that headings could take another family again with one line. The hero and the story's panels name `--story-font`, which is `--text` as well.

The family is one variable file covering every weight, in two parts, `latin` and `latin-ext`; the browser downloads only the parts a page needs. Every page preloads the `latin` part (`src/lib/seo.js`), so headings do not change shape as the page loads.

**No prices.** The site shows no prices since 11 December 2026, and the `.peso` class went with them. Plus Jakarta Sans has its own `₱`, should one ever be needed again.

**The full stop.** At weight 800 this font sets a full stop a little apart from the letter before it ("Joyce.", "possibilities."). That is how the font is drawn, not a fault in the page.

Sizes scale smoothly with the screen:

| Variable | Range | Used for |
|---|---|---|
| `--fs-display` | 38 to 72 px | The Home headline |
| `--fs-h1` | 34 to 64 px | Page headings |
| `--fs-h2` | 28 to 52 px | Section headings |
| `--fs-h3` | 20 to 24 px | Small headings |
| `--fs-body` | 16 to 18 px | Text |
| `--fs-small` | 15 px | Notes, captions, small labels |
| `--fs-label` | 14 px | Labels in lists of facts |

Labels are written in sentence case with no extra letter spacing. Headings and short paragraphs use `text-wrap: balance`, so lines break evenly.

## Space and layout

| Variable | Value | Meaning |
|---|---|---|
| `--container` | 1280 px | The widest the content gets |
| `--gutter` | 20 to 56 px | Space at the sides of the screen |
| `--section` | 64 to 128 px | Space above and below a section |
| `--header-h` | 72 px, and 88 px from 960 px wide | Height of the header |
| `--r-lg`, `--r`, `--r-sm` | 28, 20 and 12 px | Corner rounding of large cards, cards and pictures, and form fields |

Widths where the layout changes:

| From | What changes |
|---|---|
| 560 px | Form fields pair up |
| 600 px | Steps, galleries, tick lists and the model tiles go to two columns; "The other models." to three |
| 768 px | The facts sit side by side. The phone action bar goes away |
| 900 px | Photograph bands put the panel and the card side by side, and the panel rises further into the photograph. Most two-column layouts begin: project cards and rows, the house models on Home, a model's heading, the price section (`PriceAsk`), the footer's form half, a subdivision's heading, legal pages |
| 960 px | The full menu replaces the Menu button |
| 1000 px | Steps and galleries go to four columns, and the steps are joined across the top. The model tiles go to three. The Contact page goes to two columns |
| 1100 px | "The other models." go to five in a row, and the six models on a subdivision page to six in a row (`.mtiles--six`) |

The site was designed and checked at 320, 390, 768, 960, 1024 by 768, 1280 by 720, 1366 by 768, 1440, 1536 by 864, 1920 by 1080 and 2560 by 1440 pixels.

## Parts

Class names, grouped by where they are used. The context classes come first, because they change how other parts look.

**Context**

| Class | Effect |
|---|---|
| `.on-dark` | Put on any green area. Text, links, labels and focus rings inside switch to their light versions |
| `.on-light` | Put on a white card inside a green area. Everything switches back. Its rules come after the `.on-dark` rules in the stylesheet, and must stay there |
| `.has-bg` | The section has a photograph behind it |
| `.section`, `.section--mist`, `.section--tight-top` | A section with standard spacing, with the mist ground, or with less space above |
| `.lead-right` | The section's heading sits on the right half |
| `.container` | The centred column with gutters |

**Small parts**

| Class | What it is |
|---|---|
| `.eyebrow` | The small label over a heading: green on white, lime on green |
| `.lede` | The larger opening paragraph |
| `.prose` | Running text with a comfortable line length |
| `.btn` | The pill button. Red by default. `.btn--ghost` is outlined green, `.btn--light` is white with green text for green areas, `.btn--sm` is smaller, `.btn--block` is full width |
| `.cta-row` | A row of buttons that wraps |
| `.go` | A bold link with an arrow and a lime underline, used under cards and sections |
| `.link` | A link inside text: a lime underline that rises into a highlight |
| `.tag` | The white label on a picture that says what it is: "Actual photo", "3D render", "Virtual walkthrough" (a still from a walkthrough video), "Site plan", and "Floor plan", which is green |
| `.kulang` | A visible placeholder (`K`). No page shows one now |
| `.frame` | A rounded box that crops a picture to a ratio: `--43`, `--34`, `--1610`, `--169`. `--plan` shows a whole site plan on white. `--none` is the empty frame of a project with no picture yet, holding `.frame__wait` in the middle: the ridge mark, faint, over "Photographs to follow" |
| `.status` | A project's development status as a small pill (`Status` in `sections.jsx`): `--rfo`, "Ready for Occupancy (RFO)", on lime; `--dev`, "Under Development", outlined in the text colour (white on green) |
| `.ridge` | The ridge line of the hills, drawn by the `Ridge` component |

**Site chrome**

`.site-header` (clear at the top of the page, white once it scrolls), `.brand` (the logo, cut out, with nothing behind it but a soft white glow that follows its outline, so it reads on the photographs the clear header runs over; on white once the page scrolls), `.nav` (the menu, on a green pill), `.dd` (the dropdown), `.drawer` (the phone menu), `.site-footer`, `.actionbar` (the bar on phones), `.intro` (the logo entrance).

**Photograph bands**

Built by the `PhotoBand` component in `src/components/sections.jsx`:

```
.pband.on-dark          the section: its background is the green ground
├─ figure.pband__pic    the photograph, full width, under the header
│  ├─ .pband__img img   moves: settles from slightly enlarged, sinks as the page scrolls (not in .pband--band)
│  ├─ .ridge            the hills at its foot
│  └─ .pband__tag       "Actual photo"
└─ .pband__row
   ├─ .pband__panel     the green panel with the breadcrumb, heading and text; rises into the photograph
   └─ .pband__card      optional white card on the right (.on-light)
```

| Variant | Used for |
|---|---|
| `.facade` | The Home hero: the front of the office building filling the first screen, under the clear header. No panel: the headline, sentence and buttons in white, in Plus Jakarta Sans, over a green shade rising from the picture's foot (`rgb(9 33 23)`, 86% at the foot to none two thirds up). Its own button `.btn--clear` (white outline) |
| `.story` | The building story, after the hero ([build-story.md](build-story.md)). A stage the height of the screen under the header in the frames' background colour `#E4E4DF`, the only colour on the site that is not a token: it belongs to the frames. Panels (`.story__panel`) with no card: dark green words in Plus Jakarta Sans over an edgeless haze of that colour, in the corners the manifest names, aligned with the container on desktop, full width less 40 px on phones. Desktop layout from 768 px wide and wider than 4:5 |
| `.pband--band` | A band further down a page: the About band on Home, the close-up of the Amica Residences 2 sign. It is as tall as the whole sign needs: 70vw on a phone; from 900 px wide, the height of the letters at full width (40.625vw) plus 24 px plus the panel's rise or the ridge, whichever is higher. Its photograph keeps still, and its tag sits 8 px from the top on a phone, clear of the letters |
| `.pband--short` | A lower photograph: Contact |
| none | The heading of Projects, House Models, How to Buy and About |

A band shows only a strip of its photograph: the panel covers the foot of that strip, and at the top of a page the menu covers its top. Choose a photograph whose subject fits in the middle of the strip: the gate of Amica Residences 2, whose sign is small, and not the close-up of the sign, whose letters fill the picture and lose their tops. `pic.pos` sets which part stays in view (the `--pos` variable, an `object-position`); the headings of Projects and About use `50% 60%` to raise the sign clear of the panel. The About band on Home does show the close-up: `.pband--band` makes it as tall as the letters need, and its `pos`, `100% 0%`, keeps the top of the picture in view and, where a phone crops the sides, crops only the left, where there is no sign.

**Home sections**

| Class | What it is |
|---|---|
| `.ticker` | The moving line of names, on green |
| `.facts`, `.fact` | The band of three large numbers, in sunlight: a photograph of palms under a lime tint |
| `.pcards`, `.pcard` | The project cards on the green band, three to a row from 900 pixels wide, each with its status (`.pcard__status`). The whole card is the link |
| `.model`, `.mlist` | "Six house models.": two renders, and the models as a list, each row a link with its floor area, bedrooms and bathrooms |
| `.steps`, `.step` | The four steps in green circles, joined by a dashed path |

**House models**

| Class | What it is |
|---|---|
| `.mhead` | The House Models heading: green, running under the clear header, with no photograph. The heading and the tiles sit straight on it |
| `.mtiles`, `.mtile` | The model tiles: the render cropped square at the point set by `pos` in `models.js`, the name and its floor area, bedrooms and bathrooms straight on it, and a lime arrow. The whole tile is the link. The shade belongs to the words (`.mtile__text::before`): dark behind them and fading out above them over `--fade`, so they read as well on a small tile, where they fill half of it, as on a large one. `.mtile__new` is the lime "New" label. `.mtiles--more` makes them smaller and 3:4, for "The other models." and the six on a subdivision page; under 400 px those show only the name. `.mtiles--six` puts six in a row from 1100 px, for a subdivision page |
| `.compare` | The models side by side: a table on white that scrolls sideways on a narrow screen, with the names held in view |
| `.mband` | A model's heading: green, with the render whole beside the text in its own shape (`--ar`), never taller than 78% of the screen. "Price and terms" with the approved line as a lime underlined link (`.mband__price`), the four figures (`.stats`) below |
| `.ask`, `.ask__a` | The price section (`PriceAsk` in `sections.jsx`) on a subdivision page, a model page and How to Buy: each approved "Contact Us for …" line as a wide link on a band of sunlight, with an arrow, turning green on hover. Beside them, the marketing department's card (`.licence`) |
| `.walkin` | The way into a walkthrough: a 16:9 still with a red circle and an arrow (not a play button: the walkthrough is not a video), beside the text |
| `.photos__top`, `.photos__lead` | A wide photograph beside the heading of a gallery. From 1000 px they share the gallery's four columns, so the edges line up |
| `.walk` | The walkthrough page, on `#08130E`. A tall track (`.walk__track`) scrolls past a stage that stays on screen (`.walk__stage`, sticky): a bar at the top (back to the model, the title, the room buttons as outlined pills with the room on screen filled white, a small "Book a site visit"), the picture whole in the middle (`.walk__view`, 16:9, never cropped, so the video's own words stay whole), and on the right a rail with a lime dot for each stop that fills as the visitor goes. "Scroll to walk through" on a dark pill until they start. Narrower screens put the rooms under the picture; a phone held upright puts the room's name large above it and the rooms three to a row under it, with the rail across; a phone on its side puts the rooms in a column beside it. The end (`.walk__end`) rises over the last picture on a shade that deepens from the top, and the bar, rooms and rail fade out (`data-end`) |

**Inner pages**

| Class | What it is |
|---|---|
| `.crumbs` | The breadcrumb trail |
| `.sband`, `.glance` | A subdivision's heading: green, with its picture beside the text, and its facts on a white card that overlaps the band's lower edge (`.glance--below`). A subdivision with only a site plan shows the card in the picture's place (`.sband--card`). `.sband__status` holds the status label under the name |
| `.prows`, `.prow` | The project rows on Projects: a picture and a green plate. `.prow--flip` swaps the sides |
| `.spec` | A list of label and value pairs. `.spec__more` is a small line under a value, such as "Marketing Department" under the phone number. `.offered` is the list of subdivisions under "Offered in" on a model page |
| `.plan` | The site development plan |
| `.plans`, `.plan--draw` | A house model's floor plans: one beside the heading (`.split--plan`, never taller than the screen), or two or three side by side at one scale, each named under it. Each is a link on white with a thin rule that turns green on hover. Where the browser has scroll-driven animation, each draws itself from the top as it scrolls into view: a mask uncovers it behind a green line with a lime glow, the next one a little later. Still under reduced motion and `?nomotion` |
| `.zoom` | A picture that opens on the screen (`Viewer.jsx`): the link around it, with a round mark in its top right corner (`.zoom__icon`: white, or green on a plan) and a zoom-in pointer. Its focus ring is drawn inside the picture, ink with a white edge, because the rounded frame clips anything outside |
| `.viewer` | The picture opened on the screen: a modal `<dialog>` over everything, on `#08130E`. The count at the top left, the X at the top right, round arrows either side, the label (a `.tag`) and the floor under it, and between them the picture, whole (`.viewer__img`, sized to its box by container queries, never larger than its file). On a phone held upright the arrows go under the picture; on its side, one bar at the top holds the count, the label and the X |
| `.licence` | A card beside the text: the registration on About; in the price section, the marketing department's phone, email and Messenger and, on a subdivision page, its licences |
| `.split` | Text on one side, a picture or a list on the other. `--flip`, `--even`, `--plan` |
| `.gallery` | A grid of rounded pictures, `--3` or `--4` across |
| `.ticks` | A list with round lime markers |
| `.timeline` | The company timeline on About |
| `.dolist` | The cards under "Land and homes." on About, one per subdivision and one for the house models, three to a row from 1000 pixels wide |
| `.legal` | The two-column legal layout |
| `.contact-grid`, `.contact-card` | The Contact page |
| `.plain` | The simple layout of Thank you and 404 |
| `.form`, `.field`, `.check`, `.error`, `.form__status` | The form and its messages |

## A photograph behind a section

Built by the `Bg` component (`<Bg file="…" tint="…" />` in `src/components/ui.jsx`). It writes four layers:

```
.has-bg                 the section
└─ .bg                  clips the picture to the section
   ├─ .bg__layer        moves slowly with the scroll
   │  └─ img            the photograph, decoration only
   └─ .bg__tint--…      one flat colour over it
```

| Tint | Colour and strength | Used behind |
|---|---|---|
| `lime` | Lime at 80% | The facts band on Home |
| `mist` | Mist at 90% | The steps on Home |
| `green` | Green at 82% | The footer's call to action |

A different picture can be given for phones with the `mobile` option. Inner pages below their heading are mostly plain on purpose: tables and forms are easier to read on a plain ground.

## Motion

Motion is calm and mostly happens once. Nothing is hidden for good if the motion fails.

| What moves | How | Where |
|---|---|---|
| Logo entrance | The logo draws itself, then flies into the header | First page of a visit |
| Header | Slides away going down, returns going up | Every page |
| First photograph | Settles from 110% to its real size over 16 seconds, and sinks a little as the page scrolls away from it | Every page that opens on a photograph band |
| Ticker | One line moving left on a 48-second loop. Pauses under the pointer and off screen | Home |
| Reveals | See below | Every page |
| Numbers | Count up to their value in under a second | Facts band, the heading of each house model, About |
| Step path | The dashed path between the steps draws itself | Home, How to Buy |
| Drifting photographs | Pictures behind sections and in project rows move a few percent with the scroll. The About band's photograph on Home keeps still, so its sign is never cut | Browsers that support scroll-driven animation. Others show the pictures still |
| Picture viewer | The picture settles in from 96% of its size and fades in, over 0.45 seconds | A plan or a photograph opened on the screen |
| Buttons and links | A fill slides across a button, an underline rises behind a link, an arrow moves 4 px, a card's picture grows a little | Everywhere |

**Reveals.** The `R` component (`<R kind="…" delay={120}>` in `src/components/ui.jsx`) makes an element appear as it enters the screen.

| Kind | Effect | Use for |
|---|---|---|
| (none) | Rises 18 px and fades in | Blocks of text, cards |
| `wipe` | Uncovered from left to right | Large numerals and short text |
| `cover` | A solid block slides off it: green on light grounds, lime on green | Pictures |
| `Words` component | The heading arrives word by word | Section headings (`h2`) on every page, and the footer's |

**First headings.** A page's first heading rises word by word as the page opens, as the Home hero's does: `RiseNow` in `src/components/ui.jsx`, used by the photograph bands, the project pages, the House Models heading, each model's heading, Thank you and the 404 page. It is CSS only (`.rise-now`) and waits for the logo entrance when that plays. Its words are split in the HTML itself, so nothing shifts when the script arrives, and the full sentence is the heading's label, so a screen reader hears one sentence.

Use `cover`, not `wipe`, for pictures. `wipe` hides the element itself, and a browser may delay loading a lazy picture that is fully hidden. `cover` hides the picture behind a separate block, so the picture loads ahead of time. The first photograph of a page is never revealed this way: it is shown at once, because it is usually the largest thing on the first screen.

**When motion is switched off.** If the visitor's device asks for reduced motion, every animation and transition is turned off and all content is shown at once. The same still state can be forced on any page by adding `?nomotion` to its address, which is useful for checking and for screenshots.

## Accessibility

- A "Skip to the content" link is the first thing the keyboard reaches. The walkthrough has none: it has no header to skip, and its first link leads back to the model.
- Every control shows a clear focus ring: ink on light grounds, lime on green, a lime glow around form fields.
- The dropdowns open on hover, on focus and from their own buttons, and close with Escape. The phone menu keeps the keyboard inside it while open, and closes with Escape.
- Buttons and form fields are at least 48 px tall.
- One `<h1>` per page, and heading levels do not skip.
- Pictures with meaning have alt text that describes them. Decorative pictures, and the ridge line, are hidden from screen readers.
- Form errors are written in words, tied to their field, and announced.
- With JavaScript off, every page still shows all of its content. Reveal styles only hide things when the page has the `js` class, which a small script in the `<head>` adds.
- Renders are always labelled as renders, both on the picture and in the surrounding text.
