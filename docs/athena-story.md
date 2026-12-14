# The Athena story, from plan to house

On the Athena's page, a scroll story comes right after the heading. As the visitor scrolls, the house builds from its floor plan to the finished house. It is made like the Karla's ([karla-story.md](karla-story.md)): the same engine, the same look, the same way of rendering, and the same dusk in the last chapter. This file covers only what is different.

The Athena is the first story with a third level, the roof deck. Its walls rise as the "outside" chapter begins. It was added on 14 December 2026 at the owner's request ("Kay athena naman"), with the developer's render as the model for the finishes.

## Where things are

| File | Holds |
|---|---|
| `public/athena-scroll/manifest.json` | The timing: 240 frames on desktop (pin 600%), 160 on phones (pin 500%), and the six chapters with their scroll ranges and panel positions |
| `public/athena-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900. About 8.8 MB in all, none over 108 KB |
| `public/athena-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280. About 3.4 MB in all, none over 59 KB |
| `public/athena-scroll/poster-*-end.webp` | The last frame of each, for the still version |
| `src/components/ModelStory.jsx` | The words of the six panels, under `athena` in `STORIES`. They show because the Athena has `story: true` in `src/data/models.js` |
| `_build/athena/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` is the page it runs in, and `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The ground floor plan from above, whole from the first frame, with the stairs drawn in. Dimensions: 8.00 m across (1.075, 2.475, 3.375, 1.075) and 13.43 m deep (1.15, 5.40, 3.80, 3.08) | "The Athena, from its plan." Two storeys and a roof deck, 162 sqm, on a lot 8 by 13.4 metres |
| `rooms` | The floors fill room by room, each with its name and size: living and dining, kitchen, common CR, garage, carport | "Two floors and a roof deck." The rooms on every level, and how the sizes were measured |
| `ground` | The ground floor walls rise with the doors, the stairs and the furniture. Labels appear over the living and dining area, the kitchen and the common CR | Living and dining 3.6 × 5.5 m, kitchen 2.3 × 4.3 m, common CR 2.3 × 1.9 m |
| `upstairs` | The second floor slab drops on and its walls rise, with the beds. Labels appear over the master's bedroom, bedrooms 1 and 2, and the common CR | Master's bedroom 3.6 × 4.0 m, bedroom 1 2.3 × 3.9 m, bedroom 2 3.6 × 2.1 m, common CR 1.8 × 1.6 m |
| `outside` | The roof deck drops on, with the white frame round the master's balcony, and its walls rise with the second flight of stairs. Then come the real finishes, the wood fins, the roof over the stairs, the pergola, the glass railing, the gates, the fence, the street and the trees. Labels appear over the garage, the carport and the roof deck | Garage 3.6 × 3.8 m, carport 3.6 × 3.1 m, roof deck 3.6 × 9.3 m |
| `visit` | The house from the street at dusk: the downlights wash the stairs' wood and the fins, the curtains glow, the pergola is lit, the lamps on the gate walls are on, and the street shines | "162 sqm, ready to see." and "Ask about Athena" |

## What comes from where

### The plan

The plan is the architect's sheet A2, `ATHENA MODEL HOUSE FLOORPLAN.pdf`. It is kept in `client-photos/model-houses/floor-plans/` and is not published.

- Across, grid A to E: 1.075, 2.475, 3.375 and 1.075 m. From the back to the gate, grid 1 to 5: 1.152, 5.4, 3.8 and 3.078 m.
- The house stands between grid B and grid D, with about 0.9 m of garden either side. Its walls sit a little off the grid lines, as drawn, so the sizes are measured between the walls' centres, not between grid lines.
- The walls, openings, stairs and furniture are traced by hand into `WALLS`, `DOORS` and the rest of `scene.js`. `lv: 2` is the roof deck.

### The stairs

- A U at the front left: nine steps towards the street, a landing against the front wall, then seven back. There are 18 rises of about 167 mm.
- The same stairs go on from the second floor to the roof deck, inside a housing with a door (D5) at its back.

### Where the plan leaves things open

- The plan draws no main door. The house is entered through the glass doors (D1) between the garage and the living area, as drawn.
- The roof deck's size in the panel is its open strip beside the stairs' housing, grid C to D, 3.6 × 9.3 m. There is more deck behind the housing.

### The front

- The slanting lines on the second floor plan before the master's balcony are the render's wood fins: six boards, turned, in a white frame.
- The frame is a deep band over the garage's front, a side on grid D, a post on the stairs, and a top that carries the roof deck's planter and glass railing.
- On grid B, a blade wall runs from the ground to the top, past the stairs' front.

### The roofs

- The roof plan roofs only the stairs' housing and the roof deck beside it. That roof is a white box under a thin charcoal edge and charcoal sheets, sloping to the front.
- Over the front of the roof deck stands a pergola: black posts and beams, with a wood ceiling under a thin roof.

### The look, from the developer's render

- White walls and black window frames.
- White curtains behind the glass (`TEX.blinds`), which glow at dusk.
- Light fluted oak (`TEX.fluted`) wherever the wood shows: the stairs' front at the ground floor, the housing's side, the fins and the band on the car gate (`band` in `WALLS`).
- Grey planters full of greenery under the stairs' windows and along the roof deck's front.
- A dark grey saloon in the carport, nose to the gate. Its headlights come on at dusk.
- At dusk the lawns and trees are a dark, greyish green, and the sky is blue over rose. The rooms glow warm.

The fluted oak, the large grey tiles, the sidewalk's pavers, the car and the darker greens were added on 14 December 2026, when the owner asked for more realism, texture and colour ("make it more realistic add texture and color").

### The fence

- Large-format grey tiles, 0.6 by 1.2 m (`TEX.slab`). A light grey wall stands beside the main gate, with a lamp and a light along its foot.
- A main gate of black slats.
- The carport's gate of black bars, with a band of wood across.
- A darker grey tiled wall with a lamp at the right, and grey walls round the rest of the lot.
- Grey concrete pavers on the sidewalk (`TEX.walk`), before a dark road.

### The sizes

The sizes are measured on the plan, wall centre to wall centre, and rounded to 10 cm. They are written in two places: in the frames (`ROOMS`, `ROOMS2` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`). To change one, change both and render again.

## Rendering the frames again

The commands are the same as for the Karla, with `athena` in the path:

```
node _build/athena/render.mjs                            every frame, desktop and phone, into public/athena-scroll/
node _build/athena/render.mjs desktop 0,120,239 out      only these frames, as PNG, into the folder out/
node _build/athena/render.mjs desktop sheet sheet.png    a contact sheet of the whole story
```

Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and at 390 by 844.

## The floor plan section

As on the other models with a story, the page has no floor plan section further down. Its "Floor plan" line in "What it includes." leads to the story.
