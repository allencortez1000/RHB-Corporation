// The house models, smallest first. Each has a tile on House Models and a page of its own at house-models/<slug>/
// (src/pages/ModelPage.jsx). Its specifications follow the architect's floor plans (client-photos/model-houses/
// floor-plans/, not published): where a flyer of December 2026 differs from the plans, the plans win, as the owner
// decided on 11 December 2026. The plans print no floor area, so floor comes from the flyers (KULANG.md lists it).
// No prices, payment terms or reservation fees: the owner had them taken off on 11 December 2026 (ASK in facts.js).
//   intro      the first paragraph of the model's page
//   render     the developer's 3D render of the outside: file (up to 1400 px wide), small (720 px), alt,
//              pos = which part a tile keeps when it crops the picture square (CSS object-position)
//   floor      the floor area in sqm, as text, from the flyer
//   bedrooms, baths   numbers, counted on the plans; baths counts the toilet and baths, a powder room is only listed
//              in rooms
//   rooms      what the house includes: the plans' rooms, in the flyer's words where the two agree
//   plans      the floor plans, from the architect's sheets: [floor, alt] for each floor, lowest first. floor is
//              'ground', 'second' or 'roofdeck'; the pictures are plan-<slug>-<floor>.webp and -800.webp in
//              public/assets/img, made by _build/make-plans.mjs. They also give the number of storeys.
//   where      the slug of the project in PROJECTS where the finished house of the walkthrough stands
//   isNew      the flyer announces the model as newly launched
//   story      the scroll story from the floor plan to the finished house, right after the heading (components/
//              ModelStory.jsx, docs/melvin-story.md, docs/joyce-story.md, docs/kasandra-story.md,
//              docs/karla-story.md, docs/athena-story.md, docs/hera-story.md): the Melvin, the Joyce, the Kasandra,
//              the Karla, the Athena and the Hera
//   walk       the virtual walkthrough (src/pages/Walkthrough.jsx), when there is one: see below. The Melvin's is the
//              only one; the other five are waited for and show none (KULANG.md)
//   photos, ideas   Joyce only: photographs of a finished house (the owner confirmed them on 11 December 2026), and
//              sample interiors (3D renders)
//   lead       Joyce only: a wide photograph (16:10; file, small, alt) shown beside the heading of the photographs
//
// Where each model is offered is in PROJECTS (facts.js, models: true): every project but Amica Residences Parang (4PH).
export const MODELS = [
  {
    slug: 'melvin', name: 'Melvin',
    intro: 'Melvin is a single-storey house with 51.6 sqm of floor area: two bedrooms, a toilet and bath, a living area, a dining area, a kitchen, a service area and a carport.',
    render: { file: 'model-melvin.jpg', small: 'model-melvin-720.jpg', pos: '38% 50%', alt: '3D render of the Melvin house model at dusk: a single-storey house with a carport, a white car and a wood-panelled gate' },
    floor: '51.6', bedrooms: 2, baths: 1,
    rooms: ['2 bedrooms', '1 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Service area', 'Carport'],
    plans: [
      ['ground', 'Floor plan of the Melvin, with measurements in millimetres: the carpark, the service area, the kitchen, the dining area, the living room, the common toilet and bath, and bedrooms 1 and 2'],
    ],
    where: 'amica-residences-2',
    story: true,
    // The walkthrough: the developer's 40-second video (client-photos/video/melvin_walkthrough.mp4, 1920 x 1080, no
    // sound), cut into 10 pictures a second by _build/make-walk-frames.mjs (public/assets/walk/melvin/). The page draws
    // them as the visitor scrolls (src/pages/Walkthrough.jsx). The video opens on the logo, then moves through the house
    // in cuts at 12, 15, 20, 25, 30 and 35 seconds, found by comparing its frames. Its own words name each room and say
    // the furniture is virtual staging, so the page adds no titles over it.
    //   stops   [room, from, to] in seconds: where the room starts (the outside after the logo has cleared), and the
    //           frame that stands for it when the page must stay still (reduced motion)
    //   length  the video's seconds; fps: pictures a second. The first picture is shown until the canvas has one.
    //   still   a picture of a good room, for "Step inside" on the model's page
    walk: {
      fps: 10, length: 40,
      still: { file: 'walk-melvin-bedroom-1600.jpg', small: 'walk-melvin-bedroom-800.jpg', alt: 'The first bedroom of the Melvin house, from the virtual walkthrough' },
      stops: [['Exterior', 3, 11.3], ['Living area', 12, 14.9], ['Kitchen', 15, 19.9], ['1st bedroom', 20, 24.9], ['2nd bedroom', 25, 29.9], ['Kitchen', 30, 34.9], ['Bathroom', 35, 39.9]],
    },
  },
  {
    slug: 'joyce', name: 'Joyce',
    intro: 'Joyce has 69 sqm of floor area on two floors: two bedrooms, two toilet and bath, a carport, a terrace and a fence, with stainless steel railings and gutters.',
    render: { file: 'model-joyce.jpg', small: 'model-joyce-720.jpg', pos: '50% 42%', alt: '3D render of the Joyce house model at dusk: a two-storey house with a balcony, behind a steel gate and fence' },
    floor: '69', bedrooms: 2, baths: 2,
    rooms: ['2 bedrooms', '2 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Terrace', 'Fence', 'Stainless steel gutter', 'Stainless steel railing', 'Stainless steel fence'],
    plans: [
      ['ground', 'Ground floor plan of the Joyce, with measurements in millimetres: the carpark, the kitchen, the common toilet and bath, the dining room, the living room and the stairs'],
      ['second', 'Second floor plan of the Joyce, with measurements in millimetres: bedroom 1, the master’s bedroom, the common toilet and bath, the stairs and the balcony'],
    ],
    where: null,
    story: true,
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
    intro: 'Kasandra has 85 sqm of floor area on two floors: two bedrooms, two toilet and bath, a living area, a dining area, a kitchen, a balcony, a garden area and a carport.',
    render: { file: 'model-kasandra.jpg', small: 'model-kasandra-720.jpg', pos: '62% 50%', alt: '3D render of the Kasandra house model: a two-storey house with a long balcony, behind a gate, among tall trees' },
    floor: '85', bedrooms: 2, baths: 2,
    rooms: ['2 bedrooms', '2 toilet and bath', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Balcony', 'Garden area'],
    plans: [
      ['ground', 'Ground floor plan of the Kasandra, with measurements in millimetres: the carpark, the kitchen, the dining room, the living room, a toilet and bath, and the stairs'],
      ['second', 'Second floor plan of the Kasandra, with measurements in millimetres: bedroom 1, the master’s bedroom, a toilet and bath, the stairs and the balcony'],
    ],
    where: null,
    story: true,
  },
  {
    slug: 'karla', name: 'Karla',
    intro: 'Karla has 124 sqm of floor area on two floors: three bedrooms, three bathrooms, a spacious living area, a modern kitchen, a service area, a balcony, a fence and gate, and a vault-type door.',
    render: { file: 'model-karla.jpg', small: 'model-karla-720.jpg', pos: '50% 40%', alt: '3D render of the Karla house model at dusk: a two-storey house with a glass balcony, behind a fence clad in white marble' },
    floor: '124', bedrooms: 3, baths: 3,
    rooms: ['3 bedrooms', '3 bathrooms', 'Spacious living area', 'Dining area', 'Modern kitchen', 'Service area', 'Carport', 'Balcony', 'Garden area', 'Fence and gate', 'Vault-type door'],
    plans: [
      ['ground', 'Ground floor plan of the Karla, with measurements in millimetres: the carpark and carport, the kitchen, the dining area, the living room, the common toilet and bath, the service area and the stairs'],
      ['second', 'Second floor plan of the Karla, with measurements in millimetres: the master’s bedroom with its own toilet and bath, bedrooms 1 and 2, a second living room, a second common toilet and bath, two balconies and the stairs'],
    ],
    where: null,
    story: true,
  },
  {
    slug: 'athena', name: 'Athena',
    intro: 'Athena has 162 sqm of floor area on two floors and a roof deck: three bedrooms, three toilet and bath, a living room, a dining area and a carport.',
    render: { file: 'model-athena.jpg', small: 'model-athena-720.jpg', pos: '50% 38%', alt: '3D render of the Athena house model at dusk: a narrow house of three floors with wooden screens, a roof deck and a car in its carport' },
    floor: '162', bedrooms: 3, baths: 3,
    rooms: ['3 bedrooms', '3 toilet and bath', 'Living room', 'Dining area', 'Kitchen', 'Carport', 'Balcony', 'Garden area', 'Roof deck'],
    plans: [
      ['ground', 'Ground floor plan of the Athena, with measurements in millimetres: the garage, the living area, the dining area, the kitchen counter, the common toilet and bath, and the stairs'],
      ['second', 'Second floor plan of the Athena, with measurements in millimetres: bedrooms 1 and 2, the master’s bedroom, the common toilet and bath, a second toilet and bath, and the stairs'],
      ['roofdeck', 'Roof deck plan of the Athena, with measurements in millimetres: an open roof deck and the stairs up to it'],
    ],
    where: null,
    story: true,
  },
  {
    slug: 'hera', name: 'Hera',
    intro: 'Hera is the largest of the six and newly launched: 206 sqm of floor area on two floors and a roof deck, with four bedrooms, three toilet and bath, a powder room, a carport, and a fence and gate.',
    render: { file: 'model-hera.jpg', small: 'model-hera-720.jpg', pos: '46% 50%', alt: '3D render of the Hera house model at dusk: a white house with an arched window and a curved balcony, behind a gate with the number 28' },
    floor: '206', bedrooms: 4, baths: 3,
    rooms: ['4 bedrooms', '3 toilet and bath', '1 powder room', 'Living area', 'Dining area', 'Kitchen', 'Carport', 'Balcony', 'Garden area', 'Fence and gate'],
    plans: [
      ['ground', 'Ground floor plan of the Hera, with measurements in millimetres: the garage, the living area, the dining area, the kitchen, bedroom 1, a toilet and bath, the powder room and the stairs'],
      ['second', 'Second floor plan of the Hera, with measurements in millimetres: the master’s bedroom, bedrooms 2 and 3, two toilet and baths, the balcony and the stairs'],
      ['roofdeck', 'Roof deck plan of the Hera, with measurements in millimetres: an open roof deck and the stairs up to it'],
    ],
    where: null, isNew: true,
    story: true,
  },
];

// The rooms of a walkthrough for its menu: each room once, in the order the video first reaches it, with that stop.
export const walkRooms = walk => walk.stops.reduce((list, [room], i) => (list.some(r => r[0] === room) ? list : [...list, [room, i]]), []);
