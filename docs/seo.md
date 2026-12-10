# Search and sharing

What each page tells search engines and social networks. All of it is written into each page at build time, by `documentHtml()` and `schema()` in `src/lib/seo.js`. Because every page is rendered to finished HTML before it is published, search engines and link previews read the full content without running any script.

## The state today

The site is on staging and deliberately hidden from search engines:

- `SITE_URL` is a placeholder, `https://rabino-domain-kulang.example`. Every canonical link, the Open Graph addresses, `sitemap.xml` and `robots.txt` carry it.
- `netlify.toml` sends `X-Robots-Tag: noindex` on every response.

Both must change at launch. The steps are in [open-items.md](open-items.md).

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

Set per page in `PAGES`, and for subdivisions in each `PROJECTS` entry (`title`, `desc`).

| Page | Title |
|---|---|
| Home | Rabino Home Builders Corporation \| Property Developer in Bataan |
| Projects | Projects in Bagac and Orion, Bataan \| Rabino Home Builders |
| Amica Residences Orion | Amica Residences Orion \| Lots in Sabatan, Orion, Bataan |
| Amica Residences 2 | Amica Residences 2 \| Lots in Daang Pare, Orion, Bataan |
| Amica Residences Bataan | Amica Residences Bataan \| Lots in Parang, Bagac, Bataan |
| Amica North Residences | Amica North Residences \| Lots in Atilano Ricardo, Bagac, Bataan |
| D’Landsource Ville | D’Landsource Ville \| Lots in Nag-ilog, Parang, Bagac, Bataan |
| House Models | House Models from 51.6 to 206 sqm \| Rabino Home Builders |
| A house model, such as the Melvin | Melvin House Model: 51.6 sqm, 2 Bedrooms \| Rabino Home Builders. Made from the model's entry in `MODELS`, as is its description, which gives its areas, bedrooms, price and financing |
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
| `FAQPage` | How to Buy | The five questions and answers, taken from `FAQ` |

Keep the structured data true to the page. If a question is removed from the page, it leaves the structured data too, because both come from `FAQ`. The company facts in `schema()` (`src/lib/seo.js`) are written out by hand, so change them there when they change on the pages ([content-guide.md](content-guide.md)).

There is deliberately no review or rating data and no price data for lots, because neither is confirmed. The house models have no price data either: their prices come from flyers and can change, so they are given only in the page text.

## Sitemap and robots

`site/sitemap.xml` lists the twenty pages that are not `noindex`: Home, Projects, the five subdivisions, House Models, the six house models, the Melvin walkthrough, How to Buy, About, Contact, Privacy Policy and Terms of Use. Each carries the date in `TODAY` as its last change, which is a fixed text in `src/data/facts.js`.

`site/robots.txt` allows everything and points to the sitemap.

Pages kept out of search engines and out of the sitemap: Thank you and the 404 page.

## The 404 page

`site/404.html` is at the top level, where Netlify looks for it, and is served for any address that does not exist. Because it can appear at any depth, it sets `<base href="/">` when served over the web so its links still work.

## Sharing picture

`share-rabino.jpg`, 1200 by 630, is used for every page. A page can be given its own by setting `share` on its entry in `PAGES` (`src/data/pages.js`); none does yet. The picture is made by `_build/make-images.ps1`.

Social networks need the full address of the picture, so it is built from `SITE_URL`. Until the real domain is set, shared links will not show the picture.

## Headings and content

- Each page has exactly one `<h1>`, and heading levels never skip.
- Every content picture has descriptive alt text, and real width and height.
- Links between pages use descriptive text, not "click here".

## Not checked yet

The structured data has been checked to be valid JSON and to parse, but it has not been run through Google's Rich Results Test, and social previews have not been tested on Facebook. Both need the site at its public address first.
