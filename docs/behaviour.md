# Behaviour

What the site's scripts do. They are React components in `src/`, built into `site/assets/js/` and loaded as modules on every page, plus the code of that page alone. Every page arrives as finished HTML, so everything the scripts do is an enhancement: with JavaScript off, each page still shows all of its content.

Rebuild after editing anything in `src/` (`npm run build`).

## Settings

In `src/settings.js`:

| Setting | Now | Meaning |
|---|---|---|
| `FORM_NAMES` | `{ full: 'site-visit', foot: 'site-visit-short' }` | The name of each form, as the Netlify dashboard lists it: the full one on Contact, the short one in every footer. Change one and Netlify starts a new form under the new name |
| `FORM_ACTION` | `/thank-you/` | Where a request is posted, and the page Netlify shows after it when the browser runs no JavaScript |
| `INTRO_MIN_MS` | 2700 | The logo entrance never ends sooner than this |
| `INTRO_MAX_MS` | 4800 | The logo entrance never lasts longer than this |
| `INTRO_LEAVE_MS` | 850 | How long the logo takes to fly into the header |

## Switches in the address

| Add to an address | Effect |
|---|---|
| `?nomotion` | Shows the page in its still state: no logo entrance, no reveals, no pinned building story, one picture for each room of a walkthrough. For checking and screenshots |
| `?intro` | Replays the logo entrance, which otherwise shows once per visit |
| `?about=<name>` | On a page with the form: selects that subdivision or model in the list. The "Book a site visit" and "Ask about" buttons on subdivision and model pages use it, as do the "Contact Us for …" links |

## The small script in every page's head

Written by the build into each page (`HEAD_SCRIPT` in `src/lib/seo.js`), before anything is drawn. It does nothing when the page is opened from disk. Otherwise it adds classes to `<html>`:

- `js`, always. The stylesheet hides elements for reveals only under this class.
- `nomotion`, when the address has `?nomotion`.
- `intro-on`, when the logo entrance should play: the visitor has not seen it in this visit, the device does not ask for reduced motion, and the address has no `?nomotion`. "This visit" is kept in the browser's session storage under the key `rhb-intro`, so it lasts until the tab is closed.

When the page's scripts have started, `src/entry-client.jsx` adds `js-live` to `<html>` and hydrates the page.

## What the scripts do, part by part

### Logo entrance

`src/components/Intro.jsx`. Runs only when `<html>` has `intro-on`.

1. A pale screen covers the page. White strokes draw the logo's outlines while the view pulls back, each shape fills with its colour, the real logo image takes over, and the tagline arrives letter by letter. All of that is CSS; the timings are in the "logo entrance" part of the stylesheet.
2. When the page and its fonts have loaded, and not before `INTRO_MIN_MS`, the tagline fades, the cover lifts, and the logo flies to its place in the header. `INTRO_MAX_MS` is the limit on a slow connection.
3. A tap, a click, Escape or Enter skips straight to the exit.
4. While the cover is up, scrolling by wheel, touch and keyboard is held, so the page underneath does not move.

If the scripts fail to load, the stylesheet removes the cover by itself after 7 seconds.

The outlines were traced from the logo and are stored in `_build/logo-outline.json`. What stays on screen is always the real logo image, never the tracing.

### Header

`src/components/Header.jsx`, which also holds the dropdowns and the drawer.

- Adds a thin line under the header once the page has scrolled.
- Hides the header while scrolling down past 160 px, and shows it again on the way up. It also shows whenever something inside it has keyboard focus.

### The dropdowns of Projects and House Models

One component, `Dropdown`, for both: Projects lists the subdivisions with their place, House Models the six models with their floor area, bedrooms and bathrooms. The panel is white throughout (since 18 December 2026, in place of a black tile on its left): the pages two to a row, each with a small picture (`nav-<slug>.jpg`, 192 by 144, cut from the picture it has in the carousel or on its page; the upcoming projects, whose only picture is a plan in fine lines, show the gold ridge of the hills on black instead), then the section's own page ("All projects", "All house models") under a thin line, with a gold arrow. Opening, the panel grows a little and settles, and the items rise in one after another; closing is quick, so the page does not show through it for long. Hovering an item lifts its picture a little and turns its name gold. With reduced motion it simply appears. Both panels open in the same place, under the menu and "Book a site visit" together (`.site-header__menu`), from the start of the menu to the end of the button. Each opens on hover and on keyboard focus through CSS alone. The script adds the arrow button (open and close by click or Enter), closing with Escape, closing when focus or a click goes elsewhere, and closing on scroll.

### Phone menu (the drawer)

Opens from the Menu button. It lists the subdivisions under Projects and the models under House Models. While open: the page behind cannot scroll, focus moves to the Close button, Tab stays inside the menu, and Escape closes it and returns focus to the Menu button. Choosing a link closes it. It also closes if the window is widened past 960 px.

### Home hero

`src/components/Facade.jsx`. The front of the office building fills the first screen, running under the clear header. One small script, `useSignClear`, measures where the headline starts and, where it would cover the office's sign, makes the picture shorter, or leaves it out on the smallest phones ([design-system.md](design-system.md), `.facade`); it runs again when the window changes size. The rest is CSS: the picture settles from slightly enlarged, the headline's words rise one by one, then the sentence, the buttons and the "From plan to building ↓" link come up. On a first visit this waits for the logo entrance to lift. Under reduced motion or `?nomotion`, none of it moves.

### Home: the building story

`src/components/BuildStory.jsx`, right after the hero, run by `src/lib/story.js` with GSAP and ScrollTrigger. All of it is described in [build-story.md](build-story.md). In short:

- The office building is drawn on a canvas, frame by frame, from its floor plan (walls only) to its finished front as the page scrolls. The section stays pinned under the header for 6.8 screen heights (5.7 on phones), and the header stays in view meanwhile.
- No frame downloads until the visitor starts to scroll and the story is within a screen of view, so a visit that stays on the hero fetches none.
- Six panels, words straight on the animation with no card, switch on at their points in the story: the heading's words rise and the parts below arrive one after another. Ones that are off cannot take keyboard focus.
- Phones and portrait tablets get their own frames, framed for a tall screen.
- With reduced motion, `?nomotion`, Save-Data or no JavaScript: a still picture of the finished building with the first panel only.

### Photograph headings

The headings of Projects, House Models, How to Buy, About and Contact, and the About band on Home, are the `PhotoBand` component. They have no script of their own: everything they do is CSS.

- The photograph of a page's heading settles from 110% to its real size over 16 seconds after the page opens.
- In browsers with scroll-driven animation, the photograph sinks a little as the page scrolls away from it. Other browsers show it still.
- The picture of the About band on Home does neither: it keeps still, so the sign in it is never cut.
- With reduced motion, or `?nomotion`, the photographs do not move.

### Home: the communities carousel

`Communities` in `sections.jsx`. Every 5 seconds (`AUTO`) the next subdivision comes to the front, while the carousel is at least 40% on screen; the gold bar of the one in front fills over those seconds (CSS, `ccar-fill`). It waits, and starts the 5 seconds again afterwards, while the mouse is on the card in front, the details or the controls (not the rest of the stage, which is the width of the window), while keyboard focus is in it (focus shown, so a mouse click on an arrow does not hold it), during a drag, and while the tab is hidden. Any move, by itself or by the visitor, starts the 5 seconds again. The round pause button after the controls stops it until pressed again. While it turns by itself, the details' `aria-live` is off, so a screen reader is not interrupted every 5 seconds; it is polite again whenever it waits. With reduced motion or `?nomotion` it never turns by itself and the pause button is not drawn.

### Ticker

`Ticker` in `src/components/sections.jsx`. Pauses the moving line while it is off screen.

### Word-by-word heading

The `Words` component in `src/components/ui.jsx`. Once the page is live, it splits the heading into words so each can rise in turn. The full sentence is kept as the heading's label, so a screen reader hears one sentence and not separate words. Skipped under reduced motion. Every section heading (`h2`) on every page uses it, as does the footer's, so each rises as it enters the screen.

A page's first heading is different, because it is already on the screen when the page opens: `RiseNow`, also in `ui.jsx`, used by the Home hero, the photograph bands at the top of the inner pages, the project pages, Thank you and the 404 page. Its words are split in the HTML itself, and a CSS animation (`.rise-now`) raises them as the page opens, after the logo entrance when that plays. It needs no script, so it also plays with JavaScript off, and it is still under reduced motion and with `?nomotion`.

### Reveals and counting numbers

Both live in `src/components/ui.jsx` (`R` and `Count`), and share one observer in `src/lib/reveal.js`.

- Anything wrapped in `R` (marked `data-reveal` in the page) gets the class `is-in` when it enters the screen, which plays its effect once.
- Anything already on screen when the page loads is shown at once, without the effect.
- `<Count n={158} />` counts from 0 to that number when it is revealed. The real number is in the page, and screen readers hear it once.
- A sweep on scroll, resize and load catches anything the observer missed, so nothing can stay hidden.
- Under reduced motion, everything is marked as shown straight away.

### Action bar on phones

In `src/components/Footer.jsx`. Shows the fixed bar of Message, Call and Site visit after the visitor has scrolled past about 60% of the first screen.

### The walkthrough

`src/pages/Walkthrough.jsx`, run by `src/lib/walk.js`, at `house-models/<slug>/walkthrough/` for each model that has `walk` in `MODELS`: the Melvin today. It is not a video player. The developer's video is cut into still pictures, ten for each second (`public/assets/walk/<slug>/`, [images.md](images.md)), and the page draws them on a canvas as it scrolls.

- **Scrolling walks through the house.** A tall track goes by while the picture stays on screen. Down walks forward, up walks back, at the visitor's own pace: the wheel, a trackpad, a swipe, the arrow keys, Page Down and Space all work, because it is the page's own scroll. The track is 0.08 of a screen for each second of the video, 0.15 on a touch screen, so the Melvin's 40 seconds take 3.2 screens on a computer and 6 on a phone.
- The picture glides after the scroll (it closes most of the gap within about 0.3 seconds) instead of jumping with each turn of a mouse wheel.
- A change of room cross-fades over 0.32 seconds, whether it comes from scrolling across a cut or from a room button.
- **The room buttons** jump straight to the start of a room, with no glide through the rooms between. A room the video shows twice (the Melvin's kitchen) has one button, for its first stop. The button of the room on screen is marked as the current one.
- On wide screens the rooms are in the bar at the top, and a rail on the right has a dot for each stop and fills as the visitor goes. On a phone held upright, the room's name and number ("4 of 7, 1st bedroom") stand above the picture in large type, with the rail and the room buttons under it. On a phone on its side, the rooms make a column beside the picture.
- "Scroll to walk through" ("Swipe up" on a touch screen) shows until the visitor starts.
- The video's own words name the rooms and note the virtual staging, so nothing is written over the picture, and the picture is never cropped.
- **After the last room** the end of the page rises over the last picture: the model's floor area, bedrooms and toilet and baths, "Book a site visit", a link back to the model, "Walk through again" (back to the start) and a note that the furniture is virtual staging. Once it is halfway up, the bar, the rooms and the rail fade out, so nothing under it can take the focus.
- Screen readers hear the room and where it is in the tour when it changes, such as "Kitchen, 3 of 7". The picture is labelled with the room.
- **Loading.** The first picture is in the HTML. Then the pictures from where the visitor is, in order, then every 16th picture of the whole walk, every 8th, every 4th, every 2nd, then the rest, so the whole walk can be scrubbed early and sharpens as it loads. Wherever the visitor goes, the pictures just ahead of them move to the front of the line. A picture not in yet is stood in for by the closest one that is, from the same room.
- There are two sets: 1600 by 900, and 960 by 540 when the picture is drawn 1100 device pixels wide or less (a phone). A window made bigger later moves up to the large set.
- With reduced motion, `?nomotion` or the browser's data saver: each room shows one picture (its `to` in the stops), changing as the visitor scrolls, and only those seven pictures are downloaded.

### Pictures that open on the screen

`src/components/Viewer.jsx`. A house model's floor plans, its photographs and its sample interiors (the Joyce's), and a subdivision's site plan open over the page, whole, on a dark screen, when the visitor clicks or taps them. Each carries a small round mark in its corner that says it opens.

- **It closes** with the X at the top right, Esc, a click or tap beside the picture, or, in Chrome on Android, the back button. The focus goes back to the picture it came from, and the page is where it was. A click on the picture itself leaves it open.
- **Pictures make sets**: a model's plans, its photographs (the wide one first), its sample interiors. Within a set, the arrows, the left and right arrow keys and a sideways swipe go to the next picture or back, round and round. "2 of 5" shows where the visitor is, and screen readers hear it when it changes.
- The picture is as large as the screen allows, never cropped and never larger than its file, with its label ("Floor plan", "Site plan"; a photograph or a render has none) and, for a plan, its floor. It is the full file (`plan-<slug>-<floor>.webp`, not the `-800` one). The pictures either side of it load while it is looked at.
- While it is open, the page behind cannot be scrolled or reached: it is a modal `<dialog>`, so the keyboard stays inside it, the X first, then the arrows.
- On a phone held upright, the picture goes from edge to edge and the arrows sit under it, either side of the label. On a phone on its side, the count, the label and the X share one bar at the top. Pinching zooms the picture as it zooms any page; while the page is zoomed in, a swipe moves around it and does not change the picture.
- Each picture on the page is still a link to its own file, so a click with Ctrl or ⌘ held, or with the middle button, opens the file in a new tab.
- The picture settles in from slightly smaller; with reduced motion or `?nomotion` it is simply there.

### The form

`src/components/Form.jsx`. There are two forms: the short one in the footer (`site-visit-short`), and the full one on the Contact page (`site-visit`). Both are sent through Netlify Forms, straight to the office's inbox. Nothing opens the visitor's email app.

| Field | Footer form | Contact form | Rule |
|---|---|---|---|
| Name | Yes | Yes | At least 2 characters |
| Mobile number | Yes | Yes | At least 10 digits |
| Email | No | Optional | If given, must look like an email address |
| What would you like to see? | Yes | Yes | A list: "Not sure yet", the subdivisions (one choice each, from `PROJECTS`), then the house models ("Melvin house model" and so on, from `MODELS`) |
| Preferred date | No | Optional | None |
| Message | No | Optional | None |
| Consent | Yes | Yes | Must be ticked |

Checking:

- A field is checked when the visitor leaves it, and again as they correct it.
- On sending, every field is checked. Each problem is explained in words under its field, a summary appears under the button, and focus moves to the first field with a problem.

Sending, with JavaScript:

1. The fields are checked as above. If any has a problem, nothing is sent.
2. The button shows "Sending…" and is disabled.
3. The form is posted in the background to `FORM_ACTION`, as an ordinary form (`application/x-www-form-urlencoded`): the fields, the hidden `form-name` that tells Netlify which form it is, and the hidden trap field.
4. Only if Netlify answers that it has taken the request does the visitor go to the Thank you page. If it answers with an error, or the connection fails, the form stays as it is, with everything the visitor typed, and says: "Sorry, your request did not go through. Please try again, call our marketing department on (047) 643-0266, or send us a message on Messenger." The Thank you page is never shown for a request that did not go through.

The note under the button says the request goes straight to the office's inbox.

### How Netlify Forms takes it

- Netlify finds the two forms in the built pages when the site is deployed, by their `data-netlify="true"` attribute and their `name`. It keeps every request in the Netlify dashboard, under Forms, and emails it to the address set there. No address or key of any mail service is kept in the site.
- `netlify-honeypot="bot-field"` names a trap: a field a person never sees (it is `hidden`). A request with it filled in is dropped by Netlify as spam. Netlify also runs its own spam filter on every request.
- There is no other checking on the server. The checks above run in the visitor's browser only. A server-side check of the fields was recommended in the owner's requirements and is not done ([open-items.md](open-items.md)).
- The field names Netlify receives are `name`, `mobile`, `email`, `interest`, `date`, `message` and `consent` (the footer form sends `name`, `mobile`, `interest` and `consent`).
- Netlify is not there on the local server (`npm run preview`), so a real request can only be sent from the deployed site. The form test in `checks.mjs` plays Netlify's answer instead ([testing.md](testing.md)).
- Form detection and the email notification are set in the Netlify dashboard, and a real test is then sent from the deployed site ([deployment.md](deployment.md)).
- If the form ever moves to another service, change the Privacy Policy's "How it reaches us" (`src/pages/Legal.jsx`), which names Netlify.

## Without JavaScript

- All content is visible. No reveal hides anything, and there is no logo entrance.
- The header stays in place, and the dropdowns still work on hover and focus.
- The Menu button on phones does nothing. The footer's link columns still reach every page.
- The walkthrough shows its first picture and says that it needs JavaScript, with a link to the model's page. The room buttons and the rail are not shown.
- A floor plan, a model's photograph or a site plan opens as its picture file alone, in place of the page, as a plain link does. Back returns to the page.
- The Home hero shows as it does with the script, without moving. The building story is a still picture of the finished building, with its first panel. The other five panels stay hidden: they repeat sections further down the page.
- The form is checked by the browser itself: name, mobile number and consent are required, and an email, if given, must look like one. The browser's own checks are turned off (`novalidate`) only once the script runs, so a visitor without JavaScript keeps them. The browser then posts the form to Netlify, and Netlify shows the Thank you page. The minimum lengths of the name and mobile number are checked only by the script.
