# The Melvin story, from plan to house

On the Melvin's page, right after its heading, the house is drawn from its floor plan to the finished house as the visitor scrolls. It works like the building story on Home ([build-story.md](build-story.md)): frames rendered from a 3D model, drawn on a canvas pinned under the header, with one panel per chapter. Added on 14 December 2026 at the owner's request: "each scroll shows the measurements and the number of bedrooms, until the model is whole, with textures".

## Where things are

| File | Holds |
|---|---|
| `public/melvin-scroll/manifest.json` | The timing: frame counts, the pin length (600% on desktop, 500% on phones), and the six chapters with their scroll ranges and panel positions |
| `public/melvin-scroll/desktop/0000.webp` … `0239.webp` | 240 frames, 1600 by 900. About 9.7 MB in all, none over 104 KB (the last chapter, all grass and leaves, is the heaviest) |
| `public/melvin-scroll/mobile/0000.webp` … `0159.webp` | 160 frames, 720 by 1280, framed for phones. About 3.5 MB, none over 50 KB |
| `public/melvin-scroll/poster-*-end.webp` | The last frame of each, for the still version |
| `src/components/ModelStory.jsx` | The section and the words of the six panels. It is shown when the model has `story: true` in `src/data/models.js` (the Melvin, the Joyce, the Kasandra, the Karla, the Athena and the Hera; see also [joyce-story.md](joyce-story.md), [kasandra-story.md](kasandra-story.md), [karla-story.md](karla-story.md), [athena-story.md](athena-story.md) and [hera-story.md](hera-story.md)) |
| `src/lib/story.js` | The engine, shared with the building story on Home |
| `public/assets/css/site.css` | The building story's styles, used as they are, and the list of sizes (`.story__facts`, `.story__note`) |
| `_build/melvin/` | What makes the frames: `scene.js` is the 3D house and its story, `index.html` the page it runs in, `render.mjs` saves the frames |

## The chapters

| Chapter | The frames | The panel |
|---|---|---|
| `intro` | The floor plan on a sheet, seen from above, whole from the first frame with its dimensions: 8.00 m by 10.00 m and the grid between (the owner asked on 14 December 2026 for it to show at once rather than draw itself) | "The Melvin, from its plan." One storey, 51.6 sqm, a plan 8 by 10 metres |
| `rooms` | The floors fill room by room, each in its finish (tiles, wood, bathroom tiles, concrete, grass), with its name and size painted on it | "Everything on one floor." The rooms, and how the sizes were measured |
| `bedrooms` | The walls rise as a white model and the furniture follows in its colours: two beds, the sofa, the dining table, the kitchen. Labels over the two bedrooms | "Two bedrooms." Bedroom 1, 5.0 × 2.8 m; Bedroom 2, 2.5 × 3.1 m |
| `living` | The camera turns to the back. Labels over the living and dining area, the kitchen and the toilet and bath | Living and dining 2.5 × 5.5 m, kitchen 1.6 × 4.2 m, toilet and bath 2.3 × 1.4 m |
| `outside` | The real finishes come in (white plaster, wood cladding on the front), the roof drops on, then the steel carport, the fence, the street, trees and planting. Labels over the carport, the service area and the front yard | Carport 2.9 × 5.7 m, service area 1.3 × 4.2 m, front yard 5.0 × 1.6 m |
| `visit` | The house from the street; the light turns to late afternoon and the lamps come on | "51.6 sqm, ready to see." and "Ask about Melvin" |

## The camera

Since 14 December 2026, at the owner's request for a smoother, steadier scroll: the camera never swings back. It turns slowly one way only, from straight above the plan round to the front-left (0° to −26°), and comes down (89° to 5°), with one key per chapter (`CAMERA` in `scene.js`), so it is always moving at an even pace. On desktop every panel stands on the left and the house stays on the right until the last chapter, where it comes to the middle under "51.6 sqm, ready to see." On phones the panels stand at the top and the house below, until the last one.

## What comes from where

- **Walls, doors, windows, rooms and furniture**: traced by hand from the architect's ground floor plan (`MELVIN MODEL HOUSE SABATAN FLOORPLAN.pdf`, with the other sheets in `client-photos/model-houses/floor-plans/`, not published: its title block names people). The plan is simple and has one floor, so the walls are written out in `WALLS` in `scene.js` rather than extracted from the PDF.
- **The sizes**: measured on that plan, wall centre to wall centre, rounded to 10 cm. The plan prints only the grid (8000 by 10000 mm, and 1600 and 4200 for the kitchen), so the panels say how they were measured. They are written twice, in the frames (`ROOMS` and `TAGS` in `scene.js`) and in the panels (`ModelStory.jsx`): change both, and render again.
- **The roof**: a flat-looking roof behind a deep white fascia, over the house and the service area, from the roof plan's outline and the developer's render. The carport has its own roof, as in the roof plan.
- **The finishes**: wood cladding on the front, white plaster, a dark steel carport with wood slats, a slatted wood fence on plastered posts, as in the developer's render. The textures are drawn in `scene.js` (`TEX`), so the story needs no picture files.
- **The doors**: every door on the plan has its leaf, in wood (`DOORS` in `scene.js`). The inside doors (D2 to the service area, D3 to the toilet and bath, D2 to each bedroom) stand open the way the plan swings them, so they show from above. The main door (D1) stays shut: open, its leaf would lie behind bedroom 1's wall, out of sight. Shut, it is a dark walnut door with a long steel pull and a black casing in the wall on the carport, seen in every chapter. Added on 14 December 2026, after the owner pointed out that D1 and D2 did not show.
- **Left out on purpose**: the gate across the carport (the plan draws one) is left open, as in the render, so the front of the house shows; there is no car.

## How it is made to look real

Since 14 December 2026, at the owner's request ("more realistic, it will be used as a show model"). Each frame is the average of 24 renders, so it can show what one quick render cannot:

- **Soft shadows and shade in the corners.** In each of the 24 renders the sun moves a little over its disc, and a second light comes from a random point of the sky. Averaged, the shadows have soft edges, and corners and the ground under things are darker, the way daylight falls.
- **Smooth edges.** The camera shifts by less than a pixel each time, so the edges are smooth.
- **Light like a camera's.** The light is computed in linear values and tone-mapped (Khronos PBR Neutral), so bright walls do not burn out.
- **The surfaces.** The wood, plaster, concrete and slats have drawn surface relief (normal maps) as well as their pattern. The slats and soffit run with the grain lengthwise. The glass reflects a sky.
- **The last chapter.** A sky with a warm horizon, far lawns and the road to the horizon, trees of leaf cards, shrubs, and grass blade by blade. A low golden sun, warm light in the rooms through the windows, and the lamps on.
- **Watch out.** The lights in the rooms cast no shadow, so they shine through walls: the kitchen's is kept short so it does not light the main door from behind. The glow planes of the lamps are flat shapes added on top: keep them on walls (`x > 5.7` on the front wall), never where they hang in the air in front of something.

The frames that come out larger than `LIMIT` in `render.mjs` are saved again at a lower quality, down to `QUALITY_FLOOR`.

## Rendering the frames again

Needs Chrome and the project's packages. From the project folder:

```
node _build/melvin/render.mjs                           every frame, desktop and phone, into public/melvin-scroll/
node _build/melvin/render.mjs desktop                   only the desktop frames
node _build/melvin/render.mjs desktop 0,120,239 out     only these frames, as PNG, into the folder out/
node _build/melvin/render.mjs desktop sheet sheet.png   a contact sheet of the whole story, with each panel's place marked
```

A full render takes about a minute and a half (24 renders a frame, on the graphics card). It also copies the last frame of each to `poster-*-end.webp`. Then rebuild (`npm run build`) and look at each chapter at 1440 by 900 and 390 by 844.

## The still version

With reduced motion, `?nomotion`, Save-Data or JavaScript off: no pin, no frames; the last frame as a picture, with the first panel. The floor plan section further down was taken off at the owner's request, so the story is where the plan shows.
