# Behaviour

What the site's scripts do. They are React components in `src/`, built into `site/assets/js/` and loaded as modules on every page, plus the code of that page alone. Every page arrives as finished HTML, so everything the scripts do is an enhancement: with JavaScript off, each page still shows all of its content.

Rebuild after editing anything in `src/` (`npm run build`).

## Settings

In `src/settings.js`:

| Setting | Now | Meaning |
|---|---|---|
| `FORM_ENDPOINT` | Empty | The address of a form service. While it is empty, the form opens the visitor's email app |
| `FORM_EMAIL` | The office's email address | Where the email-app message is addressed |
| `INTRO_MIN_MS` | 2700 | The logo entrance never ends sooner than this |
| `INTRO_MAX_MS` | 4800 | The logo entrance never lasts longer than this |
| `INTRO_LEAVE_MS` | 850 | How long the logo takes to fly into the header |

## Switches in the address

| Add to an address | Effect |
|---|---|
| `?nomotion` | Shows the page in its still state: no logo entrance, no reveals, no pinned building story, one picture for each room of a walkthrough. For checking and screenshots |
| `?intro` | Replays the logo entrance, which otherwise shows once per visit |
| `?about=<name>` | On a page with the form: selects that subdivision or model in the list. The "Book a site visit" buttons on subdivision pages use it |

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

One component, `Dropdown`, for both: Projects lists the subdivisions, House Models the six models with their size and price. Each opens on hover and on keyboard focus through CSS alone. The script adds the arrow button (open and close by click or Enter), closing with Escape, closing when focus or a click goes elsewhere, and closing on scroll.

### Phone menu (the drawer)

Opens from the Menu button. It lists the subdivisions under Projects and the models under House Models. While open: the page behind cannot scroll, focus moves to the Close button, Tab stays inside the menu, and Escape closes it and returns focus to the Menu button. Choosing a link closes it. It also closes if the window is widened past 960 px.

### Home hero

`src/components/Facade.jsx`. The front of the office building fills the first screen, running under the clear header. CSS only: the picture settles from slightly enlarged, the headline's words rise one by one, then the sentence, the buttons and the "From plan to building ↓" link come up. On a first visit this waits for the logo entrance to lift. Under reduced motion or `?nomotion`, none of it moves.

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
- The photograph of the About band on Home does neither: it keeps still, so the sign in it is never cut.
- With reduced motion, or `?nomotion`, the photographs do not move.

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
- **After the last room** the end of the page rises over the last picture: the model's size and price, "Book a site visit", a link back to the model, "Walk through again" (back to the start) and a note that the furniture is virtual staging. Once it is halfway up, the bar, the rooms and the rail fade out, so nothing under it can take the focus.
- Screen readers hear the room and where it is in the tour when it changes, such as "Kitchen, 3 of 7". The picture is labelled with the room.
- **Loading.** The first picture is in the HTML. Then the pictures from where the visitor is, in order, then every 16th picture of the whole walk, every 8th, every 4th, every 2nd, then the rest, so the whole walk can be scrubbed early and sharpens as it loads. Wherever the visitor goes, the pictures just ahead of them move to the front of the line. A picture not in yet is stood in for by the closest one that is, from the same room.
- There are two sets: 1600 by 900, and 960 by 540 when the picture is drawn 1100 device pixels wide or less (a phone). A window made bigger later moves up to the large set.
- With reduced motion, `?nomotion` or the browser's data saver: each room shows one picture (its `to` in the stops), changing as the visitor scrolls, and only those seven pictures are downloaded.

### Pictures that open on the screen

`src/components/Viewer.jsx`. A house model's floor plans, its photographs and its sample interiors (the Joyce's), and a subdivision's site plan open over the page, whole, on a dark screen, when the visitor clicks or taps them. Each carries a small round mark in its corner that says it opens.

- **It closes** with the X at the top right, Esc, a click or tap beside the picture, or, in Chrome on Android, the back button. The focus goes back to the picture it came from, and the page is where it was. A click on the picture itself leaves it open.
- **Pictures make sets**: a model's plans, its photographs (the wide one first), its sample interiors. Within a set, the arrows, the left and right arrow keys and a sideways swipe go to the next picture or back, round and round. "2 of 5" shows where the visitor is, and screen readers hear it when it changes.
- The picture is as large as the screen allows, never cropped and never larger than its file, with its label ("Floor plan", "Actual photo", "3D render", "Site plan") and, for a plan, its floor. It is the full file (`plan-<slug>-<floor>.webp`, not the `-800` one). The pictures either side of it load while it is looked at.
- While it is open, the page behind cannot be scrolled or reached: it is a modal `<dialog>`, so the keyboard stays inside it, the X first, then the arrows.
- On a phone held upright, the picture goes from edge to edge and the arrows sit under it, either side of the label. On a phone on its side, the count, the label and the X share one bar at the top. Pinching zooms the picture as it zooms any page; while the page is zoomed in, a swipe moves around it and does not change the picture.
- Each picture on the page is still a link to its own file, so a click with Ctrl or ⌘ held, or with the middle button, opens the file in a new tab.
- The picture settles in from slightly smaller; with reduced motion or `?nomotion` it is simply there.

### The form

`src/components/Form.jsx`. There are two forms: the short one in the footer, and the full one on the Contact page.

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

Sending, while `FORM_ENDPOINT` is empty:

1. The page writes an email for the visitor: the subject is "Site visit request - " and their name, and the body lists what they entered.
2. It opens the visitor's email app with that message addressed to `FORM_EMAIL`.
3. A note under the button tells them to press send there, and what to do if nothing opened.

Nothing is sent by the website itself in this mode. The request only arrives if the visitor presses send in their own email app. This is a temporary arrangement.

Sending, once `FORM_ENDPOINT` is set:

1. The button shows "Sending…" and is disabled.
2. The fields are posted to that address.
3. On success the visitor is taken to the Thank you page. On failure a message asks them to try again or use Messenger.

### Connecting a form service

1. Create a form with a service that accepts a posted form and emails it, for example Formspree or Web3Forms, and point it at the office's inbox.
2. Put the service's address in `FORM_ENDPOINT`.
3. Check the field names the service expects against the names the form sends: `name`, `mobile`, `email`, `interest`, `date`, `message`, `consent`. Some services need an extra hidden field, such as an access key, added in `Form.jsx`.
4. Change the note under the form in `Form.jsx` (`form__note`) that says sending opens the email app.
5. Rebuild, then send a real test from the local server and confirm it reaches the inbox and lands on the Thank you page.
6. Check that the Privacy Policy still describes how the form's contents travel.

## Without JavaScript

- All content is visible. No reveal hides anything, and there is no logo entrance.
- The header stays in place, and the dropdowns still work on hover and focus.
- The Menu button on phones does nothing. The footer's link columns still reach every page.
- The walkthrough shows its first picture and says that it needs JavaScript, with a link to the model's page. The room buttons and the rail are not shown.
- A floor plan, a model's photograph or a site plan opens as its picture file alone, in place of the page, as a plain link does. Back returns to the page.
- The Home hero shows as it does with the script, without moving. The building story is a still picture of the finished building, with its first panel. The other five panels stay hidden: they repeat sections further down the page.
- The form falls back to the browser's own behaviour, which opens the email app with the fields as the message. There is no checking in this case, because the forms turn off the browser's built-in checks in favour of the script's messages.
