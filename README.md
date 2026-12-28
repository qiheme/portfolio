# Quincy Iheme — Portfolio

Personal portfolio and blog at <https://www.quincyihe.me>, built with
[Astro](https://astro.build/) and styled with the **Cobalt Design System** tokens
(`@q-labs/cobalt`). Fully static, with no adapter. Vercel builds and hosts it on the
free Hobby plan; `vercel.json` sets the security and caching headers.

It follows the [Engineering Handbook](https://qiheme.github.io/handbook/)'s Static site
blueprint. `CLAUDE.md` is the rulebook for people and agents working here.

## Structure

```
src/
├── components/        # Nav (+ mobile menu), Hero, Work, Speaking, Capabilities,
│                      # Writing (home teaser), Contact, Footer, PostRow, PostHeader, Icon, BrandMark
├── assets/            # Images optimized at build time (headshot → AVIF/WebP)
├── content/blog/      # Blog posts (Markdown)
├── content.config.ts  # Blog collection schema (Zod)
├── data/content.ts    # All site copy in one place
├── layouts/           # Layout.astro (html shell, meta, OG, canonical, JSON-LD, fonts)
├── lib/               # Pure, tested helpers
│   ├── blog.ts        #   post queries, draft filtering, dates, reading time, Markdown lint, RSS items
│   ├── urls.ts        #   canonical paths (pages are built as blog.html, served as /blog)
│   └── cobalt.ts      #   strips the Google Fonts import from Cobalt's tokens
├── pages/
│   ├── index.astro
│   ├── blog/index.astro       # /blog
│   ├── blog/[...slug].astro   # /blog/<slug>
│   ├── 404.astro
│   ├── robots.txt.ts          # /robots.txt
│   └── rss.xml.ts             # /rss.xml
└── styles/
    ├── tokens.css     # Overrides of Cobalt tokens + site-only tokens (Cobalt's own come from the package)
    └── global.css     # Reset, shared section/button/tag styles, .prose long-form type
public/
├── og/                # 1200×630 social cards (home.png, blog-default.png, one per post)
├── favicon.svg, favicon.ico, apple-touch-icon.png, icon-192/512.png, icon-maskable-512.png
└── site.webmanifest
tests/
├── lib/               # Vitest unit tests for src/lib (100% coverage enforced)
└── e2e/               # Playwright: the Front-End Checklist spec on every page
```

A sitemap (`/sitemap-index.xml`) is generated at build time by `@astrojs/sitemap`.

## Install

Node 24 (`.nvmrc`). `@q-labs/cobalt` is on GitHub Packages, so npm needs a GitHub token
with `read:packages`. Put this line in your user-level `~/.npmrc`, never in the repo:

```
//npm.pkg.github.com/:_authToken=<your token>
```

Then `npm install`. It also installs the git hooks.

## Commands

| Command                 | Action                                                        |
| ----------------------- | ------------------------------------------------------------- |
| `npm run dev`           | Start the dev server at `localhost:4321`                      |
| `npm run build`         | Build the production site into `dist/`                        |
| `npm run preview`       | Serve `dist/` locally                                         |
| `npm run lint`          | ESLint, zero warnings allowed                                 |
| `npm run typecheck`     | Type-check `.astro` and `.ts` files (`astro check`)           |
| `npm test`              | Unit tests once                                               |
| `npm run test:coverage` | Unit tests with the 100% coverage floor (the gate)            |
| `npm run test:e2e`      | Playwright against the built site (run `npm run build` first) |
| `npm run validate:html` | Validate the HTML in `dist/`                                  |
| `npm run verify`        | Type-check, build and validate the HTML                       |
| `npm run format`        | Prettier on the whole repo                                    |

## Deployment

| What             | When                      | Does                                                                                  |
| ---------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `ci.yml`         | Every PR and push to main | Lint, types, coverage, build, HTML validation, end-to-end, handbook conformance       |
| `release.yml`    | CI passing on `main`      | Tags the merge, then builds that tag and deploys it to production with the Vercel CLI |
| Vercel (Git app) | Every PR                  | Builds a preview. `vercel.json` turns it off for `main`                               |

Production only ever runs a tagged commit. A merge that bumped the version to `1.5.0` is
tagged `v1.5.0` and gets a GitHub Release. Any other merge is tagged `v1.5.0+1`,
`v1.5.0+2` and so on.

Rollback: Actions → Release & Deploy → Run workflow → enter an older tag.

A second workflow, `pr-size.yml`, fails a PR over 400 changed lines or 20 files. A PR that cannot be split says why and gets the label `oversize`. PRs already open on 2026-12-27 are exempt.

Vercel writes `NPM_RC` out as an `.npmrc` before it installs. Keep the npmjs line in it: Vercel installs its own build tools from npm ([Vercel docs](https://vercel.com/docs/builds/build-features)).

Tokens. The first two are a GitHub token with `read:packages`, so npm can install `@q-labs/cobalt`:

| Where                                                | Name                    | Value                                                                                                                                            |
| ---------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| GitHub: Settings → Secrets → Actions, and Dependabot | `COBALT_PACKAGES_TOKEN` | The token                                                                                                                                        |
| Vercel: Project → Settings → Environment Variables   | `NPM_RC`                | Three lines: `registry=https://registry.npmjs.org`, the `@q-labs` line from this repo's `.npmrc`, and `//npm.pkg.github.com/:_authToken=<token>` |
| GitHub: Settings → Environments → `production`       | `VERCEL_TOKEN`          | A Vercel access token (Vercel → Account Settings → Tokens). Without it a release is tagged but not deployed                                      |

## Editing content

All copy lives in `src/data/content.ts`. Every claim should trace to the master
resume or career context pool. Keep internal employer business metrics (orders,
revenue) off this public site.

## Adding a blog post

1. Create `src/content/blog/<slug>.md`. The filename becomes the URL: `/blog/<slug>`.
   Use lowercase kebab-case.
2. Add frontmatter:

   <!-- prettier-ignore -->
   ```yaml
   ---
   title: "10–90 characters. Wraps, never truncated."
   description: "70–160 characters. Used for the list row, lede, meta description, OG and RSS."
   pubDate: 2026-11-19
   updatedDate: 2026-11-22        # optional; shown only when later than pubDate
   tags: ["Engineering leadership"] # optional; up to 5, 2–24 chars each. Only the first is shown.
   ogImage: "/og/<slug>.png"      # optional; falls back to /og/blog-default.png
   linkedinUrl: "https://…"       # optional; adds "Discuss on LinkedIn ↗" to the article footer
   canonicalUrl: "https://…"      # optional; only if the canonical copy lives elsewhere
   draft: true                    # optional; drafts show in `npm run dev` only
   ---
   ```

   Frontmatter isn't run through smartypants, so type curly quotes (’ “ ”) yourself.
   The body is converted automatically.

3. Write the body in Markdown. The title is the page's h1, so use `##` and `###` only.
   The build fails on a `# ` heading or an image without alt text.
4. Social card (optional): 1200×630 PNG, sRGB, under 300 KB. Keep an 80px side and
   72px top/bottom safe zone. Titles up to 70 characters set at 68px; 71–90 at 56px.
   Save to `public/og/<slug>.png` and set `ogImage`.
5. Add the post's URL to `PAGES` in `tests/e2e/quality.spec.ts`.
6. Run `npm run build`. A bad frontmatter field fails the build and names the file and field.

Drafts (`draft: true`) are excluded from production pages, the home teaser, RSS and the
sitemap. Reading time is `ceil(words / 230)`, with fenced code excluded.

If you delete the last post, clear Astro's cache (`rm -rf node_modules/.astro`) before
a local build. Astro's glob loader keeps the last entry cached when the folder is empty.

## Browser support

The policy uses [Baseline](https://web.dev/baseline), which records when every major browser supports a feature:

- **Widely available:** used freely.
- **Newly available:** only behind feature detection, with a fallback that works.
- **Anything else:** never for core functionality.

Before building UI, look up the current way to do it in Google's Modern Web Guidance, and name the guides you followed in the pull request:

```bash
npx -y modern-web-guidance@latest search "modal dialog"
npx -y modern-web-guidance@latest retrieve "dialog"
```

The guides are not copied into this repo. An agent uses the Modern Web Guidance plugin when its session has it, and the commands above when it does not.

## Front-End Checklist

The site follows [frontendchecklist.io](https://frontendchecklist.io/). The
pieces that matter for this site:

- **Head & SEO**: canonical URL, robots meta, Open Graph + Twitter cards with a
  1200×630 image, `Person`/`WebSite` JSON-LD, `robots.txt`, sitemap.
- **Icons**: SVG + ICO favicons, Apple touch icon, web app manifest.
- **Performance**: self-hosted variable fonts (preloaded, `font-display: swap`),
  AVIF/WebP headshot with 1x–3x `srcset`, immutable caching on hashed assets.
- **Security** (`vercel.json`): CSP that allows only same-origin scripts, styles
  and fonts (no inline `<script>` or `<style>`; inline `style=""` attributes are
  allowed for Shiki code highlighting), HSTS, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP.
  `astro.config.mjs` keeps scripts, CSS and fonts as files so this holds.
  Images may load from any HTTPS host. Embedded frames are limited to YouTube
  (`youtube-nocookie.com`) and Vimeo; add other embed hosts to `frame-src`.
  Cobalt's tokens import Google Fonts; the build strips that import
  (`src/lib/cobalt.ts`), since the fonts are self-hosted and the CSP would block it.
- **Analytics**: Vercel Web Analytics (`<Analytics />` in `Layout.astro`), same-origin, no cookies.
  The end-to-end suite serves an empty stand-in for its script, which exists only on Vercel.
- **Accessibility**: skip link, landmarks, one `h1`, visible focus styles,
  reduced-motion support, 0 axe-core violations at desktop and mobile widths.
- **Other**: custom 404 page, print stylesheet, HTML validation in CI.

`tests/e2e/quality.spec.ts` checks the machine-checkable rules on every page, desktop,
mobile and WebKit, in CI.
