// PAGES says which pages exist. Each entry is written to site/<path> at build time.
//   path      where the file is written, under site/
//   module    the page component's file; its code is loaded only on that page
//   title     browser title, 65 characters at most, unique
//   desc      search description, 165 characters at most, unique
//   section   which menu item to underline inside that section
//   crumbs    the breadcrumb trail, also written as structured data
//   noindex   keep the page out of search engines and out of the sitemap
//   is404     the 404 page: it reads its links from the site's root when served over the web
//   formless  leave the form half of the footer out (the page holds the form, or its answer)
//   bare      leave the footer out
//   share     a different sharing picture (none set yet)
//   schema    extra structured data for this page
import { FAQ, PROJECTS } from './facts.js';
import { canonical } from '../lib/links.jsx';

const place = x => ({
  '@type': 'Place', name: x.name, description: x.intro,
  address: { '@type': 'PostalAddress', addressLocality: x.town, addressRegion: 'Bataan', addressCountry: 'PH' },
  url: canonical(`projects/${x.slug}/index.html`),
});
const faqPage = {
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export const PAGES = [
  {
    path: 'index.html', module: 'src/pages/Home.jsx', load: () => import('../pages/Home.jsx').then(m => m.default),
    fonts: ['plusjakartasans-var-latin.woff2'],   // the hero's words: loaded early so the headline does not change shape
    title: 'Rabino Home Builders Corporation | Property Developer in Bataan',
    desc: 'Rabino Home Builders Corporation develops subdivisions in Bagac and Orion, Bataan, and builds the Joyce house model. See the projects and book a site visit.',
  },
  {
    path: 'projects/index.html', module: 'src/pages/ProjectsIndex.jsx', load: () => import('../pages/ProjectsIndex.jsx').then(m => m.default),
    section: 'projects', crumbs: [['Projects', 'projects']],
    title: 'Projects in Bagac and Orion, Bataan | Rabino Home Builders',
    desc: 'Three subdivisions by Rabino Home Builders Corporation: Amica Residences Orion, Amica Residences Bataan and D’Landsource Ville, in Bagac and Orion, Bataan.',
  },
  ...PROJECTS.map(x => ({
    path: `projects/${x.slug}/index.html`, module: 'src/pages/ProjectPage.jsx', load: () => import('../pages/ProjectPage.jsx').then(m => m.default),
    props: { x }, section: 'projects', crumbs: [['Projects', 'projects'], [x.name, `projects/${x.slug}`]],
    title: x.title, desc: x.desc, schema: [place(x)],
  })),
  {
    path: 'house-models/index.html', module: 'src/pages/HouseModels.jsx', load: () => import('../pages/HouseModels.jsx').then(m => m.default),
    section: 'house-models', crumbs: [['House Models', 'house-models']],
    title: 'Joyce House Model: 69 sqm, 2 Bedrooms | Rabino Home Builders',
    desc: 'The Joyce house model: 69 sqm floor area on an 80 sqm lot, 2 bedrooms and 2 toilet and bath. See the photos, the features, the prices and the payment terms.',
  },
  {
    path: 'how-to-buy/index.html', module: 'src/pages/HowToBuy.jsx', load: () => import('../pages/HowToBuy.jsx').then(m => m.default),
    section: 'how-to-buy', crumbs: [['How to Buy', 'how-to-buy']], schema: [faqPage],
    title: 'How to Buy a Lot or House | Rabino Home Builders Corporation',
    desc: 'How to buy a lot or a house from Rabino Home Builders Corporation: visit the site, reserve, pay the down payment, then pay the balance monthly.',
  },
  {
    path: 'about/index.html', module: 'src/pages/About.jsx', load: () => import('../pages/About.jsx').then(m => m.default),
    section: 'about', crumbs: [['About', 'about']],
    title: 'About Rabino Home Builders Corporation | Pilar, Bataan',
    desc: 'Rabino Home Builders Corporation began in 2014 as a single proprietorship, became a corporation in 2020 and has 120 employees. Office in Pilar, Bataan.',
  },
  {
    path: 'contact/index.html', module: 'src/pages/Contact.jsx', load: () => import('../pages/Contact.jsx').then(m => m.default),
    formless: true, crumbs: [['Contact', 'contact']],
    title: 'Book a Site Visit | Contact Rabino Home Builders Corporation',
    desc: 'Book a site visit with Rabino Home Builders Corporation. Call (047) 275-0482, send a message, or visit the office in Bataan Freeway Center Point Bldg., Pilar.',
  },
  {
    path: 'thank-you/index.html', module: 'src/pages/Plain.jsx', load: () => import('../pages/Plain.jsx').then(m => m.ThankYou),
    formless: true, noindex: true,
    title: 'Thank You | Rabino Home Builders Corporation',
    desc: 'Thank you. Your site visit request has reached Rabino Home Builders Corporation, and the office will get in touch to arrange your visit.',
  },
  {
    path: 'privacy/index.html', module: 'src/pages/Legal.jsx', load: () => import('../pages/Legal.jsx').then(m => m.Privacy),
    crumbs: [['Privacy Policy', 'privacy']],
    title: 'Privacy Policy | Rabino Home Builders Corporation',
    desc: 'How Rabino Home Builders Corporation collects, uses and protects the information you share through its website, under the Data Privacy Act of 2012.',
  },
  {
    path: 'terms/index.html', module: 'src/pages/Legal.jsx', load: () => import('../pages/Legal.jsx').then(m => m.Terms),
    crumbs: [['Terms of Use', 'terms']],
    title: 'Terms of Use | Rabino Home Builders Corporation',
    desc: 'The terms for using the Rabino Home Builders Corporation website: information only, prices and availability, pictures and plans, licences and governing law.',
  },
  {
    path: '404.html', module: 'src/pages/Plain.jsx', load: () => import('../pages/Plain.jsx').then(m => m.NotFound),
    noindex: true, is404: true,
    title: 'Page Not Found | Rabino Home Builders Corporation',
    desc: 'This page does not exist on the Rabino Home Builders Corporation website. Find the projects, the house model and how to buy from here.',
  },
];
