# Search and sharing

What each page tells search engines and social networks. All of it is written into each page at build time, by `documentHtml()` and `schema()` in `src/lib/seo.js`. Because every page is rendered to finished HTML before it is published, search engines and link previews read the full content without running any script.

## The state today

The site is on staging and deliberately hidden from search engines:

- `SITE_URL` in `src/data/facts.js` is the official domain, `https://rabinohomebuilders.estate`, since 11 December 2026. Every canonical link, the Open Graph addresses, `sitemap.xml` and `robots.txt` carry it. The site is not published there yet, so those addresses do not lead to this site until launch.
- `netlify.toml` sends `X-Robots-Tag: noindex` on every response. Remove it at launch.

The steps to go live are in [deployment.md](deployment.md).

## In every page's head

| Tag | Value |
|---|---|
| `<html lang>` | `en-PH` |
| `<title>` | Unique per page, 65 characters at most |
| `<meta name="description">` | Unique per page, 165 characters at most |
| `<link rel="canonical">` | The page's clean address under `SITE_URL`. Left out on `noindex` pages |
| `<meta name="robots" content="noindex">` | Only on pages marked `noindex` |
| Open Graph | `og:type` (website), `og:site_name`, `og:locale` (en_PH), `og:title`, `og:description`, `og:url`, `og:image` with its width and height |
| Twitter | `twitter:card` set to `summary_large_image` |
| `theme-color` | Dark green, `#123D2B` |
| Icons | `favicon-32.png` and `favicon-180.png` |

The build warns in the terminal when a title or description is too long or is used twice.

## Titles and descriptions

Set per page in `PAGES`, and for subdivisions in each `PROJECTS` entry (`title`, `desc`). No title or description gives a price, payment terms, a reservation fee, a lot size or a lot type, as the owner decided on 11 December 2026.

| Page | Title |
|---|---|
| Home | Rabino Home Builders Corporation \| Property Developer in Bataan |
| Projects | Projects in Bagac and Orion, Bataan \| Rabino Home Builders. Its description names each subdivision's status and licences |
| Amica Residences Orion | Amica Residences Orion \| Lots in Sabatan, Orion, Bataan |
| Amica Residences 2 | Amica Residences 2 \| Lots in Daan Pare, Orion, Bataan |
| Amica Residences Parang (4PH) | Amica Residences Parang (4PH) \| Lots in Parang, Bagac, Bataan. Its description says it is under development |
| Amica North Residences | Amica North Residences \| Lots in Atilano Ricardo, Bagac, Bataan |
| D’Landsource Ville | D’Landsource Ville \| Lots in Nag-ilog, Parang, Bagac, Bataan |
| House Models | House Models from 51.6 to 206 sqm \| Rabino Home Builders. Its description ends "See each one’s rooms and floor plans." |
| A house model, such as the Melvin | Melvin House Model: 51.6 sqm, 2 Bedrooms \| Rabino Home Builders. Made from the model's entry in `MODELS`, as is its description, which gives its floor area, bedrooms and toilet and baths, such as "51.6 sqm of floor area, 2 bedrooms and 1 toilet and bath" |
| The Melvin walkthrough | Melvin House Model: Virtual Walkthrough \| Rabino Home Builders |
| How to Buy | How to Buy a Lot or House \| Rabino Home Builders Corporation |
| About | About Rabino Home Builders Corporation \| Orion, Bataan |
| Contact | Book a Site Visit \| Contact Rabino Home Builders Corporation |
| Thank you | Thank You \| Rabino Home Builders Corporation |
| Privacy Policy | Privacy Policy \| Rabino Home Builders Corporation |
| Terms of Use | Terms of Use \| Rabino Home Builders Corporation |
| Page not found | Page Not Found \| Rabino Home Builders Corporation |

## Structured data

Each page has one JSON-LD block holding a graph of items.

| Item | On | Holds |
|---|---|---|
| `Organization` and `LocalBusiness` | Every page | Name, web address, logo, picture, slogan, description, founding date, number of employees, phone, email, opening hours (from `F.open`), postal address, areas served, and the Facebook page |
| `WebSite` | Home | The site's name, address and language |
| `BreadcrumbList` | Pages with a breadcrumb trail | The trail from Home to the page |
| `Place` | Each subdivision page | The subdivision's name, description, town and address |

How to Buy had `FAQPage` data until 11 December 2026, made from its questions. Both went when the owner deferred the questions. Do not add it back without the questions on the page.

Keep the structured data true to the page. The company facts in `schema()` (`src/lib/seo.js`) are written out by hand, so change them there when they change on the pages ([content-guide.md](content-guide.md)). The phone and email in it come from `F`, so they follow `facts.js`.

There is deliberately no review or rating data and no price data, for lots or house models: the site gives no prices.

## Sitemap and robots

`site/sitemap.xml` lists the twenty pages that are not `noindex`: Home, Projects, the five subdivisions, House Models, the six house models, the Melvin walkthrough, How to Buy, About, Contact, Privacy Policy and Terms of Use. Each carries the date in `TODAY` as its last change, which is a fixed text in `src/data/facts.js` (now 2026-12-11). The old address of Amica Residences Parang (4PH), `/projects/amica-residences-bataan/`, is not in the sitemap: it redirects to the new one ([deployment.md](deployment.md)).

`site/robots.txt` allows everything and points to the sitemap.

Pages kept out of search engines and out of the sitemap: Thank you and the 404 page.

## The 404 page

`site/404.html` is at the top level, where Netlify looks for it, and is served for any address that does not exist. Because it can appear at any depth, it sets `<base href="/">` when served over the web so its links still work.

## Sharing picture

`share-rabino.jpg`, 1200 by 630, is used for every page. A page can be given its own by setting `share` on its entry in `PAGES` (`src/data/pages.js`); none does yet. The picture is made by `_build/make-images.ps1`.

Social networks need the full address of the picture, so it is built from `SITE_URL`. Until the site is live on `rabinohomebuilders.estate`, shared links will not show the picture.

## Headings and content

- Each page has exactly one `<h1>`, and heading levels never skip.
- Every content picture has descriptive alt text, and real width and height.
- Links between pages use descriptive text, not "click here".

## Not checked yet

The structured data has been checked to be valid JSON and to parse, but it has not been run through Google's Rich Results Test, and social previews have not been tested on Facebook. Both need the site at its public address first.
