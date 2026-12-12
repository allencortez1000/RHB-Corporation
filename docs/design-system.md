# Design system

The visual rules of the site, and the parts it is built from. Everything here lives in one file: `public/assets/css/site.css`, about 1,100 lines, written by hand, with a comment heading above each part.

The design before this one, "Tatlong Bubong" (three roofs in the logo's navy, green and red), was replaced on 9 December 2026. A copy of its stylesheet, source and docs is in `_backups/2026-12-09_1411_bago-tanawin/` on the working computer.

On 11 December 2026 the colours changed twice at the owner's request: first from coconut green, lime and a red for buttons to "Modern Minimalist" (charcoal, bronze, beige and cream), then, the same day, to "Luxury Black & Gold": obsidian black, champagne gold, light gold and warm ivory, to look premium. The shapes, type and motion stayed. Copies of the stylesheet, source and docs from before each change are in `_backups/2026-12-11_bago-bronze/` and `_backups/2026-12-11_bago-gold/` on the working computer.

## The concept

The working name is "Tanawin", Filipino for "view" or "landscape". The company sells land in Bagac and Orion, so the land itself is the page:

- **Real photographs, full width.** Most pages open on a photograph that runs edge to edge under the header.
- **The ridge line.** The outline of the hills is drawn across the foot of those photographs. Its front hill is the same black as the ground below, so the photograph seems to stand on the page.
- **A black ground with a panel rising out of it.** The heading sits on a solid black panel that rises from the ground into the lower left of the photograph. A white card can stand on the right.
- **Text never sits directly on a photograph.** It sits on a solid panel or card, or the photograph is covered by one flat tint first.
- **Round shapes.** Pill buttons, cards with 20 to 28 pixel corners, round markers. No triangles, no sharp plates.

The plan, written as six lines at the top of the stylesheet:

| | |
|---|---|
| Voice | Calm and open: the land you will live on |
| Idea | Standing on a lot in Bagac, looking at the mountain |
| Picture | Real photographs full bleed, with the ridge line of the hills drawn across their foot |
| Colour | Obsidian black as the ground of every dark band, champagne gold as its accent and on the buttons, warm ivory, white |
| Type | Plus Jakarta Sans for everything: headings and numbers at 800, set tight; text at 400 to 600 |
| Layout | A photograph across the top; the heading on a black panel rising into its lower left; a white card on the right |

## Colour

Defined once as CSS variables at the top of the stylesheet.

| Variable | Value | Used for |
|---|---|---|
| `--dark` | `#141414` | Obsidian black. The ground of every dark band: photograph bands, the communities on Home, the House Models heading and the heading of each model, the footer, the phone menu, the menu pill, plates. Also the numbers of the steps and a floor plan's label |
| `--dark-2` | `#242424` | Soft black: tiles and cards on black, the back hill of the ridge |
| `--gold` | `#C6A46B` | Champagne gold, the accent: buttons, icons, link underlines, the approved "Contact Us" links, the "Ready for Occupancy" label, markers, the rules over the numbers on Home, focus rings on black |
| `--gold-ink` | `#6D5836` | The gold dark enough for text on white and ivory: small labels over headings |
| `--gold-light` | `#DCC69E` | Light gold: small text on black (labels over headings in dark bands), thin rules on black (`--line-on-dark`), the fill that slides across a button |
| `--cream` | `#F5F1EA` | Warm ivory: the ground of alternate sections, light cards, the tint of the steps on Home |
| `--cta`, `--cta-fg`, `--cta-fill` | gold, black, light gold | Buttons: a gold pill with black words, and the light gold fill that slides across it under the pointer |
| `--ink` | `#141414` | Text on light grounds |
| `--soft` | `#5F5A53` | Secondary text on light grounds |
| `--soft-on-dark`, `--light-on-dark` | `#D2CCC2`, `#F5F1EA` | Secondary text on black, and text on black that is not white |
| `--white` | `#fff` | The ground of most sections, cards, text on black |
| `--error`, `--error-on-dark` | `#B42318`, `#FFB3A6` | Form error messages |
| `--line`, `--line-strong`, `--line-on-dark` | Ink at low strength; light gold at 24% on black | Thin rules |

The walkthrough page and a picture opened on the screen sit on `#111111`, a black deeper than `--dark`, so the pictures stand out.

Rules for using them:

- **Gold with black words means "press here".** Buttons are gold pills with black labels: 7.83 to 1, so they pass at any size. White on gold would not (2.35 to 1).
- Gold is never used for text on white or ivory: it is too light. Small text in that colour uses `--gold-ink` on light grounds (6.78 to 1 on white, 6.02 on ivory) and `--gold-light` on black (11.07 to 1). Light gold is for small things only: text, rules, accents, never a whole band.
- A photograph under a tint is shown in black and white (`.bg__layer img`), so the green of the palms does not mix with the ivory into olive.
- Text over a tinted photograph was measured with what is actually painted behind it. If a tint, a photograph or a text colour changes, measure again ([testing.md](testing.md)).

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
| `.on-dark` | Put on any black area. Text, links, labels and focus rings inside switch to their light versions |
| `.on-light` | Put on a white card inside a black area. Everything switches back. Its rules come after the `.on-dark` rules in the stylesheet, and must stay there |
| `.has-bg` | The section has a photograph behind it |
| `.section`, `.section--cream`, `.section--tight-top` | A section with standard spacing, with the cream ground, or with less space above |
| `.lead-right` | The section's heading sits on the right half |
| `.container` | The centred column with gutters |

**Small parts**

| Class | What it is |
|---|---|
| `.eyebrow` | The small label over a heading: gold ink on light grounds, light gold on black |
| `.lede` | The larger opening paragraph |
| `.prose` | Running text with a comfortable line length |
| `.btn` | The pill button. Gold with black words by default. `.btn--ghost` is outlined black, `.btn--light` is white with black words for black areas, `.btn--sm` is smaller, `.btn--block` is full width |
| `.cta-row` | A row of buttons that wraps |
| `.go` | A bold link with an arrow and a gold underline, used under cards and sections |
| `.link` | A link inside text: a gold underline that rises into a highlight |
| `.tag` | The white label on a picture that says what it is: "Virtual walkthrough" (a still from a walkthrough video), "Site plan", and "Floor plan", which is black. Renders carry none since 11 December 2026; photographs ("Actual photo") and the building story ("3D animation") none since 12 December 2026 |
| `.kulang` | A visible placeholder (`K`). No page shows one now |
| `.frame--still` | A picture whose lettering reaches its edges (`sign: true` on a project's card in `facts.js`, now the Amica Residences Orion render): 16:9, no zoom and no drift. Its row on Projects (`.prow--sign`) keeps the plate beside the picture instead of over it, and on its subdivision page (`.sband__pic--sign`) the label goes to the top, away from the signs |
| `.frame` | A rounded box that crops a picture to a ratio: `--43`, `--34`, `--1610`, `--169`. `--plan` shows a whole site plan on white. `--none` is the empty frame of a project with no picture yet, holding `.frame__wait` in the middle: the ridge mark, faint, over "Photographs to follow" |
| `.status` | A project's development status as a small pill (`Status` in `sections.jsx`): `--rfo`, "Ready for Occupancy (RFO)", on gold; `--dev`, "Ongoing Development", outlined in the text colour (white on black) |
| `.ridge` | The ridge line of the hills, drawn by the `Ridge` component |

**Site chrome**

`.site-header` (clear at the top of the page, white once it scrolls), `.brand` (the logo, cut out, with nothing behind it but a soft white glow that follows its outline, so it reads on the photographs the clear header runs over; on white once the page scrolls), `.nav` (the menu, on a black pill), `.dd` (the dropdown), `.drawer` (the phone menu), `.site-footer`, `.actionbar` (the bar on phones), `.intro` (the logo entrance).

**Photograph bands**

Built by the `PhotoBand` component in `src/components/sections.jsx`:

```
.pband.on-dark          the section: its background is the black ground
├─ figure.pband__pic    the photograph, full width, under the header
│  ├─ .pband__img img   moves: settles from slightly enlarged, sinks as the page scrolls (not in .pband--band)
│  ├─ .ridge            the hills at its foot
│  └─ .pband__tag       a label, if the picture has one (none since 12 December 2026)
└─ .pband__row
   ├─ .pband__panel     the black panel with the breadcrumb, heading and text; rises into the photograph
   └─ .pband__card      optional white card on the right (.on-light)
```

| Variant | Used for |
|---|---|
| `.facade` | The Home hero: the front of the office building by day filling the first screen, under the clear header, on the blue of its sky (`#2693F6`) until the picture arrives. No panel: the headline, sentence and buttons in white, in Plus Jakarta Sans, over a black shade rising from the picture's foot (`rgb(17 17 17)`, strongest at the foot and gone two thirds up). Its own button `.btn--clear` (white outline). The office's sign is never behind the words: where the heading starts higher than the sign's foot, the picture is made only as tall as keeps the sign 12 px above it and fades out into black under the words (`.facade--short`). The CSS does this for phones held upright (`max-aspect-ratio: 4/5`, assuming the words take up to 485 px); `useSignClear` in `Facade.jsx` measures it on every other screen (a phone held sideways, a low window). Where even that would put the sign under the header (a 320 by 568 phone), the picture is left out and the hero is black |
| `.story` | The building story, after the hero ([build-story.md](build-story.md)). A stage the height of the screen under the header in the frames' background colour `#E4E4DF`, the only colour on the site that is not a token: it belongs to the frames. Panels (`.story__panel`) with no card: black words in Plus Jakarta Sans over an edgeless haze of that colour, in the corners the manifest names, aligned with the container on desktop, full width less 40 px on phones. Desktop layout from 768 px wide and wider than 4:5 |
| `.pband--band` | A band further down a page: the About band on Home, the Amica Residences 2 sign (`about-sign`, 16:9). It is as tall as the whole sign needs: 70vw on a phone, where the picture fits the band's height and loses 20% of its width, more on the left (`pos` `70% 0%`); from 900 px wide, the height of the letters at full width (38.6vw) plus 24 px plus the panel's rise or the ridge, whichever is higher, and on a narrow, tall window at least enough that the panel stays 16 px under the letters. Its picture keeps still and carries no label |
| `.pband--short` | A lower photograph: Contact |
| none | The heading of Projects, House Models, How to Buy and About |

A band shows only a strip of its photograph: the panel covers the foot of that strip, and at the top of a page the menu covers its top. Choose a photograph whose subject fits in the middle of the strip: the gate of Amica Residences 2, whose sign is small, and not the close-up of the sign, whose letters fill the picture and lose their tops. `pic.pos` sets which part stays in view (the `--pos` variable, an `object-position`); the headings of Projects and About use `50% 60%` to raise the sign clear of the panel. The About band on Home does show the close-up: `.pband--band` makes it as tall as the letters need, and its `pos`, `100% 0%`, keeps the top of the picture in view and, where a phone crops the sides, crops only the left, where there is no sign.

**Home sections**

| Class | What it is |
|---|---|
| `.ticker` | The moving line of names, on black |
| `.vm` | About, "Vision and mission": on black, the two side by side from 900 px, each under a 3 px gold rule, a gold eyebrow ("Vision", "Mission"), the first sentence large (`.vm__lead`, 700, 22 to 30 px), the rest in ivory; the mission's commitments as a list with gold dots (`.vm__list`) |
| `.ccar` | "Our communities." on Home (`Communities` in `sections.jsx`): a panorama carousel on black, the full width of the window, fading out at both sides. The cards stand round a ring seen from outside: the one in front is the nearest and the largest (18% larger again), with a thin gold edge; the others curve away to both sides, dimmed, and are pictures only. Pictures are 16:9, so no sign loses letters; a site plan is shown whole, on white. Under the card in front, its details, straight on the black with no box and no outlines, lined up with its edges: its status pill, "DHSUD License to Sell" and "Six house models" where they are true, the name, the place, and "Explore community". Below, the arrows, and a bar of five where the one in front fills with gold, between "01" and "05", and a small round pause button just to their right (under them on a phone). Turned by the arrows, the bar, the arrow keys, a drag or a swipe, or a click on a card at the side. It also turns by itself, one community every 5 seconds (`AUTO` in `sections.jsx`), while it is at least 40% on screen; the gold bar of the one in front fills over those 5 seconds. It waits while the mouse is on the card in front, the details or the controls, while keyboard focus is in it, during a drag and while the tab is hidden, then starts the 5 seconds again; the pause button stops it until pressed again ("Pause the carousel" / "Play the carousel"). While it turns by itself the details are not announced at every change (`aria-live` off). With reduced motion it does not turn by itself and has no pause button. The size of a card follows the height of the window as well as its width, so the heading, the card in front, its details and the arrows fit on one screen from about 860 px tall. On a phone the cards at the side only peek in, and the button is full width |
| `.model`, `.mlist`, `.mstage` | "Six house models.": the models as a list, each row a link with its floor area, bedrooms and bathrooms, and beside it one square picture (`.mstage`), the render of the model the pointer or the keyboard is on, cropped at the same point as its tile on House Models (`pos` in `models.js`). The row it shows is marked like a row under the pointer: white, with a gold edge on the left. The first model shows until another is pointed at, and the last one pointed at stays. On phones the picture stands above the heading and shows the first model. All six renders load once the section is within half a screen, so none is missing when it is pointed at |
| `.steps`, `.step` | The four steps in black circles, joined by a dashed path |

**House models**

| Class | What it is |
|---|---|
| `.mhead` | The House Models heading: black, running under the clear header, with no photograph. The heading and the tiles sit straight on it |
| `.mtiles`, `.mtile` | The model tiles: the render cropped square at the point set by `pos` in `models.js`, the name and its floor area, bedrooms and bathrooms straight on it, and a gold arrow. The whole tile is the link. The shade belongs to the words (`.mtile__text::before`): dark behind them and fading out above them over `--fade`, so they read as well on a small tile, where they fill half of it, as on a large one. `.mtile__new` is the gold "New" label. `.mtiles--more` makes them smaller and 3:4, for "The other models." and the six on a subdivision page; under 400 px those show only the name. `.mtiles--six` puts six in a row from 1100 px, for a subdivision page |
| `.compare` | The models side by side: a table on white that scrolls sideways on a narrow screen, with the names held in view |
| `.mband` | A model's heading: black, with the render whole beside the text in its own shape (`--ar`), never taller than 78% of the screen. "Price and terms" with the approved line as a gold underlined link (`.mband__price`), the four figures (`.stats`) below |
| `.ask`, `.ask__a` | The price section (`PriceAsk` in `sections.jsx`) on a subdivision page, a model page and How to Buy: each approved "Contact Us for …" line as a wide gold link with black words and an arrow, turning black on hover. Beside them, the marketing department's card (`.licence`) |
| `.walkin` | The way into a walkthrough: a 16:9 still with a gold circle and an arrow (not a play button: the walkthrough is not a video), beside the text |
| `.photos__top`, `.photos__lead` | A wide photograph beside the heading of a gallery. From 1000 px they share the gallery's four columns, so the edges line up |
| `.walk` | The walkthrough page, on `#111111`. A tall track (`.walk__track`) scrolls past a stage that stays on screen (`.walk__stage`, sticky): a bar at the top (back to the model, the title, the room buttons as outlined pills with the room on screen filled white, a small "Book a site visit"), the picture whole in the middle (`.walk__view`, 16:9, never cropped, so the video's own words stay whole), and on the right a rail with a gold dot for each stop that fills as the visitor goes. "Scroll to walk through" on a dark pill until they start. Narrower screens put the rooms under the picture; a phone held upright puts the room's name large above it and the rooms three to a row under it, with the rail across; a phone on its side puts the rooms in a column beside it. The end (`.walk__end`) rises over the last picture on a shade that deepens from the top, and the bar, rooms and rail fade out (`data-end`) |

**Inner pages**

| Class | What it is |
|---|---|
| `.crumbs` | The breadcrumb trail |
| `.sband`, `.glance` | A subdivision's heading: black, with its picture beside the text, and its facts on a white card that overlaps the band's lower edge (`.glance--below`). A subdivision with only a site plan shows the card in the picture's place (`.sband--card`). `.sband__status` holds the status label under the name |
| `.prows`, `.prow` | The project rows on Projects: a picture and a black plate. `.prow--flip` swaps the sides |
| `.spec` | A list of label and value pairs. `.spec__more` is a small line under a value, such as "Marketing Department" under the phone number. `.offered` is the list of subdivisions under "Offered in" on a model page |
| `.plan` | The site development plan |
| `.plans`, `.plan--draw` | A house model's floor plans: one beside the heading (`.split--plan`, never taller than the screen), or two or three side by side at one scale, each named under it. Each is a link on white with a thin rule that turns black on hover. Where the browser has scroll-driven animation, each draws itself from the top as it scrolls into view: a mask uncovers it behind a green line with a lime glow, the next one a little later. Still under reduced motion and `?nomotion` |
| `.zoom` | A picture that opens on the screen (`Viewer.jsx`): the link around it, with a round mark in its top right corner (`.zoom__icon`: white, or black on a plan) and a zoom-in pointer. Its focus ring is drawn inside the picture, ink with a white edge, because the rounded frame clips anything outside |
| `.viewer` | The picture opened on the screen: a modal `<dialog>` over everything, on `#111111`. The count at the top left, the X at the top right, round arrows either side, the label (a `.tag`) and the floor under it, and between them the picture, whole (`.viewer__img`, sized to its box by container queries, never larger than its file). On a phone held upright the arrows go under the picture; on its side, one bar at the top holds the count, the label and the X |
| `.licence` | A card beside the text: the registration on About; in the price section, the marketing department's phone, email and Messenger and, on a subdivision page, its licences |
| `.split` | Text on one side, a picture or a list on the other. `--flip`, `--even`, `--plan` |
| `.gallery` | A grid of rounded pictures, `--3` or `--4` across |
| `.ticks` | A list with round gold markers |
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
| `cream` | Ivory at 90% | The steps on Home |
| `dark` | Obsidian black at 88% | The footer's call to action |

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
| Numbers | Count up to their value in under a second | The heading of each house model, About |
| Step path | The dashed path between the steps draws itself | Home, How to Buy |
| Drifting photographs | Pictures behind sections and in project rows move a few percent with the scroll. The About band's photograph on Home keeps still, so its sign is never cut | Browsers that support scroll-driven animation. Others show the pictures still |
| Picture viewer | The picture settles in from 96% of its size and fades in, over 0.45 seconds | A plan or a photograph opened on the screen |
| Communities carousel | The ring turns in from the side as it arrives. Turning it moves every card along the ring over 0.9 seconds. The card that comes to the front brightens, a sheen crosses it once, and its picture grows 5% over 8 seconds; its details come out from under it like a drawer, line after line. A drag dims the details until the ring settles. It turns by itself every 5 seconds, the gold bar filling as the time runs | Home |
| Buttons and links | A fill slides across a button, an underline rises behind a link, an arrow moves 4 px, a card's picture grows a little | Everywhere |

**Reveals.** The `R` component (`<R kind="…" delay={120}>` in `src/components/ui.jsx`) makes an element appear as it enters the screen.

| Kind | Effect | Use for |
|---|---|---|
| (none) | Rises 18 px and fades in | Blocks of text, cards |
| `wipe` | Uncovered from left to right | Large numerals and short text |
| `cover` | A solid block slides off it: black on light grounds, gold on black | Pictures |
| `Words` component | The heading arrives word by word | Section headings (`h2`) on every page, and the footer's |

**First headings.** A page's first heading rises word by word as the page opens, as the Home hero's does: `RiseNow` in `src/components/ui.jsx`, used by the photograph bands, the project pages, the House Models heading, each model's heading, Thank you and the 404 page. It is CSS only (`.rise-now`) and waits for the logo entrance when that plays. Its words are split in the HTML itself, so nothing shifts when the script arrives, and the full sentence is the heading's label, so a screen reader hears one sentence.

Use `cover`, not `wipe`, for pictures. `wipe` hides the element itself, and a browser may delay loading a lazy picture that is fully hidden. `cover` hides the picture behind a separate block, so the picture loads ahead of time. The first photograph of a page is never revealed this way: it is shown at once, because it is usually the largest thing on the first screen.

**When motion is switched off.** If the visitor's device asks for reduced motion, every animation and transition is turned off and all content is shown at once. The same still state can be forced on any page by adding `?nomotion` to its address, which is useful for checking and for screenshots.

## Accessibility

- A "Skip to the content" link is the first thing the keyboard reaches. The walkthrough has none: it has no header to skip, and its first link leads back to the model.
- Every control shows a clear focus ring: ink on light grounds, gold on black, a gold glow around form fields.
- The dropdowns open on hover, on focus and from their own buttons, and close with Escape. The phone menu keeps the keyboard inside it while open, and closes with Escape.
- Buttons and form fields are at least 48 px tall.
- One `<h1>` per page, and heading levels do not skip.
- Pictures with meaning have alt text that describes them. Decorative pictures, and the ridge line, are hidden from screen readers.
- Form errors are written in words, tied to their field, and announced.
- With JavaScript off, every page still shows all of its content. Reveal styles only hide things when the page has the `js` class, which a small script in the `<head>` adds.
- Renders carry no label on the picture (asked for on 11 December 2026), and neither do photographs nor the building story since 12 December 2026. A render's alt text begins "3D render of", and where the words around renders speak of them (the Joyce's sample interiors) they still say they are renders.
