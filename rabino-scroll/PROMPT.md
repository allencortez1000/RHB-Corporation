# Task: scroll-driven "plan → building" hero for the Rabino Home website

## Context
- This is the Rabino Home Builders Corporation website. Homepage today: dark-green nav, hero with the building photo and the panel "Turning dreams into possibilities.", Amica Residences marquee, stats (360 / 361 / 21), Our communities, Meet Joyce, In business since 2014, Four steps in order, Come see it for yourself (booking form), footer.
- We have an animation of our office building: the floor plan draws itself, then the walls rise floor by floor as a white model, then the real materials appear (tan cladding, glass balconies, LED screen, RABINO sign), and the camera ends on a front view matching the real building.
- Goal: replace the current hero photo with this animation, controlled by scroll (scroll down plays it forward, scroll up plays it backward). As the user scrolls, show one short panel about our company on top of the animation for each step.

## Assets (already in the repo)
The folder `rabino-scroll/` is in the static/public assets folder and is served at `/rabino-scroll/` (for Next.js/Vite: `public/rabino-scroll/`). If you can't find it, stop and ask me.
- `desktop/0000.webp` … `0419.webp`: 1600×900 frames, 15 fps (16:9)
- `mobile/0000.webp` … `0239.webp`: 720×1280 frames, 15 fps (9:16)
- `poster-desktop-plan.webp`, `poster-desktop-end.webp`, `poster-mobile-plan.webp`, `poster-mobile-end.webp`
- `manifest.json`: frame paths and counts, the intro (autoplay) frame range, the scrub frame range, pin length, and the six chapters with their scroll ranges and panel positions. Read timing from this file; don't hardcode it.
- The frames' background color is `#E4E4DF`.

## First, inspect the repo
- Identify the framework (Next.js / React / Astro / plain HTML…), the styling setup (Tailwind, CSS modules…), and where the homepage hero lives. Build inside the existing stack and conventions.
- Reuse the existing design tokens and components: the dark-green panel, red primary button, white secondary button, fonts, radii and spacing. Don't add new colors.
- Take all panel copy, numbers and labels from the existing homepage content, components or CMS: the stats and their labels, the "In business since 2014" text, the communities, the four steps, and "Come see it for yourself". Don't make up figures. Use my draft copy below only where the site has no matching text.

## What to build
A new hero section (e.g. `BuildStory`) that replaces the current hero photo:
1. A full-viewport stage below the fixed nav (100svh minus nav height). It is pinned while the user scrolls through `pinLength` from the manifest (600% desktop, 500% mobile).
2. A `<canvas>` fills the stage and draws the current frame cover-fit and centered (like `object-fit: cover`). It is DPR-aware (cap at 2) and redraws on resize.
3. Use the mobile sequence when the viewport is portrait (aspect ratio ≤ 4/5) or narrower than 768px; otherwise use desktop. Re-check on resize and orientation change, swap the sequence, and keep the current progress.
4. Intro: on load, autoplay the `intro` frames once (the plan drawing itself, about 3 s) as soon as they're loaded. If the user scrolls during it, stop the autoplay and hand control to the scroll.
5. Scroll scrub: scroll progress 0 → 1 maps to frames `scrub.start` → `scrub.end`. Use smoothing (scrub ≈ 0.5).
6. Six overlay panels, one per chapter, using the ranges in the manifest. Each fades and slides in (opacity 0 → 1, translateY 24px → 0) over the first ~15% of its range and out over the last ~15%. The intro panel is fully visible at progress 0. The last panel stays visible until the pin ends.
7. A small "Scroll to explore ↓" hint at bottom-center that fades out once progress passes 0.02. On desktop only, a 6-dot progress rail at the right edge shows the active chapter.
8. When the pin ends, the page continues straight into the existing Amica Residences marquee and the rest of the homepage, unchanged.

## Chapters
All panels use the style of the current hero panel: dark-green card, white heading, muted-white body text, red primary CTA. Max width about 440px on desktop. On mobile, use full width minus 16px side margins with compact padding. Top positions must clear the nav.

Keep the copy short. These panels are teasers; the full sections stay further down the page. Only chapter 1 contains the page's H1, so don't duplicate it. The white "communities with prices" card in the current hero can become chapter 4's content.

| # | id | Story beat | Desktop position | Mobile position | Content |
|---|----|-----------|------------------|-----------------|---------|
| 1 | intro | floor plan on the ground | bottom-left | top | H1 "Turning dreams into possibilities.", the existing hero paragraph, and the existing CTAs: Book a site visit (primary) and View projects (secondary) |
| 2 | since2014 | ground floor rising | top-left | top | Eyebrow "Since 2014". Heading "Built on solid ground." 1–2 sentences from the "In business since 2014" section. Link "Our story ↓" to that section |
| 3 | numbers | 2nd and 3rd floors rising | bottom-right | top | The three homepage stats (360 / 361 / 21) with their exact existing labels. They count up from 0 once, when the chapter enters |
| 4 | communities | roof and real materials appearing | top-right | top | Eyebrow "Our communities". The existing communities (Amica Residences Orion, Amica Residences Bataan, and any others on the site) with their locations. Link "Explore communities ↓" |
| 5 | steps | camera circling the finished building | top-left | top | Heading "Four steps, in order." The four step titles from the existing section, numbered 1–4 |
| 6 | visit | final front view of the building | bottom-center, over the parking area | bottom | Heading "Come see it for yourself." CTA "Book a site visit" that scrolls to the existing booking form |

Links ending in "↓" smooth-scroll to the matching existing section; add ids to those sections if they're missing. At 1440×900, check that no panel covers the building's key moment (especially the final front view and the RABINO sign). If one does, nudge its position and tell me what you changed.

## Implementation notes
- Use GSAP with ScrollTrigger (install `gsap` if it's missing). Pin the stage with `pin: true`, `scrub: 0.5`, `start` at the top offset by the nav height, `end: "+=" + pinLength`, and `anticipatePin: 1`. Drive the frames and panels from `onUpdate(self.progress)`, draw with `requestAnimationFrame`, and redraw only when the frame index changes.
- Load frames without hurting page load:
  - Nothing heavy may block first paint. The stage background is `#E4E4DF` and the intro panel is plain HTML, so the LCP is the H1.
  - Load the intro frames first, then the rest in passes: every 8th frame, then every 4th, every 2nd, then all. Use `new Image()` + `img.decode()` with at most ~6 requests at once.
  - If a frame isn't loaded yet, draw the nearest loaded one.
  - Load only the sequence for the current layout. Start after the `load` event, or when the hero is in view.
- In React or Next.js: make it a client-only component. Create the GSAP setup inside `gsap.context()` in an effect and call `ctx.revert()` on unmount. Call `ScrollTrigger.refresh()` after fonts and anything else that changes layout have loaded.
- Accessibility and fallbacks:
  - With `prefers-reduced-motion: reduce` or Save-Data on: no pin, no scrub, no autoplay. Show `poster-*-end.webp` as a static hero image with only the chapter 1 panel.
  - Panel text is real HTML. The canvas gets `aria-hidden="true"`, and the section gets an accessible label such as "From plan to building: Rabino Home Builders".
  - Text on the cards meets WCAG AA contrast.
  - Links and buttons in hidden panels must not be focusable (use `inert`, or `visibility: hidden` when opacity is 0).
- No layout shift: the section reserves its full space before any frames load.

## Acceptance criteria
- Scrolling down builds the building and scrolling up un-builds it, with no visible jumps in Chrome, Safari (macOS and iOS) and Android Chrome.
- Each of the six panels appears at its story beat, and none covers the building in the final front view.
- Mobile uses the 9:16 frames and desktop uses the 16:9 frames. Rotating a tablet swaps the sequence correctly.
- The rest of the homepage is unchanged, and the booking-form links work.
- Mobile Lighthouse Performance and CLS are no worse than before. The initial page load downloads only the intro frames (under ~0.5 MB of frames).
- Test at 1920×1080, 1440×900, 1280×720, 768×1024, 390×844 and 360×740. Send me a screenshot of each chapter at 1440×900 and at 390×844.

## When you're done, tell me
- Which files you added or changed.
- How to edit the panel text and the chapter timing (`manifest.json`).
- How to swap in frames from a new video later.
