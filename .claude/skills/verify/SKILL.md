---
name: verify
description: Build/launch/drive recipe for runtime-verifying changes to portfolio (a static Astro site, four pages, RSS, sitemap; nothing to log in to).
---

# Verifying portfolio at runtime

Green unit tests are necessary, not sufficient. Before opening a PR, run the change in the built site. These steps are the ones that worked.

## Build and serve

```bash
npm run build                                          # writes dist/ (pages as files: blog.html)
npm run preview -- --port 4322 --ignore-lock &
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4322/blog
```

`--ignore-lock` matters: Astro 7 moves `astro preview` to the background when it detects an AI agent, and a later start then refuses because a server already holds the lock. Stop a backgrounded one with `npx astro preview stop`; stop the one above with `pkill -f "[a]stro preview"`. The brackets matter: a bare pattern also matches the shell running the command and kills it.

## Drive it with a real browser

In a cloud session Chromium is pre-installed. Do not run `playwright install`. Point Playwright at it:

```bash
export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1)
npm run test:e2e -- --project desktop --project mobile   # no WebKit in cloud sessions; CI runs it
```

For a one-off check, drive the page with a short script and take a screenshot:

```js
import { chromium } from '@playwright/test'
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()))
await page.goto('http://127.0.0.1:4322/blog')
await page.screenshot({ path: 'verify.png', fullPage: true })
await browser.close()
```

## Check UI changes against the Front-End Checklist

For a change users can see: run `npm run test:e2e` (it includes `tests/e2e/quality.spec.ts`), then review the changed components and pages with the Front-End Checklist MCP server or skills. Fix Critical and High findings from this change. File the rest as issues.

## What to check for this repo

1. **Visual regressions.** For a change meant to look the same (a dependency upgrade, a CSS refactor), screenshot all four pages (`/`, `/blog`, `/blog/<a post>`, `/404`) at 1280×800 and 390×844, before and after, with `reducedMotion: 'reduce'`, and compare pixels. They should be identical. Two regressions this caught once: Astro dropping a space between inline elements, and the CSS minifier dropping `backdrop-filter`.
2. **Canonical URLs.** `grep -o '<link rel="canonical"[^>]*>' dist/*.html dist/blog/*.html`: no `.html`, no trailing slash except the home page.
3. **Feeds.** `dist/rss.xml`, `dist/sitemap-0.xml` and `dist/robots.txt` list the expected URLs. A draft post is in none of them.
4. **No third-party requests.** The console shows no errors and the network panel shows only same-origin requests (the CSP in `vercel.json` allows nothing else; the analytics script is same-origin). In particular, no request to `fonts.googleapis.com`.
5. **Mobile menu.** At 390 wide, the menu button opens and closes the nav, and Escape closes it.
6. **404 page.** `/no-such-page` on the preview server shows the 404 page with the requested path.

## What this sandbox cannot do

- WebKit is not installed, so the `webkit` Playwright project only runs in CI.
- The headers in `vercel.json` are applied by Vercel, not by `astro preview`. Check them on production: `curl -sI https://www.quincyihe.me/ | grep -i -E 'content-security|strict-transport'`. Vercel's preview URLs get the looser CSP for its toolbar (the second CSP block in `vercel.json`).
- `/_vercel/insights/script.js` (Web Analytics) exists only on Vercel. Locally it is a 404; the end-to-end spec stubs it.
- Installing `@q-labs/cobalt` needs a GitHub Packages token. Cloud sessions get one through the proxy; a fresh machine needs the line in README.md, "Install".

## Clean up

`git status` must show only the files you meant to change. Remove any temporary route, flag or script you added for the check. Stop the preview server.
