# Testing

How to check the site, what has been checked, and what has not.

## The rule

Nothing is called done until it has been opened in a real browser and looked at. Anything that was not checked is said plainly, not left out.

## Checking by eye

Start the local server (see the [README](../README.md)) and look at every page you changed.

Widths to check: **320, 390, 768, 1440**, and one wider (1920 or 2560). Also one short laptop screen, 1280 by 720, for the Home hero.

At each width, look for:

- text that is cut off, overlapping, or touching the edge of the screen or of its section
- a sideways scrollbar
- a picture that is stretched, blank, or missing its label
- a block left alone in a wide empty row
- a last line with a single word in a heading

States to look at once per change:

| State | How to get it |
|---|---|
| Normal, with motion | Scroll the page from top to bottom at a normal pace |
| Still | Add `?nomotion` to the address |
| Reduced motion | Switch it on in the operating system, or in the browser's developer tools under Rendering |
| No JavaScript | Switch JavaScript off in the developer tools and reload |
| Keyboard only | Tab through the page: skip link first, visible focus ring throughout, Escape closes the dropdown and the phone menu |
| Logo entrance | Add `?intro` to replay it |

## The check scripts

`_build/qa/` holds eleven scripts that drive the Google Chrome already installed on the computer. They were written while building the site and brought up to date for the React build on 9 December 2026.

### Setting them up

They need Node.js, Google Chrome, and the `playwright-core` package, which `npm install` puts in the project with the rest. `playwright-core` does not download a browser: the scripts ask for the installed Chrome (`channel: 'chrome'`).

They open the pages from the local server, never from disk, because browsers do not run the site's scripts from a folder. Start it first, in its own terminal:

```
npm run preview
```

Then run the scripts from `_qa-shots/`, which is kept out of git, so their pictures land in `_qa-shots/out/`:

```
mkdir _qa-shots\out
cd _qa-shots
node ../_build/qa/checks.mjs
```

To check another address, such as the hosted site, set `QA_BASE` first (`$env:QA_BASE = "https://…/"` in PowerShell). `checks.mjs` also reads the files in `site/` directly for its link check.

### What each script does

| Script | Arguments | What it does |
|---|---|---|
| `checks.mjs` | None | The main check. See below |
| `shot.mjs` | `<page> <width>x<height> <out.png> [scrollY or full] [reduce] [nojs]` | One screenshot. Prints whether the page is wider than the screen, its height, its `<h1>`, and any console errors |
| `tiles.mjs` | `<page> <width>x<height> <prefix> <tile height> [start] [reduce] [nojs]` | Walks down the page so every reveal fires, then saves the whole page as a series of pictures. Lists elements that stick out past the screen |
| `sect.mjs` | `<page> <width>x<height> <selector> <out.png>` | Scrolls to one section the way a visitor would and saves a picture of it |
| `foot.mjs` | `<page> <width>x<height> <prefix>` | The same for the footer: the screen as the footer arrives, and the whole footer |
| `contrast.mjs` | `<page> <width>x<height> [selector]` | Measures the contrast of every piece of text inside the selector against what is actually painted behind it, and lists anything below the limit. For text over photographs. The selector defaults to the footer |
| `states.mjs` | None | Home at 768, 1280 by 720, 1920 and 2560. The dropdown by hover and by keyboard. Tab order. The phone menu. Reduced motion. JavaScript off |
| `homestates.mjs` | None | Home with motion (numbers land on the right values, nothing left hidden), under reduced motion (nothing running, nothing hidden), and with JavaScript off (nothing invisible) |
| `footstates.mjs` | None | The footer under reduced motion, with JavaScript off, and by keyboard |
| `story.mjs` | `[<width>x<height> …]` | The Home hero, the building story, at the six test sizes or the ones given: a picture of every chapter in `out/story/`, the frames loaded before scrolling, the frame shown against the frame asked for, hidden panels that can take focus, the last panel against the building; then a tablet turned, the still versions, the keyboard and the ↓ links. See [build-story.md](build-story.md) |
| `walk.mjs` | `<slug> <width>x<height> [touch] [dpr=N] [nomotion]` | A walkthrough as a visitor uses it: the top, a third and two thirds of the way down, the fourth room button, the end halfway up and the end. For each, a picture in `out/walk/` and the frame on the canvas, the room marked as current and the picture's size and place. Then the pictures downloaded, by set, and any errors |
| `viewer.mjs` | `<page> <width>x<height> [touch] [dpr=N]` | The pictures that open on the screen, on one page, as a visitor uses them. For each set: opens the first picture and checks the dialog, the focus on the X, that the page behind neither moves nor scrolls, and that the picture loaded, whole, inside the screen and clear of the buttons; next and back by the arrow key, the buttons and (touch) a swipe; Enter and Tab; closing by Esc (the focus back on the picture), the X and a click beside the picture. Then Ctrl+click and the page without JavaScript. Skips the logo entrance. A picture of each set, open, in `out/viewer/` |
| `cuts.mjs` | `<video.mp4> [step in seconds, default 0.1]` | Finds the cuts in a walkthrough video: steps through it, compares each frame with the one before, and prints the second at which each new shot starts, and the light at each second. Writes only `out/cuts/page.html`. Used to set a walkthrough's stops ([content-guide.md](content-guide.md)) |
| `perf.mjs` | `[label] [runs]` | Home as a phone on a slow connection with a 4x slower processor, from a fresh start, as a mobile Lighthouse run does: the median LCP and its element, CLS, time spent in long tasks, bytes transferred and bytes of hero frames |

`<page>` is a path under `site/`, for example `index.html` or `house-models/index.html`. Add `?nomotion` to see the still state.

Examples, from `_qa-shots/`:

```
node ../_build/qa/checks.mjs
node ../_build/qa/shot.mjs index.html 390x844 out/home-phone.png full
node ../_build/qa/shot.mjs index.html 1440x900 out/home-top.png 0 reduce
node ../_build/qa/contrast.mjs index.html 1440x900 .facts
```

### `checks.mjs` in detail

1. **Links.** Every internal link, picture, stylesheet and script on every page must point at a file that exists. It also lists pictures in `assets/img` that no page uses.
2. **Structure**, per page: exactly one `<h1>`; a title and a description, neither repeated on another page; a canonical link unless the page is `noindex`; the Open Graph tags; the language; alt text and width and height on every picture; structured data that parses; no skipped heading level. A page with a problem is marked `CHECK`, a clean page `ok`.
3. **The form**, at phone width, on the Contact page: arriving with `?about=` selects the right choice; it prints what Netlify Forms will read in the form (its `name`, `method`, `action`, `data-netlify`, the honeypot and the hidden `form-name`); sending it empty shows the three messages and moves focus to the first field; a bad email is caught. Then a good submission. Netlify is not there on the local server, so the script plays its answer (Playwright's `page.route` on the POST to `/thank-you/`) and reads the request itself: first a refusal (404), where the form must say so, stay on the page and keep what was typed; then an acceptance (200), where the Thank you page must open. It also watches for a `mailto:` request: the email app must never open.
4. **The form without JavaScript**: the browser's own checks stay on (`novalidate` is off) and the form posts to Netlify by itself.

### Results on 11 December 2026, after the owner's update requirements

The content now follows the owner's requirements of 11 December 2026: new phone and email, no prices or lots, a status for each subdivision, Amica Residences Bataan renamed Amica Residences Parang (4PH), house model specifications from the floor plans, no questions on How to Buy, approved legal pages, and the form sent through Netlify Forms. In Chrome on Windows, on the local server.

- **Build and checks.** 22 pages, 20 addresses in the sitemap, 0 placeholders shown, 22 things waited for. Links: 1,923 internal references on 22 pages, none broken. Structure: all 22 pages `ok`.
- **The form test passed.** Arriving with `?about=Amica Residences Parang (4PH)` selects it. The request is posted as an ordinary form (`application/x-www-form-urlencoded`) with `form-name=site-visit`. On the refusal the form shows the error, stays on the page and keeps the name; on the acceptance it goes to `/thank-you/index.html`. The email app was not opened. Without JavaScript `novalidate` is off, so the browser checks the required fields.
- **Looked at:** screenshots at 1280 and 390 wide.
- **Not checked:** a real request through Netlify (it needs the deployed site and the steps in the dashboard, [deployment.md](deployment.md)); the other widths (320, 768, 1440 and wider); `story.mjs` with the status words in the communities panel; the contrast of the new status labels and the lime "Contact Us" links; Safari, Firefox and a real phone.

### Results on 10 December 2026, after the pictures began to open on the screen

In Chrome on Windows, on the local server.

- **Build and checks.** 22 pages, 20 addresses in the sitemap, 31 placeholders. Links: 1,751 internal references on 22 pages, none broken. Structure: all 22 pages `ok`. The form test passed.
- **The picture viewer** (`viewer.mjs`): the Joyce page (two plans, five photographs, four renders) at 1440 by 900, 390 by 844 (touch, 3x) and 844 by 390 (touch, 3x); the Athena's three plans at 768 by 1024 (touch, 2x); the Hera's at 1920 by 1080; the Melvin's one plan at 1280 by 720; the site plans of Amica Residences Orion at 1440 by 900, Amica Residences Bataan at 1280 by 720 and D’Landsource Ville at 390 by 844 (touch, 3x). Every check passed, with no errors.
- With the sizing for browsers without container queries (Safari on iOS 15) forced on, the pictures came out the same size at 1440 by 900, 390 by 844 and 844 by 390.
- **Looked at:** the open viewer at every size above; the round marks on the Joyce's plans and photographs at 1440 and 390; the focus ring on a photograph; the registration box on About, with the SEC registration alone.
- **Not checked:** Safari, Firefox and a real phone, so neither a real swipe nor Android's back button.

### Results on 10 December 2026, after the second flyers, the floor plans and the scrolling walkthrough

In Chrome on Windows, on the local server.

- **Build and checks.** 22 pages, 20 addresses in the sitemap, 32 placeholders. Links: 1,731 internal references on 22 pages, none broken. Structure: all 22 pages `ok`. The form test passed in every part.
- **The walkthrough** (`walk.mjs`), at 1440 by 900, 1024 by 768 (touch), 390 by 844 (touch, 3x) and 844 by 390 (touch, 3x), and with `?nomotion`. A third of the way down shows frame 132, the living area, and two thirds frame 247, the first bedroom; the fourth room button lands on frame 200, the first picture of the first bedroom, and marks it as current. The end rises over the last picture and the bar fades. The picture is never cropped and nothing covers it: 1440 by 810 under the bar at 1440, 390 by 219 on an upright phone, 601 by 338 beside the room column on a phone on its side. Wide screens took the 1600 set (400 pictures, 17 MB), phones the 960 set (9.5 MB). With `?nomotion`, eight pictures (about 300 KB), one for each room. No errors.
- **The glide.** Three turns of the mouse wheel (100 px each) moved the canvas through frames 0, 3, 5, 7, 8, 9 … 33: every step drawn, no jump.
- **Without JavaScript** the walkthrough is one screen: the first picture, the bar, and a note at the top that the walkthrough needs JavaScript, with a link to the model.
- **The floor plans** at 1440 and 390, still and halfway through drawing: every label whole, no part of a title block.
- **Price and terms** on the Hera page at 1440 and the Kasandra page at 390, and the Melvin example on How to Buy: the amounts as on the flyers.
- **Not checked:** Safari, Firefox, a real phone, and the walkthrough on a slow connection.

### Results on 10 December 2026, after the six house models got their own pages

In Chrome on Windows, on the local server.

- **Build and checks.** 22 pages, 20 addresses in the sitemap, 42 placeholders. Links: 1,673 internal references on 22 pages, none broken. Structure: all 22 pages `ok`. The form test passed in every part. The "Ask about" button on each of the six model pages opens the form with that model chosen. Every page at 320, 360, 390, 768, 1024, 1280 and 1440 wide: none wider than the screen, and no script errors.
- **Text over the tiles.** `contrast.mjs` on the House Models tiles (`.mtiles`) at 320, 390, 600, 768, 1024, 1100, 1440 and 1920 wide, and on the smaller tiles of "The other models." (`.mtiles--more`) at 320, 375, 390, 399, 400, 600, 768, 1100 and 1440: every piece at 9 to 1 or better. The first version failed wherever a tile is under about 340 px wide, as low as 1.2 to 1 at 600, 1024 and 1100: its shade covered a fixed share of the tile, and on a small tile the words reach above it. The shade now sits behind the words and grows with them. Under 400 px the small tiles also let the "3D render" label cover the names, so there they now leave the sizes out.
- **Other new parts.** The heading of a model page (`.mband`) at 1440 and 390, its terms (`.terms`), the House Models heading and the list on Home (`.mlist`): lowest 6 to 1. The walkthrough (`.walk`) at 1440: lowest 14 to 1. At 390 the script reports "Virtual walkthrough" at 4.35 to 1, but that heading is hidden on an upright phone: the script measured it where it is clipped to one pixel.
- **The walkthrough**, at 1440 by 900, 1920 by 960, 390 by 844 and 844 by 390. The Kitchen button plays from 15 s and holds at 19.9 s; the button is marked as current and screen readers hear "Kitchen, 3 of 7". End plays the bathroom to 39.9 s, then the end screen appears and takes the focus. The room buttons and controls are 48 px tall at every size, and all fit on a phone on its side. `cuts.mjs` on the Melvin video finds the six cuts the stops use, at 12, 15, 20, 25, 30 and 35 s (about two minutes).
- **The menu.** The panels of Projects and House Models, opened by their buttons at 960, 1024, 1100 and 1280 wide, stay inside the screen; at 960 the House Models panel ends 19 px from the edge. The phone menu at 390 by 844 and 360 by 640 lists the six models under House Models, marks the page that is open, and scrolls to its Messenger and Call buttons.
- **The Joyce page's photographs** at 1440, 1024, 768 and 390: from 1000 px the wide photograph stands beside the heading and lines up with the gallery's last two columns; below that it stands above the gallery.
- **Not checked:** Safari on macOS and iOS, Firefox, a real phone, and the walkthrough on a slow connection (the video was 18 MB; it has since become pictures).

Two things that look like faults in pictures and are not:
- A picture of one section taller than the screen (Playwright's element screenshot) can show the "Skip to the content" link and the header in the middle of the section. On a real screen the link stays 80 px above the top until it has the focus, which was measured at 390 and 768 wide.
- A picture of the walkthrough's end taken a fixed time after pressing End can catch the bathroom still playing, because seeking takes a moment. Wait for `.walk__end` instead.

### Results on 10 December 2026, after the site went to one font

The whole site went to Plus Jakarta Sans, and Schibsted Grotesk and Hanken Grotesk were removed. Section headings now rise word by word as they enter the screen, and the first heading of every page rises as the page opens. The unused video and the earlier office picture left `public/`.

- Build: 13 pages, 23 placeholders.
- Links: 659 internal references on 13 pages, none broken. That is 15 fewer than before, because each page now preloads one font file instead of two, and Home one instead of three. Unused pictures: `share-rabino.jpg` and `logo-rabino.png`, used only by the structured data and the sharing picture, as expected.
- Structure: all 13 pages `ok`. Form test: passed in every part.
- Fit, every page at 320, 360, 390, 768, 1024, 1280 and 1440 wide:
  - no sideways scrolling and no text wider than its box;
  - every heading and large number stays inside the screen;
  - the desktop header stays on one line from 960 wide, where its last button ends 38 px from the edge.
- `story.mjs` at the six sizes:
  - no frame loads before scrolling, and all 37 frame checks match;
  - no link in a hidden panel can take focus;
  - the last panel stays off the building;
  - turning a tablet keeps its progress (0.507);
  - contrast is AA everywhere, lowest 5.21 to 1 (the still version at 1440 by 900);
  - the keyboard landings are as before.
- Contrast over photographs (`contrast.mjs`, counting the split words of headings):
  - The hero at the six sizes: all AA, lowest 3.46 to 1, unchanged (the 44 px headline at 360 by 740, needs 3).
  - The steps on Home: lowest 4.97 to 1.
  - The footer: lowest 5.39 to 1.
  - The facts band: its three numbers report 1 to 1 at 1440 by 900, exactly as before the change. This is a fault in the measurement, not in the page. The dark rule above each number falls inside the number's text box, so the check counts the rule as background. At 390 wide, where the rule stays clear, the numbers measure 6.75 to 1.
- `homestates.mjs`: every number lands on its value, and nothing is left hidden. Under reduced motion nothing runs. With JavaScript off nothing is invisible apart from the story's panels 2 to 6.
- `states.mjs`: the dropdown, the tab order and the phone menu behave as before. Under reduced motion the hero's picture and words do not move.
- Headings filmed while they move:
  - On About, at a first visit, the heading's words rise as the logo entrance lifts.
  - On Home, "Meet Joyce." rises as it enters the screen.
  - No letter is clipped.
- `perf.mjs` (3 runs each). The old and the new build were served the same way, compressed:

  | | Before | After |
  |---|---|---|
  | Transferred | 630 KB | 540 KB |
  | LCP (the logo of the entrance in both) | 3.58 s | 3.08 s |
  | CLS | 0 | 0 |

### Results on 9 December 2026, after the office picture came back as the Home hero, the story after it

The hero became the front of the office building (`Facade.jsx`); the building story moved under it, stopped playing by itself, and its plan lost its lettering; its panels lost their green cards; the header logo became the cut-out one.

- Build: 13 pages, 24 placeholders (the hero picture's: photograph or render?). Later the same day the owner had that one taken off: 23.
- Links: 674 internal references on 13 pages, none broken. Unused pictures: `share-rabino.jpg` as expected; `logo-rabino.png`, now used only by the structured data and the sharing picture, which the check does not count; `hero-office-1672.jpg` and `-960.jpg`, the earlier hero picture.
- Structure: all 13 pages `ok`. Form test: passed in every part.
- `story.mjs` at 1920 by 1080, 1440 by 900, 1280 by 720, 768 by 1024, 390 by 844 and 360 by 740: no frame loads before the visitor scrolls (it used to fetch the 49 intro frames); once scrolling starts all frames arrive (420 desktop frames, 12.3 MB; 240 phone frames, 4.2 MB, smaller than before because the cleaned plan frames compress better); at every chapter the frame shown is the frame the scroll position asks for; the right panel shows; no link inside a hidden panel can take focus; the last panel stays off the building (1 px at 360 by 740). At the first chapter the header reads as hidden: the visitor is still scrolling down out of the hero, so the header has slid away; it returns as the pin takes hold. Turning a tablet keeps the place in the story (progress 0.507, frame 213 of the desktop frames). Still versions: the end picture and the first panel, no frames, no pin.
- Contrast of the panels' words against what is painted behind them (the frame and the haze), measured in `story.mjs` at every chapter and size and in the still versions: all AA, lowest 5.32 to 1 ("80 and 160 sqm" at 1280 by 720, needs 3). Before the haze, with the words on the bare frames, 16 pieces failed at 1440 by 900 (down to 1.01 to 1 over the building's glass).
- The hero's words against the picture and its shade, headline included (`contrast.mjs` with the headline's split words counted): all AA at the six sizes, lowest 3.46 to 1 (the 44 px headline at 360 by 740, needs 3). With the shade only on the picture, the headline failed at five sizes where it crossed the white walls; the shade now wraps the words.
- `homestates.mjs`: every number lands on its value, nothing is left hidden; under reduced motion nothing runs; with JavaScript off nothing is invisible apart from the story's panels 2 to 6. The JavaScript-off step now waits 2.5 s: the hero's entrance is CSS, so it plays without JavaScript, and at 0.5 s its sentence was still fading in.
- `states.mjs`: dropdown, tab order and phone menu as before; under reduced motion the hero's picture and words do not move.
- Keyboard: Tab from the hero's last link goes past the story (its first panel has no links) to the first link after it ("See Amica Residences Orion"). "From plan to building" lands the story right under the header (88 px at 1440 by 900), where it pins. The three ↓ links land their sections 104 px from the top with the focus on them.
- The header's logo, now with nothing behind it, looked at on the top of Home, House Models, How to Buy, About and Contact at 1440 and 390: without help it was hard to read on the brown wall, the AMICA letters and the trees; with the glow that follows its outline it reads on all of them.
- `perf.mjs` (3 runs each): LCP 3.53 s, the logo of the entrance, which covers the page on a first visit (3.42 s with the story as the hero; 4.22 s with this hero before the phone got its own crop of the picture, because the phone was downloading the whole 272 KB width at high priority beside the logo); CLS 0; 632 KB transferred, no frames; long-task time beyond 50 ms 153 ms (128 ms with the story as the hero).

### Results on 9 December 2026, after the building story went into the Home hero

- Build: 13 pages, 23 placeholders (the old hero picture's placeholder went with it).
- Links: 668 internal references on 13 pages, none broken. Unused pictures: `share-rabino.jpg` as expected, and `hero-office-1672.jpg` and `-960.jpg`, the old hero picture.
- Structure: all 13 pages `ok`. Form test: passed in every part.
- `story.mjs` at 1920 by 1080, 1440 by 900, 1280 by 720, 768 by 1024, 390 by 844 and 360 by 740: before any scrolling only the intro frames load (49 desktop frames, 364 KB; 31 phone frames, 182 KB); at every chapter the frame shown is the frame the scroll position asks for; the right panel shows; no link in a hidden panel can take focus; the header stays in view while pinned; the ticker follows straight after the pin. The last panel stays off the building at every size; at 1280 by 720 its top edge reaches 10 px into the row of planters. Turning a tablet part-way (768 by 1024 to 1024 by 768) switched to the desktop frames at the same point of the story. Reduced motion, `?nomotion`, Save-Data and no JavaScript: the still picture with the first panel, no pin, no frames. Tab from "View projects" leaves the hero for the first project card. The three ↓ links land their section under the header and move the focus to it.
- Also checked once: on a first visit the intro waits under the logo entrance and plays as it lifts; scrolling during the intro stops it and the scroll takes over; scrolling back up takes the building apart again.
- `perf.mjs` (3 runs each, before and after the change): LCP 4.29 s before (the hero photograph), 3.42 s after (the logo of the entrance, which covers the page on a first visit); CLS 0 before and after; long-task time beyond 50 ms 75 ms before, 128 ms after (GSAP is loaded in three small steps to keep this down); 792 KB transferred before, 780 KB after, of which 181 KB are hero frames. This is not a Lighthouse score: Lighthouse itself was not run.
- `homestates.mjs`: every number lands on its value, nothing is left hidden; under reduced motion nothing runs; with JavaScript off nothing is invisible apart from the hero's panels 2 to 6, which the script now counts separately. The walk down the page now reads the page's height at every step, because the pinned hero adds its length a moment after loading.
- `contrast.mjs` on the hero's first panel: lowest 10.26 to 1. The panels use only solid colour pairs: white 12.15, body text 10.26, lime 7.83, soft labels 9.03 on green; the red button 4.83.

### Results on 9 December 2026, after the change to the Tanawin design

- Build: run twice, it wrote byte-for-byte the same files in `site/`.
- Links: 671 internal references on 13 pages, none broken. Unused pictures: only `share-rabino.jpg`, as expected.
- Structure: all 13 pages `ok`.
- Form test: passed in every part.
- `homestates.mjs`: with motion, every number lands on its value, the ticker runs, the photographs move with the scroll, nothing is left hidden; under reduced motion nothing runs and nothing is hidden; with JavaScript off nothing is invisible.
- `states.mjs`: dropdown, tab order and phone menu as described above; under reduced motion the hero photograph has no animation.
- `footstates.mjs`: passed.

### Results on 9 December 2026, React build, before the design change

- Build: run twice, it wrote byte-for-byte the same files in `site/`.
- Links: 657 internal references on 13 pages, none broken.
- Structure: all 13 pages `ok`.
- Form test: passed in every part. Arriving with `?about=` selects the subdivision; an empty send gives the messages in words and moves focus to the name; a bad email is caught; a good send composes the email to the office.
- Unused pictures: `share-rabino.jpg` is listed. This is expected: it is used through its full web address in the sharing tags, which the link check does not follow.
- `states.mjs`: the dropdown opens by Enter, Tab enters it, Escape closes it and returns focus to its button; the phone menu locks the page and Escape closes it; under reduced motion the hero photograph does not move and nothing runs or stays hidden.
- `homestates.mjs`: every counting number lands on its real value with motion, under reduced motion and with JavaScript off; nothing is left hidden in any of the three.
- `footstates.mjs` and `foot.mjs`: the footer heading rises word by word with motion and is plain text under reduced motion; with JavaScript off the form is visible and falls back to the email app.
- `contrast.mjs`: nothing below the limit. Lowest readings in the current design: the footer 5.2 to 1 at 1440 and 5.4 at 390; the steps on Home 4.97; the facts band 6.7; the card in the Home hero 6.66; the About band on Home 7.8; Contact 9.0.

### Things that will surprise you

- **A screenshot taken right after loading shows the logo entrance**, not the page. `shot.mjs` and `states.mjs` wait less than half a second. Pass `reduce`, use `full`, which takes long enough for the entrance to finish, or add `?nomotion` to the page.
- **The 404 page at a deep address logs failed requests.** Before the page's small script can point its links at the site's root, Chrome already asks for a few files relative to the wrong folder. The page then loads them from the right place and shows correctly. This is the price of a 404 page that also opens from disk ([architecture.md](architecture.md)).
- **Home is five to six screens longer than it looks.** The hero stays pinned while the page scrolls under it, and ScrollTrigger adds that length a moment after the page loads. A script that reads the page's height once, straight after loading, stops short of the bottom.
- **Opened from disk, a page shows no motion at all**: no logo entrance, no reveals, a plain hero. Browsers do not run module scripts from a folder. Use the local server.
- **Pictures that drift with the scroll only do so in browsers that support scroll-driven animation**, such as current Chrome and Edge. Elsewhere the pictures simply stay still. That is intended.
- **A test script that calls `decode()` on a picture of Home, with motion on, crashes the page in headless Chrome.** It happened every time on 10 December 2026, with the About band's photograph, with the stylesheet before and after that day's change. The site never calls it, and the page does not crash without it. To wait for a picture, wait until its `complete` is true.

## Layout sweeps

During the first build the pages were also swept by scripts from the website-builder toolkit the site was designed with: text clipped by its box, elements overlapping, text too close to a section's edge, lonely blocks and short last lines, and unstyled elements. Those scripts are not part of this repository.

Flags that were looked at and accepted as correct:

- The questions section on How to Buy reported a negative bottom gap. The closed answers have a size of zero, which the sweep misreads. That section is gone since 11 December 2026.
- The 404 page reports a lonely block. The large "404" beside it is decoration and is hidden from the sweep.
- In the design before 9 December, the About band's navy plate hung below its photograph. In the current design the green panel of each photograph heading rises into the photograph, and on a subdivision page with a photograph the facts card overlaps the foot of the heading. Those overlaps are the design.
- Short last lines remain only in the long legal text.

## What has been checked

After the change to the Tanawin design, 9 December 2026, in Chrome on Windows, on the local server:

- Every page at 320, 390, 768, 960 and 1440 wide: no sideways scrolling.
- Looked at by eye, whole and with `?nomotion`: Home at 1440, 390 and 320; Projects, the three subdivision pages, House Models, How to Buy, About, Contact, Thank you and the 404 page.
- The Home hero at 768 by 1024, 1024 by 768, 1280 by 720, 1366 by 768, 1536 by 864, 1920 by 1080 and 2560 by 1440: the buttons are on the first screen at every size. The header fits on one line at 960.
- After the office picture went into the Home hero: the hero looked at at 1440 by 900, 1280 by 720, 1920 by 1080, 768 by 1024 and 390 by 844 (the sign stays clear of the green panel at every size), and the check scripts run again with the results above.
- Not checked: Safari, Firefox, and real phones.

After the site went to one font, 10 December 2026, in Chrome on Windows, on the local server: every page checked for fit at 320, 360, 390, 768, 1024, 1280 and 1440 wide; the first screen of every page looked at at 1440 by 900 and 390 by 844; the check scripts run again with the results above. Not checked: Safari, Firefox, and real phones.

After the office hours were filled in, 10 December 2026, in Chrome on Windows, on the local server: the hours looked at in the footer, on About and on Contact at 1440, 390 and 320 wide, where they fit and no time is split from its "a.m." or "p.m."; the build counts 21 placeholders; links (659, none broken), structure (all 13 pages `ok`) and the form test as before.

After financing and requirements on How to Buy were sent to the marketing team, the same day: the card looked at at 1440, 390 and 320 wide, where it fits; the build counts 19 placeholders; links, structure and the form test as before.

After the DHSUD numbers of Amica Residences Orion and D’Landsource Ville went in, the same day: each number read again from a close crop of its certificate before the photographs were deleted; the rows on Projects and the licence cards on the three subdivision pages looked at at 1440 and 390 wide; the build counts 15 placeholders; links and structure as before.

After Amica Residences 2 and Amica North Residences were added, the same day, in Chrome on Windows, on the local server: the build writes 15 pages, 13 addresses in the sitemap and 28 placeholders; links (863 internal references on 15 pages, none broken), structure (all 15 pages `ok`) and the form test, which passed in every part; every page checked for fit at 320, 360, 390, 768, 1024, 1280 and 1440 wide, with nothing spilling; `story.mjs` at its six sizes, where the frames match the scroll, no link in a hidden panel can take focus, every panel's words pass AA (the lowest, 5.29 to 1, on the communities panel), and the five places fit at 1280 by 720 and at 360 by 740; the cards on Home, the rows on Projects, the two new pages whole, the list on About and the footer looked at at 1440 and 390 wide, and the dropdown at 1440, with no errors in the console.

After the owner pointed out that the letters of the sign were cut off at the top of Projects, the same day: the headings of Projects and About, the card of Amica Residences 2 on Home, its row on Projects, and the heading and "At the entrance." of its page, looked at at 1920 by 1080, 1745 by 900, 1440 by 900, 1366 by 768, 1280 by 720, 1024 by 768, 768 by 1024, 390 by 844 and 360 by 740. The whole sign shows in every one, clear of the menu, the green panel and the plate. Links (863, none broken), structure (all 15 pages `ok`), the form test and the fit check at seven widths as before.

After the owner asked for the About band on Home back as it was, with the whole sign of Amica Residences 2 in view, the same day:
- The band was measured at 18 sizes, from 2560 by 1440 to 320 by 640. A script works out where the letters land from the picture's size and `object-position`. At every size the whole sign is inside the band: at least 22 px from its top and sides, 25 px above the green panel and 35 px above the hills, and all on screen when the band is in view.
- It was looked at at 1920 by 1080, 1440 by 900, 1366 by 768, 1024 by 768, 768 by 1024, 600 by 900, 390 by 844 and 320 by 640. On every phone the "Actual photo" tag is clear of the letters.
- With motion on, its photograph has no animation. The photograph headings of Projects, About and House Models still settle and sink.
- The story's "Our story" link lands the band 104 px from the top at 1920, 1440 and 1366 wide, and 88 px at 390 and 360. The focus goes to it and the whole sign is on screen.
- `contrast.mjs` on `#story` at five sizes: lowest 7.83 to 1.
- Links (863, none broken), structure (all 15 pages `ok`), the form test, the fit check at seven widths and `story.mjs` as before.

After the building story went into the Home hero, 9 December 2026, in Chrome on Windows, on the local server: every chapter looked at at 1920 by 1080, 1440 by 900, 1280 by 720, 768 by 1024, 390 by 844 and 360 by 740, the still versions at 1440 and 390, and a tablet turned part-way. Not checked: Safari on macOS and iOS, Android Chrome on a real phone, Firefox, and a real Lighthouse run.

Before that, on the React build in the earlier design, 9 December 2026, in Chrome on Windows, on the local server:

- Every page at 1440 by 900 and 390 by 844: exactly one `<h1>`, no sideways scrolling, nothing left hidden after scrolling to the end, no errors in the console. Every page at 320 wide: no sideways scrolling.
- Looked at by eye: every page whole at 1440; Home, a subdivision page and House Models whole at phone width; the Home hero at 768 by 1024, 1024 by 768, 1280 by 720, 1366 by 768, 1440 by 900, 1536 by 864, 1920 by 1080 and 2560 by 1440; the hero opening step by step at 1440; the logo entrance; the dropdown and the phone menu open; JavaScript off; the 404 page at a deep address.
- The check scripts above, with the results given.


Before that, on the first build of the earlier version, 1 December 2026, in Chrome on Windows:

- Every page at 320, 390, 768, 1280 by 720, 1440, 1920 and 2560.
- Sweeps at 320, 390, 768 and 1440: nothing clipped, nothing overlapping, no text below the contrast limit.
- Contrast of text over photographs: footer 6.0 to 1 at its lowest, facts band 6.3, house model on Home 5.05, steps on Home 5.7. The limit is 4.5 for normal text.
- Keyboard use, reduced motion, and JavaScript off.

The logo entrance was added on 5 December 2026 in a separate working session, and was shown on the local server before the owner asked for it to be published. What was checked then is not recorded here. The full width-by-width pass has not been repeated since.

## What has not been checked

- **Other browsers.** Safari, iPhone Safari, Firefox and Samsung Internet. Everything so far was in Chrome on a Windows computer.
- **Real phones.** Phone widths were checked in Chrome on the computer, with a phone-sized window and touch switched on, not on a device.
- **Speed on mobile data.**
- **The Messenger link.** It was built from the address of the Facebook page and never opened.
- **The phone number and the email address.** They are the details the owner approved on 11 December 2026, and were not called or written to.
- **The form through Netlify.** The test plays Netlify's answer on the local server. A real request reaching `admin@rabinohomebuilders.estate` can only be checked on the deployed site, once form detection and the email notification are set ([deployment.md](deployment.md)).
- **Structured data and social previews** in Google's and Facebook's own testers. These need the public address.
- **The hosted site.** Nothing in this documentation confirms how the Netlify copy looks or behaves.
