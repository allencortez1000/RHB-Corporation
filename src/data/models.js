// The house models, smallest first. Each has a tile on House Models and a page of its own at house-models/<slug>/
// (src/pages/ModelPage.jsx). The facts are from the developer's flyers of December 2026, kept with their 3D renders in
// client-photos/model-houses/. A fact the flyers do not give is left out, and the page shows a placeholder instead.
//   intro      the first paragraph of the model's page
//   render     the developer's 3D render of the outside: file (up to 1400 px wide), small (720 px), alt,
//              pos = which part a tile keeps when it crops the picture square (CSS object-position)
//   floor, lot areas in sqm, as text: a range is written '100–120'
//   bedrooms, baths   numbers; baths counts the toilet and baths, a powder room is only listed in rooms
//   rooms      what the house includes, in the flyer's words
//   price      the total contract price; from: true when the flyer says "starting at"
//   pay        the published payment terms, or null when the flyer gives none:
//                kind        'in-house' or 'pag-ibig' (financing)
//                reservation, down   the reservation fee and the down payment after it
//                downMonths  [term, monthly amount] for the down payment, or null when not known for certain
//                balance     what is left after the down payment: the balance, or the Pag-IBIG loan
//                balanceTerms  [term, monthly amount] for it
//   where      the slug of the project in PROJECTS where a finished house of this model stands, when known
//   isNew      the flyer announces the model as newly launched
//   walk       the virtual walkthrough (src/pages/Walkthrough.jsx), when there is one: see below
//   photos, ideas   Joyce only: photographs of a finished house, and sample interiors (3D renders)
//   lead       Joyce only: a wide photograph (16:10; file, small, alt) shown beside the heading of the photographs
//
// Two mistakes in the flyers are corrected here, and were reported to the owner on 10 December 2026: the Melvin flyer
// prints the balance as 2,300,000 (₱2,950,000 less ₱50,000 and ₱540,000 is ₱2,360,000, which its own 60 monthly
// payments of ₱39,334 also give) and the 12 monthly down payments as 49,167 (₱540,000 over 12 months is ₱45,000).
// The Kasandra flyer gives "12 months 22,916" and "6 months 45,833": ₱550,000 over 24 and over 12 months, so either the
// months or the amounts are wrong. Its page shows a placeholder until the office says which.
export const MODELS = [
  {
    slug: 'melvin', name: 'Melvin',
    intro: 'Melvin has 51.6 sqm of floor area on an 80 sqm lot: two bedrooms, a toilet and bath, a living area, a dining area, a kitchen and a carport.',
    render: { file: 'model-melvin.jpg', small: 'model-melvin-720.jpg', pos: '38% 50%', alt: '3D render of the Melvin house model at dusk: a single-storey house with a carport, a white car and a wood-panelled gate' },
    floor: '51.6', lot: '80', bedrooms: 2, baths: 1,
    rooms: ['2 bedrooms', '1 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Carport'],
    price: '₱2,950,000',
    pay: {
      kind: 'in-house', reservation: '₱50,000',
      down: '₱540,000', downMonths: [['6 months', '₱90,000'], ['12 months', '₱45,000'], ['24 months', '₱22,500']],
      balance: '₱2,360,000', balanceTerms: [['5 years at 0%', '₱39,334'], ['10 years at 7.1%', '₱28,084.88']],
    },
    where: 'amica-residences-2',
    // The video (public/assets/video, 1920 x 1080, 40 s, no sound) moves through the house in cuts at 12, 15, 20, 25,
    // 30 and 35 seconds, found by comparing its frames. Its own words name each room and say the furniture is
    // virtual staging, so the page adds no titles over it. stops: [room, from, to] in seconds; each stop plays from
    // `from` and holds on the frame at `to`. The outside holds at 11.3 s, while the title is still on the street.
    // again: where the outside starts when it is chosen again, after the logo has cleared. length: the video's seconds.
    walk: {
      video: 'melvin-walkthrough.mp4', poster: 'walk-melvin-poster.jpg', length: 40,
      still: { file: 'walk-melvin-bedroom-1600.jpg', small: 'walk-melvin-bedroom-800.jpg', alt: 'The first bedroom of the Melvin house, from the virtual walkthrough' },
      stops: [['Exterior', 0, 11.3], ['Living area', 12, 14.9], ['Kitchen', 15, 19.9], ['1st bedroom', 20, 24.9], ['2nd bedroom', 25, 29.9], ['Kitchen', 30, 34.9], ['Bathroom', 35, 39.9]],
      again: 3,
    },
  },
  {
    slug: 'joyce', name: 'Joyce',
    intro: 'Joyce has 69 sqm of floor area on an 80 sqm lot: two bedrooms, two toilet and bath, a carport, a terrace and a fence, with stainless steel railings and gutters.',
    render: { file: 'model-joyce.jpg', small: 'model-joyce-720.jpg', pos: '50% 42%', alt: '3D render of the Joyce house model at dusk: a two-storey house with a balcony, behind a steel gate and fence' },
    floor: '69', lot: '80', bedrooms: 2, baths: 2,
    rooms: ['2 bedrooms', '2 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Terrace', 'Fence', 'Stainless steel gutter', 'Stainless steel railing', 'Stainless steel fence'],
    price: '₱3,600,000',
    pay: {
      kind: 'in-house', reservation: '₱50,000',
      down: '₱670,000', downMonths: [['6 months', '₱111,667'], ['12 months', '₱55,834'], ['24 months', '₱27,917']],
      balance: '₱2,880,000', balanceTerms: [['5 years at 0%', '₱48,000'], ['10 years at 7.1%', '₱34,273.08']],
    },
    where: null,
    lead: { file: 'joyce-courtyard-1536.jpg', small: 'joyce-courtyard-960.jpg', alt: 'A finished Joyce house seen from inside the gate: the carport under the three upper windows, and the balcony over the front door' },
    photos: [
      ['joyce-front.jpg', 'The front of the Joyce house model'],
      ['joyce-living.jpg', 'The living area and stairs of the Joyce house model'],
      ['joyce-living-2.jpg', 'The living area of the Joyce house model, seen from the far end'],
      ['joyce-hallway.jpg', 'The hallway beside the stairs in the Joyce house model'],
    ],
    ideas: [
      ['interior-bedroom-render.jpg', '3D render of a sample bedroom'],
      ['interior-bedroom-2-render.jpg', '3D render of a second sample bedroom'],
      ['interior-dining-render.jpg', '3D render of a sample dining area'],
      ['interior-bathroom-render.jpg', '3D render of a sample bathroom'],
    ],
  },
  {
    slug: 'kasandra', name: 'Kasandra',
    intro: 'Kasandra has 85 sqm of floor area on an 80 sqm lot: two bedrooms, two toilet and bath, a living area, a dining area, a kitchen, a balcony, a garden area and a carport.',
    render: { file: 'model-kasandra.jpg', small: 'model-kasandra-720.jpg', pos: '62% 50%', alt: '3D render of the Kasandra house model: a two-storey house with a long balcony, behind a gate, among tall trees' },
    floor: '85', lot: '80', bedrooms: 2, baths: 2,
    rooms: ['2 bedrooms', '2 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Balcony', 'Garden area'],
    price: '₱4,100,000',
    pay: {
      kind: 'pag-ibig', reservation: '₱50,000',
      down: '₱550,000', downMonths: null,
      balance: '₱3,500,000', balanceTerms: [['5 years', '₱69,269.09'], ['10 years', '₱41,651.31'], ['15 years', '₱33,732.15'], ['20 years', '₱31,161.31'], ['25 years', '₱30,459.55'], ['30 years', '₱30,857.90']],
    },
    where: null,
  },
  {
    slug: 'karla', name: 'Karla',
    intro: 'Karla has 124 sqm of floor area on a lot of 100 to 120 sqm: three bedrooms, three bathrooms, a spacious living area, a modern kitchen, a balcony, a fence and gate, and a vault-type door.',
    render: { file: 'model-karla.jpg', small: 'model-karla-720.jpg', pos: '50% 40%', alt: '3D render of the Karla house model at dusk: a two-storey house with a glass balcony, behind a fence clad in white marble' },
    floor: '124', lot: '100–120', bedrooms: 3, baths: 3,
    rooms: ['3 bedrooms', '3 bathrooms', 'Spacious living area', 'Modern kitchen', 'Balcony', 'Fence and gate', 'Vault-type door'],
    price: '₱5,500,000', from: true,
    pay: null,
    where: null,
  },
  {
    slug: 'athena', name: 'Athena',
    intro: 'Athena has 162 sqm of floor area on an 80 sqm lot: three bedrooms, two common toilet and bath, a living room, a dining area, a carport and a roof deck.',
    render: { file: 'model-athena.jpg', small: 'model-athena-720.jpg', pos: '50% 38%', alt: '3D render of the Athena house model at dusk: a narrow house of three floors with wooden screens, a roof deck and a car in its carport' },
    floor: '162', lot: '80', bedrooms: 3, baths: 2,
    rooms: ['3 bedrooms', '2 common toilet and bath', 'Living room', 'Dining area', 'Carport', 'Roof deck'],
    price: '₱6,800,000', from: true,
    pay: null,
    where: null,
  },
  {
    slug: 'hera', name: 'Hera',
    intro: 'Hera is the largest of the six and newly launched: 206 sqm of floor area on a lot of 100 to 120 sqm, with four bedrooms, two common toilet and bath, a powder room, a carport, and a fence and gate.',
    render: { file: 'model-hera.jpg', small: 'model-hera-720.jpg', pos: '46% 50%', alt: '3D render of the Hera house model at dusk: a white house with an arched window and a curved balcony, behind a gate with the number 28' },
    floor: '206', lot: '100–120', bedrooms: 4, baths: 2,
    rooms: ['4 bedrooms', '2 common toilet and bath', '1 powder room', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Fence and gate'],
    price: '₱8,000,000',
    pay: null,
    where: null, isNew: true,
  },
];

// The rooms of a walkthrough for its menu: each room once, in the order the video first reaches it, with that stop.
export const walkRooms = walk => walk.stops.reduce((list, [room], i) => (list.some(r => r[0] === room) ? list : [...list, [room, i]]), []);
