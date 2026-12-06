/**
 * The canonical path for a page. The site is built with `format: 'file'`
 * (see astro.config.mjs), so `Astro.url.pathname` ends in `.html` at build
 * time. Canonical URLs never do, and never end in a slash except the home page.
 * @param pathname `Astro.url.pathname`, for example "/blog.html".
 * @returns The path without `.html`, `index` or a trailing slash, for example "/blog".
 */
export function canonicalPath(pathname: string): string {
  // `index` counts only as a whole path segment, so a slug like `reindex` keeps it.
  const path = pathname
    .replace(/\.html$/, '')
    .replace(/(^|\/)index$/, '')
    .replace(/\/+$/, '')
  return path === '' ? '/' : path
}
