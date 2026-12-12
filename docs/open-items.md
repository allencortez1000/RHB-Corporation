# Open items

What is decided, what is still waited for, and what is still open, as of 11 December 2026.

The working list is `KULANG.md` in the project root. It is rebuilt by every build and stays on the working computer. This page is the publishable summary of it. The steps to go live, with the launch checklist, are in [deployment.md](deployment.md).

## 0. Changed on 12 December 2026

- **Addresses.** Amica Residences Parang (4PH) is in Sitio Nag-ilog, Brgy. Parang, Bagac, Bataan; D’Landsource Ville is in Brgy. Parang, Bagac, Bataan. The owner's final word that day: the two addresses swapped, and "Sitio" added to Nag-ilog. On every page, in the menu, the building story, the ticker, the titles and the descriptions.
- **Status:** Amica Residences Parang (4PH), Amica North Residences and D’Landsource Ville are all "Ongoing Development" (the word replaces "Under Development"; Amica North was RFO).
- **"The company in three numbers"** (2014, 2020, 158) is off Home: the facts band and its panel in the building story. The timeline on About stays, without 2014.
- **The company's start is August 2020.** Every "2014" is gone: the About band on Home and the heading of About read "In business since August 2020.", the story's panel "Since August 2020", the ticker "Since August 2020", the About timeline "From August 2020 to today." (August 2020, then 158 employees), the About description, and `foundingDate` "2020-08" in the structured data.
- **Vision and mission** on About, word for word from the company profile.
- **No "Actual photo" or "3D animation" labels** on any picture, nor on the building story. The labels that say what a picture is, "Floor plan", "Site plan" and "Virtual walkthrough", stay. The Terms sentence about labels changed with it (item 4 below).
- **One address everywhere.** Each subdivision's full address (`where`) now shows in the communities panel of the building story and in the ticker too, where a short form stood before; the short `place` field is gone.

## 1. Decided on 11 December 2026

The owner approved the "Website Update Requirements" on 11 December 2026. They win over the old flyers and over anything on the site before. The site now follows them:

- **Contact.** Phone (047) 643-0266, which rings the Marketing Department; email `admin@rabinohomebuilders.estate`; Messenger `m.me/rabinohomebuilderscorp`, as before; 158 employees, as before. The earlier phone number and marketing email are gone from every page.
- **Status of each subdivision.** Amica Residences Orion and Amica Residences 2: Ready for Occupancy (RFO). Amica Residences Parang (4PH), Amica North Residences and D’Landsource Ville: Ongoing Development (changed on 12 December 2026; until then Amica North was RFO and the other two "Under Development"). The status shows on each subdivision's page, its card on Home, its row on Projects, About and the communities panel of the building story on Home.
- **Amica Residences Parang (4PH)**, called Amica Residences Bataan until that day: renamed everywhere, and its old address redirects to the new one. Its nearby places and travel times are taken off and not replaced by estimates. Its DHSUD numbers stay blank ("Not posted yet") until confirmed. None of the six house models is offered there. Its site plan still hides the out-of-date contact details printed on it ([images.md](images.md)).
- **Amica Residences 2.** Its barangay is spelled "Daan Pare".
- **Amica Coast** is left off the site.
- **No prices, payment terms, reservation fees, lot sizes or lot types**, for any subdivision or house model. In their place: "Contact Us for Pricing and Payment Terms", "Contact Us for Available Lot Sizes", "Contact Us for Available Lot Types" and "Contact Us for Reservation Fees", each a link to the site visit form, beside the marketing department's phone, email and Messenger. Lots, prices and terms are for the marketing department to give.
- **Where the house models are offered.** All six in every subdivision except Amica Residences Parang (4PH). Each model's page and the House Models table say that offered is not a promise of a unit ready now.
- **House model specifications follow the architect's floor plans.** The Athena has three toilet and baths (its flyer said two), the Hera three and a powder room (its flyer said two and a powder room); the Melvin and the Karla list a service area. Lot areas are taken off. The floor plans are published, cut to the drawing of each floor alone, without the names, licence numbers and lot address on the architect's sheets.
- **Walkthroughs.** The Melvin's stays. The other five are waited for, and nothing is shown in their place.
- **Pictures kept.** The logo; the office building on Home (since 11 December 2026 the picture by day, `RHB-BG.png`, supplied as the new background; the owner had confirmed the evening one before it is a real photograph); the five photographs of the Joyce, confirmed as real photographs of a finished Joyce house and approved for the site. The subdivision pictures stay until the owner's new ones come.
- **The four buying steps** stay as they were.
- **Site visit form.** Each request goes straight to `admin@rabinohomebuilders.estate`, without opening the visitor's email app. Done with Netlify Forms ([behaviour.md](behaviour.md)); the steps in the Netlify dashboard are still to do ([deployment.md](deployment.md)).
- **Privacy Policy and Terms of Use** approved by the owner for publication, with "Last updated December 11, 2026". This is the owner's approval, not a lawyer's review: it does not certify legal or regulatory compliance.
- **Deferred, not on the site:** testimonials, a team or officers section, the questions on How to Buy, and a section on what sets the company apart. A chatbot to answer questions is planned later, outside this update.
- **The official domain** is `rabinohomebuilders.estate`. The site is not published there yet.

Decided before, and still in force: the office is the RHBC Corporate Building in Orion (10 December 2026); the DHSUD numbers of the four other subdivisions were read from the certificates the owner showed on 10 December 2026, and only the numbers are on the site (the photographs of the certificates were deleted at the owner's request, because they also show tax numbers, receipts and the landowners' names); the SEC registration number and the office hours are on the site.

With all this, no visible `[KULANG: …]` placeholder is left on the site: the count went from 31 to 0.

## 2. Still waited for

Each of these is left off the page until it comes: no placeholder shows, and nothing is broken. The build lists them in `KULANG.md` under "A.2 Hinihintay pa, hindi nakikita sa site" and counts them in its summary line: 22. How to put one in when it comes is in [content-guide.md](content-guide.md).

| Waited for | Where it goes | Rows |
|---|---|---|
| New photographs of each subdivision, from the owner | Each subdivision's page, and its card and row | 5 |
| A real photograph of Amica North Residences, which has no picture yet | Its card on Home ("Photographs to follow" until then), its row on Projects, its page | 1 |
| A real photograph of D’Landsource Ville, whose only picture is its site plan | Its page | 1 |
| The site development plans of Amica Residences 2 and Amica North Residences | Their pages | 2 |
| The DHSUD License to Sell and Certificate of Registration numbers of Amica Residences Parang (4PH) | Projects and its page ("Not posted yet" until then) | 2 |
| The walkthrough videos of the Joyce, Kasandra, Karla, Athena and Hera | Each model's page, and a walkthrough page of its own | 5 |
| The floor area of each model, confirmed: the plans print none, so the flyers' figures stand | Each model's page | 6 |
| | **Total** | **22** |

Also waited for, and not counted there:

- A clean copy of the Amica Residences Parang (4PH) site plan, if the owner wants one in place of the patched one.
- The original logo, as a vector file or a clean transparent PNG.

## 3. Still open

Questions and steps for the owner:

1. **The office's barangay.** Amica Residences 2 is now "Daan Pare", but the office's address still says "Daang Pare": in the footer, on About and Contact, in the structured data and in the Google Maps search. Its page also says it is in the same barangay as the office. The building's own floor plans write it a third way, "Daang Pari", in their title block. Which spelling does the office's address take? Where to change it is in [content-guide.md](content-guide.md).
2. **Checking requests on the server.** The requirements recommend a server-side form handler or mail service, with checking of the fields on the server, a verified sender and spam protection. Netlify Forms gives spam filtering and the hidden trap field, and sends the email from Netlify's own service. The fields are checked only in the visitor's browser, so a request that bypasses the page could arrive with empty or malformed fields. To decide: whether that is enough, or whether a small server function should check each request first.
3. **The Netlify dashboard.** Form detection on, a new deploy, the email notification to `admin@rabinohomebuilders.estate`, and a real test that arrives ([deployment.md](deployment.md)). The staging site is `rabinohomebuilder.netlify.app`.
4. **One changed sentence of the Terms.** The "3D render" labels came off the pictures on 11 December 2026, after the owner had approved the Terms, so their sentence "Every picture on this website is labelled as an actual photo, a 3D render, or a site plan." was no longer true. It then read "Pictures labelled “Actual photo” are photographs. Pictures without that label may be 3D renders, …". On 12 December 2026 the "Actual photo" and "3D animation" labels came off too, so it now reads "Some pictures on this site are 3D renders, which show how something is designed to look and may differ from what is built." The owner should see it ([pages.md](pages.md)).
5. **Release.** The owner's review of the staging site, then the word to publish on `rabinohomebuilders.estate`, after the launch checks.

Smaller things to confirm when convenient:

- Where the Melvin of the walkthrough stands, Amica Residences 2, is taken from the title of its video.
- The look of the whole site was changed on 9 December 2026 to the direction called "Tanawin" ([design-system.md](design-system.md)). Two other directions, "Plano" and "Bloke", are kept as local mockups in `_design-directions/`, and the look before the change in `_backups/2026-12-09_1411_bago-tanawin/`.

## 4. Temporary solutions

| What | Now | Needed |
|---|---|---|
| Domain | `SITE_URL` holds `https://rabinohomebuilders.estate`, but the site is only on the staging address | The launch steps in [deployment.md](deployment.md) |
| Search engines | `netlify.toml` sends `noindex` on every page | Remove that block at launch |
| Form | Netlify Forms in the code; not yet switched on in the dashboard | The four dashboard steps in [deployment.md](deployment.md) |
| Logo | The JPG from the company's Facebook page, cropped. Nothing redrawn | The original vector file or a clean transparent PNG |
| Amica Residences Parang (4PH) site plan | Out-of-date contact details in one corner are covered by a patch | A clean copy of the plan |
| Floor areas | From the flyers, because the plans print none | Confirmation from the owner or the architect |
| Sitemap date, "Last updated", "© 2026" | Fixed text in `src/` | Update by hand when they change ([architecture.md](architecture.md)) |

## 5. Not on the site

- The deferred sections in section 1: no testimonials, no team section, no questions, nothing on what sets the company apart. None will be written without the owner asking and without real content.
- No photographs of people. The only video is the Melvin walkthrough, shown as pictures drawn as the page scrolls.
- Amica Coast, at the owner's word.
- An animation of each house from plan to finished house, like the building story on Home, would need a video of each made the same way ([build-story.md](build-story.md)); for now each plan draws itself as it scrolls into view.

## 6. Small things in the code

Not urgent, and none affects a visitor.

- `K`, the visible placeholder, is still in the code but no page shows one. `ModelPage.jsx` would show it only for a model with no floor plans.
