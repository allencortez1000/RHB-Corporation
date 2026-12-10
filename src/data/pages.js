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
//   immersive the page is <main> alone, with no header, footer or logo entrance (a walkthrough)
//   share     a different sharing picture (none set yet)
//   schema    extra structured data for this page
import { FAQ, PROJECTS } from './facts.js';
import { MODELS } from './models.js';
import { canonical } from '../lib/links.jsx';

const place = x => ({
  '@type': 'Place', name: x.name, description: x.intro,
  address: { '@type': 'PostalAddress', addressLocality: x.town, addressRegion: 'Bataan', addressCountry: 'PH' },
  url: canonical(`projects/${x.slug}/index.html`),
});
// A house model's search description: its size, rooms and price, from its data.
const FINANCED = { 'in-house': ' with in-house financing', 'pag-ibig': ' with Pag-IBIG financing' };
const modelDesc = m => `The ${m.name} house model by Rabino Home Builders Corporation: ${m.floor} sqm of floor area on a lot of ${m.lot} sqm, `
  + `${m.bedrooms} bedrooms. ${m.from ? 'From ' : ''}${m.price}${m.pay ? FINANCED[m.pay.kind] : ''}.`;
const faqPage = {
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export const PAGES = [
  {
    path: 'index.html', module: 'src/pages/Home.jsx', load: () => import('../pages/Home.jsx').then(m => m.default),
    title: 'Rabino Home Builders Corporation | Property Developer in Bataan',
    desc: 'Rabino Home Builders Corporation develops subdivisions in Bagac and Orion, Bataan, and builds six house models. See the projects and book a site visit.',
  },
  {
    path: 'projects/index.html', module: 'src/pages/ProjectsIndex.jsx', load: () => import('../pages/ProjectsIndex.jsx').then(m => m.default),
    section: 'projects', crumbs: [['Projects', 'projects']],
    title: 'Projects in Bagac and Orion, Bataan | Rabino Home Builders',
    desc: 'The subdivisions of Rabino Home Builders Corporation in Bagac and Orion, Bataan: where each one is, its lots and licences, and how to book a site visit.',
  },
  ...PROJECTS.map(x => ({
    path: `projects/${x.slug}/index.html`, module: 'src/pages/ProjectPage.jsx', load: () => import('../pages/ProjectPage.jsx').then(m => m.default),
    props: { x }, section: 'projects', crumbs: [['Projects', 'projects'], [x.name, `projects/${x.slug}`]],
    title: x.title, desc: x.desc, schema: [place(x)],
  })),
  {
    path: 'house-models/index.html', module: 'src/pages/HouseModels.jsx', load: () => import('../pages/HouseModels.jsx').then(m => m.default),
    section: 'house-models', crumbs: [['House Models', 'house-models']],
    title: 'House Models from 51.6 to 206 sqm | Rabino Home Builders',
    desc: 'Six house models by Rabino Home Builders Corporation, from the Melvin at 51.6 sqm to the Hera at 206 sqm. See each one’s rooms, price and payment terms.',
  },
  ...MODELS.map(m => ({
    path: `house-models/${m.slug}/index.html`, module: 'src/pages/ModelPage.jsx', load: () => import('../pages/ModelPage.jsx').then(x => x.default),
    props: { m }, section: 'house-models', crumbs: [['House Models', 'house-models'], [m.name, `house-models/${m.slug}`]],
    title: `${m.name} House Model: ${m.floor} sqm, ${m.bedrooms} Bedrooms | Rabino Home Builders`,
    desc: modelDesc(m),
  })),
  ...MODELS.filter(m => m.walk).map(m => ({
    path: `house-models/${m.slug}/walkthrough/index.html`, module: 'src/pages/Walkthrough.jsx', load: () => import('../pages/Walkthrough.jsx').then(x => x.default),
    props: { m }, section: 'house-models', immersive: true,
    crumbs: [['House Models', 'house-models'], [m.name, `house-models/${m.slug}`], ['Virtual walkthrough', `house-models/${m.slug}/walkthrough`]],
    title: `${m.name} House Model: Virtual Walkthrough | Rabino Home Builders`,
    desc: `Walk through a finished ${m.name} house by Rabino Home Builders Corporation, room by room: the outside, the living area, the kitchen, the bedrooms and the bathroom.`,
  })),
  {
    path: 'how-to-buy/index.html', module: 'src/pages/HowToBuy.jsx', load: () => import('../pages/HowToBuy.jsx').then(m => m.default),
    section: 'how-to-buy', crumbs: [['How to Buy', 'how-to-buy']], schema: [faqPage],
    title: 'How to Buy a Lot or House | Rabino Home Builders Corporation',
    desc: 'How to buy a lot or a house from Rabino Home Builders Corporation: visit the site, reserve, pay the down payment, then pay the balance monthly.',
  },
  {
    path: 'about/index.html', module: 'src/pages/About.jsx', load: () => import('../pages/About.jsx').then(m => m.default),
    section: 'about', crumbs: [['About', 'about']],
    title: 'About Rabino Home Builders Corporation | Orion, Bataan',
    desc: 'Rabino Home Builders Corporation began in 2014 as a single proprietorship, became a corporation in 2020 and has 120 employees. Office in Orion, Bataan.',
  },
  {
    path: 'contact/index.html', module: 'src/pages/Contact.jsx', load: () => import('../pages/Contact.jsx').then(m => m.default),
    formless: true, crumbs: [['Contact', 'contact']],
    title: 'Book a Site Visit | Contact Rabino Home Builders Corporation',
    desc: 'Book a site visit with Rabino Home Builders Corporation. Call (047) 275-0482, send a message, or visit the office at the RHBC Corporate Building in Orion.',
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
    desc: 'This page does not exist on the Rabino Home Builders Corporation website. Find the projects, the house models and how to buy from here.',
  },
];
