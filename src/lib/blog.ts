import { getCollection, type CollectionEntry } from 'astro:content'

/** One entry of the blog collection: frontmatter in `data`, Markdown in `body`. */
export type Post = CollectionEntry<'blog'>

/** Social card for a post that sets no `ogImage`. */
export const BLOG_DEFAULT_OG = '/og/blog-default.png'
/** The blog's one-line description: /blog lede and the RSS channel description. */
export const BLOG_INTRO =
  'Long-form notes on engineering leadership, frontend platforms and shipping.'

/**
 * Published posts, newest first (pubDate desc, then title asc).
 * Drafts are included only in `astro dev`, never in a production build.
 * @returns The sorted posts. Rejects if a post breaks a rule in {@link lintPost}.
 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  )
  posts.forEach(lintPost)
  return posts.sort(
    (a, b) =>
      b.data.pubDate.valueOf() - a.data.pubDate.valueOf() ||
      a.data.title.localeCompare(b.data.title),
  )
}

/*
 * Fenced code blocks, CommonMark-shaped. Opening fence: up to 3 spaces of indent,
 * 3+ backticks or tildes, optional info string. Closing fence: same character,
 * at least as long, up to 3 spaces of indent. An unclosed fence runs to end of file.
 */
const FENCE = /^ {0,3}(([`~])\2{2,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1\2*[ \t]*$|(?![\s\S]))/gm

/**
 * Markdown rules the schema can't express. Throws so the build fails with the file name.
 * @param post The post to check.
 */
export function lintPost(post: Post): void {
  const where = post.filePath ?? post.id
  const prose = (post.body ?? '').replace(FENCE, '')
  if (/^ {0,3}#(?:[ \t]|$)/m.test(prose)) {
    throw new Error(`${where}: use ## and ### only; the post title is the page's h1.`)
  }
  if (/!\[\s*\]\(/.test(prose)) {
    throw new Error(`${where}: every image needs alt text.`)
  }
}

/*
 * Frontmatter dates are date-only ("2026-11-19"), which parse to UTC midnight.
 * Formatting them in America/New_York would shift them to the previous evening
 * (Nov 18, 7pm ET), so they are formatted in UTC to show the date as written.
 */
const longDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

/**
 * The date as written in the frontmatter, for display.
 * @param date A frontmatter date.
 * @returns For example "Nov 19, 2026".
 */
export const formatDate = (date: Date) => longDate.format(date)

/**
 * The date without the year, for compact rows.
 * @param date A frontmatter date.
 * @returns For example "Nov 22".
 */
export const formatShortDate = (date: Date) => shortDate.format(date)

/**
 * The machine-readable date for `<time datetime>`.
 * @param date A frontmatter date.
 * @returns For example "2026-11-19".
 */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10)

/**
 * Reading time at 230 words a minute, fenced code excluded.
 * @param body The post's Markdown.
 * @returns Whole minutes, at least 1.
 */
export function readingTime(body = ''): number {
  const words = body.replace(FENCE, '').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 230))
}

/**
 * The "Updated" date, shown only when it is later than the publish date.
 * @param post The post.
 * @returns The updated date, or undefined when there is nothing to show.
 */
export function updatedDate(post: Post): Date | undefined {
  const { pubDate, updatedDate } = post.data
  return updatedDate && updatedDate > pubDate ? updatedDate : undefined
}

/**
 * The post's site-relative URL. No trailing slash: the site is built with
 * `trailingSlash: "never"`.
 * @param post The post.
 * @returns For example "/blog/launch-day-gta-vi".
 */
export const postUrl = (post: Post) => `/blog/${post.id}`

/**
 * Whether to show the DRAFT pill. Drafts only exist in `astro dev`.
 * @param post The post.
 * @returns True for a draft in development.
 */
export const showDraftPill = (post: Post) => post.data.draft && import.meta.env.DEV

/**
 * The post count under the /blog heading.
 * @param n Number of posts.
 * @returns For example "1 post" or "3 posts".
 */
export const countLabel = (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`

/**
 * One RSS item for /rss.xml.
 * @param post The post.
 * @returns The fields `@astrojs/rss` reads for an item.
 */
export const feedItem = (post: Post) => ({
  title: post.data.title,
  description: post.data.description,
  pubDate: post.data.pubDate,
  link: postUrl(post),
  categories: post.data.tags,
})
