# Repository and hosting

Where the code lives, what must never be put there, and how the site is hosted.

## The repository

- GitHub: <https://github.com/allencortez1000/RHB-Corporation>
- Visibility: **public**
- Branch: `main`. There are no other branches.

The history in this repository starts on 9 December 2026, with the site as it stood that day. An earlier repository, `rabino-home-builders`, held the work of 4 and 5 December; the 3D site map page and the 3D site tour on Home that it added are no longer part of the site.

## What is public and what stays on the working computer

The owner decided that the public repository holds **the website only**. Everything else stays on the working computer and is listed in `.gitignore`.

| In git, public | On the working computer only |
|---|---|
| `site/`: the built website | `intake.md`: the project's intake notes |
| `src/`: the pages, components and facts, in React | `design-prd.md`: the approved design brief |
| `public/`: the stylesheet, pictures and fonts | `KULANG.md` and `_build/kulang-notes.md`: what is still missing or waited for, and open questions |
| `_build/build.mjs`, the image scripts, `logo-outline.json`, `qa/` | `node_modules/`: installed packages, made again by `npm install` |
| `package.json`, `package-lock.json`, `vite.config.js` | `src/data/img-sizes.json` and `_build/.ssr/`: made by every build |
| `netlify.toml`, `.gitignore`, `README.md` | |
| | `client-photos/`: the client's original photographs, renders, flyers and plans |
| | The logo JPG in the project root |
| | `_backups/`: copies saved before each design change, from before the folder used git |
| | `_qa-shots/`: screenshots from checking |
| | `.claude/`: local tool settings, including the preview server's |

Rules that follow from this:

1. **Never force-add an ignored file** (`git add -f`).
2. **Run `git status` before every commit** and read the list. Only the left-hand column above should ever be staged.
3. **Do not copy text from the private notes into a tracked file.** That includes code comments, commit messages and this documentation.
4. **The client's original files never go into `site/`.** Only the web-sized pictures made from them do.
5. **Commits use a GitHub no-reply address**, set in this repository's own git settings, so the owner's personal email is not published. On a fresh clone, set your own before committing:
   `git config user.email "<your GitHub no-reply address>"`

This documentation was written to be safe to publish. Whether to commit it is the owner's decision.

## Working locally

Node.js 20.19 or newer is needed. In the project root:

```
npm install        once, and after package.json changes
npm run build      writes site/ from src/ and public/
npm run preview    serves site/ at http://127.0.0.1:5173/
```

The preview answers an unknown address with the 404 page, as Netlify does. Any other static server pointed at `site/` also works, for example `python -m http.server 5173 --bind 127.0.0.1 --directory site`, but it shows its own 404 page.

Work is checked on this local server first. It is pushed only when the owner says so.

## Hosting on Netlify

`netlify.toml` in the project root holds the settings.

```toml
[build]
  publish = "site"
```

There is no build command. Netlify publishes the `site/` folder exactly as it is in git. This is why the built pages are committed: Netlify never runs React or Vite, and a build on the host could not drift from what was checked locally.

Once the repository is connected to a Netlify site, **every push to `main` publishes**. Treat a push as a publication.

The Netlify site's address is not recorded in this repository. Ask the owner for it.

### Headers

| Applies to | Header | Why |
|---|---|---|
| Every page | `X-Robots-Tag: noindex` | **Staging only.** Keeps search engines from listing the staging site before launch. Remove at launch, when the site goes on `rabinohomebuilders.estate` |
| Every page | `X-Content-Type-Options: nosniff` | Browsers must not guess a file's type |
| Every page | `X-Frame-Options: SAMEORIGIN` | Other sites cannot show this one inside a frame |
| Every page | `Referrer-Policy: strict-origin-when-cross-origin` | Other sites learn only the domain a visitor came from, not the page |
| Every page | `Permissions-Policy: camera=(), microphone=(), geolocation=()` | The site never asks for these |
| `/assets/fonts/*` | `Cache-Control: public, max-age=31536000, immutable` | A font file never changes under the same name, so browsers may keep it for a year |
| `/assets/js/*` | `Cache-Control: public, max-age=31536000, immutable` | Each script's name carries a fingerprint of its contents, so a changed script gets a new name |

Everything else uses Netlify's default caching, where the browser checks with the server on each visit. The stylesheet also carries a fingerprint in its link ([architecture.md](architecture.md)), so a changed file is always fetched.

### Redirects

One, in `netlify.toml`: Amica Residences Bataan was renamed Amica Residences Parang (4PH) on 11 December 2026, so `/projects/amica-residences-bataan/` (and anything under it) leads to `/projects/amica-residences-parang-4ph/` with a permanent (301) redirect. The company's old website address is no longer in use, and nothing points from it to this site.

### The site visit form: Netlify Forms

The two forms ([behaviour.md](behaviour.md)) are sent through Netlify Forms. The code is ready; four things are still to be done in the Netlify dashboard, by whoever manages the Netlify site:

1. **Turn on form detection** for this site, in its Forms settings. Netlify does not look for forms until it is on.
2. **Deploy again**, after turning it on and with the version of the site that holds the Netlify form: Netlify finds forms only while it deploys. The Forms page should then list `site-visit` (Contact) and `site-visit-short` (the footer).
3. **Add an email notification** to `admin@rabinohomebuilders.estate` for both forms, in the Forms notification settings. This is what delivers each request to the office's inbox. The address lives only in the dashboard, not in the code.
4. **Send a real test** from the deployed site, once from each form: it must show under Forms in the dashboard, arrive in `admin@rabinohomebuilders.estate` (look in the spam folder too), and the page must go to Thank you. Delete the test entries afterwards.

Requests are kept in the dashboard as well as emailed. Check the Netlify plan's allowance for form requests. Netlify drops requests that fill the hidden trap field and runs its own spam filter; there is no other server-side checking.

### The domain

The official domain is **`rabinohomebuilders.estate`**, given by the owner on 11 December 2026. It is already in `SITE_URL` (`src/data/facts.js`), so every canonical link, the sharing tags, `sitemap.xml` and `robots.txt` name it. The site is **not published there yet**, as the owner confirmed the same day, and the staging site still sends `noindex`. Connecting the domain and HTTPS is done in the Netlify dashboard and at the domain's registrar, as part of going live (below).

## Publishing a change

1. Make the change and rebuild (`npm run build`).
2. Check it on the local server ([testing.md](testing.md)).
3. `git status`, and read what is staged.
4. Commit with a message that says what changed for a visitor.
5. Wait for the owner's go-ahead, then `git push`.
6. Open the hosted site and look at the changed pages there.

## Moving to another host

Any static host works. Point it at the `site/` folder with no build command. Two things to carry over by hand:

- The headers in `netlify.toml`, in the new host's own format.
- The 404 page. `site/404.html` is found automatically by Netlify and GitHub Pages. Other hosts may need to be told.

### Vercel

A Vercel project was made from the repository on 16 December 2026, while Netlify was skipping deploys. `vercel.json` tells Vercel to publish `site/` as it is, with no build (without it Vercel published `public/` and every page was a 404), and carries the headers and the redirect from `netlify.toml`. The chat runs there through `api/chat.mjs`, which calls the same code as the Netlify function; it needs `private_api` (and optionally `model`) in the Vercel project's Environment Variables, then a redeploy.

**The site visit form does not work on Vercel.** It is sent through Netlify Forms, which exist only on Netlify; on Vercel a request fails and the visitor is told to call or message instead. Before Vercel can be the real host, the form needs another way to reach the office's inbox (an email service with its own key), which has not been chosen.

## Going live

The site goes on `rabinohomebuilders.estate` only after the checks below and the owner's word to release it. Review happens on the staging site first. What is still open is in [open-items.md](open-items.md).

Content

- [ ] The owner has reviewed the staging site, page by page.
- [ ] The built pages show no price, payment term, reservation fee, lot size or lot type, and no old contact detail. A quick check: search the HTML in `site/` for `₱`, `Pag-IBIG`, `275-0482` and `gmail`, and for `KULANG`: none should be found.
- [ ] Every status label is the one the owner gave, and no DHSUD number that is not confirmed is shown or implied.
- [ ] The pictures, site plans and floor plans show, and none of the architect's sheets or the client's originals is reachable from the site.
- [ ] The original logo is in place, if supplied, and the favicons and sharing picture were made again from it.

Form

- [ ] The four Netlify Forms steps above are done, and a real test from each form reached `admin@rabinohomebuilders.estate` and landed on the Thank you page.
- [ ] A failed send keeps the visitor's words and says so (`checks.mjs` plays this; [testing.md](testing.md)).

Domain and search

- [ ] `TODAY` in `src/data/facts.js` holds the launch date, and the pages are rebuilt.
- [ ] The staging `noindex` block is removed from `netlify.toml`.
- [ ] The owner has given the go-ahead to release.
- [ ] `rabinohomebuilders.estate` points at the Netlify site, and HTTPS works.

Checking

- [ ] Every page at 320, 390, 768, 1440 and wider, after the last change.
- [ ] A real iPhone and a real Android phone. Safari and Firefox on a computer.
- [ ] The Messenger link opens the right page. The phone number rings the marketing department, and the email address receives mail.
- [ ] `checks.mjs` reports no broken links, every page `ok` and the form test passed.

After the first public deploy

- [ ] The pages at `rabinohomebuilders.estate` look right, and a made-up address shows the 404 page.
- [ ] `/projects/amica-residences-bataan/` leads to the Parang (4PH) page.
- [ ] The response headers no longer include `noindex`.
- [ ] One more real test of the form, from the live domain.
- [ ] A shared link shows the sharing picture on Facebook and in Messenger.
- [ ] The structured data passes Google's Rich Results Test.
- [ ] The sitemap is submitted in Google Search Console.
