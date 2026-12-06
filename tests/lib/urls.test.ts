import { describe, expect, it } from 'vitest'
import { canonicalPath } from '../../src/lib/urls'

describe('canonicalPath', () => {
  it('drops the .html the file build format adds', () => {
    expect(canonicalPath('/blog.html')).toBe('/blog')
    expect(canonicalPath('/blog/launch-day-gta-vi.html')).toBe('/blog/launch-day-gta-vi')
    expect(canonicalPath('/404.html')).toBe('/404')
  })

  it('maps the home page to /', () => {
    expect(canonicalPath('/index.html')).toBe('/')
    expect(canonicalPath('/')).toBe('/')
  })

  it('keeps a slug that ends in "index"', () => {
    expect(canonicalPath('/blog/reindex.html')).toBe('/blog/reindex')
    expect(canonicalPath('/blog/search-index.html')).toBe('/blog/search-index')
  })

  it('maps a folder index to the folder', () => {
    expect(canonicalPath('/blog/index.html')).toBe('/blog')
  })

  it('leaves a clean path alone and drops a trailing slash', () => {
    expect(canonicalPath('/blog')).toBe('/blog')
    expect(canonicalPath('/blog/')).toBe('/blog')
  })
})
