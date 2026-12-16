// The company's details and the content that repeats across pages. Change a fact here, then rebuild.
// Do not invent a fact: if something is not known for certain, use <K what="…" /> on the page instead, or <Pending>
// when the owner has decided to leave it off the site until it comes (src/components/ui.jsx).
//
// The owner's decisions of 11 December 2026 ("Website Update Requirements") are the source of truth: no prices,
// payment terms, reservation fees, lot sizes or lot types on the site. The approved words for them are in ASK.
import OUTLINE_JSON from '../../_build/logo-outline.json';

// The official domain. Used for canonical links, Open Graph, sitemap.xml and robots.txt. Not published there yet:
// the site goes on it only after the launch checks and the owner's word (docs/deployment.md).
export const SITE_URL = 'https://rabinohomebuilders.estate';
// Written as <lastmod> in the sitemap. Fixed text: change it by hand when the content changes.
export const TODAY = '2026-12-11';

export const F = {
  name: 'Rabino Home Builders Corporation',
  tagline: 'Turning Dreams into Possibilities.',
  street: 'RHBC Corporate Bldg., Damulog Road, Brgy. Daang Pare',
  town: 'Orion', province: 'Bataan', zip: '2102',
  // the number rings the marketing department (phoneTo), which handles lots, prices and terms
  phone: '(047) 643-0266', tel: '+63476430266', phoneTo: 'Marketing Department',
  email: 'admin@rabinohomebuilders.estate',
  hours: 'Monday to Saturday, 9 a.m. to 5 p.m.', //  : a time never breaks from its a.m. or p.m.
  // the same hours for search engines (the structured data in src/lib/seo.js): keep the two in step
  open: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '17:00' },
  fb: 'https://www.facebook.com/rabinohomebuilderscorp',
  messenger: 'https://m.me/rabinohomebuilderscorp',
  maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('RHBC Corporate Building, Damulog Road, Daang Pare, Orion, Bataan'),
};

// The approved words in place of prices, terms and lots. Each shows as a link to the site visit form.
export const ASK = {
  price: 'Contact Us for Pricing and Payment Terms',
  sizes: 'Contact Us for Available Lot Sizes',
  types: 'Contact Us for Available Lot Types',
  reservation: 'Contact Us for Reservation Fees',
};

// A project's development status, as the owner gave it.
// dev was "Under Development" until 12 December 2026, when it became "Ongoing Development".
// soon: an upcoming project, announced for 2027 (the owner's word, 16 December 2026).
export const STATUS = { rfo: 'Ready for Occupancy (RFO)', dev: 'Ongoing Development', soon: 'Upcoming (2027)' };

// status is a key of STATUS.
// models: the six house models are offered there (all but Amica Residences Parang (4PH)). Offered is not a promise
// of a unit ready now: the pages send the visitor to marketing for what is available.
// dhsud: the License to Sell and Certificate of Registration numbers, both issued by DHSUD Region 3, read from the
// certificates the owner showed on 10 December 2026. Only the numbers go on the site: the certificates also carry
// tax numbers, receipts and the landowners' names, which stay off it. A project without dhsud shows no numbers.
// lts is a list when a project has more than one License to Sell.
// card is null when there is no picture, plan when there is no site plan. Both are waited for, not guessed.
export const PROJECTS = [
  {
    slug: 'amica-residences-orion', name: 'Amica Residences Orion', status: 'rfo', models: true,
    where: 'Brgy. Sabatan, Orion, Bataan', town: 'Orion',
    dhsud: { lts: '0001407', cr: '0001365' },
    title: 'Amica Residences Orion | Lots in Sabatan, Orion, Bataan',
    desc: 'Amica Residences Orion is a subdivision by Rabino Home Builders Corporation in Brgy. Sabatan, Orion, Bataan. See the site development plan and book a site visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Sabatan, Orion, Bataan.',
    // sign: its two signs reach close to both edges of the picture (the letters start about 48 px in from each side of
    // 900), so wherever it is framed it is 16:9 and kept still: a 4:3 frame, or the slow zoom of a row, cuts letters.
    card: { img: 'amica-orion-entrance-render.jpg', alt: '3D render of the entrance road and gate of Amica Residences Orion', sign: true },
    plan: { img: 'amica-orion-site-plan.jpg', alt: 'Site development plan of Amica Residences Orion, showing its lots, roads and open spaces' },
    more: null,
  },
  {
    // The owner's word (11 December 2026): the barangay is "Daan Pare", as its DHSUD papers spell it. The office's
    // address keeps "Daang Pare" until the owner says otherwise.
    // Both pictures are of its entrance: the sign reads "Amica Residences 2". The close-up of the sign needs a frame of
    // its own: in a short band, or beside the plate of its row on Projects, it loses letters. So the view with the gate
    // is its card, and the photo of the bands at the top of Projects and About. The close-up is also the About band on
    // Home, which is made as tall as its letters need. pos centres the sign's letters in the 4:3 frame of the close-up.
    slug: 'amica-residences-2', name: 'Amica Residences 2', status: 'rfo', models: true,
    where: 'Brgy. Daan Pare, Orion, Bataan', town: 'Orion',
    dhsud: { lts: '0001406', cr: '0001364' },
    title: 'Amica Residences 2 | Lots in Daan Pare, Orion, Bataan',
    desc: 'Amica Residences 2 is a subdivision by Rabino Home Builders Corporation in Brgy. Daan Pare, Orion, Bataan. See its DHSUD licence and book a site visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Daan Pare, Orion, Bataan, the same barangay as the company’s office.',
    card: { img: 'hero-entrance-1600.jpg', srcset: [['hero-entrance-960.jpg', 960], ['hero-entrance-1600.jpg', 1600]], alt: 'The entrance of Amica Residences 2: the gate, and the steel letters of its sign among planting' },
    plan: null,
    more: { img: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], pos: '75% 50%', alt: 'The steel letters of the Amica Residences 2 sign, among planting at its entrance', title: 'At the entrance.', text: 'The steel sign of Amica Residences 2, beside its gate. Like the picture at the top of this page, it is a photograph.' },
  },
  {
    // Called Amica Residences Bataan until 11 December 2026 (its old address redirects: netlify.toml). The nearby
    // places and travel times were taken off, and none of the six house models is offered here.
    // In Sitio Nag-ilog since 12 December 2026, by the owner's word (the address had been D’Landsource Ville's).
    // Its DHSUD numbers were read from the certificates the owner showed on 14 December 2026.
    slug: 'amica-residences-parang-4ph', name: 'Amica Residences Parang (4PH)', status: 'dev', models: false,
    where: 'Sitio Nag-ilog, Brgy. Parang, Bagac, Bataan', town: 'Bagac',
    dhsud: { lts: '0000281', cr: '0000262' },
    title: 'Amica Residences Parang (4PH) | Lots in Sitio Nag-ilog, Bagac',
    desc: 'Amica Residences Parang (4PH), in ongoing development in Sitio Nag-ilog, Brgy. Parang, Bagac, Bataan. See the land and the site plan.',
    intro: 'A subdivision in ongoing development by Rabino Home Builders Corporation in Sitio Nag-ilog, Barangay Parang, Bagac, Bataan, on land that looks toward the mountains.',
    card: { img: 'amica-parang-aerial.jpg', alt: 'Aerial photograph of coconut trees and a mountain at the Amica Residences Parang (4PH) site in Parang, Bagac' },
    plan: { img: 'amica-parang-site-plan.jpg', alt: 'Site development plan of Amica Residences Parang (4PH), showing its lots and roads' },
    more: { img: 'amica-parang-entrance-render.jpg', alt: '3D render of the entrance gate of Amica Residences Parang (4PH)', title: 'The planned entrance.', text: 'How the gate and guardhouse are designed to look. This picture is a 3D render from the developer, not a photograph.' },
  },
  {
    // Two Licenses to Sell, one for its open-market lots and one for its medium-cost lots, and one Certificate of
    // Registration for the whole subdivision.
    // Ready for Occupancy (RFO) until 12 December 2026
    slug: 'amica-north-residences', name: 'Amica North Residences', status: 'dev', models: true,
    where: 'Brgy. Atilano Ricardo, Bagac, Bataan', town: 'Bagac',
    dhsud: { lts: ['0001404', '0001405'], cr: '0001363' },
    title: 'Amica North Residences | Lots in Atilano Ricardo, Bagac, Bataan',
    desc: 'Amica North Residences is a subdivision by Rabino Home Builders Corporation in Brgy. Atilano Ricardo, Bagac, Bataan. See its DHSUD licences and book a visit.',
    intro: 'A subdivision in ongoing development by Rabino Home Builders Corporation in Barangay Atilano Ricardo, Bagac, Bataan.',
    card: null, plan: null, more: null,
  },
  {
    // In Brgy. Parang since 12 December 2026, by the owner's word (Sitio Nag-ilog is Amica Residences Parang (4PH)'s).
    slug: 'dlandsource-ville', name: 'D’Landsource Ville', status: 'dev', models: true,
    where: 'Brgy. Parang, Bagac, Bataan', town: 'Bagac',
    dhsud: { lts: '0001408', cr: '0001367' },
    title: 'D’Landsource Ville | Lots in Parang, Bagac, Bataan',
    desc: 'D’Landsource Ville, a subdivision in ongoing development in Brgy. Parang, Bagac, Bataan. See the site plan and book a visit.',
    intro: 'A subdivision in ongoing development by Rabino Home Builders Corporation in Barangay Parang, Bagac, Bataan.',
    // plan: true says the only picture is a site plan, not a photograph
    card: { img: 'dlandsource-ville-site-plan.jpg', alt: 'Site development plan of D’Landsource Ville', tag: 'Site plan', plan: true },
    plan: { img: 'dlandsource-ville-site-plan.jpg', alt: 'Site development plan of D’Landsource Ville, showing its lots and roads' },
    more: null,
  },
];
// Amica Coast, in the company profile, is left off the site at the owner's word (11 December 2026).

// The upcoming projects, for 2027, added on 16 December 2026 from their site development plans (client-photos/, not
// published). Kept apart from PROJECTS, so the five subdivisions on sale keep their own counts, carousel and wording; each
// still has a page of its own (ALL_PROJECTS). Their plans are shown, at the owner's word (16 December 2026), cut
// from the drawings without the title block (people's names, PRC numbers), the table of lot sizes, the vicinity maps,
// and the note on the neighbouring lot's title in Mariveles (docs/images.md). The lot sizes printed on the plans stay:
// the owner accepted that; the site's words still give none (ASK). All six house models will be offered on them (the
// owner's word, 16 December 2026). No DHSUD numbers are posted yet. Amica Residences Calapan (4PH) is the first project
// outside Bataan, so each one names its province.
export const UPCOMING = [
  {
    slug: 'amica-residences-mariveles-4ph', name: 'Amica Residences Mariveles (4PH)', status: 'soon', models: true,
    where: 'Brgy. Batangas II, Mariveles, Bataan', town: 'Mariveles', province: 'Bataan',
    title: 'Amica Residences Mariveles (4PH) | Upcoming in Mariveles, Bataan',
    desc: 'Amica Residences Mariveles (4PH), an upcoming subdivision by Rabino Home Builders Corporation in Brgy. Batangas II, Mariveles, Bataan, for 2027.',
    intro: 'An upcoming subdivision by Rabino Home Builders Corporation in Barangay Batangas II, Mariveles, Bataan, planned for 2027.',
    card: { img: 'amica-mariveles-site-plan.jpg', alt: 'Site development plan of Amica Residences Mariveles (4PH)', tag: 'Site plan', plan: true },
    plan: { img: 'amica-mariveles-site-plan.jpg', alt: 'Site development plan of Amica Residences Mariveles (4PH), showing its lots, roads, park and commercial area' },
    more: null,
  },
  {
    slug: 'amica-residences-calapan-4ph', name: 'Amica Residences Calapan (4PH)', status: 'soon', models: true,
    where: 'Brgy. Canubing I, Calapan, Oriental Mindoro', town: 'Calapan', province: 'Oriental Mindoro',
    title: 'Amica Residences Calapan (4PH) | Upcoming in Calapan, Mindoro',
    desc: 'Amica Residences Calapan (4PH), an upcoming subdivision by Rabino Home Builders Corporation in Brgy. Canubing I, Calapan, Oriental Mindoro, for 2027.',
    intro: 'An upcoming subdivision by Rabino Home Builders Corporation in Barangay Canubing I, Calapan, Oriental Mindoro, planned for 2027: the company’s first project outside Bataan.',
    card: { img: 'amica-calapan-site-plan.jpg', alt: 'Site development plan of Amica Residences Calapan (4PH)', tag: 'Site plan', plan: true },
    plan: { img: 'amica-calapan-site-plan.jpg', alt: 'Site development plan of Amica Residences Calapan (4PH), showing its lots, roads and park' },
    more: null,
  },
  {
    slug: 'amica-executive-villas', name: 'Amica Executive Villas', status: 'soon', models: true,
    where: 'Brgy. Santo Domingo, Orion, Bataan', town: 'Orion', province: 'Bataan',
    title: 'Amica Executive Villas | Upcoming in Santo Domingo, Orion, Bataan',
    desc: 'Amica Executive Villas, an upcoming subdivision by Rabino Home Builders Corporation in Brgy. Santo Domingo, Orion, Bataan, for 2027.',
    intro: 'An upcoming subdivision by Rabino Home Builders Corporation in Barangay Santo Domingo, Orion, Bataan, planned for 2027.',
    card: { img: 'amica-executive-villas-site-plan.jpg', alt: 'Site development plan of Amica Executive Villas', tag: 'Site plan', plan: true },
    plan: { img: 'amica-executive-villas-site-plan.jpg', alt: 'Site development plan of Amica Executive Villas, showing its lots, roads and park' },
    more: null,
  },
];
// Every project with a page: the five on sale, then the upcoming ones
export const ALL_PROJECTS = [...PROJECTS, ...UPCOMING];

// The house models are in models.js.


// The four steps, kept as they are at the owner's word (11 December 2026).
export const STEPS = [
  ['Visit the site', 'See the lot or the house in person before you decide. Book a visit and we will arrange a time.'],
  ['Reserve', 'A reservation fee holds the lot or house you have chosen.'],
  ['Pay the down payment', 'The down payment can be spread over monthly instalments.'],
  ['Pay the balance monthly', 'The rest is paid in monthly instalments over the agreed term.'],
];

// The moving line under the Home hero: each subdivision's name and its full address (where), as everywhere else
// on the site, then two lines about the company. Odd items are drawn solid, even items in outline.
export const TICKER = [...PROJECTS.flatMap(x => [x.name, x.where]), 'Six house models', 'Since August 2020'];

// The four main menu items. Contact is reached through the "Book a site visit" button instead.
export const NAV = [['projects', 'Projects'], ['house-models', 'House Models'], ['how-to-buy', 'How to Buy'], ['about', 'About']];

// The logo's traced outlines, for the logo entrance only. What stays on screen is always the real logo image.
export const OUTLINE = OUTLINE_JSON;
