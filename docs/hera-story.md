# The Hera story, from plan to house

On the Hera's page, a scroll story comes right after the heading. As the visitor scrolls, the house builds from its floor plan to the finished house. It is made like the Athena's ([athena-story.md](athena-story.md)): the same engine, the same look, the same way of rendering, and the same dusk in the last chapter. This file covers only what is different.

The Hera has two storeys and a roof deck, like the Athena. It is the first story with curved walls and an arch. It was added on 16 December 2026 at the owner's request ("sa hera model house naman"). The developer's render was the model for the finishes.

## Where things are

| File | Holds |
|---|---|
| `public/hera-scroll/manifest.json` | The timing: 240 frames on desktop (pin 600%), 160 on phones (pin 500%), and the six chapters with their scroll ranges and panel positions |
| `public/hera-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900 |
| `public/hera-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280 |
| `public/hera-scroll/poster-*-end.webp` | The last frame of each, for the still version |
| `src/components/ModelStory.jsx` | The words of the six panels, under `hera` in `STORIES`. They show because the Hera has `story: true` in `src/data/models.js` |
| `_build/hera/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` is the page it runs in, and `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The ground floor plan from above, whole from the first frame, with the stairs drawn in. Dimensions: 8.00 m across (3.475, 3.35, 1.175) and 15.00 m deep (1.15, 3.125, 4.975, 2.90, 2.85) | "The Hera, from its plan." Two storeys and a roof deck, 206 sqm, on a lot 8 by 15 metres |
| `rooms` | The floors fill room by room, each with its name and size: living area, dining area, kitchen, bedroom 1, T&B, powder room, garage | "Four bedrooms on two floors." The rooms on every level, and how the sizes were measured |
| `ground` | The ground floor walls rise with the doors, the stairs and the furniture. Labels appear over the living area, the dining area, the kitchen and bedroom 1 | Living area 4.8 × 2.9 m, dining area 4.7 × 4.2 m, kitchen 3.4 × 2.1 m, bedroom 1 3.4 × 3.1 m |
| `upstairs` | The second floor slab drops on and its walls rise, with the beds. Labels appear over the master's bedroom, bedrooms 2 and 3, and the common T&B | Master's bedroom 5.6 × 2.9 m, bedroom 2 3.5 × 3.1 m, bedroom 3 3.4 × 3.1 m, T&B 2.4 × 2.6 m |
| `outside` | The roof deck drops on and its walls rise with the second flight of stairs. Then come the real finishes and the white block with its arch, the grey planter and pier, and the curved terrace. After them come the grey frame and the roof, the gates and the fence, the street, the car and the trees. Labels appear over the garage, the balcony and the roof deck | Garage 3.2 × 5.8 m, balcony 0.85 m deep, roof deck 6.8 × 11.0 m |
| `visit` | The house from across the street at dusk, at eye level, looking a little up, as in the developer's render. The neighbours' houses stand on either side. The downlights light the porch, the arch and the roof deck; the curtains glow; the lamps on the piers are on, with a soft glow round them | "206 sqm, ready to see." and "Ask about Hera" |

## What comes from where

### The plan

The plan is the architect's sheet A2, `HERA MODEL HOUSE FLOORPLAN.pdf`. It is kept in `client-photos/model-houses/floor-plans/` and is not published.

- Across, grid A to D: 3.475, 3.35 and 1.175 m. From the back to the gate, grid 1 to 6: 1.15, 3.125, 4.975, 2.9 and 2.85 m.
- The house stands on the left boundary (grid A) and runs to grid C. That leaves a side yard of 1.175 m on the right.
- The garage runs from the living area's wall to the right boundary, and from grid 4 to the gate.
- The walls, openings, stairs and furniture are traced by hand into `WALLS`, `DOORS` and the rest of `scene.js`. `lv: 2` is the roof deck.

### The stairs

- A U beside the dining area. Eight steps go up towards the back on the left, then a landing across the back, then eight more come forward on the right. There are 18 rises of about 167 mm.
- The powder room is under the second flight, as drawn. On the ground floor the first flight and the landing are solid, and the second flight is a slab under each tread.
- The same stairs go on from the second floor to the roof deck, inside a housing under the roof.

### Where the plan leaves things open

- The plan draws no main door. The house is entered through the sliding doors (D1) from the porch. There is a back door (D3) as well.
- The plan's balcony runs before the master's bedroom. In the render it sits behind a white block with an arch. The model follows the render, so the balcony is the arch's depth, 0.85 m, as the plan gives it.
- The render's slim arched windows are the plan's two W2 windows, on the side of the master's curved corner.
- The render's tall grey frame stands round the stairs' window W3 on grid 4. It carries the front of the roof that the roof plan draws, 4.4 by 6.1 m, over the stairs' housing and part of the roof deck.
- The roof deck's size in the panel is grid A to grid C by grid 2 to grid 5, 6.8 × 11.0 m. The stairs' housing stands on it.
- The plan draws no window for bedrooms 2 and 3 at the back. The model gives each one a window there.

### The look, from the developer's render

- White textured walls and black window frames.
- White curtains behind the glass (`TEX.blinds`), which glow at dusk.
- Over the balcony, a white block two storeys high with its top corner rounded. An arch lined in terracotta brick goes through it (`TEX.brick`). A grey planter of greenery runs before it, and a grey pier stands at its side (`TEX.stucco`).
- The master's corner is curved and clad in brick (`band` and `arc` in `WALLS`). A white curved parapet stands before it, round a small terrace with a little tree.
- Brick above and below the stairs' tall window, inside the grey frame, and over the garage's window.
- A dark grey saloon in the garage, nose to the gate. Its headlights come on at dusk.

### The last chapter, made realistic

The owner asked for the last frame to look real ("gusto ko realistic talaga"). It differs from the Athena's in these ways:

- The camera ends on the far side of the street, at 1.6 m, level, so the house's uprights stay upright.
- Instead of rows of trees, plain neighbours' houses stand on either side and across the back. They are a little darker than the Hera, each behind its own white wall, with a light on in a window or two. A few big trees stand round them.
- The lights glow (bloom): the composite blurs the brightest light at a quarter and an eighth of the frame's size and lays it over the picture. A slight vignette darkens the corners under the sky.
- The white plaster is a fine, even render, and the grey is a lighter, warm stone with a fine grain.

### The fence

- White piers and walls.
- The gate before the porch: two leaves of black slats, with a band of fluted oak across, under a white lintel.
- A white pier with a grey recess, a dark plaque with the house's number, 28, as in the render, and a planter at its foot with a light along its lip.
- The garage's gate: two leaves like the first gate's.
- Lamps on the piers and on the white block, a lamp under the brick by the garage, and garden lights along the side wall.

### The sizes

The sizes are measured on the plan, wall centre to wall centre, and rounded to 10 cm. They are written in two places: in the frames (`ROOMS` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`). To change one, change both and render again.

## Rendering the frames again

The commands are the same as for the Athena, with `hera` in the path:

```
node _build/hera/render.mjs                            every frame, desktop and phone, into public/hera-scroll/
node _build/hera/render.mjs desktop 0,120,239 out      only these frames, as PNG, into the folder out/
node _build/hera/render.mjs desktop sheet sheet.png    a contact sheet of the whole story
```

Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and at 390 by 844.

## The floor plan section

As on the other models with a story, the page has no floor plan section further down. Its "Floor plan" line in "What it includes." leads to the story.
