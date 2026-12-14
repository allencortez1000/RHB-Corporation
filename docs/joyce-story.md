# The Joyce story, from plan to house

On the Joyce's page, right after its heading, the house is drawn from its floor plan to the finished house as the visitor scrolls. It is made exactly like the Melvin's ([melvin-story.md](melvin-story.md)): the same engine, the same look, the same way of rendering. This file gives only what differs. Added on 14 December 2026 at the owner's request ("now is for joyce", after the Melvin's).

## Where things are

| File | Holds |
|---|---|
| `public/joyce-scroll/manifest.json` | The timing: 240 frames on desktop (pin 600%), 160 on phones (pin 500%), and the six chapters with their scroll ranges and panel positions |
| `public/joyce-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900. About 9.5 MB in all, none over 112 KB |
| `public/joyce-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280. About 3.2 MB, none over 55 KB |
| `public/joyce-scroll/poster-*-end.webp` | The last frame of each, for the still version |
| `src/components/ModelStory.jsx` | The words of the six panels, under `joyce` in `STORIES`. Shown because the Joyce has `story: true` in `src/data/models.js` |
| `_build/joyce/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` the page it runs in, `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The ground floor plan seen from above, whole from the first frame, with its dimensions: 6.00 m across (1.50, 1.30, 3.20) and 9.00 m deep (1.65, 3.09, 2.76, 1.50), and the stairs drawn in | "The Joyce, from its plan." Two storeys, 69 sqm, a plan 6 by 9 metres |
| `rooms` | The floors fill room by room, each with its name and size: service area, kitchen, common CR, living and dining, carpark, porch | "Two floors on a small lot." The rooms of both floors, and how the sizes were measured |
| `ground` | The ground floor walls rise with the doors, the stairs and the furniture. Labels over the living and dining area, the kitchen and the common CR | Living and dining 3.1 × 5.8 m, kitchen 4.4 × 1.5 m, common CR 1.4 × 2.1 m |
| `upstairs` | The second floor slab drops on and the upper walls rise, with the beds. Labels over the master's bedroom, bedroom 1 and the upper CR | Master's bedroom 3.1 × 3.0 m, bedroom 1 2.6 × 3.1 m, common CR 1.4 × 1.0 m |
| `outside` | The real finishes come in (cream plaster, teak cladding round bedroom 1's three windows, on the balcony's edge and on the ground floor's front, wooden blinds behind the glass), the roofs drop on, the black balcony railing, the gates and the tiled posts, the street and the trees. Labels over the carpark and the balcony | Carpark 2.8 × 5.3 m, balcony 3.2 × 1.6 m, service area 1.5 × 1.5 m |
| `visit` | The house from the street at dusk, as in the developer's render: the sun down behind the house, clouds lit orange, the downlights washing the wood, the blinds glowing, the lanterns lit and the street shining | "69 sqm, ready to see." and "Ask about Joyce" |

## What comes from where

- **The plan**: the architect's sheet A2 (`JOYCE MODEL HOUSE FOR CONSTRUCTION-A2.pdf`, in `client-photos/`, not published: its title block names people). Grid A to E across, 1 to 5 from the back to the gate. The house stands between grid B and E; the 2 metres from A to B are left open, as on the plan. The walls, openings, stairs (18 risers of about 167 mm, with a landing at the back) and furniture are traced by hand into `WALLS`, `DOORS` and the rest of `scene.js`.
- **The sizes**: measured on that plan, wall centre to wall centre, rounded to 10 cm. They are written twice, in the frames (`ROOMS`, `ROOMS2` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`): change both, and render again.
- **The look**: since 14 December 2026, at the owner's request ("more realistic, texture and colour"), it follows the developer's dusk render: cream walls; teak cladding (`TEX.teak`) on bedroom 1's box, the balcony's edge, the canopy over the master's glass doors and the ground floor's front; wooden blinds (`TEX.blinds`) behind every outside window; black window frames and a black balcony railing; gates of stainless frames with brushed aluminium panels (`TEX.brushed`), the diamonds on the carport gate; dark brown tiled posts (`TEX.postTile`) with lanterns; downlights in the eaves, under the balcony and in the carpark. The roof is flat-looking behind a white fascia, with a lower roof over the kitchen.
- **Dusk** (the last chapter): the sun goes down behind the house on the right, the sky in the composite turns blue over rose over orange with clouds (`skyColour` in the composite shader, turning with the camera), and the street and sidewalk get smoother (`wet`) so they shine. The downlights are spot lights with shadows, each with a short reach and aimed a little towards the wall behind it, so they wash the wood; the lanterns have small point lights.
- **The main door** stays shut, dark walnut with a long steel pull, as on the Melvin, so it shows from the street.

## Rendering the frames again

As for the Melvin, with `joyce` in the path:

```
node _build/joyce/render.mjs                            every frame, desktop and phone, into public/joyce-scroll/
node _build/joyce/render.mjs desktop 0,120,239 out      only these frames, as PNG, into the folder out/
node _build/joyce/render.mjs desktop sheet sheet.png    a contact sheet of the whole story
```

A full render takes about a minute and a quarter. Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and 390 by 844.

## The floor plan section

A model with a story has no floor plan section further down (the owner had it taken off the Melvin's page on 14 December 2026, and the rule applies to every model with a story); its "Floor plan" line in "What it includes." leads to the story.
