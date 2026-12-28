# CLAUDE.md — portfolio

Rules for Claude Code, other agents and humans working in this repository.

**What this is:** Quincy Iheme's portfolio and blog at <https://www.quincyihe.me>, for recruiters, hiring managers and peers.

**Stack:** Astro 7 (static) · TypeScript strict · Cobalt tokens from `@q-labs/cobalt` + plain CSS · Vitest · Playwright · Vercel (free Hobby plan). Node 24.

**Blueprint:** [Static site](https://qiheme.github.io/handbook/#/blueprints/static-site) from the [Engineering Handbook](https://qiheme.github.io/handbook/). This file is self-contained; the handbook has the reasons. Where the two disagree, this file wins and the difference is listed under [Deviations](#6-deviations-from-the-standard).

## Commands

```bash
npm run dev             # dev server on :4321
npm run build           # production build into dist/
npm run lint            # ESLint, zero warnings allowed
npm run typecheck       # astro check. Vitest does NOT typecheck
npm test                # unit tests once, no coverage
npm test -- <name>      # one file or suite by name filter
npm run test:coverage   # unit tests WITH the 100% floor enforced. This is the gate
npm run test:e2e        # Playwright against the built site (run `npm run build` first)
npm run validate:html   # html-validate on dist/ (run `npm run build` first)
npm run verify          # typecheck, build, validate:html
```

Git hooks (husky): **pre-commit** lints and formats staged files; **pre-push** runs `typecheck` and `test:coverage`.

Installing needs a GitHub Packages token for `@q-labs/cobalt`: see README.md, "Install".

## Project layout

```
src/
  pages/          One file per route. Thin: fetch content, pass it to components. No logic
  layouts/        Layout.astro: <head>, SEO and social tags, JSON-LD, fonts, skip link
  components/     .astro components. Markup and scoped CSS; small inline scripts only for the menu and 404 path
  content/blog/   Blog posts in Markdown. The schema is in src/content.config.ts
  data/           content.ts: all site copy. Change copy here, not in components
  lib/            Pure, tested helpers: blog queries and dates, canonical URLs, the Cobalt font-import fix
  styles/         global.css, and tokens.css: overrides of Cobalt tokens plus site-only tokens
  assets/         Images Astro optimises at build time
public/           Copied to dist/ as is: icons, social cards, the web app manifest
tests/            Unit tests (*.test.ts) for src/lib
tests/e2e/        Playwright specs (*.spec.ts) against the built site
.claude/skills/   verify (how to prove a change), handbook-audit, handbook-new-project
```

## 1. Work starts with an issue

1. **Every piece of work has a GitHub issue first.** If none exists, open one before writing code. Use the Feature, Bug or Task form and set the Issue Type.
2. Branch from the issue: `feat/<n>-short-slug` or `fix/<n>-short-slug`.
3. Commits and the PR reference the issue. The PR body says `Closes #<n>` (or `Part of #<n>`).
4. **Out-of-scope discoveries are filed, not fixed.** Open an issue and carry on. Reference it in a code comment if it matters right there (`// TODO: see #42`).

## 2. Test first: red → green → refactor

Applies to every piece of logic. Layout, copy and styling are exempt; any computed value or condition is logic, and logic lives in `src/lib/` where it can be tested.

1. **Red.** Write the failing test first, with a stub that compiles but returns the wrong answer. Run it and read the failure: it must fail for the intended reason.
2. **Green.** The minimum code to pass. Reach **100% coverage on the files you touched before moving on** (`npm run test:coverage`).
3. **Refactor.** Clean up with tests green. No new behaviour.

Commit each phase: `test(scope): red — …`, `feat(scope): green — …`, `refactor(scope): …`.

- A passing test proves nothing until you have seen it fail.
- When a coverage gap appears, ask what behaviour is untested and add that test. Do not exclude the file.
- Never skip, disable or delete a test to get green. Never lower a threshold.
- Every coverage exclusion in `vitest.config.ts` has a written reason.

## 3. Quality gates

| Gate                 | When                             | What                                                                                                                 |
| -------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| lint-staged          | pre-commit                       | `eslint --fix --max-warnings 0` and Prettier on staged files                                                         |
| typecheck + coverage | pre-push                         | `npm run typecheck && npm run test:coverage`                                                                         |
| CI                   | every PR                         | lint → typecheck → coverage → build → HTML validation → end-to-end (Chromium, mobile, WebKit) → handbook conformance |
| Vercel               | every PR                         | Vercel's Git integration builds each PR as a preview. `vercel.json` turns it off for `main`                          |
| Release              | merge to `main`, after CI passes | `release.yml` tags the merge, then deploys that tag to Vercel. An untagged commit never reaches production           |

Coverage is a hard floor: **100% lines, branches, functions and statements** of `src/lib/`.

## 4. Architecture rules

- **Logic lives in `src/lib/`, not in `.astro` frontmatter.** Frontmatter cannot be unit-tested. A pure function can.
- **All copy lives in `src/data/content.ts` or the blog's Markdown.** Every claim traces to the master resume or the career context pool. Internal employer business metrics (orders, revenue) stay off this public site.
- **No client JavaScript by default.** The only scripts are the mobile menu (`Nav.astro`), the 404 path display and Vercel Web Analytics (`<Analytics />` in `Layout.astro`). Pages work without JavaScript.
- **Cobalt first.** Cobalt's tokens come from `@q-labs/cobalt/tokens`, imported in `Layout.astro`. Never copy them. `src/styles/tokens.css` holds only overrides (each with its reason) and site-only tokens. Colours come from tokens, not raw hex. The exceptions, each for a reason: the logo's brand colours in `BrandMark.astro` (an SVG that must render alone), the `theme-color` meta (it takes a literal), black in mask gradients (only its alpha is used) and the print stylesheet in `global.css`.
- **Every export in `src/` has a JSDoc comment**: what it does, and why when that is not obvious. No types in the comment; TypeScript owns them.
- **UI meets the Front-End Checklist** ([frontendchecklist.io](https://frontendchecklist.io)): Critical rules always, High rules for anything new. `tests/e2e/quality.spec.ts` automates the checkable ones; review the rest with the checklist's MCP server or skills before opening a PR that changes what users see. A new route or post goes into its `PAGES` list.
- **Browser support:** Baseline Widely available with no fallback. Newly available only behind feature detection with a working fallback. Nothing outside Baseline in core functionality. Before building UI, look the task up in Google's Modern Web Guidance: use the `modern-web-guidance` skill if your session has it, otherwise run `npx -y modern-web-guidance@latest search "<task>"`. Retrieve the guide and follow it. Name the guide ids in the PR. This repo's own rules win where they differ: if Cobalt has the component, use it. Do not copy the skill into this repo.
- **`site` in `astro.config.mjs` is the production domain.** Canonical URLs, the sitemap and the feed are built from it.
- **Anything prefixed `PUBLIC_` is public.** The site has no secrets. Tokens live in GitHub Actions secrets and Vercel's environment variables, never in the repo.

### Do not break

- **Production deploys only from a tag.** `git.deploymentEnabled` in `vercel.json` stays `false` for `main` and `master`, the branches Vercel could treat as production. Without it, Vercel would publish an untagged commit, whether CI passed or not.
- **The Content-Security-Policy in `vercel.json` allows only this origin** for scripts, styles and fonts. So: no inline `<script>` or `<style>` (`astro.config.mjs` keeps them as files), no third-party fonts or scripts. Cobalt's tokens `@import` Google Fonts; the build strips it (`src/lib/cobalt.ts`). A new embed or image host is added to the CSP in the same PR. Guarded by the clean-load test in `tests/e2e/quality.spec.ts` (a blocked request is a console error) and `tests/lib/cobalt.test.ts`.
- **Canonical URLs have no `.html`, no `index` and no trailing slash.** `trailingSlash: 'never'` in `astro.config.mjs` and `vercel.json` keeps the served URL and the canonical the same; `canonicalPath()` normalises the path. Guarded by `tests/lib/urls.test.ts`.
- **Drafts never reach production**: not on a page, in the feed or in the sitemap. Guarded by `tests/lib/blog.test.ts`.

## 5. Commits and PRs

- **Conventional commits**: `type(scope): description (#issue)`. Types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `ci`.
- **Keep the PR reviewable: at most 400 changed lines, added plus deleted, in at most 20 files.** Tests count. Lockfiles, generated files, whole-file deletions, plain moves and unchanged handbook kit files do not. Formatting goes in its own PR. Plan the split in the issue, and branch each PR from `main` when you can. CI fails a larger PR (`pr-size.yml`; PRs already open on 2026-12-27 are exempt). If it cannot be split, say why under Size in the PR and add the label `oversize`; past 1,000 counted lines, ask the owner first. How to measure, split and merge a stack: [Workflow](https://qiheme.github.io/handbook/#/standards/workflow).
- The PR title is conventional too. The PR body follows `.github/pull_request_template.md`, including **evidence it works at runtime**: what you ran and what you saw. Green CI is not evidence.
- **Bump the version** in a user-facing PR: `npm version <patch|minor|major> --no-git-tag-version`. Every merge is tagged (`v<version>`, or `v<version>+<n>` without a bump) and production deploys that tag.
- **Docs parity.** A PR that changes behaviour, structure, setup or conventions updates `README.md` in the same PR.
- **No new dependency without discussion.** Open an issue first.
- Before opening the PR, run the `verify` skill (`.claude/skills/verify`).
- To check this repo against the standard: `/handbook-audit`, or `node .claude/skills/handbook-audit/scripts/audit.mjs . --all`.

## 6. Deviations from the standard

The conformance check reads this table. A row whose **Rule** cell holds a rule id in backticks and whose **Reason** cell is filled in turns that failure into an accepted deviation. Leave Rule empty for a difference the audit does not check. Remove a row when it stops being true.

| Rule               | Standard                                                              | This repo                                                                                                                  | Reason                                                                                                                                                                       | Tracking issue |
| ------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `no-vercel`        | Netlify hosts every site (D1)                                         | Vercel, free Hobby plan                                                                                                    | Owner's call, 2026-12-06: stay on Vercel's free plan until a paid plan on Netlify or Vercel is justified. Hobby is for personal, non-commercial use, which this site is      | #57            |
| `netlify-pipeline` | Built on GitHub Actions; preview and tag-and-deploy release workflows | Production is tag-and-deploy (D21) from `release.yml`, with the Vercel CLI. Previews are built by Vercel's Git integration | Follows from staying on Vercel. The audit looks for `netlify.toml` and `deploy-preview.yml`, which a Vercel site does not have                                               | #48            |
| `security-headers` | `public/_headers`                                                     | `headers` in `vercel.json`                                                                                                 | Vercel does not read `_headers`. Same headers and CSP                                                                                                                        | #57            |
|                    | `engines.node` is `>=24`                                              | `>=24 <25`                                                                                                                 | Vercel builds on the newest Node that `engines` allows and ignores the project's Node setting, so `>=24` built on Node 26 while CI used 24. The `engines` check still passes |                |
|                    | `quality.spec.ts` lists every route                                   | `/404` is not in `PAGES`                                                                                                   | It is served with status 404, which Chromium logs as a console error, so the clean-load check can never pass. html-validate checks its markup                                |                |
|                    | Kit `playwright.config.ts` starts `npm run preview`                   | Adds `--ignore-lock`                                                                                                       | Astro 7 backgrounds `astro preview` when it detects an AI agent, and Playwright then sees the server exit                                                                    |                |

## 7. Environment gotchas

- **Cloud sessions:** Chromium is pre-installed; never run `playwright install`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to it (the `verify` skill has the command) and run `--project desktop --project mobile`: there is no WebKit. Outbound internet is allow-listed.
- **`astro preview` under an agent** starts in the background and holds a lock. `npx astro preview stop` stops it. Pass `--ignore-lock` to keep a one-off server in the foreground.
- **CSS minification (Lightning CSS) keeps only the last of a prefixed and unprefixed pair.** Write `-webkit-foo` first and `foo` last, or the unprefixed one is dropped.
- **Astro 7 drops newline-only whitespace between inline elements.** Write `{" "}` where a space must survive a line break.
- **Deleting the last blog post:** clear Astro's cache (`rm -rf node_modules/.astro`) before a local build. The glob loader keeps the last entry cached when the folder is empty.
- **Shell:** `pkill -f "pattern"` kills the shell that contains the pattern; use `pkill -f "[p]attern"`.
