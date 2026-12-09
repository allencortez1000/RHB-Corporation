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

It uses only what Windows already has (.NET's `System.Drawing`), so nothing needs installing. It does need the `client-photos/` folder and the logo JPG in the project root, which exist only on the working computer. In this folder `client-photos/` holds only `office/RHB-BG.jpg` so far; the other originals are still in the earlier project folder.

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

A sixth, optional part covers a rectangle of the output with a clean patch copied from elsewhere in the same picture. It is used once, on the Amica Residences Bataan site plan, to hide out-of-date contact details printed in the corner of the published plan.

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
- **Label what kind of picture it is.** Every content picture carries a `.tag`: "Actual photo", "3D render" or "Site plan". A render must never pass for a photograph.
- **No other company's logo.** Two of the client's interior renders show streaming-service logos on a television and are not used for that reason.
- **Stock photography** was allowed by the owner (from Unsplash) but none is used. Every picture on the site comes from the client.

## What each picture is and where it is used

Photographs:

| File | Shows | Used |
|---|---|---|
| `hero-facade-1672.jpg`, `-960.jpg`, `-phone.jpg` | The front of the office building: three storeys, glass balconies, the company's sign above the entrance, no cars. From `client-photos/office/Modern Rabino Office Building Facade.png`, supplied 9 December 2026, as supplied (no tone). `-phone` is its middle 784 pixels, centred on the sign and the entrance, for screens taller than 4:5, which show only the middle (139 KB instead of 272). Not confirmed to be a photograph rather than a render; shown with no label at the owner's request | The Home hero |
| `hero-office-1672.jpg`, `-960.jpg` | The same building with cars parked in front. Given more light and colour by the script. Not confirmed to be an actual photograph | No page since 9 December 2026, when the Home hero became the building story. Still published; remove it if it will not come back |
| `hero-entrance-1600.jpg`, `-960.jpg` | An entrance gate and steel sign | Projects heading |
| `hero-house-1536.jpg`, `-960.jpg` | A finished two-storey house from its courtyard | House Models heading |
| `hero-interior-1600.jpg`, `-960.jpg` | Living area and stairs | How to Buy heading |
| `hero-signage-1600.jpg`, `-960.jpg` | A steel-letter sign with planting | Home, the About band. About heading. Also the photograph in the sharing picture |
| `facts-palms.jpg` | Palm crowns from above | Home, behind the facts band, under a lime tint |
| `footer-aerial.jpg` | Land from the air (the same crop as `amica-bataan-aerial.jpg`, more compressed) | Behind the footer, under a green tint. Contact heading |
| `bagac-land-aerial.jpg` | Tree-covered land in Bagac with hills behind | Home, behind the steps, under a mist tint. Thank you. Behind the footer on phones |
| `amica-bataan-aerial.jpg` | Coconut trees and a mountain at the site | Amica Residences Bataan: its card, its row and its page |
| `joyce-front.jpg` | Front of the Joyce house | Home, house model. House Models gallery |
| `joyce-living-2.jpg` | Living area from the far end | Home, house model. House Models gallery |
| `joyce-living.jpg` | Living area and stairs | House Models gallery |
| `joyce-hallway.jpg` | Hallway beside the stairs | House Models gallery |

Renders, always labelled "3D render":

| File | Used |
|---|---|
| `amica-orion-entrance-render.jpg` | Amica Residences Orion: its card, its row and its page |
| `amica-bataan-entrance-render.jpg` | Amica Residences Bataan page, "The planned entrance." |
| `interior-bedroom-render.jpg`, `interior-bedroom-2-render.jpg`, `interior-dining-render.jpg`, `interior-bathroom-render.jpg` | House Models, "Ideas for the rooms." |

Site plans:

| File | Used |
|---|---|
| `amica-orion-site-plan.jpg` | Amica Residences Orion page |
| `amica-bataan-site-plan.jpg` | Amica Residences Bataan page |
| `dlandsource-ville-site-plan.jpg` | D’Landsource Ville: its card, its row and its page |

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

## Fonts

Not pictures, but assets of the same kind: `public/assets/fonts/` holds eleven `.woff2` files: Schibsted Grotesk at weights 700 and 800 and Hanken Grotesk at 400, 500 and 600, each as `latin` and `latin-ext`, plus Hanken Grotesk 800 as `latin-ext` only, which supplies the peso sign (₱) that Schibsted Grotesk lacks; and Plus Jakarta Sans as one variable file per script (`plusjakartasans-var-latin.woff2`, `-latin-ext.woff2`, every weight from 200 to 800), used only at the top of Home. They come from the Fontsource packages (SIL Open Font License). They are served from the site itself. The hosting settings let browsers keep them for a year.
