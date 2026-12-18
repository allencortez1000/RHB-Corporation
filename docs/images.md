# Images

How the pictures in `public/assets/img/` are made (every build copies them into `site/assets/img/`), and where each one is used.

## The pipeline

```
client-photos/          the client's untouched originals   (local only, never in git)
        │
        ▼
_build/make-images.ps1  crops, resizes and compresses each one
        │
        ▼
public/assets/img/      web-sized pictures                 (in git, copied into site/ by every build)
```

The originals are never edited and never published. Every web picture can be made again from them.

To run it (Windows PowerShell, from the project folder):

```
powershell -File _build\make-images.ps1
```

It uses only what Windows already has (.NET's `System.Drawing`), so nothing needs installing. It does need the `client-photos/` folder and the logo JPG in the project root, which exist only on the working computer. In this folder `client-photos/` holds `office/` (the office picture), `model-houses/` (the six flyers of December 2026, their 3D renders, and two stills from the Melvin walkthrough) and `video/`; the other originals (`real-photos/`, `renders/`, `flyers-and-site-plans/`) are still in the earlier project folder, so their lines can only be run once those are copied over.

To make only some pictures, name them: `-Only 'hero-facade-*'` makes the files whose names match and skips the logo, favicons and sharing picture. On another computer the script cannot run until those are copied over; the site itself is unaffected, because the finished pictures are in git.

It prints one line per picture with its size in pixels and kilobytes.

## One line per picture

Each picture is one `Make` line:

```powershell
Make '<original, under client-photos>' @(x, y, width, height) <output width> '<output name>' <quality>
```

| Part | Meaning |
|---|---|
| Original | Path under `client-photos/` |
| Crop | The rectangle to keep, in the original's pixels. `$null` keeps the whole picture |
| Output width | In pixels. The height follows the crop's shape. A picture is never enlarged |
| Output name | The file name in `public/assets/img/` |
| Quality | JPEG quality, 0 to 100. Default 80 |

A sixth, optional part covers a rectangle of the output with a clean patch copied from elsewhere in the same picture. It is used once, on the Amica Residences Parang (4PH) site plan, to hide out-of-date contact details printed in the corner of the published plan, so they are never shown as the company's current details.

A seventh, optional part gives a picture more light and colour: `@(lift, gamma, vibrance, warmth, contrast)`. It is used only on the office picture, `@(1.15, 0.99, 0.50, 0.015, 0.10)`:

- **lift** brightens the shadows, most at about a quarter of full brightness and hardly at all in the highlights, so the ground floor and the ceilings open up while the road and the white walls stay as they were.
- **gamma** is the midtone power; below 1 brightens slightly.
- **vibrance** strengthens dull colours most and strong ones hardly at all, so the orange facade gains colour while the sky, which was already deep blue, is left alone.
- **warmth** adds a little red and takes a little blue in the midtones.
- **contrast** blends toward a gentle S-curve, so the lifted picture does not look flat.

The three colour channels of a pixel are scaled together, so a lifted shadow keeps its colour, and no channel is pushed into white, so the sky keeps its depth. On the office picture the middle brightness of the ground floor rose from 86 to 114 out of 255, the darkest twentieth of the whole picture from 15 to 28, the sky did not change, and the road rose only from 204 to 209.

Choosing quality: a picture that sits under a tint can be compressed hard (the footer's is 55, the facts band's is 46). A picture shown plainly should be 78 to 86.

## To add or replace a picture

1. Put the original in the right folder under `client-photos/`.
2. Add or change its `Make` line. For a picture shown large, make a second, smaller size for phones (see the hero lines).
3. Run the script.
4. Use the file in a page through `<Img file="name.jpg" alt="alt text" />`. Width and height are read from the file at build time, so there is nothing to type.
5. Rebuild and check the page.

Writing the alt text: say what the picture shows, in a sentence, as you would to someone who cannot see it. Say "3D render of…" when it is a render.

## Rules for pictures

- **Real photographs and the developer's own renders and plans only.** No cartoon illustration.
- **Label what kind of picture it is.** A plan or a walkthrough still carries a `.tag`: "Virtual walkthrough" (a still from a walkthrough video, whose furniture is virtual staging), "Site plan" or "Floor plan". Photographs and renders carry none: the "3D render" label was taken off on 11 December 2026, and "Actual photo" and "3D animation" on 12 December 2026, on request. A render must still never pass for a photograph: its alt text says "3D render of…", the words beside it say so where they speak of it (the Parang (4PH) entrance, the Joyce's sample interiors), and the Terms say that some pictures are renders.
- **No other company's logo.** Two of the client's interior renders show streaming-service logos on a television and are not used for that reason.
- **A picture that opens on the screen shows at most at its file's own size**: the floor plans, a model's photographs and sample interiors, and the site plans. A small file stays small there; the plans are 1400 pixels wide for that reason, while the Amica Residences Orion site plan, at 930, shows smaller than the others.
- **Stock photography** was allowed by the owner (from Unsplash) but none is used. Every picture on the site comes from the client.

## What each picture is and where it is used

Photographs:

| File | Shows | Used |
|---|---|---|
| `hero-facade-1672.jpg`, `-960.jpg`, `-phone.jpg` | The front of the company's office, the RHBC Corporate Building in Orion, by day under a blue sky: three storeys, glass balconies, the company's sign above the entrance, an empty car park. From `client-photos/office/RHB-BG.png`, supplied 11 December 2026 as the new background of the hero, as supplied (no tone). `-phone` is its middle 784 pixels, centred on the sign, the screen above it and the entrance, for screens taller than 4:5, which show only the middle (129 KB instead of 247). The sign's lettering runs from 345 to 418 of its 941 rows: `Facade.jsx` and `site.css` count on that to keep it above the heading, so a new hero picture needs those numbers and the phone crop measured again. Until 11 December the hero was the evening picture, `Modern Rabino Office Building Facade.png`, which the owner had confirmed is a photograph of the real building; it stays in `client-photos/office`. Shown with no label, at the owner's request | The Home hero |
| `hero-entrance-1600.jpg`, `-960.jpg` | The entrance of Amica Residences 2: its gate, and its sign, which reads "Amica Residences 2" | Amica Residences 2: its card on Home, its row on Projects and the heading of its page. Also the headings of Projects and of About, where its whole sign fits between the menu and the green panel |
| `hero-interior-1600.jpg`, `-960.jpg` | Living area and stairs | How to Buy heading |
| `about-sign-1600.jpg`, `-960.jpg` | The steel letters of the Amica Residences 2 sign on its brown base, among planting, before a white wall and trees; 16:9. From `client-photos/amica-residences-2/Amica-BG.png`, supplied 11 December 2026 for the About band. Its setting is not the one in the photograph of the sign (`27_amica-residences-2_signage.jpg`, where a house stands behind the wall), so it carries no "Actual photo" label. The letters run from 19% to 68.5% of its height and from 17% to 91% of its width | Home, the About band, made as tall as the letters need (`.pband--band`), with `pos` `70% 0%`. No label |
| `hero-signage-1600.jpg`, `-960.jpg` | The steel letters of the Amica Residences 2 sign, with planting. The letters run from 10% to 65% of its height and from 19% to 94% of its width | Until 11 December 2026 the About band on Home. "At the entrance." on the page of Amica Residences 2, with `pos` centring its letters in the 4:3 frame. Also the photograph in the sharing picture. Not for the heading of a page or a row on Projects: its letters fill the picture, so a heading band cuts off their tops and hides the rest behind the panel, and a row hides some behind its plate |
| `facts-palms.jpg` | Palm crowns from above | Not used since 12 December 2026, when the facts band came off Home; kept for later |
| `footer-aerial.jpg` | Land from the air at the Amica Residences Parang (4PH) site (the same crop as `amica-parang-aerial.jpg`, more compressed) | Behind the footer, under a green tint. Contact heading |
| `bagac-land-aerial.jpg` | Tree-covered land in Bagac with hills behind | Home, behind the steps, under a mist tint. Thank you. Behind the footer on phones |
| `amica-parang-aerial.jpg` | Coconut trees and a mountain at the site | Until 17 December 2026 the card of Amica Residences Parang (4PH); not used since, kept for later |
| `amica-orion-aerial-1600.jpg`, `-960.jpg` | Amica Residences Orion from the air, the whole subdivision: its long straight roads, the guardhouse at the gate, the houses built so far, the water tank at the far end (16:9). From the owner's drone photograph of 17 December 2026, sent as "Amica Residences 1" and matched to Amica Residences Orion by its site plan; kept as `client-photos/amica-residences-orion/orion-aerial.jpg` | "Where the lots are." on the Amica Residences Orion page, 16:9, with the site plan in its corner (`aerial` in `facts.js`) |
| `amica-orion-houses-front-1600.jpg`, `-houses-corner-`, `-houses-top-` (each also `-960.jpg`) | A row of four two-storey houses in Amica Residences Orion from the air: from the street, from the corner, and the roofs from straight above (16:9). Same day, kept beside the aerial as `orion-houses-*.jpg`. The owner asked for the houses to be kept apart from the view of the whole subdivision | "Houses on its streets." on the Amica Residences Orion page, three to a row, each opening on the whole screen |
| `amica-r2-aerial-view-1600.jpg`, `-top-gate-`, `-top-north-` (each also `-960.jpg`) | Amica Residences 2 from the air (16:9): from the hill behind it, with the company's office (the RHBC Corporate Building) and its gate on the main road in front and the sea beyond; and from straight above, at the gate and further in, with the courts and rows of houses being built. The owner's drone photographs of 17 December 2026, sent "as the site plan", kept in `client-photos/amica-residences-2/` | "Where the lots are." on the Amica Residences 2 page, in place of a site plan (`site` in `facts.js`); photographs, so no "Site plan" label |
| `amica-parang-aerial-near-1600.jpg`, `-aerial-wide-` (each also `-960.jpg`) | Amica Residences Parang (4PH) from the air (16:9): near, with its roads, cleared lots, the first buildings going up and the water tank among coconut trees; and wider, with the mountains and the sea. The owner's drone photographs of 17 December 2026, sent "as the site plan", kept in `client-photos/amica-residences-parang-4ph/` | The wide one is its card (Home, its row on Projects and the heading of its page, 16:9 and still, `wide`). The near one is "Where the lots are." on its page, with the site plan in its corner (`aerial` in `facts.js`) |
| `amica-parang-house-front-1600.jpg`, `-house-angle-`, `-house-front-near-`, `-house-side-`, `-house-detail-`, `-house-inside-bath-`, `-house-inside-windows-`, `-house-inside-sink-` (each also `-960.jpg`) | A sample house built in Amica Residences Parang (4PH), 16:9: its front, from one corner, nearer, a white side with its eave, the small window in its tiles, and three views inside. The owner's photographs of 17 December 2026, sent "as the built house sample", kept in `client-photos/amica-residences-parang-4ph/house-*.jpg` | "A house already built." on its page, four to a row (`houses` in `facts.js`, `cols: 4`) |
| `amica-north-aerial-1600.jpg`, `-960.jpg` | Amica North Residences from the air, the whole site: its concrete roads, cleared lots, the guardhouse at the gate, the road winding up the hill and the water tank, in forest (16:9). From the owner's drone photograph of 17 December 2026 (4032 × 2268), kept as `client-photos/amica-north/amica-north-aerial-1.jpg` | Amica North Residences: its card on Home, its row on Projects and the heading of its page, framed 16:9 and kept still (`wide`) so the whole site shows |
| `amica-north-aerial-2-1600.jpg`, `-960.jpg` | The same site from a little further left (16:9). From `client-photos/amica-north/amica-north-aerial-2.jpg`, same day | "The whole site." on the Amica North Residences page, 16:9 |
| `joyce-courtyard-1536.jpg`, `-960.jpg` | A finished Joyce house from inside the gate: the carport under the three upper windows, and the balcony over the front door (16:10). Until 10 December 2026 the House Models heading, as `hero-house-*` | The Joyce page, "Outside and in.", beside the heading |
| `joyce-front.jpg` | Front of the Joyce house | The Joyce page, "Outside and in." |
| `joyce-living-2.jpg` | Living area from the far end | The Joyce page, "Outside and in." |
| `joyce-living.jpg` | Living area and stairs | The Joyce page, "Outside and in." |
| `joyce-hallway.jpg` | Hallway beside the stairs | The Joyce page, "Outside and in." |

The five Joyce photographs were confirmed by the owner on 11 December 2026 as real photographs of a finished Joyce house, approved for the site.

The three `amica-parang-*` pictures were called `amica-bataan-*` until 11 December 2026, when the project was renamed Amica Residences Parang (4PH). Their originals under `client-photos/` keep their names. The owner is sending new photographs of every subdivision; until they come, the pictures above stay, and `KULANG.md` lists them as waited for.

Renders, with no label on the picture since 11 December 2026 (their alt text says "3D render of…"):

| File | Used |
|---|---|
| `model-melvin.jpg`, `model-joyce.jpg`, `model-kasandra.jpg`, `model-karla.jpg`, `model-athena.jpg`, `model-hera.jpg`, each with a `-720` version | The developer's render of each house model, from its flyer of December 2026, whole (up to 1400 pixels wide). Its tile on House Models and under "The other models." on the other model pages, cropped square or 3:4 by CSS at the point set by `pos` in `src/data/models.js`. The heading of its own page, whole. Athena (3:4) and Hera (4:3) also on Home, "Six house models." |
| `amica-orion-entrance-render.jpg` | Not used since 17 December 2026, when the photographs of the entrance took its place; kept for later |
| `amica-orion-guardhouse-1600.jpg`, `-960.jpg` | The guardhouse at the entrance of Amica Residences Orion, its "Amica Residences" steel letters from 37% to 59% of the width, with planting and the sliding gates (16:9). From the owner's photograph of 17 December 2026 (6192 × 3480), kept as `client-photos/amica-residences-orion/orion-entrance-guardhouse.jpg` | Amica Residences Orion: its card on Home, its row on Projects and the heading of its page, 16:9 and still (`sign`) |
| `amica-orion-gates-1600.jpg`, `-960.jpg` | The same entrance from the road, lower and wider: the gates on both sides of the guardhouse (16:9). Same day, `orion-entrance-gates.jpg` | The heading of the Amica Residences Orion page only, fading in and out over the guardhouse every 14 seconds (`card.also`); without motion, the guardhouse alone |
| `amica-parang-entrance-render.jpg` | Amica Residences Parang (4PH) page, "The planned entrance." |
| `interior-bedroom-render.jpg`, `interior-bedroom-2-render.jpg`, `interior-dining-render.jpg`, `interior-bathroom-render.jpg` | The Joyce page, "Ideas for the rooms." |

Stills from the Melvin walkthrough video, labelled "Virtual walkthrough" where they show as pictures:

| File | Shows | Used |
|---|---|---|
| `walk-melvin-bedroom-1600.jpg`, `-800.jpg` | The first bedroom (21.6 s), 16:9 | "Step inside the Melvin." on House Models and on the Melvin page |

Site plans:

| File | Used |
|---|---|
| `amica-orion-site-plan.jpg` | Amica Residences Orion page |
| `amica-parang-site-plan.jpg` | Amica Residences Parang (4PH) page |
| `dlandsource-ville-site-plan.jpg` | D’Landsource Ville: its card, its row and its page |
| `amica-mariveles-site-plan.jpg` (1600 px wide) | Amica Residences Mariveles (4PH): its row on Projects and its page |
| `amica-calapan-site-plan.jpg` (2400 px wide, the plan is long and narrow) | Amica Residences Calapan (4PH): its row and its page |
| `amica-executive-villas-site-plan.jpg` (1400 px wide) | Amica Executive Villas: its row and its page |

The three upcoming plans (16 December 2026) come from the developer's site development plan PDFs, kept in `client-photos/site-plans/` and not published. Each PDF was turned into a 6500-pixel PNG with `_build/pdf-to-png.ps1`, and the drawing of the plan was cut from it in headless Chrome. The cuts leave out the title block (the owner's, architect's and engineers' names and PRC numbers), the table of lot sizes, and the vicinity maps (the Mariveles and Executive Villas maps name the owners of neighbouring land and their TCT numbers). On the Mariveles plan, the note on the neighbouring lot below Block 14 (its lot number, area, owner and TCT number) is painted white. Cadastral lot numbers along the edges ("Lot 464, Mariveles Cadastre") stay: they name no one. The lot sizes printed on each lot stay, at the owner's word.

Floor plans, labelled "Floor plan", made by `_build/make-plans.mjs` and not by `make-images.ps1` ([content-guide.md](content-guide.md)):

| File | Used |
|---|---|
| `plan-<slug>-<floor>.webp` (up to 1400 pixels wide) and `-800.webp`, for each model and each floor: `ground`, `second` (all but the Melvin), `roofdeck` (Athena and Hera). Thirteen floors, 20 to 131 KB each | The model's page, "Room by room." or "Floor by floor.". A click opens the large one on the whole screen (`Viewer.jsx`) |

The owner asked on 11 December 2026 for the floor plans to be published, in copies without the architect's personal details, licence numbers and property addresses. These are those copies. They are cut from the architect's sheets (PDFs, kept in `client-photos/model-houses/floor-plans/` and not published), which also carry the owner's name, the architect's and engineers' names and licence numbers, and a lot's address. The cuts take the drawing of each floor alone. The lines are redrawn in the site's ink green on white, a little darker than on the sheet so thin lines survive the smaller size.

Brand:

| File | What | Used |
|---|---|---|
| `logo-rabino.png` | The logo, 400 by 222, on white | The structured data, the sharing picture |
| `logo-rabino-cutout.png` | The same logo at twice the size with a see-through ground, 37 KB | The header of every page (since 9 December 2026, with nothing behind it), and the logo entrance |
| `favicon-32.png`, `favicon-180.png` | The three roofs on a white square | The browser tab and the phone home-screen icon |
| `share-rabino.jpg` | 1200 by 630: a photograph, the logo on a white plate, and three solid bars in navy, green and red | The picture shown when a page is shared on social media |

`3d-map-parang-poster.jpg` belongs to the 3D work and is not covered here.

## The logo

There is no vector original yet. The logo comes from the JPG on the company's Facebook page, kept in the project root (local only).

- `make-images.ps1` crops it to the roofs, the leaf, "RABINO" and "HOME BUILDERS CORPORATION", leaving out the branch line beneath. Nothing is redrawn.
- `make-logo-cutout.ps1` makes the see-through version: each pixel is matched to the nearest of the logo's four colours and white is turned transparent. Every pixel still comes from the JPG.
- `logo-outline.json` holds outlines traced from the same crop. They are used only for the drawing effect in the logo entrance.

When the client supplies a vector file or a clean transparent PNG, replace `logo-rabino.png` (keeping its name, or updating `schema()` and the sharing picture), remake the cutout from it (used by `Header.jsx` and `Intro.jsx`), and make the favicons and the sharing picture again.

## Project videos

Since 18 December 2026 four project pages show the developer's video, in "A look around." first after the heading (`video` in `facts.js`). It plays only when pressed, with its sound, and loads nothing but its poster until then. The originals, as sent, are kept in `client-photos/video/` (not published): two were over GitHub's 100 MB limit for one file. The web copies were made with ffmpeg: H.264 (CRF 23, at most 5 Mbit/s), AAC 128 kbit/s stereo, 1920 by 1080, `+faststart` so it starts before the whole file has come.

| File in `public/assets/vid/` | Original | Length | Size | Poster (`public/assets/img/`, a frame from it, 1600 wide) |
|---|---|---|---|---|
| `amica-north-residences.mp4` | `Amica North Residences.mp4`, 56 MB | 49 s | 19 MB | `amica-north-residences-video-1600.jpg`, at 9.8 s, with its name |
| `amica-residences-2.mp4` | `Amica Residences 2.mov`, 142 MB | 41 s | 22 MB | `amica-residences-2-video-1600.jpg`, at 8.2 s, with its name |
| `amica-residences-orion.mp4` | `Amica Residences Orion.mp4`, 102 MB | 43 s | 24 MB | `amica-residences-orion-video-1600.jpg`, at 6.3 s, with its name |
| `amica-residences-parang-4ph.mp4` | `Amica Residences Parang (4PH).mov`, 123 MB | 41 s | 17 MB | `amica-residences-parang-4ph-video-1600.jpg`, at 8.2 s, from the air |

To add one: keep the original in `client-photos/video/`, encode it as above into `public/assets/vid/<slug>.mp4`, save a frame as `<slug>-video-1600.jpg`, and add `video: { file, poster }` to the project.

## The walkthrough pictures

Apart from the project videos, the site has no video. The Melvin walkthrough, as supplied on 10 December 2026 (`client-photos/video/melvin_walkthrough.mp4`: H.264, 1920 by 1080, 40 seconds, no sound track, 18 MB), is kept on the working computer only. `_build/make-walk-frames.mjs` cut it into ten pictures a second, WebP at quality 0.7, and the walkthrough page draws them as the visitor scrolls ([behaviour.md](behaviour.md)):

| Folder | Pictures | Size | Loaded by |
|---|---|---|---|
| `public/assets/walk/melvin/l/` | `0000.webp` to `0399.webp`, 1600 by 900 | 17 MB in all, about 44 KB each | Wider screens |
| `public/assets/walk/melvin/s/` | The same, 960 by 540 | 9.5 MB in all, about 24 KB each | Phones (a picture drawn 1100 device pixels wide or less) |

Picture `0000` (the company's logo over the street) is in the HTML, so it shows before the rest arrive. With reduced motion, `?nomotion` or a data saver, only the seven pictures that stand for the rooms are loaded (about 300 KB). The rooms and the seconds where each starts are in `src/data/models.js` ([content-guide.md](content-guide.md) says how to find them for a new video). Until 10 December 2026 the page played the video itself, from `public/assets/video/`; that copy and its poster, `walk-melvin-poster.jpg`, are gone.

## Fonts

Not pictures, but assets of the same kind: `public/assets/fonts/` holds two `.woff2` files, Plus Jakarta Sans as one variable file per script (`plusjakartasans-var-latin.woff2`, `-latin-ext.woff2`, every weight from 200 to 800), the only family on the site since 10 December 2026 ([design-system.md](design-system.md)). The eleven files of Schibsted Grotesk and Hanken Grotesk were removed then. They come from the Fontsource packages (SIL Open Font License). They are served from the site itself. The hosting settings let browsers keep them for a year.
