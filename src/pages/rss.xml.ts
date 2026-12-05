import rss from '@astrojs/rss'
import type { APIRoute } from 'astro'
import { BLOG_INTRO, feedItem, getPosts } from '../lib/blog'

/**
 * The blog's RSS feed at /rss.xml. Drafts are never in it: a production build
 * leaves them out of {@link getPosts}.
 * @param context The Astro endpoint context; `site` makes the links absolute.
 * @returns The feed as an XML response.
 */
export const GET: APIRoute = async (context) =>
  rss({
    title: 'Writing · Quincy Iheme',
    description: BLOG_INTRO,
    site: context.site!,
    trailingSlash: false,
    items: (await getPosts()).map(feedItem),
    customData: '<language>en-us</language>',
  })
