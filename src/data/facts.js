// The company's details and the content that repeats across pages. Change a fact here, then rebuild.
// Do not invent a fact: if something is not known for certain, use <K what="…" /> on the page instead.
import OUTLINE_JSON from '../../_build/logo-outline.json';

// Placeholder until the real domain is chosen. Used for canonical links, Open Graph, sitemap.xml and robots.txt.
export const SITE_URL = 'https://rabino-domain-kulang.example';
// Written as <lastmod> in the sitemap. Fixed text: change it by hand when the content changes.
export const TODAY = '2026-12-09';

export const F = {
  name: 'Rabino Home Builders Corporation',
  tagline: 'Turning Dreams into Possibilities.',
  street: 'RHBC Corporate Bldg., Damulog Road, Brgy. Daang Pare',
  town: 'Orion', province: 'Bataan', zip: '2102',
  phone: '(047) 275-0482', tel: '+63472750482',
  email: 'rabinobuildersmrktng.bataan@gmail.com',
  hours: 'Monday to Saturday, 9 a.m. to 5 p.m.', //  : a time never breaks from its a.m. or p.m.
  // the same hours for search engines (the structured data in src/lib/seo.js): keep the two in step
  open: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '17:00' },
  fb: 'https://www.facebook.com/rabinohomebuilderscorp',
  messenger: 'https://m.me/rabinohomebuilderscorp',
  maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('RHBC Corporate Building, Damulog Road, Daang Pare, Orion, Bataan'),
};

// place and size are the short forms on the Home hero's card. size is the lot area, shortened.
// dhsud: the License to Sell and Certificate of Registration numbers, both issued by DHSUD Region 3, read from the
// certificates the owner showed on 10 December 2026. Only the numbers go on the site: the certificates also carry
// tax numbers, receipts and the landowners' names, which stay off it. A project without dhsud shows placeholders.
// lts is a list when a project has more than one License to Sell.
// What is not known yet is null: lotTypes, lotArea and size; card when there is no picture; plan when there is no
// site plan. The pages show a placeholder in its place, except the story on Home, which leaves the size out.
export const PROJECTS = [
  {
    slug: 'amica-residences-orion', name: 'Amica Residences Orion', place: 'Sabatan, Orion', size: '100 sqm',
    where: 'Brgy. Sabatan, Orion, Bataan', town: 'Orion', lotTypes: 'Inner, corner and commercial lots', lotArea: '100 sqm',
    dhsud: { lts: '0001407', cr: '0001365' },
    title: 'Amica Residences Orion | Lots in Sabatan, Orion, Bataan',
    desc: 'Amica Residences Orion is a subdivision by Rabino Home Builders Corporation in Brgy. Sabatan, Orion, Bataan. See the site development plan and book a site visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Sabatan, Orion, Bataan, laid out in inner, corner and commercial lots.',
    card: { img: 'amica-orion-entrance-render.jpg', alt: '3D render of the entrance road and gate of Amica Residences Orion', tag: '3D render' },
    plan: { img: 'amica-orion-site-plan.jpg', alt: 'Site development plan of Amica Residences Orion, with inner, corner and commercial lots marked' },
    more: null,
  },
  {
    // Its DHSUD papers spell the barangay "Daan Pare"; the site uses "Daang Pare", as in the office's address.
    // Both pictures are of its entrance: the sign reads "Amica Residences 2".
    slug: 'amica-residences-2', name: 'Amica Residences 2', place: 'Daang Pare, Orion', size: null,
    where: 'Brgy. Daang Pare, Orion, Bataan', town: 'Orion', lotTypes: null, lotArea: null,
    dhsud: { lts: '0001406', cr: '0001364' },
    title: 'Amica Residences 2 | Lots in Daang Pare, Orion, Bataan',
    desc: 'Amica Residences 2 is a subdivision by Rabino Home Builders Corporation in Brgy. Daang Pare, Orion, Bataan. See its DHSUD licence and book a site visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Daang Pare, Orion, Bataan, the same barangay as the company’s office.',
    card: { img: 'hero-entrance-1600.jpg', srcset: [['hero-entrance-960.jpg', 960], ['hero-entrance-1600.jpg', 1600]], alt: 'The entrance of Amica Residences 2: the gate, and the steel letters of its sign among planting', tag: 'Actual photo' },
    plan: null,
    more: { img: 'hero-signage-1600.jpg', srcset: [['hero-signage-960.jpg', 960], ['hero-signage-1600.jpg', 1600]], alt: 'The steel letters of the Amica Residences 2 sign, among planting at its entrance', tag: 'Actual photo', title: 'At the entrance.', text: 'The steel sign of Amica Residences 2, beside its gate. Like the picture at the top of this page, it is a photograph.' },
  },
  {
    slug: 'amica-residences-bataan', name: 'Amica Residences Bataan', place: 'Parang, Bagac', size: '80 sqm',
    where: 'Brgy. Parang, Bagac, Bataan', town: 'Bagac', lotTypes: 'Inner, corner and commercial lots', lotArea: '80 sqm',
    title: 'Amica Residences Bataan | Lots in Parang, Bagac, Bataan',
    desc: 'Amica Residences Bataan is a subdivision by Rabino Home Builders Corporation in Brgy. Parang, Bagac, Bataan. See the land, the site plan and nearby landmarks.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Parang, Bagac, Bataan, on land that looks toward the mountains, laid out in inner, corner and commercial lots.',
    card: { img: 'amica-bataan-aerial.jpg', alt: 'Aerial photograph of coconut trees and a mountain at the Amica Residences Bataan site in Parang, Bagac', tag: 'Actual photo' },
    plan: { img: 'amica-bataan-site-plan.jpg', alt: 'Site development plan of Amica Residences Bataan, with inner, corner and commercial lots marked' },
    more: { img: 'amica-bataan-entrance-render.jpg', alt: '3D render of the entrance gate of Amica Residences Bataan', tag: '3D render', title: 'The planned entrance.', text: 'How the gate and guardhouse are designed to look. This picture is a 3D render from the developer, not a photograph.' },
    near: [
      ['Bagac Municipal Hall', 12], ['Philippine-Japanese Friendship Tower', 13], ['Las Casas Filipinas de Acuzar', 17],
      ['St. Catherine of Alexandria Parish', 17], ['Vista Mall Bataan', 20], ['Mt. Samat National Shrine', 25],
    ],
  },
  {
    // Two Licenses to Sell, one for its open-market lots and one for its medium-cost lots, and one Certificate of
    // Registration for the whole subdivision.
    slug: 'amica-north-residences', name: 'Amica North Residences', place: 'Atilano Ricardo, Bagac', size: null,
    where: 'Brgy. Atilano Ricardo, Bagac, Bataan', town: 'Bagac', lotTypes: null, lotArea: null,
    dhsud: { lts: ['0001404', '0001405'], cr: '0001363' },
    title: 'Amica North Residences | Lots in Atilano Ricardo, Bagac, Bataan',
    desc: 'Amica North Residences is a subdivision by Rabino Home Builders Corporation in Brgy. Atilano Ricardo, Bagac, Bataan. See its DHSUD licences and book a visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Barangay Atilano Ricardo, Bagac, Bataan.',
    card: null, plan: null, more: null,
  },
  {
    slug: 'dlandsource-ville', name: 'D’Landsource Ville', place: 'Nag-ilog, Bagac', size: '80 and 160 sqm',
    where: 'Nag-ilog, Brgy. Parang, Bagac, Bataan', town: 'Bagac', lotTypes: 'Inner, corner and commercial lots', lotArea: '80 sqm inner and corner, 160 sqm commercial',
    dhsud: { lts: '0001408', cr: '0001367' },
    title: 'D’Landsource Ville | Lots in Nag-ilog, Parang, Bagac, Bataan',
    desc: 'D’Landsource Ville is a subdivision by Rabino Home Builders Corporation in Nag-ilog, Brgy. Parang, Bagac, Bataan. See the site plan and book a visit.',
    intro: 'A subdivision by Rabino Home Builders Corporation in Nag-ilog, Barangay Parang, Bagac, Bataan, laid out in inner, corner and commercial lots.',
    // plan: true says the only picture is a site plan, not a photograph
    card: { img: 'dlandsource-ville-site-plan.jpg', alt: 'Site development plan of D’Landsource Ville', tag: 'Site plan', plan: true },
    plan: { img: 'dlandsource-ville-site-plan.jpg', alt: 'Site development plan of D’Landsource Ville, with inner, corner and commercial lots marked' },
    more: null,
  },
];

export const JOYCE = {
  stats: [['69', 'sqm', 'Floor area'], ['80', 'sqm', 'Lot area'], ['2', '', 'Bedrooms'], ['2', '', 'Toilet and bath']],
  features: ['2 bedrooms', 'Living area', 'Dining area', 'Kitchen', '2 toilet and bath', 'Carport', 'Terrace', 'Fence', 'Stainless steel gutter', 'Stainless steel railing', 'Stainless steel fence'],
  // [label, house only, house and lot]. The first row also feeds the two prices on Home.
  rows: [
    ['Total price', '₱3,000,000', '₱3,800,000'],
    ['Reservation', '₱50,000', '₱75,000'],
    ['20% down payment', '₱600,000', '₱760,000'],
    ['Monthly down payment, 12 months', '₱50,000', '₱63,334'],
    ['Balance', '₱2,350,000', '₱2,965,000'],
    ['Monthly on the balance, 60 months', '₱39,167', '₱49,417'],
  ],
};

// The company in three numbers: [number, label]. Shown in the facts band on Home and in the Home hero's third chapter.
export const NUMBERS = [[2014, 'Started as a single proprietorship'], [2020, 'Became a corporation'], [120, 'Employees']];

export const STEPS = [
  ['Visit the site', 'See the lot or the house in person before you decide. Book a visit and we will arrange a time.'],
  ['Reserve', 'A reservation fee holds the lot or house you have chosen.'],
  ['Pay the down payment', 'The down payment can be spread over monthly instalments.'],
  ['Pay the balance monthly', 'The rest is paid in monthly instalments over the agreed term.'],
];

// The moving line under the Home hero. Odd items are drawn solid, even items in outline: keep name, place, name, place.
export const TICKER = ['Amica Residences Orion', 'Sabatan, Orion', 'Amica Residences 2', 'Daang Pare, Orion', 'Amica Residences Bataan', 'Parang, Bagac', 'Amica North Residences', 'Atilano Ricardo, Bagac', 'D’Landsource Ville', 'Nag-ilog, Bagac', 'Joyce house model', 'Inner, corner and commercial lots', 'Orion, Bataan', 'Since 2014'];

// Shown on How to Buy and written into its FAQPage structured data. Answer only from what the company has published.
export const FAQ = [
  ['Do you sell lots, houses, or both?', `Both. ${F.name} sells lots in its subdivisions in Bagac and Orion, and builds the Joyce house model, which is offered as house only or as house and lot.`],
  ['Can I pay in instalments?', 'Yes. For the Joyce house model, the published terms are a reservation fee, a 20% down payment spread over 12 months, and the balance over 60 months. Terms for lots differ per project, so ask the office for the current price list.'],
  ['Is there a discount for paying in cash?', 'The published Joyce terms list 5% off for spot cash and 2.5% off for a 50% down payment. Ask the office to confirm the discount that applies when you buy.'],
  ['Where is your office?', `${F.street}, ${F.town}, ${F.province} ${F.zip}.`],
  ['How do I book a site visit?', `Fill in the form on the Contact page, send a message on Messenger, or call the office on ${F.phone}.`],
];

// The four main menu items. Contact is reached through the "Book a site visit" button instead.
export const NAV = [['projects', 'Projects'], ['house-models', 'House Models'], ['how-to-buy', 'How to Buy'], ['about', 'About']];

// The logo's traced outlines, for the logo entrance only. What stays on screen is always the real logo image.
export const OUTLINE = OUTLINE_JSON;
