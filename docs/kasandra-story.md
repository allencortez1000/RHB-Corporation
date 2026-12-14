# The Kasandra story, from plan to house

On the Kasandra's page, right after its heading, the house is drawn from its floor plan to the finished house as the visitor scrolls. It is made exactly like the Joyce's ([joyce-story.md](joyce-story.md)), which is made like the Melvin's ([melvin-story.md](melvin-story.md)): the same engine, the same look, the same way of rendering, and the same dusk in the last chapter. This file gives only what differs. Added on 14 December 2026 at the owner's request ("now for kasandra, realistic too, done very well"), with the developer's render as the model for the finishes.

## Where things are

| File | Holds |
|---|---|
| `public/kasandra-scroll/manifest.json` | The timing: 240 frames on desktop (pin 600%), 160 on phones (pin 500%), and the six chapters with their scroll ranges and panel positions |
| `public/kasandra-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900. About 10.5 MB in all, none over 140 KB (the busiest frames, all leaves, are stepped down to quality 0.44) |
| `public/kasandra-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280. About 3.7 MB, none over 59 KB |
| `public/kasandra-scroll/poster-*-end.webp` | The last frame of each, for the still version |
| `src/components/ModelStory.jsx` | The words of the six panels, under `kasandra` in `STORIES`. Shown because the Kasandra has `story: true` in `src/data/models.js` |
| `_build/kasandra/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` the page it runs in, `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The ground floor plan seen from above, whole from the first frame, with its dimensions: 6.00 m across (2.80, 3.20) and 8.90 m deep (4.50, 3.00, 1.40), and the stairs drawn in | "The Kasandra, from its plan." Two storeys, 85 sqm, a plan 6 by 8.9 metres |
| `rooms` | The floors fill room by room, each with its name and size: kitchen, dining room, living room, T&B, carpark, garden area | "Two floors, room by room." The rooms of both floors, and how the sizes were measured |
| `ground` | The ground floor walls rise with the doors, the stairs (a winder in the back corner, then a straight run along the back wall) and the furniture. Labels over the living room, the dining room, the kitchen and the T&B | Living room 3.2 × 3.0 m, dining room 3.2 × 3.3 m, kitchen 2.8 × 3.3 m, T&B 2.1 × 1.2 m |
| `upstairs` | The second floor slab drops on and the upper walls rise, with the beds. Labels over the master's bedroom, bedroom 1 and the upper T&B | Master's bedroom 3.2 × 3.3 m, bedroom 1 2.8 × 4.1 m, T&B 2.0 × 1.6 m |
| `outside` | The real finishes come in, the two roofs drop on, the long balcony's railing, the gate, the posts and the fence, the street and the trees. Labels over the carpark, the balcony and the garden area | Carpark 2.8 × 4.4 m, balcony 2.8 × 3.5 m, garden area 3.2 × 1.4 m |
| `visit` | The house from the street at dusk: the downlights wash the wood bands, the blinds glow, the garden lights are on, the street shines | "85 sqm, ready to see." and "Ask about Kasandra" |

## What comes from where

- **The plan**: the architect's sheet A2 (`KASANDRA FLOOR PLAN.pdf`, in `client-photos/model-houses/floor-plans/`, not published: its title block names people). Grid A to D across (2.0, 2.8 and 3.2 m), 1 to 4 from the back to the gate (4.5, 3.0 and 1.4 m). The house stands between grid B and D; the 2 metres from A to B are left open, as on the plan. The walls, openings, stairs (18 risers of about 167 mm: step 1, four winders, then twelve treads of 290 mm along the back wall) and furniture are traced by hand into `WALLS`, `DOORS` and the rest of `scene.js`.
- **What the plan leaves open**: the plan draws no column under the front corner of the balcony over the carpark (3.5 m out from bedroom 1); the model adds one on grid B at the gate line, as a builder would. The top steps of the stairs pass over the ground floor T&B, as on the plan, so its walls stop at 2.3 m under them.
- **The roofs**: from the roof plan, the main roof over the house and out over the master's balcony and part of bedroom 1's (its edge steps at x 3.9); over the rest of bedroom 1, a lower roof one step down, as in the render. Since 14 December 2026, at the owner's request (the first version, flat sheets sunk inside a deep rim, looked like a tray from above), each is a real long-span roof: pre-painted brown sheets on a low slope down to a gutter at the back, as the plan's arrow shows, with downpipes at the corners, on a thin cream fascia, so from the street the roof shows as a dark line along the top of the fascia, as in the render.
- **The green behind**: since the same day, a belt of trees round the back and the sides and six coconut palms (leaf cards drawn in `frondTex`), for the green of the render. They grow in after the "outside" panel has gone, so its words stay clear. The lawn is drawn in patches of darker and lighter grass, with blades.
- **The textures**: since the same day, again at the owner's request, every finish carries a texture as well as a colour: a fine stucco on the cream walls (kept faint, so the walls stay clean); walnut boards on the wood bands, the balcony edge and the posts; pale beige wooden blinds, lit warm from inside; herringbone pavers on the carpark and the driveway, concrete on the sidewalk; asphalt with stones and patches on the road, wet at dusk; and a warmer dusk sky, blue above and orange at the horizon.
- **The sizes**: measured on that plan, wall centre to wall centre, rounded to 10 cm. They are written twice, in the frames (`ROOMS`, `ROOMS2` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`): change both, and render again.
- **The look**, from the developer's render: cream walls; wood bands over the glass of both floors and over the living room's window (`band` in `WALLS`); wooden blinds behind every outside window; dark brown window frames; a dark brown edge round the balcony; a cream railing of horizontal bars; the carpark's double gate in cream with a row of diamonds; dark brown posts with caps; low cream walls with a dark coping and a cream railing of upright bars; garden lights low among the planting; more trees behind the house for the green of the render.
- **The main door** (D1) is in the living room's wall on the carpark, as on the plan, shut, dark walnut with a long steel pull and a black casing.

## Rendering the frames again

As for the Joyce, with `kasandra` in the path:

```
node _build/kasandra/render.mjs                            every frame, desktop and phone, into public/kasandra-scroll/
node _build/kasandra/render.mjs desktop 0,120,239 out      only these frames, as PNG, into the folder out/
node _build/kasandra/render.mjs desktop sheet sheet.png    a contact sheet of the whole story
```

A full render takes about a minute and a half. Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and 390 by 844.

## The floor plan section

As on the Melvin and the Joyce, a model with a story has no floor plan section further down; its "Floor plan" line in "What it includes." leads to the story.
