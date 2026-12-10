# Pages

What is on each page, in the order a visitor sees it. There are fifteen.

Placeholders are named where they appear. The full list is in [open-items.md](open-items.md).

## Site map

| Page | Address | In the menu | Listed for search engines |
|---|---|---|---|
| Home | `/` | Logo | Yes |
| Projects | `/projects/` | Yes, with a dropdown | Yes |
| Amica Residences Orion | `/projects/amica-residences-orion/` | In the dropdown | Yes |
| Amica Residences Bataan | `/projects/amica-residences-bataan/` | In the dropdown | Yes |
| D’Landsource Ville | `/projects/dlandsource-ville/` | In the dropdown | Yes |
| House Models | `/house-models/` | Yes | Yes |
| How to Buy | `/how-to-buy/` | Yes | Yes |
| About | `/about/` | Yes | Yes |
| Contact | `/contact/` | Through the "Book a site visit" button, and in the phone menu and the footer | Yes |
| Privacy Policy | `/privacy/` | Footer only | Yes |
| Terms of Use | `/terms/` | Footer only | Yes |
| Thank you | `/thank-you/` | No | No |
| Page not found | `/404.html` | No | No |

## On every page

- **Logo entrance.** On the first page of a visit, the logo draws itself on a covering screen, then flies into the header. See [behaviour.md](behaviour.md).
- **Header.** The logo, cut out with nothing behind it but a soft white glow along its outline, on the left. From 960 pixels wide: Projects (with a dropdown of the five subdivisions), House Models, How to Buy and About on a green pill, and a red "Book a site visit" button. Below 960: a green Menu button that opens a full-screen green menu, with Messenger and Call buttons at its foot. The header is clear at the top of the page, so the first photograph runs under it, and turns white once the page scrolls. It slides away while scrolling down and returns when scrolling up.
- **Heading of most pages.** Projects, House Models, How to Buy, About and Contact open the way Home does: a photograph across the full width, the ridge line of the hills at its foot, and a green panel rising into it with the breadcrumb, the heading and the introduction. Some add a white card on the right. See [design-system.md](design-system.md).
- **Footer.** The footer is the page's closing call to action:
  1. A photograph under a flat green tint, with the heading "Come see it for yourself." arriving word by word, the office phone and a Messenger link on the left, and a short "Book a site visit" form on a white card on the right (name, mobile number, what you would like to see, consent).
  2. Four columns: Projects, Company, Visit (address, Google Maps link, office hours), Reach us (phone, email, Messenger).
  3. A legal line: copyright, Privacy Policy, Terms of Use, and the tagline.

  Contact and Thank you show only parts 2 and 3, because they already hold the form or its answer.
- **Action bar on phones.** Below 768 pixels, a bar fixed to the bottom of the screen appears after the first screen has been scrolled past: Message, Call, and a red "Site visit" button.

## Home

Title: "Rabino Home Builders Corporation | Property Developer in Bataan"

1. **Hero.** The front of the office building fills the first screen, under the clear header. On it, in white at the lower left: the headline "Turning dreams into possibilities.", a one-sentence introduction, and the buttons "Book a site visit" and "View projects"; on desktop, "From plan to building ↓" at the lower right leads to the story.
2. **The building story.** A 3D animation of the same building, labelled "3D animation", that plays as the page scrolls: the floor plan, walls only, draws itself, the walls rise, the materials appear, and it ends on the front of the building ([build-story.md](build-story.md)). Six panels on the way, words straight on the animation: (1) "From plan to building. Every building starts as a plan."; (2) "Since 2014. Built on solid ground." with a link down to the About band; (3) the three numbers 2014, 2020 and 120, counting up; (4) "Our communities": the five subdivisions with their place and, where known, lot size, each a link to its page, and a link down to the projects; (5) "Four steps, in order." with the four step titles; (6) "Come see it for yourself." with a button down to the form in the footer. Still versions show the finished building with panel 1 only.
3. **Ticker.** One moving line of project names and places on green.
4. **Facts band.** A photograph of palms under a lime tint with three numbers that count up: 2014 (started as a single proprietorship), 2020 (became a corporation), 120 (employees).
5. **Projects, "Our communities."** On green, five cards, one per subdivision, three to a row: a picture with its label, the name, the place, the lot types and areas where known, and a link. Amica North Residences has no picture yet, so its card shows a placeholder in the picture's place. "See all projects" follows.
6. **House model, "Meet Joyce."** Two photographs, four figures (69 sqm floor area, 80 sqm lot area, 2 bedrooms, 2 toilet and bath), the two total prices, and a link to House Models.
7. **About band.** A full-width photograph of the Amica Residences 2 sign with a green panel rising into its lower edge: "In business since 2014.", a short paragraph, and a link to About.
8. **How to buy, "Four steps, in order."** The four steps in green circles, joined by a dashed path that draws itself as they enter the screen, and a link to How to Buy.

## Projects

Title: "Projects in Bagac and Orion, Bataan | Rabino Home Builders"

1. **Heading.** A photograph of the Amica Residences 2 sign, "Subdivisions in Bagac and Orion." with the introduction "Three in Bagac and two in Orion, each with its own page.", and a white card with a facts list: the number of subdivisions (counted from `PROJECTS`), the towns, the developer.
2. **Five rows**, one per subdivision, alternating sides: a picture with its label, and a green plate with the name, place, lot types, lot area, and the DHSUD License to Sell number (two for Amica North Residences). Placeholders stand where these are not known: the License to Sell of Amica Residences Bataan, the lots of Amica Residences 2 and Amica North Residences, and the picture of Amica North Residences.

## A subdivision page

One page per entry in `PROJECTS`, all from `src/pages/ProjectPage.jsx`.

1. **Heading.** On green: place, name, an introduction, and "Book a site visit". The button opens the Contact form with this subdivision already chosen. Beside the text, the project's picture with its label.
2. **The project at a glance.** A white card over the heading's lower edge: location, lot types, lot area, price and terms (placeholder), status (placeholder), and a placeholder line for the site plan or the photographs when the project has none. When the project has no photograph (its only picture is its site plan, or it has no picture yet), this card stands beside the text in the picture's place instead.
3. **Site development plan, "Where the lots are."** Only when there is a plan: the plan as published by the developer, with a link to open it at full size.
4. **Pictures.** Only when the project has an extra picture with text.
5. **Nearby, "What is close by."** Only when travel times are known.
6. **Paying for a lot, "Reserve, then pay monthly."** How lots are paid for in general, the current price list (placeholder), and a box with the DHSUD License to Sell and Certificate of Registration numbers and the note "Issued by DHSUD Region 3." Amica Residences Bataan's box still holds placeholders.

How the five differ today:

| | Picture in the heading | Site plan | Extra picture | Nearby |
|---|---|---|---|---|
| Amica Residences Orion | The entrance, labelled "3D render" | Yes | None | None |
| Amica Residences 2 | Its gate and sign, labelled "Actual photo" | Placeholder | "At the entrance.", a photograph of its sign | None |
| Amica Residences Bataan | Aerial photograph of the land, labelled "Actual photo" | Yes | "The planned entrance.", a 3D render | Six places, 12 to 25 minutes |
| Amica North Residences | None, so the facts card stands in its place and carries "Photographs" and "Site plan" placeholders | Placeholder | None | None |
| D’Landsource Ville | None. Its only picture is the site plan, so the facts card stands in its place and carries a "Photographs" placeholder | Yes | None | None |

## House Models

Title: "Joyce House Model: 69 sqm, 2 Bedrooms | Rabino Home Builders"

1. **Heading.** A photograph of the courtyard side of the house, "Joyce.", an introduction, "Ask about Joyce" (opens the form with the Joyce model chosen), and a white card with the four figures.
2. **The finished house, "Outside and in."** Four photographs, each labelled "Actual photo".
3. **Features.** The list of what the house includes. Where the model is being built is a placeholder.
4. **Price and terms, "Two ways to buy."** The price table for house only and for house and lot: total price, reservation, 20% down payment, monthly down payment over 12 months, balance, monthly on the balance over 60 months. Below 700 pixels the table becomes two cards. Then the two discounts, and a note that prices can change.
5. **Sample interiors, "Ideas for the rooms."** Four pictures, each labelled "3D render", with a sentence saying they are renders and not photographs.

## How to Buy

Title: "How to Buy a Lot or House | Rabino Home Builders Corporation"

1. **Heading.** A photograph of the living area and stairs inside a finished house, "Four steps, in order.", an introduction, and "Book a site visit".
2. **The four steps.** Visit the site, reserve, pay the down payment, pay the balance monthly.
3. **A sample computation.** The Joyce price table again, as an example of how the stages add up.
4. **Ways to pay.** The cash discounts, and a card, "Financing and requirements", that sends both questions to the marketing team, with the phone, email and Messenger.
5. **Questions, "Asked often."** Five questions that open and close. They are also written into the page's structured data.

## About

Title: "About Rabino Home Builders Corporation | Orion, Bataan"

1. **Heading.** A photograph of the Amica Residences 2 sign, "In business since 2014." and an introduction.
2. **The company, "From one owner to a corporation."** A three-line timeline: 2014, 2020, and 120 employees.
3. **What we do, "Land and homes."** The five subdivisions and the Joyce model, each with a link, three to a row.
4. **The office, "Find us in Orion."** The address of the RHBC Corporate Building, the office hours, a Google Maps link, and a box with the registrations: the SEC registration number, CS202006720, and the DHSUD registration (placeholder).

## Contact

Title: "Book a Site Visit | Contact Rabino Home Builders Corporation"

1. **Heading.** A lower photograph of the land at Amica Residences Bataan, "Book a site visit." and an introduction.
2. **The form, "Request a visit".** Name, mobile number, email (optional), what you would like to see, preferred date (optional), message (optional), and consent. See [behaviour.md](behaviour.md) for what happens when it is sent.
3. **The office card.** Address, phone, email, office hours, a Messenger button, and a Google Maps link.

The address `/contact/#visit` jumps to the form. Adding `?about=<name>` selects that subdivision or model in the list.

## Thank you

Title: "Thank You | Rabino Home Builders Corporation"

A confirmation with the office phone number and links to Projects and House Models. Visitors reach it only once the form is connected to a form service. Until then the form opens the visitor's email app and stays on the same page.

## Privacy Policy and Terms of Use

Titles: "Privacy Policy | Rabino Home Builders Corporation" and "Terms of Use | Rabino Home Builders Corporation"

From 900 pixels wide, the heading stays on the left while the text scrolls on the right. The Privacy Policy follows the Data Privacy Act of 2012: what is collected, why, who sees it, how long it is kept, the visitor's rights, and how to reach the company. The Terms of Use cover: information only, prices and availability, pictures and plans, licences, links to other sites, ownership, governing law, and contact.

Both are drafts and carry a placeholder asking for a legal review.

## Page not found

Title: "Page Not Found | Rabino Home Builders Corporation"

A short message, a large "404" on a green card with the ridge line at its foot, and three links: View projects, How to buy, Contact the office.
