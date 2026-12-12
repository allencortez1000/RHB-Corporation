# The building story on Home

Right after the Home hero (the front of the office building, see [pages.md](pages.md)), an animation of the same building plays as the visitor scrolls. It is rendered from the building's own floor plans and photographs (see "The frames"). The floor plan, walls only, draws itself, the walls rise floor by floor as a white model, the real materials appear, and the camera ends on the front of the building. Scrolling down builds it; scrolling up takes it apart again. Six panels, one per stage of the story, say a little about the company on the way.

History:

- 9 December 2026: it replaced the photograph hero (`Hero.jsx`) at the top of Home. Backup: `_backups/2026-12-09_bago-buildstory/`.
- 11 December 2026: slowed down at the owner's request, for a smoother scroll: the pin went from 680% to 800% on desktop and from 570% to 670% on phones, and the frames catch up with the scroll over a second instead of half a second (`scrub` in `story.js`). The chapter ranges are shares of the pin, so they did not change, and the frames did not need rendering again.
- 9 December 2026: its panels lost their green cards: the words now stand on the animation in Plus Jakarta Sans, larger, and arrive one part after another.
- 9 December 2026: the front of the office building came back as the hero (`Facade.jsx`), with the story after it. The story no longer plays by itself on arrival, and the plan lost its lettering and details. Backup of the frames and files before this: `_backups/2026-12-09_bago-facade-hero/`.
- 11 December 2026: the frames were rendered again, from the building's as-built floor plans and a photograph of its front, in place of the video they had been cut from. Same frame counts, sizes and chapter ranges. Backup of the video frames, posters and manifest: `_backups/2026-12-11_bago-totoong-plano/`.

## Where things are

| File | Holds |
|---|---|
| `public/rabino-scroll/manifest.json` | The timing: frame counts, the scrub range, the pin length, and the six chapters with their scroll ranges and panel positions |
| `public/rabino-scroll/desktop/0000.webp` … `0419.webp` | 420 frames, 1600 by 900. About 10 MB in all, none over 47 KB |
| `public/rabino-scroll/mobile/0000.webp` … `0239.webp` | 240 frames, 720 by 1280, framed for phones. About 3.5 MB, none over 28 KB |
| `public/rabino-scroll/poster-*.webp` | The plan and the last view, in both shapes. The last view is the still version (see below) |
| `src/components/BuildStory.jsx` | The section, and the words of the six panels |
| `src/lib/story.js` | The engine: loading the frames, drawing them, the pin and the scrub, switching the panels. The loader itself is `src/lib/frames.js`, shared with the house model walkthrough |
| `public/assets/css/site.css` | The part headed "Home: the building story" |
| `src/data/facts.js` | `PROJECTS` and `STEPS`, which the panels share with the rest of Home |
| `_build/building/` | What makes the frames (see "The frames"): `extract-walls.py` takes the walls out of the plan PDFs into `walls.json`; `scene.js` is the 3D building and its story; `index.html` is the page it runs in; `render.mjs` saves the frames |

Everything in `public/rabino-scroll/` is copied into the website as it is. The brief the story was built from is in `rabino-scroll/PROMPT.md` in the project root, outside `public/`, so it is not published.

## How it behaves

1. **Before the visitor scrolls.** The section sits under the hero, the full height of the screen under the header, in the frames' own background colour (`#E4E4DF`), with its first panel on it as ordinary text. No frame downloads while the visitor stays on the hero, so the hero's picture has the network to itself.
2. **The frames** download once the page has loaded, the visitor has started to scroll (wheel, touch, a key, or the page opened part-way down) and the story is within a screen of view: first the frame wanted now and the first 24 (the walls starting to draw), then every frame coarse to fine: every 8th, then every 4th, every 2nd, then the rest, six at a time. Until a frame has arrived, the nearest one that has is shown.
3. **The scroll.** The section stays pinned under the header for 8 screen heights on desktop and 6.7 on phones (`pinLength`). Scroll progress from 0 to 1 runs every frame, from the empty plan to the front view, smoothed over a second. While it is pinned the header stays in view, even when scrolling down. When the pin ends, the page carries on into the ticker.
4. **The panels.** Each switches on when the scroll enters its chapter's range and off when it leaves; the first is on from the start and the last stays until the pin ends. Switching on plays an entrance at its own pace, however fast the visitor scrolls: the heading's words rise one by one out of a mask, then each part below slides up and comes into focus, 70 ms apart; the dividers between the subdivisions draw themselves from the left. Switching off takes 0.3 s. A chapter with no words (`numbers`, since 12 December 2026) has no panel. A panel that is off cannot be reached with Tab.
5. **The look of the panels.** No card: dark green words in Plus Jakarta Sans straight on the animation. Behind them is only a haze of the background colour, blurred so it has no edge, which shows only where the words cross the building. Every piece of text measures at least WCAG AA against what is painted behind it, at every size tested ([testing.md](testing.md)).
6. **"Scroll to explore"** shows at the bottom until the visitor has scrolled 2% of the way. On desktop, six dots on the right show the current chapter.
7. **Phone or desktop.** The phone frames are used when the screen is narrower than 768 pixels or taller than it is wide by more than 5 to 4. Turning a tablet switches the frames and keeps the visitor at the same point of the story. The same rule is written in `story.js` (`DESKTOP_QUERY`) and in the stylesheet: change both together.
8. **No label.** The "3D animation" label was taken off on 12 December 2026, on request; the still's alt text still says it is a 3D render.

### The still version

With reduced motion, `?nomotion`, Save-Data (the browser's data saver), or JavaScript off, there is no pin and no scrub. The section shows the last view of the building (`poster-desktop-end.webp`, or the phone one) as a picture, with the first panel only. The other five panels repeat sections further down the page, so nothing is lost. No frames are downloaded.

### Links in the panels

| Panel | Link | Goes to |
|---|---|---|
| 2 | Our story ↓ | The "In business since August 2020." band on Home (`#story`) |
| 4 | Each subdivision | Its page |
| 4 | Explore communities ↓ | "Our communities." on Home (`#communities`) |
| 6 | Book a site visit ↓ | The form in the footer of Home (`#book`) |

The ↓ links glide down the page (or jump, under reduced motion) and move the keyboard focus to the section they reach. The hero's "From plan to building ↓" (desktop) lands on the story where it pins, right under the header (`#build`).

## Changing the words

The panels are in `src/components/BuildStory.jsx`, in `content`, one entry per chapter id. Most of the words come from the facts the rest of Home already shows, so they change together:

| Panel | Words | Come from |
|---|---|---|
| 1 `intro` | "From plan to building", "Every building starts as a plan." | Written in `BuildStory.jsx` |
| 2 `since2014` | "Since August 2020", "Built on solid ground.", one sentence (the chapter keeps its old name) | Written in `BuildStory.jsx`. The sentence repeats the start of the About band on Home |
| 3 `numbers` | No panel since 12 December 2026, when "The company in three numbers" came off the site (it was 2014, 2020, 158). The chapter stays in the manifest: the renderer times the upper floors by it, and its dot stays on the rail | None |
| 4 `communities` | The subdivisions, their full address (`where`, as everywhere else on the site, since 12 December 2026), and their status, shortened to "RFO" or "Ongoing development". On phones the name takes the whole width and the status follows the address. All five fit at 1920 by 1080, 1440 by 900, 1280 by 720, 768 by 1024, 390 by 844 and 360 by 740, checked on 12 December 2026 | `PROJECTS` in `facts.js`; the short status words are written in `BuildStory.jsx` |
| 5 `steps` | "Four steps, in order." and the four step titles | `STEPS` in `facts.js` |
| 6 `visit` | "Come see it for yourself." and the button | Written in `BuildStory.jsx` |

A heading whose words rise is written `<Rise text="…" />`; every other part that arrives in turn is wrapped in `<In i={n}>`, where `n` is its step (70 ms each). After adding or removing a part, renumber the steps after it so they stay in order.

Keep each panel short: they stand over the animation, and on phones over its top half. After a change, rebuild and look at 1440 by 900 and 390 by 844 (see "Checking" below).

The page's only `<h1>` is the hero's headline. The panels use `<h2>`.

## Changing the timing

All timing is in `public/rabino-scroll/manifest.json`, separately for `desktop` and `mobile`. Rebuild after a change: the build reads the file into the page.

| Field | Meaning |
|---|---|
| `path`, `indexPad` | Where the frames are. `{index}` becomes the frame number, padded to `indexPad` digits |
| `frameCount`, `width`, `height` | The frames: how many, and their size. The render reads them from here. `fps` is the rate the old video was cut at, kept for reference |
| `scrub.start`, `scrub.end` | The frames the scroll runs through, from the top of the pin to its end: now every frame, `0` to `frameCount − 1` |
| `pinLength` | How long the section stays pinned, as a share of its height. `"800%"` is 8 screen heights. Longer is slower |
| `posters.end` | The still picture. `posters.plan` is kept for reference and not used |
| `chapters[]` | One per panel, in order: `id` (which panel), `range` (where it shows, as scroll progress from 0 to 1), `position` (where it stands) |

Positions: on desktop `top-left`, `top-right`, `bottom-left`, `bottom-right` or `bottom-center`; on phones `top` or `bottom`. A chapter's `range` is in scroll progress, not frames: progress `p` shows frame `p × 419` on desktop (`p × 239` on phones). On desktop, `0.531` is frame 222.

When the story stopped playing by itself (it used to play frames 0 to 48 on arrival and scroll from 48), the pin grew by the same share (600% to 680% on desktop, 500% to 570% on phones) and every range was recalculated, so each panel still shows over the same frames and scrolls for the same distance as before.

Leave a small gap between one chapter's end and the next one's start, as now, so two panels never show at once. The `beat` fields are notes for people and do nothing.

## Changes made while building it

The brief placed every panel; at 1440 by 900 these needed a hand:

- **Panel 5 (four steps)** lists the steps two by two, so it stays short and clear of the left wing of the building as the camera circles.
- **Panel 4 (communities)** stood a little lower than the other top panels, below the "3D animation" label, until that label came off on 12 December 2026; it now stands at the same height. At its start it reaches over the right end of the building as the camera turns; the haze behind its words keeps them readable there.
- **Panel 6** puts its heading and button side by side (from 600 pixels wide), so it fits over the parking area without reaching the building.
- **"Scroll to explore"** moves to the right on desktop screens narrower than 1200 pixels, where the middle would run into the first panel. On phones it stands a little higher, clear of the label.
- On phones, the bottom panel stands above the action bar.

## The frames

The frames are rendered, not filmed: a 3D model of the office building, built from its plans, is photographed frame by frame in Chrome. Until 11 December 2026 they were cut from a video render that did not follow the building's plans.

### What comes from where

| Part | Source |
|---|---|
| Walls, columns and the ground floor's storefront glass, floor by floor | The as-built plans, one PDF per floor (GROUND FLOOR, SECOND FLOOR, THIRD FLOOR): the solid black shapes are the walls and columns, the light-blue ones the glass. `extract-walls.py` takes them out into `walls.json`, in metres. The building is 36 by 12 metres, grid 1 to 9 by grid 10 to 13; the upper floors' balconies run 2 metres past the front |
| Storey heights, the bands, pilasters and louvers, the railings, the LED screen, the sign and the roof canopy | Measured from photographs of the front (the owner's of 11 December 2026 and the hero's). The plans show the walls only. The front is symmetric about the LED screen and the sign |
| The sign | The house logo, "RABINO" and "HOME BUILDERS CORPORATION", as on the building. The words are painted on the sign's white panel (`signTexture()`); the logo is a cut-out of its own in front of the dark box (`signLogo()`), as large as the box, with the leaf rising above its top edge as on the building, so it reads at the size of a frame. Its parts (roofs, window, leaf) are drawn from `_build/logo-outline.json` and placed by their own bounds |
| The walls' cladding | The panels on the real facade: upright panels about 0.6 by 0.85 metres with fine joints, each a shade lighter or darker than the next. It is drawn by the walls' material in the shader (`cladding()` in `scene.js`), from panel coordinates each wall carries (`panels()`), so it costs no texture files. It fades in with the real colours in chapter 4; the white model has none. The sign's sides, the LED screen's frame and the speakers stay plain |
| Stairs | One in each stairwell the plans show, drawn simply: their steps are not counted from the plan |
| Parking, road and planters | Simplified from the photograph. The parking is shown empty: the cars in the photograph are left out on purpose |

The PDFs stay on the working computer and out of the repository: their title block names people and gives their licence numbers. `walls.json` holds shapes only.

### The story, chapter by chapter

`scene.js` counts the story in story time, one unit per chapter, so each change lands under the panel it belongs to. The render maps each frame's scroll progress to story time through the chapter ranges in `manifest.json`.

| Chapter | What happens |
|---|---|
| 1 `intro` | A blank sheet, seen from above. The ground floor's plan draws itself: the outer walls first, round from the back left corner, then the inner walls from left to right |
| 2 `since2014` | The sheet becomes the ground, and the ground floor's walls rise out of the plan, the left end first, as a white model |
| 3 `numbers` | The second floor's slab sweeps across, its plan draws on it and its walls rise; then the third floor; then the roof |
| 4 `communities` | The front arrives (bands, pilasters, louvers, railings, the LED screen, the sign, the canopy) and the white model takes its real colours and its cladding. The parking, road and planters fade in |
| 5 `steps` | The camera circles to the other side |
| 6 `visit` | The camera comes round to the front, low, as in the photograph |

Everything that moves is timed in `pose()` in `scene.js`; the camera is a list of keys (`CAMERA`), separately for desktop and phones, placed so the building stays clear of each chapter's panel and the big moves happen between one panel going and the next arriving.

### Rendering the frames again

Needs Chrome, and the project's packages (`npm install`: `three` and `playwright-core` are among the dev dependencies). From the project folder:

```
node _build/building/render.mjs                           every frame, desktop and phone, into public/rabino-scroll/
node _build/building/render.mjs desktop                   only the desktop frames
node _build/building/render.mjs desktop 0,120,419 out     only these frames, as PNG, into the folder out/
node _build/building/render.mjs desktop sheet sheet.png   a contact sheet of the whole story, with each panel's place marked
```

A full render takes under a minute on this computer's graphics card (about 30 seconds for desktop, 11 for phones). It writes over the frames in place, warns about any frame over 60 KB on desktop or 40 KB on phones, and reads the frame counts, sizes and chapter ranges from `manifest.json`. After a change to the story or the camera, look at a contact sheet of each shape first; it is quicker than a full render.

After rendering:

1. Copy the last frame of each folder to `poster-desktop-end.webp` and `poster-mobile-end.webp` (the still version), and a frame of the drawn plan to the `poster-*-plan.webp` files (now desktop frame 51 and phone frame 31).
2. If the final view changed, update `BUILDING` in `_build/qa/story.mjs`: where the building stands in the last frame, so the check can tell whether the last panel covers it.
3. Rebuild, run the checks below, and look at every chapter at 1440 by 900 and 390 by 844.

If the plans change, run `extract-walls.py` on the new PDFs (the command is at the top of the script; it needs PyMuPDF in a virtual environment of its own), then render again.

About `client-photos/video/Rabino Building - hero loop 16x9.mp4`, kept on the working computer only: it is a 16-second render at 1920 by 1080, like the old frames not drawn from the plans. It is not used. Until 10 December 2026 it sat in `public/assets/vid/`, so it was published with the site (4.4 MB) although no page linked it; it was moved out then.

## Checking

With `npm run preview` running, from `_qa-shots/`:

```
node ../_build/qa/story.mjs                     the six test sizes, the hero, every chapter, and the still versions
node ../_build/qa/story.mjs 1440x900 390x844    only these sizes
node ../_build/qa/perf.mjs after 3              Home as a phone on a slow connection: LCP, CLS, long tasks, bytes
```

`story.mjs` saves a picture of the hero and of every chapter at every size in `out/story/`, and prints for each: the frames loaded before scrolling (must be 0), the frame shown against the frame the scroll asks for, which panel shows, links that can take focus inside hidden panels (must be 0), the lowest contrast of the panel's words against what is painted behind them, and how far the last panel reaches into the building. Then it turns a tablet, tries reduced motion, `?nomotion`, Save-Data and no JavaScript, tabs past the hero, follows the hero's "From plan to building" link and the three ↓ links. See [testing.md](testing.md) for the results.
