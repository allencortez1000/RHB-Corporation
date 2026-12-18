# Pages

What is on each page, in the order a visitor sees it. There are twenty-two.

The content follows the owner's approved update requirements of 11 December 2026: no prices, payment terms, reservation fees, lot sizes or lot types anywhere, and the approved "Contact Us for …" lines in their place. What is still waited for is left off the page and named below where it would go. The full list is in [open-items.md](open-items.md).

## Site map

| Page | Address | In the menu | Listed for search engines |
|---|---|---|---|
| Home | `/` | Logo | Yes |
| Projects | `/projects/` | Yes, with a dropdown | Yes |
| Amica Residences Orion | `/projects/amica-residences-orion/` | In the dropdown | Yes |
| Amica Residences 2 | `/projects/amica-residences-2/` | In the dropdown | Yes |
| Amica Residences Parang (4PH) | `/projects/amica-residences-parang-4ph/` (the old `/projects/amica-residences-bataan/` leads here) | In the dropdown | Yes |
| Amica North Residences | `/projects/amica-north-residences/` | In the dropdown | Yes |
| D’Landsource Ville | `/projects/dlandsource-ville/` | In the dropdown | Yes |
| Amica Residences Mariveles (4PH), upcoming | `/projects/amica-residences-mariveles-4ph/` | In the dropdown | Yes |
| Amica Residences Calapan (4PH), upcoming | `/projects/amica-residences-calapan-4ph/` | In the dropdown | Yes |
| Amica Executive Villas, upcoming | `/projects/amica-executive-villas/` | In the dropdown | Yes |
| House Models | `/house-models/` | Yes, with a dropdown | Yes |
| Six house model pages: Melvin, Joyce, Kasandra, Karla, Athena, Hera | `/house-models/<name>/`, such as `/house-models/melvin/` | In the dropdown | Yes |
| The Melvin walkthrough | `/house-models/melvin/walkthrough/` | No | Yes |
| How to Buy | `/how-to-buy/` | Yes | Yes |
| About | `/about/` | Yes | Yes |
| Contact | `/contact/` | Through the "Book a site visit" button, and in the phone menu and the footer | Yes |
| Privacy Policy | `/privacy/` | Footer only | Yes |
| Terms of Use | `/terms/` | Footer only | Yes |
| Thank you | `/thank-you/` | No | No |
| Page not found | `/404.html` | No | No |

## On every page

- **Logo entrance.** On the first page of a visit, the logo draws itself on a covering screen, then flies into the header. See [behaviour.md](behaviour.md).
- **Header.** The logo, cut out with nothing behind it but a soft white glow along its outline, on the left. From 960 pixels wide: Projects (with a dropdown of the five subdivisions), House Models (with a dropdown of the six models), How to Buy and About on a black pill, and a gold "Book a site visit" button. Below 960: a black Menu button that opens a full-screen black menu, which lists the models under House Models, with Messenger and Call buttons at its foot. The header is clear at the top of the page, so the first photograph runs under it, and turns white once the page scrolls. It slides away while scrolling down and returns when scrolling up.
- **Heading of most pages.** Projects, House Models, How to Buy, About and Contact open the way Home does: a photograph across the full width, the ridge line of the hills at its foot, and a black panel rising into it with the breadcrumb, the heading and the introduction. Some add a white card on the right. See [design-system.md](design-system.md).
- **Footer.** The footer is the page's closing call to action:
  1. A photograph under a flat black tint, with the heading "Come see it for yourself." arriving word by word, "Call our marketing department" with the phone number and a Messenger link on the left, and a short "Book a site visit" form on a white card on the right (name, mobile number, what you would like to see, consent).
  2. Four columns: Projects, Company, Visit (address, Google Maps link, office hours), Reach us (phone, with "Marketing Department" under it, email, Messenger).
  3. A legal line: copyright, Privacy Policy, Terms of Use, and the tagline.

  Contact and Thank you show only parts 2 and 3, because they already hold the form or its answer.
- **Action bar on phones.** Below 768 pixels, a bar fixed to the bottom of the screen appears after the first screen has been scrolled past: Message, Call, and a red "Site visit" button.

The walkthrough page has none of these: it has its own bar ([The Melvin walkthrough](#the-melvin-walkthrough)).

## Home

Title: "Rabino Home Builders Corporation | Property Developer in Bataan"

1. **Hero.** The front of the office building fills the first screen, under the clear header. On it, in white at the lower left: the headline "Turning dreams into possibilities.", a one-sentence introduction, and the buttons "Book a site visit" and "View projects"; on desktop, "From plan to building ↓" at the lower right leads to the story.
2. **The building story.** A 3D animation of the same building, with no label on it (since 12 December 2026), that plays as the page scrolls: the floor plan, walls only, draws itself, the walls rise, the materials appear, and it ends on the front of the building ([build-story.md](build-story.md)). Five panels on the way, words straight on the animation: (1) "From plan to building. Every building starts as a plan."; (2) "Since August 2020. Built on solid ground." with a link down to the About band; then, while the upper floors rise, no words (the three numbers were there until 12 December 2026); (3) "Our communities": the five subdivisions with their full address and their status ("RFO" or "Ongoing development"), each a link to its page, and a link down to the projects; (4) "Four steps, in order." with the four step titles; (5) "Come see it for yourself." with a button down to the form in the footer. Still versions show the finished building with panel 1 only.
3. **Ticker.** One moving line on black: each subdivision's name and its full address, then "Six house models" and "Since August 2020".
4. **Projects, "Our communities."** (Each community shows its card picture, or its `ccar` picture where it has one: Amica Residences Orion, the drone photograph of the whole subdivision since 17 December 2026; Amica Residences 2, its drone photograph with the sea beyond since 18 December 2026; their pages and rows keep the gate.) On black, over the picture of the community in front of the carousel, in black and white under a dark tint, whole and still, fading to the next as the carousel turns (since 17 December 2026; `CommunitiesBg` in `sections.jsx`), the heading centred, then a panorama carousel of the five subdivisions: their pictures round a ring, the one in front the largest, the others curving away to both sides. Under the card in front, its details: its status label ("Ready for Occupancy (RFO)" or "Ongoing Development"), "DHSUD License to Sell" and "Six house models" where they are true, the name, the place, and "Explore community". Arrows and a bar of five turn it; so do a drag, a swipe, the arrow keys and a click on a card at the side. It also turns by itself every 5 seconds while it is on screen, waiting while the pointer or the keyboard is on it, and has a pause button. "See all projects" follows.
5. **House models, "Six house models."** The six models as a list, each a link to its page with its floor area, bedrooms and bathrooms, then "See the house models". Beside the list, one square 3D render: the model the pointer (or the keyboard) is on, rising over the last one. It starts on the Melvin.
6. **About band.** A full-width picture of the Amica Residences 2 sign (`Amica-BG.png`, supplied 11 December 2026), the whole sign in view, with no label, with a black panel rising into its lower edge: "About the company", "In business since August 2020.", a short paragraph, and a link to About.
7. **How to buy, "Four steps, in order."** The four steps in black circles, joined by a dashed path that draws itself as they enter the screen, and a link to How to Buy.

## Projects

Title: "Projects in Bagac and Orion, Bataan | Rabino Home Builders"

1. **Heading.** A photograph of the entrance of Amica Residences 2, its gate and sign, "Subdivisions in Bagac and Orion." with the introduction "Three in Bagac and two in Orion, each with its own page.", and a white card with a facts list: the number of subdivisions (counted from `PROJECTS`), the towns, the developer.
2. **Five rows**, one per subdivision on sale, alternating sides: a picture with its label, and a black plate with the name, place, status, lot types and lot sizes (each the approved "Contact Us for …" line, a link to the form with that subdivision chosen), and the DHSUD License to Sell number (two for Amica North Residences). Amica North Residences' row shows its aerial photograph in a 16:9 frame, like Amica Residences Orion's, so the whole site stays in view.
3. **"Coming in 2027."** On cream, the three upcoming projects (`UPCOMING` in `facts.js`, added on 16 December 2026 at the owner's request): Amica Residences Mariveles (4PH) in Brgy. Batangas II, Mariveles, Bataan; Amica Residences Calapan (4PH) in Brgy. Canubing I, Calapan, Oriental Mindoro, the first project outside Bataan; and Amica Executive Villas in Brgy. Santo Domingo, Orion, Bataan. Each has a row like the ones above, with "Upcoming (2027)" as its status, and a page of its own whose button reads "Ask about this project", and whose house models section says the six models "will be offered" there (the owner's word). Each shows its site development plan ("Where the lots are."), and the plan is also the picture of its row, labelled "Site plan", as D’Landsource Ville's is. The owner asked for the plans on 16 December 2026; they are cut without the title block, the table of lot sizes, the vicinity maps and a neighbouring lot's title number ([images.md](images.md)). The lot sizes printed on the drawings stay, which the owner accepted; the words of the site still give none. The Home carousel, the building story, the ticker and the counts on Projects keep to the five on sale; the menu, the footer, the visit form's choices and the chat list all eight.

## A subdivision page

One page per entry in `PROJECTS`, all from `src/pages/ProjectPage.jsx`.

1. **Heading.** On black: place, name, its status label, an introduction, and "Book a site visit". The button opens the Contact form with this subdivision already chosen. Beside the text, the project's picture with its label.
2. **The project at a glance.** A white card over the heading's lower edge: location, status, and three lines that are the approved words as links to the form with this subdivision chosen: lot types ("Contact Us for Available Lot Types"), lot sizes ("Contact Us for Available Lot Sizes"), and price and terms ("Contact Us for Pricing and Payment Terms"). When the project has no photograph (its only picture is its site plan, or it has no picture yet), this card stands beside the text in the picture's place instead.
3. **Video, "A look around."** Only where the project has the developer's video (`video`; since 18 December 2026: Amica Residences Orion, Amica Residences 2, Amica Residences Parang (4PH) and Amica North Residences): a sentence, and the video, 16:9 and rounded: its poster, a little darkened, with a large gold play button in the middle and a ring breathing out from it (since 18 December 2026). The browser's own controls show once it has started; paused, the button comes back. Without the script, the browser's controls only. It plays only when pressed, with sound ([images.md](images.md#project-videos)).
3. **Site development plan, "Where the lots are."** Only when there is a plan: the plan as published by the developer, with its lots and its roads. The plan, and the link beside it, open it on the whole screen. A project without a plan shows nothing in its place.
4. **Pictures.** Only when the project has an extra picture with text. Then, when it has photographs of its houses (`houses` in `facts.js`): a heading, a sentence and the photographs, three to a row on wide screens (four with `cols: 4`), each opening on the whole screen. Amica Residences Orion: "Houses on its streets.". Amica Residences Parang (4PH), since 17 December 2026: "The sample house", "A house already built.", eight photographs, four to a row.
5. **House models, "Six models to choose from."** Only where the six house models are offered (`models: true`, every subdivision but Amica Residences Parang (4PH)): a sentence that all six are offered there and that the marketing department says which units are available now, the six tiles (six in a row from 1100 pixels wide), and "Compare the house models".
6. **Price and terms, "Ask our marketing department."** A sentence that lot availability, prices and payment terms are handled by the marketing department, the wide gold link "Contact Us for Pricing and Payment Terms", and a card headed "Marketing Department" with the phone, email and Messenger, then "Licences and registration": the DHSUD License to Sell and Certificate of Registration numbers and the note "Issued by DHSUD Region 3."

The sections after the heading alternate white and pale grey, in the order they come.

How the five differ today:

| | Status | Picture in the heading | Site plan | Extra picture | Six house models |
|---|---|---|---|---|---|
| Amica Residences Orion | Ready for Occupancy (RFO) | Photographs of its entrance: the guardhouse with its "Amica Residences" letters, and, fading in and out over it on its page, the gates from the road | Yes, in the corner of an aerial photograph of the whole subdivision: "Where the lots are." shows the photograph (16:9) with the plan small in its bottom left corner, so the two read as one picture (the owner's wish, 17 December 2026); each opens on the whole screen, the photograph first | Then, as a section of their own, "Houses on its streets.", three aerial photographs of a row of four two-storey houses, each opening on the whole screen | Yes |
| Amica Residences 2 | Ready for Occupancy (RFO) | Its gate and sign | Waited for. In its place, "Where the lots are." shows three aerial photographs of the site (17 December 2026, sent by the owner "as the site plan"), the view from the hill across, two from straight above under it, never labelled as a plan; its words say the plan is not posted yet | "At the entrance.", a photograph of its sign | Yes |
| Amica Residences Parang (4PH) | Ongoing Development | Aerial photograph of the whole site, wide, 16:9 (since 17 December 2026) | Yes, in the corner of a nearer aerial photograph of the site, as for Amica Residences Orion | "The planned entrance.", a 3D render | No |
| Amica North Residences | Ongoing Development | Aerial photograph of the whole site, framed 16:9 (`wide`) | Waited for, not shown | "The whole site.", a second aerial photograph, also 16:9 | Yes |
| D’Landsource Ville | Ongoing Development | None. Its only picture is the site plan, so the facts card stands in its place | Yes | None | Yes |

Amica Residences Parang (4PH) was called Amica Residences Bataan until 11 December 2026. Its nearby places and travel times were taken off that day, and are not replaced by estimates.

## House Models

Title: "House Models from 51.6 to 206 sqm | Rabino Home Builders"

1. **Heading, "Six houses to choose from."** On black, with no photograph: the breadcrumb, a sentence from the smallest model to the largest, "Book a site visit", and six square tiles, three to a row on wide screens. Each tile is the model's 3D render with its name, floor area, bedrooms and bathrooms, and the whole tile is a link to its page. The Hera's tile says "New".
2. **"Step inside the Melvin."** A still of a bedroom from the walkthrough, labelled "Virtual walkthrough", with a red circle and an arrow on it (not a play button: the walkthrough is not a video), a sentence saying the furniture is virtual staging, and "Start the walkthrough".
3. **Compare, "Side by side."** The six in a table: floor area, storeys ("One", "Two", or "Two and a roof deck", counted from the floor plans), bedrooms and bathrooms. On a narrow screen it scrolls sideways and the names stay in view. A note says the rooms and storeys are as the architect's floor plans give them, and names the four subdivisions where all six are offered, with a word to ask the marketing department which units are available now. Under it, "Contact Us for Pricing and Payment Terms" as a link to the form.

## A house model page

One page per entry in `MODELS`, all from `src/pages/ModelPage.jsx`. Title: "<Name> House Model: <floor area> sqm, <bedrooms> Bedrooms | Rabino Home Builders".

1. **Heading.** On black: the breadcrumb, "House model" ("New house model" for the Hera), the name, an introduction, "Price and terms" with the approved line "Contact Us for Pricing and Payment Terms" as a link to the form, "Ask about <Name>", which opens the form with that model chosen, and, for the Melvin, "Walk through it". Beside the text, the developer's render, whole, labelled "3D render". Below, four figures that count up: floor area, storeys (labelled "Storey", "Storeys" or "Storeys and a roof deck"), bedrooms, bathrooms.

   **From plan to house**, right after the heading (the Melvin, the Joyce, the Kasandra, the Karla, the Athena and the Hera, since 14 December 2026): a scroll story like the building story on Home: the floor plan shows with its dimensions, the floors fill room by room with each room's name and size, the walls rise with the furniture, then the roof, the carport and the fence, and the house ends seen from the street. Six panels give the sizes of the rooms. On the Joyce, the ground floor rises first, then the second floor, then the balcony and the gates. See [melvin-story.md](melvin-story.md), [joyce-story.md](joyce-story.md), [kasandra-story.md](kasandra-story.md), [karla-story.md](karla-story.md), [athena-story.md](athena-story.md) and [hera-story.md](hera-story.md).
2. **The house, "What it includes."** "Offered in": the four subdivisions where the six models are offered, each a link (not Amica Residences Parang (4PH)); the floors of the plan ("Single storey", or "Ground floor, second floor and roof deck"), a link down to the plans; a note that a model offered in a project is not a promise of a unit ready now, and to ask the marketing department which units are available; and what the house includes, as the floor plans give it.
3. **The floor plans.** The architect's plan of each floor, with every room and its measurements in millimetres, labelled "Floor plan". The models have two or three plans side by side under "Floor by floor.", each named under it. The Melvin, the Joyce, the Kasandra, the Karla and the Athena have no plan section: their scroll story shows the plan, so the owner had the section taken off the Melvin on 14 December 2026 (the same rule applies to the others with a story), and their "Floor plan" line in "What it includes." leads to the story instead. (A model with one plan and no story would show it beside "Room by room.") Each plan draws itself from the top as it scrolls into view, and opens on the whole screen, where arrows go from floor to floor.
4. **Melvin only, "Step inside the Melvin."** As on House Models.
5. **Joyce only, the finished house, "Outside and in."** A wide photograph of the carport side beside the heading, then four photographs: the front, the living area twice, the hallway. No label on them (since 12 December 2026). Each opens on the whole screen, where arrows go through all five.
6. **Price and terms, "Ask our marketing department."** A sentence that prices, payment terms, reservation fees and which units are available now are handled by the marketing department, two wide gold links, "Contact Us for Pricing and Payment Terms" and "Contact Us for Reservation Fees", each opening the form with this model chosen, and a card headed "Marketing Department" with the phone, email and Messenger.
7. **Joyce only, sample interiors, "Ideas for the rooms."** Four 3D renders, with no label on them, and a sentence saying they are renders and not photographs. Each opens on the whole screen.
8. **"The other models."** The other five as tiles, then "All house models".

The sections after the heading alternate white and pale grey, in the order they come.

How the six differ today. The rooms, bedrooms and bathrooms follow the architect's floor plans, which the owner made the reference on 11 December 2026; where a flyer differs, the plans win. The plans print no floor area, so the floor areas are still the flyers'.

| | Floor area | Storeys | Bedrooms | Toilet and baths | Extra |
|---|---|---|---|---|---|
| Melvin | 51.6 sqm | One | 2 | 1 | A service area. The walkthrough |
| Joyce | 69 sqm | Two | 2 | 2 | Five photographs, four sample interiors |
| Kasandra | 85 sqm | Two | 2 | 2 | None |
| Karla | 124 sqm | Two | 3 | 3 | A service area |
| Athena | 162 sqm | Two and a roof deck | 3 | 3 (its flyer says 2) | None |
| Hera, new | 206 sqm | Two and a roof deck | 4 | 3 and a powder room (its flyer says 2 and a powder room) | None |

No model page shows a lot area. The walkthrough videos of the Joyce, Kasandra, Karla, Athena and Hera are waited for: until they come, those pages show no walkthrough and no placeholder for one.


## The Melvin walkthrough

Title: "Melvin House Model: Virtual Walkthrough | Rabino Home Builders"

A walk through a finished Melvin house on a dark screen, with no header, footer or logo entrance, driven by the scroll: not a video player. At the top: a link back to the Melvin page, "Virtual walkthrough", a button for each room (Exterior, Living area, Kitchen, 1st bedroom, 2nd bedroom, Bathroom) and "Book a site visit". On the right, a rail with a dot for each stop.

It opens on the video's first picture, the company's logo over the street, with "Scroll to walk through". Scrolling down walks through the house, from the street to the bathroom, and scrolling up walks back; a room button goes straight to that room. After the bathroom, the end of the page rises over the last picture: "That was the Melvin.", its floor area, bedrooms and toilet and bath, "Book a site visit", a link back to its page, "Walk through again" and a note on the virtual staging. On a phone held upright, the room's name stands in large type above the picture, and the room buttons are under it. The details are in [behaviour.md](behaviour.md).

## How to Buy

Title: "How to Buy a Lot or House | Rabino Home Builders Corporation"

1. **Heading.** A photograph of the living area and stairs inside a finished house, "Four steps, in order.", an introduction, and "Book a site visit".
2. **The four steps, "From visit to keys."** Visit the site, reserve, pay the down payment, pay the balance monthly. Kept as they were, at the owner's word.
3. **Price and terms, "Ask our marketing department."** A sentence that prices, payment terms, reservation fees and the lots available are handled by the marketing department, and to ask them which financing applies and what to bring; the two wide gold links, "Contact Us for Pricing and Payment Terms" and "Contact Us for Reservation Fees"; and the marketing department's card with the phone, email and Messenger.

The sample computation, the list of financing per model and the questions ("Asked often.") were taken off on 11 December 2026. The questions are deferred: a chatbot is planned to answer them later, outside this update.

## About

Title: "About Rabino Home Builders Corporation | Orion, Bataan"

1. **Heading.** A photograph of the entrance of Amica Residences 2, its gate and sign, "In business since August 2020." and an introduction.
2. **The company, "From August 2020 to today."** A two-line timeline: August 2020, when the company started, and 158 employees today. (Until 12 December 2026 it began with the 2014 single proprietorship.)
3. **Vision and mission, "Where we are going."** On black, side by side from 900 px wide, each under a gold rule: the Vision (its first sentence large, then the second) and the Mission (its sentence large, then "We are committed to:" and its seven commitments). Word for word from the company profile, added 12 December 2026.
4. **What we do, "Land and homes."** The five subdivisions, each with its place and status label, and the six house models ("From the Melvin, 51.6 sqm with 2 bedrooms, to the Hera, 206 sqm with 4."), each with a link, three to a row.
5. **The office, "Find us in Orion."** The address of the RHBC Corporate Building, the office hours, a Google Maps link, and a box with the registration: the SEC registration number, CS202006720.

## Contact

Title: "Book a Site Visit | Contact Rabino Home Builders Corporation"

1. **Heading.** A lower photograph of the land at Amica Residences Parang (4PH), "Book a site visit." and an introduction.
2. **The form, "Request a visit".** Name, mobile number, email (optional), what you would like to see, preferred date (optional), message (optional), and consent. The request goes straight to the office's inbox through Netlify Forms; see [behaviour.md](behaviour.md) for what happens when it is sent.
3. **The office card.** Address, phone (with "Marketing Department" under it), email, office hours, a Messenger button, and a Google Maps link.

The address `/contact/#visit` jumps to the form. Adding `?about=<name>` selects that subdivision or model in the list.

## Thank you

Title: "Thank You | Rabino Home Builders Corporation"

A confirmation that the request has reached the office, with the marketing department's phone number and links to Projects and House Models. Visitors reach it only after Netlify has taken their request. If it has not, the form stays on its page and says so ([behaviour.md](behaviour.md)).

## Privacy Policy and Terms of Use

Titles: "Privacy Policy | Rabino Home Builders Corporation" and "Terms of Use | Rabino Home Builders Corporation"

From 900 pixels wide, the heading stays on the left while the text scrolls on the right. The Privacy Policy follows the Data Privacy Act of 2012: what is collected, why, who sees it, how long it is kept, the visitor's rights, and how to reach the company. The Terms of Use cover: information only, prices and availability, pictures and plans, licences, links to other sites, ownership, governing law, and contact.

The owner approved both texts for publication on 11 December 2026. That is the owner's approval, not a lawyer's review. One sentence of the Terms changed after it, the same day, when the "3D render" labels came off the pictures: under "Pictures and plans", "Every picture on this website is labelled as an actual photo, a 3D render, or a site plan." became "Pictures labelled “Actual photo” are photographs. Pictures without that label may be 3D renders, …", so that it stays true; on 12 December 2026, when the "Actual photo" labels came off too, it became "Some pictures on this site are 3D renders, which show how something is designed to look and may differ from what is built." The owner has not yet seen the new sentence. Both read "Last updated December 11, 2026". The Privacy Policy's "How it reaches us" says that a request goes through the website host, Netlify, to the office's inbox. Both are linked from the footer of every page, and the Privacy Policy also from the consent line of both forms.

## Page not found

Title: "Page Not Found | Rabino Home Builders Corporation"

A short message, a large "404" on a black card with the ridge line at its foot, and three links: View projects, How to buy, Contact the office.
