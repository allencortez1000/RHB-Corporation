# Repository and hosting

Where the code lives, what must never be put there, and how the site is hosted.

## The repository

- GitHub: <https://github.com/allencortez1000/rabino-home-builders>
- Visibility: **public**
- Branch: `main`. There are no other branches.

History so far:

| Date | Commit |
|---|---|
| 4 December 2026 | Rabino Home Builders website: first build |
| 4 December 2026 | Add Netlify configuration |
| 5 December 2026 | Add the logo entrance and version the CSS and JS links |
| 5 December 2026 | Add the 3D site map page and the 3D site tour on Home |

## What is public and what stays on the working computer

The owner decided that the public repository holds **the website only**. Everything else stays on the working computer and is listed in `.gitignore`.

| In git, public | On the working computer only |
|---|---|
| `site/`: the built website | `intake.md`: the project's intake notes |
| `src/`: the pages, components and facts, in React | `design-prd.md`: the approved design brief |
| `public/`: the stylesheet, pictures and fonts | `KULANG.md` and `_build/kulang-notes.md`: placeholders and open questions |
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
| Every page | `X-Robots-Tag: noindex` | **Staging only.** Keeps search engines from listing the site while it has placeholders and no final domain. Remove at launch |
| Every page | `X-Content-Type-Options: nosniff` | Browsers must not guess a file's type |
| Every page | `X-Frame-Options: SAMEORIGIN` | Other sites cannot show this one inside a frame |
| Every page | `Referrer-Policy: strict-origin-when-cross-origin` | Other sites learn only the domain a visitor came from, not the page |
| Every page | `Permissions-Policy: camera=(), microphone=(), geolocation=()` | The site never asks for these |
| `/assets/fonts/*` | `Cache-Control: public, max-age=31536000, immutable` | A font file never changes under the same name, so browsers may keep it for a year |
| `/assets/js/*` | `Cache-Control: public, max-age=31536000, immutable` | Each script's name carries a fingerprint of its contents, so a changed script gets a new name |

Everything else uses Netlify's default caching, where the browser checks with the server on each visit. The stylesheet also carries a fingerprint in its link ([architecture.md](architecture.md)), so a changed file is always fetched.

### What Netlify does not do yet

- **The form.** It is not connected to Netlify Forms or to any other service. It opens the visitor's email app ([behaviour.md](behaviour.md)).
- **Redirects.** There are none. The company's old website address is no longer in use, and nothing points from it to this site.
- **A custom domain.** Not set.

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

## Going live

The steps are in [open-items.md](open-items.md).
