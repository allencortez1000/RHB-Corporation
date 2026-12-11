# The building story on Home

Right after the Home hero (the front of the office building, see [pages.md](pages.md)), an animation of the same building plays as the visitor scrolls. The floor plan, walls only, draws itself, the walls rise floor by floor as a white model, the real materials appear, and the camera ends on the front of the building. Scrolling down builds it; scrolling up takes it apart again. Six panels, one per stage of the story, say a little about the company on the way.

History, all on 9 December 2026:

- It replaced the photograph hero (`Hero.jsx`) at the top of Home. Backup: `_backups/2026-12-09_bago-buildstory/`.
- Its panels lost their green cards: the words now stand on the animation in Plus Jakarta Sans, larger, and arrive one part after another.
- The front of the office building came back as the hero (`Facade.jsx`), with the story after it. The story no longer plays by itself on arrival, and the plan lost its lettering and details. Backup of the frames and files before this: `_backups/2026-12-09_bago-facade-hero/`.

## Where things are

| File | Holds |
|---|---|
| `public/rabino-scroll/manifest.json` | The timing: frame counts, the scrub range, the pin length, and the six chapters with their scroll ranges and panel positions |
| `public/rabino-scroll/desktop/0000.webp` … `0419.webp` | 420 frames, 1600 by 900. About 14 MB in all |
| `public/rabino-scroll/mobile/0000.webp` … `0239.webp` | 240 frames, 720 by 1280, framed for phones. About 5 MB |
| `public/rabino-scroll/poster-*.webp` | The plan and the last view, in both shapes. The last view is the still version (see below) |
| `src/components/BuildStory.jsx` | The section, and the words of the six panels |
| `src/lib/story.js` | The engine: loading the frames, drawing them, the pin and the scrub, switching the panels. The loader itself is `src/lib/frames.js`, shared with the house model walkthrough |
| `public/assets/css/site.css` | The part headed "Home: the building story" |
| `src/data/facts.js` | `NUMBERS`, `PROJECTS` and `STEPS`, which the panels share with the rest of Home |
| `_build/clean-plan-frames.mjs` | Takes the plan's lettering and details out of the frames (see "The plan, walls only") |

Everything in `public/rabino-scroll/` is copied into the website as it is. The brief the story was built from is in `rabino-scroll/PROMPT.md` in the project root, outside `public/`, so it is not published.

## How it behaves

1. **Before the visitor scrolls.** The section sits under the hero, the full height of the screen under the header, in the frames' own background colour (`#E4E4DF`), with its first panel on it as ordinary text. No frame downloads while the visitor stays on the hero, so the hero's picture has the network to itself.
2. **The frames** download once the page has loaded, the visitor has started to scroll (wheel, touch, a key, or the page opened part-way down) and the story is within a screen of view: first the frame wanted now and the first 24 (the walls starting to draw), then every frame coarse to fine: every 8th, then every 4th, every 2nd, then the rest, six at a time. Until a frame has arrived, the nearest one that has is shown.
3. **The scroll.** The section stays pinned under the header for 6.8 screen heights on desktop and 5.7 on phones (`pinLength`). Scroll progress from 0 to 1 runs every frame, from the empty plan to the front view, smoothed over half a second. While it is pinned the header stays in view, even when scrolling down. When the pin ends, the page carries on into the ticker.
4. **The panels.** Each switches on when the scroll enters its chapter's range and off when it leaves; the first is on from the start and the last stays until the pin ends. Switching on plays an entrance at its own pace, however fast the visitor scrolls: the heading's words rise one by one out of a mask, then each part below slides up and comes into focus, 70 ms apart; the dividers between the subdivisions draw themselves from the left. Switching off takes 0.3 s. The three numbers count up from 0 each time their panel switches on. A panel that is off cannot be reached with Tab.
5. **The look of the panels.** No card: dark green words in Plus Jakarta Sans straight on the animation. Behind them is only a haze of the background colour, blurred so it has no edge, which shows only where the words cross the building. Every piece of text measures at least WCAG AA against what is painted behind it, at every size tested ([testing.md](testing.md)).
6. **"Scroll to explore"** shows at the bottom until the visitor has scrolled 2% of the way. On desktop, six dots on the right show the current chapter.
7. **Phone or desktop.** The phone frames are used when the screen is narrower than 768 pixels or taller than it is wide by more than 5 to 4. Turning a tablet switches the frames and keeps the visitor at the same point of the story. The same rule is written in `story.js` (`DESKTOP_QUERY`) and in the stylesheet: change both together.
8. **The label.** "3D animation" in a white label, like every other picture on the site.

### The still version

With reduced motion, `?nomotion`, Save-Data (the browser's data saver), or JavaScript off, there is no pin and no scrub. The section shows the last view of the building (`poster-desktop-end.webp`, or the phone one) as a picture, with the first panel only. The other five panels repeat sections further down the page, so nothing is lost. No frames are downloaded.

### Links in the panels

| Panel | Link | Goes to |
|---|---|---|
| 2 | Our story ↓ | The "In business since 2014." band on Home (`#story`) |
| 4 | Each subdivision | Its page |
| 4 | Explore communities ↓ | "Our communities." on Home (`#communities`) |
| 6 | Book a site visit ↓ | The form in the footer of Home (`#book`) |

The ↓ links glide down the page (or jump, under reduced motion) and move the keyboard focus to the section they reach. The hero's "From plan to building ↓" (desktop) lands on the story where it pins, right under the header (`#build`).

## Changing the words

The panels are in `src/components/BuildStory.jsx`, in `content`, one entry per chapter id. Most of the words come from the facts the rest of Home already shows, so they change together:

| Panel | Words | Come from |
|---|---|---|
| 1 `intro` | "From plan to building", "Every building starts as a plan." | Written in `BuildStory.jsx` |
| 2 `since2014` | "Since 2014", "Built on solid ground.", one sentence | Written in `BuildStory.jsx`. The sentence repeats the start of the About band on Home |
| 3 `numbers` | 2014, 2020, 158 and their labels | `NUMBERS` in `facts.js`, shared with the facts band on Home |
| 4 `communities` | The subdivisions, their place, and their status, shortened to "RFO" or "Under development" (five fitted at 1280 by 720 and at 360 by 740 with the lot sizes it showed before; not measured again with the status words) | `PROJECTS` in `facts.js`; the short status words are written in `BuildStory.jsx` |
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
| `frameCount`, `width`, `height` | The frames: how many, and their size. `fps` is the rate they were cut at, for reference |
| `scrub.start`, `scrub.end` | The frames the scroll runs through, from the top of the pin to its end: now every frame, `0` to `frameCount − 1` |
| `pinLength` | How long the section stays pinned, as a share of its height. `"680%"` is 6.8 screen heights. Longer is slower |
| `posters.end` | The still picture. `posters.plan` is kept for reference and not used |
| `chapters[]` | One per panel, in order: `id` (which panel), `range` (where it shows, as scroll progress from 0 to 1), `position` (where it stands) |

Positions: on desktop `top-left`, `top-right`, `bottom-left`, `bottom-right` or `bottom-center`; on phones `top` or `bottom`. A chapter's `range` is in scroll progress, not frames: progress `p` shows frame `p × 419` on desktop (`p × 239` on phones). On desktop, `0.531` is frame 222.

When the story stopped playing by itself (it used to play frames 0 to 48 on arrival and scroll from 48), the pin grew by the same share (600% to 680% on desktop, 500% to 570% on phones) and every range was recalculated, so each panel still shows over the same frames and scrolls for the same distance as before.

Leave a small gap between one chapter's end and the next one's start, as now, so two panels never show at once. The `beat` fields are notes for people and do nothing.

## Changes made while building it

The brief placed every panel; at 1440 by 900 these needed a hand:

- **Panel 5 (four steps)** lists the steps two by two, so it stays short and clear of the left wing of the building as the camera circles.
- **Panel 4 (communities)** stands a little lower than the other top panels, below the "3D animation" label. It covers part of the right wing's upper floors while they are still white; the haze behind its words keeps them readable there.
- **Panel 6** puts its heading and button side by side (from 600 pixels wide), so it fits over the parking area without reaching the building.
- **"Scroll to explore"** moves to the right on desktop screens narrower than 1200 pixels, where the middle would run into the first panel. On phones it stands a little higher, clear of the label.
- On phones, the bottom panel stands above the action bar.

## The plan, walls only

The render draws the plan with room names, dimensions, furniture, stairs, door arcs, windows and parking lines. The site shows only the walls: `_build/clean-plan-frames.mjs` took the rest out of desktop frames 0 to 97, phone frames 0 to 62 and both plan posters. The frames after those are as rendered.

It works on the frames as pictures. The walls are the only marks that are both near-black and at least 3 pixels thick; everything else is thin (1 to 2 pixels) or grey, and is replaced by the background around it, along with the light halo the render draws round each line. While the plan lies flat (desktop to frame 88, phones to 55) it is cleaned fully. Once the walls start rising in 3D, the cleaning fades out over nine frames on desktop and seven on phones, so the floor's outlines come back gradually as the building forms instead of appearing at once.

Run it again only on untouched frames (a new render, or the backup in `_backups/2026-12-09_bago-facade-hero/rabino-scroll/`), with the commands at the top of the script. If a new render's plan lies flat for longer or shorter, change the two frame numbers (`flatUntil`, `blendUntil`): the last flat frame, and the frame by which the 3D has taken over.

The faint stepped rings in the background around the plan are in the render's own compression, in every frame, before and after cleaning.

## Putting in frames from a new video

The frames are still pictures cut from a video. To use a new render:

1. Render two versions of the same animation: 16 by 9 for desktop and 9 by 16 for phones, framed so the building fits a phone screen. The background should stay one flat colour. Ideally render the plan with walls only, and skip step 3.
2. Cut each into WebP frames at 15 per second with [ffmpeg](https://ffmpeg.org/) (not installed on this computer as of December 2026; on Windows: `winget install Gyan.FFmpeg`). First empty the two folders, because the number of frames may change:

   ```
   ffmpeg -i building-16x9.mp4 -vf "fps=15,scale=1600:900:flags=lanczos" -c:v libwebp -quality 80 -start_number 0 public/rabino-scroll/desktop/%04d.webp
   ffmpeg -i building-9x16.mp4 -vf "fps=15,scale=720:1280:flags=lanczos" -c:v libwebp -quality 78 -start_number 0 public/rabino-scroll/mobile/%04d.webp
   ```

   Keep each frame well under 60 KB on desktop and 40 KB on phones, or scrolling stutters on a slow connection: lower `-quality` if needed.
3. If the plan has lettering and details, clean them out as in "The plan, walls only" (keep a copy of the untouched frames first).
4. Make the still pictures: copy the last frame of each folder to `poster-desktop-end.webp` and `poster-mobile-end.webp`.
5. In `manifest.json`, set `frameCount` for each (the number of files), `width` and `height` if they changed, `scrub.end` (`frameCount` − 1), `backgroundColor` if it changed, and each chapter's `range` to match the new story beats.
6. If the final view changed, update `BUILDING` in `_build/qa/story.mjs`: where the building stands in the last frame, so the check can tell whether the last panel covers it.
7. Rebuild, run the checks below, and look at every chapter at 1440 by 900 and 390 by 844.

About `client-photos/video/Rabino Building - hero loop 16x9.mp4`, kept on the working computer only: it is a different, shorter render of the same building, 16 seconds at 1920 by 1080. It builds the building at a three-quarter angle, turns a little, and takes it apart again so it can loop. It never reaches the front view and has no phone version, so the story does not use it. Until 10 December 2026 it sat in `public/assets/vid/`, so it was published with the site (4.4 MB) although no page linked it; it was moved out then. To scroll it instead, cut only its first half (about 0 to 13 seconds, before it starts to come apart), and make a phone version some other way.

## Checking

With `npm run preview` running, from `_qa-shots/`:

```
node ../_build/qa/story.mjs                     the six test sizes, the hero, every chapter, and the still versions
node ../_build/qa/story.mjs 1440x900 390x844    only these sizes
node ../_build/qa/perf.mjs after 3              Home as a phone on a slow connection: LCP, CLS, long tasks, bytes
```

`story.mjs` saves a picture of the hero and of every chapter at every size in `out/story/`, and prints for each: the frames loaded before scrolling (must be 0), the frame shown against the frame the scroll asks for, which panel shows, links that can take focus inside hidden panels (must be 0), the lowest contrast of the panel's words against what is painted behind them, and how far the last panel reaches into the building. Then it turns a tablet, tries reduced motion, `?nomotion`, Save-Data and no JavaScript, tabs past the hero, follows the hero's "From plan to building" link and the three ↓ links. See [testing.md](testing.md) for the results.
