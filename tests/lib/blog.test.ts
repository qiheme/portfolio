import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Post } from '../../src/lib/blog'

// astro:content is a virtual module that only exists inside an Astro build.
// The tests hand getCollection a fixed list and apply its filter themselves.
const collection: Post[] = []
vi.mock('astro:content', () => ({
  getCollection: async (_name: string, filter: (entry: Post) => boolean) =>
    collection.filter(filter),
}))

const {
  countLabel,
  feedItem,
  formatDate,
  formatShortDate,
  getPosts,
  isoDate,
  lintPost,
  postUrl,
  readingTime,
  showDraftPill,
  updatedDate,
} = await import('../../src/lib/blog')

/** A post with sensible defaults; override any frontmatter field. */
function post(id: string, data: Partial<Post['data']> = {}, body = 'Some words.'): Post {
  return {
    id,
    collection: 'blog',
    body,
    filePath: `src/content/blog/${id}.md`,
    data: {
      title: `Title of ${id}`,
      description: 'A description.',
      pubDate: new Date('2026-11-19'),
      tags: [],
      draft: false,
      ...data,
    },
  } as Post
}

afterEach(() => {
  collection.length = 0
  vi.unstubAllEnvs()
})

describe('getPosts', () => {
  it('sorts newest first, then by title', async () => {
    collection.push(
      post('b', { title: 'Bravo', pubDate: new Date('2026-01-01') }),
      post('old', { pubDate: new Date('2025-01-01') }),
      post('a', { title: 'Alpha', pubDate: new Date('2026-01-01') }),
    )
    expect((await getPosts()).map((p) => p.id)).toEqual(['a', 'b', 'old'])
  })

  it('leaves drafts out of a production build', async () => {
    vi.stubEnv('PROD', true)
    collection.push(post('live'), post('wip', { draft: true }))
    expect((await getPosts()).map((p) => p.id)).toEqual(['live'])
  })

  it('keeps drafts in development', async () => {
    vi.stubEnv('PROD', false)
    collection.push(post('live'), post('wip', { draft: true }))
    expect((await getPosts()).map((p) => p.id)).toEqual(['live', 'wip'])
  })

  it('fails the build on a post that breaks a Markdown rule', async () => {
    collection.push(post('bad', {}, '# Heading one'))
    await expect(getPosts()).rejects.toThrow('bad.md')
  })
})

describe('lintPost', () => {
  it('rejects a level-one heading, naming the file', () => {
    expect(() => lintPost(post('x', {}, 'Intro\n\n# Title again'))).toThrow(
      'src/content/blog/x.md: use ## and ### only',
    )
  })

  it('rejects an empty level-one heading', () => {
    expect(() => lintPost(post('x', {}, '#'))).toThrow('use ## and ###')
  })

  it('rejects an image without alt text', () => {
    expect(() => lintPost(post('x', {}, '![ ](/a.png)'))).toThrow('every image needs alt text')
  })

  it('accepts ## headings, hashtags and images with alt text', () => {
    expect(() => lintPost(post('x', {}, '## Part\n\n#hashtag\n\n![A chart](/a.png)'))).not.toThrow()
  })

  it('ignores headings and images inside fenced code', () => {
    const body = [
      '```sh',
      '# a shell comment',
      '![](x)',
      '```',
      '',
      '~~~~',
      '# also code',
      '~~~~',
    ].join('\n')
    expect(() => lintPost(post('x', {}, body))).not.toThrow()
  })

  it('treats an unclosed fence as code to the end of the file', () => {
    expect(() => lintPost(post('x', {}, 'Text\n\n```\n# never closed'))).not.toThrow()
  })

  it('names the entry id when there is no file path, and accepts an empty body', () => {
    const noPath = { ...post('by-id', {}, '# Title'), filePath: undefined }
    expect(() => lintPost(noPath)).toThrow('by-id: use ##')
    expect(() => lintPost({ ...post('empty'), body: undefined })).not.toThrow()
  })
})

describe('dates', () => {
  // Date-only frontmatter parses to UTC midnight. In New York that is the
  // evening before, so formatting must stay in UTC.
  const date = new Date('2026-11-19')

  it('formats the long date as written', () => {
    expect(formatDate(date)).toBe('Nov 19, 2026')
  })

  it('formats the short date as written', () => {
    expect(formatShortDate(date)).toBe('Nov 19')
  })

  it('gives the ISO date for <time datetime>', () => {
    expect(isoDate(date)).toBe('2026-11-19')
  })
})

describe('readingTime', () => {
  it('is one minute at minimum, including for no body', () => {
    expect(readingTime('')).toBe(1)
    expect(readingTime()).toBe(1)
  })

  it('rounds up at 230 words a minute', () => {
    expect(readingTime(Array(230).fill('word').join(' '))).toBe(1)
    expect(readingTime(Array(231).fill('word').join(' '))).toBe(2)
  })

  it('does not count fenced code', () => {
    const code = ['```', ...Array(500).fill('token'), '```'].join('\n')
    expect(readingTime(`${code}\nTwo words`)).toBe(1)
  })
})

describe('updatedDate', () => {
  it('is shown only when later than the publish date', () => {
    expect(updatedDate(post('x', { updatedDate: new Date('2026-11-22') }))).toEqual(
      new Date('2026-11-22'),
    )
    expect(updatedDate(post('x', { updatedDate: new Date('2026-11-19') }))).toBeUndefined()
    expect(updatedDate(post('x'))).toBeUndefined()
  })
})

describe('postUrl', () => {
  it('has no trailing slash', () => {
    expect(postUrl(post('launch-day'))).toBe('/blog/launch-day')
  })
})

describe('showDraftPill', () => {
  it('shows only for a draft in development', () => {
    vi.stubEnv('DEV', true)
    expect(showDraftPill(post('x', { draft: true }))).toBe(true)
    expect(showDraftPill(post('x'))).toBe(false)
    vi.stubEnv('DEV', false)
    expect(showDraftPill(post('x', { draft: true }))).toBe(false)
  })
})

describe('countLabel', () => {
  it('uses the singular for one post', () => {
    expect(countLabel(0)).toBe('0 posts')
    expect(countLabel(1)).toBe('1 post')
    expect(countLabel(2)).toBe('2 posts')
  })
})

describe('feedItem', () => {
  it('maps a post to an RSS item', () => {
    const date = new Date('2026-11-19')
    expect(
      feedItem(
        post('launch-day', { title: 'T', description: 'D', pubDate: date, tags: ['Leadership'] }),
      ),
    ).toEqual({
      title: 'T',
      description: 'D',
      pubDate: date,
      link: '/blog/launch-day',
      categories: ['Leadership'],
    })
  })
})
