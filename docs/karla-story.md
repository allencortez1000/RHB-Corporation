# The Karla story, from plan to house

On the Karla's page, a scroll story comes right after the heading. As the visitor scrolls, the house builds from its floor plan to the finished house. It is made exactly like the Kasandra's ([kasandra-story.md](kasandra-story.md)), which is made like the Melvin's ([melvin-story.md](melvin-story.md)). The engine, the look, the rendering and the dusk in the last chapter are the same. This file covers only what is different.

It was added on 14 December 2026 at the owner's request ("sa karla model house naman"). The developer's render is the model for the finishes.

## Where things are

| File | Holds |
|---|---|
| `public/karla-scroll/manifest.json` | The timing: 240 frames on desktop (pin 600%) and 160 on phones (pin 500%), and the six chapters with their scroll ranges and panel positions |
| `public/karla-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900. About 10.2 MB in all, none over 126 KB (the busiest frames, all leaves, are stepped down to quality 0.44) |
| `public/karla-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280. About 3.8 MB, none over 59 KB |
| `public/karla-scroll/poster-*-end.webp` | The last frame of each layout, for the still version |
| `src/components/ModelStory.jsx` | The words of the six panels, under `karla` in `STORIES`. They show because the Karla has `story: true` in `src/data/models.js` |
| `_build/karla/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` is the page it runs in, and `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The ground floor plan from above, whole from the first frame, with the stairs drawn in. Dimensions: 8.00 m across (3.30, 3.10, 1.60) and 9.90 m deep (4.00, 3.80, 2.10) | "The Karla, from its plan." Two storeys, 124 sqm, on a plan 8 by 9.9 metres |
| `rooms` | The floors fill room by room, each with its name and size: kitchen, dining, living room, common CR, carpark and service area | "Three bedrooms on two floors." The rooms on both floors, and how the sizes were measured |
| `ground` | The ground floor walls rise with the doors, the stairs and the furniture. The stairs are four winders in the back-left corner, then a straight run along the back wall. Labels appear over the living room, the dining, the kitchen and the common CR | Living room 3.1 × 3.8 m, dining 3.1 × 2.7 m, kitchen 3.3 × 2.8 m, common CR 2.0 × 1.2 m |
| `upstairs` | The second floor slab drops on and the upper walls rise, with the beds. Labels appear over the master's bedroom, bedroom 1, bedroom 2 and living room 2 | Master's bedroom 3.3 × 4.9 m, bedroom 1 3.1 × 2.5 m, bedroom 2 3.3 × 2.8 m, living room 2 3.1 × 2.8 m |
| `outside` | The real finishes come in. The roof drops on, then come the glass balcony, the gates, the posts, the marble fence, the street and the trees. Labels appear over the carpark, the balcony and the service area | Carpark 3.3 × 5.9 m (with the carport), balcony 1.0 m deep, service area 1.6 × 7.8 m |
| `visit` | The house from the street at dusk: the downlights are on, the blinds glow, the light strips and lamps on the posts are lit, and the street shines | "124 sqm, ready to see." and "Ask about Karla" |

## What comes from where

- **The plan** is the architect's sheet A2, `KARLA FLOORPLAN.pdf`. It is kept in `client-photos/model-houses/floor-plans/` and is not published, because its title block names people.
  - Across, grid A to D: 3.3, 3.1 and 1.6 m. From the back to the gate, grid 1 to 4: 4.0, 3.8 and 2.1 m.
  - The house fills grid A to C. The 1.6 m from C to D is the service area, open to the sky, with a side door (D4).
  - The walls, openings, stairs and furniture are traced by hand into `WALLS`, `DOORS` and the rest of `scene.js`.
  - The stairs have 17 rises of about 176 mm: four winders, then twelve treads of 290 mm along the back wall.
  - The master's bedroom stands out over the carport, 1.1 m past the living room's front wall.
- **Where the plan leaves things open:**
  - The top three steps pass over the common CR on the ground floor, as on the plan, so the CR's walls stop at 2.2 m under them.
  - The plan's door to that CR (D3) sits in its wall on the stairs, where there is no room to reach it. The model puts the door in the CR's front wall instead, on the dining side.
  - The plan shows no window in bedroom 2, so the model has none.
- **The balcony** follows the second floor plan. It is 1 m deep and runs along the front, before bedroom 1, then down the whole side on grid C, before living room 2 (door D1, window W2) and common CR 2 (window W4). Its railing is clear glass between steel posts under a steel top rail, and its edge is a deep mocha band, as in the render.
- **The roof** follows the roof plan: long-span sheets on a low slope down to the front, as the plan's arrow shows.
  - Over the master's bedroom and bedroom 2, it runs out over the carport to grid 4.
  - Over the rest of the house and the side balcony, it stops 0.87 m past grid 3 and stands a step higher, as in the render.
  - Each part is a white box with a soffit that carries the downlights, under a thin charcoal edge and charcoal sheets.
- **The look**, from the developer's render:
  - White walls with a faint stucco.
  - Mocha panels, 0.8 m square with dark grooves, round the front and side of the master's bedroom, and as a band along the top of the second floor's other walls (`band` in `WALLS`).
  - A white surround round the master's window (`surround` in `WALLS`).
  - Dark brown window frames, and wooden blinds behind every outside window.
- **The fence**, also from the render:
  - Dark brown posts, each with a white inset, a light strip that glows at dusk, and a lamp.
  - The carport's double gate in brushed steel, with marble below and a row of diamonds above.
  - The main gate: steel bars over a dark panel, on a concrete step.
  - Low walls clad in white marble with grey veins, under steel bars. The same runs along the service area's side and before the carport on grid A.
  - A marble planter before the fence.
- **The surroundings**:
  - Big trees on either side and behind, as in the render. The trees in front of the panel grow in after the "outside" panel has gone, so its words stay clear.
  - A blue dusk, bluer than the Kasandra's, as in the render.
- **The sizes** are measured on the plan, grid to grid, and rounded to 10 cm. They are written in two places: in the frames (`ROOMS`, `ROOMS2` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`). To change one, change both and render again.

## Rendering the frames again

Same as for the Kasandra, with `karla` in the path:

```
node _build/karla/render.mjs                            every frame, desktop and phone, into public/karla-scroll/
node _build/karla/render.mjs desktop 0,120,239 out      only these frames, as PNG, into the folder out/
node _build/karla/render.mjs desktop sheet sheet.png    a contact sheet of the whole story
```

Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and 390 by 844.

## The floor plan section

As on the other models with a story, the Karla's page has no floor plan section further down. Its "Floor plan" line in "What it includes." leads to the story instead.
