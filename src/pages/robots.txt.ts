import type { APIRoute } from 'astro'

/**
 * /robots.txt: allow everything and point crawlers at the sitemap.
 * @param context The Astro endpoint context; `site` makes the sitemap URL absolute.
 * @param context.site The production origin from astro.config.mjs.
 * @returns The file as a plain-text response.
 */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *
Allow: /

Sitemap: ${new URL('/sitemap-index.xml', site).href}
`)
