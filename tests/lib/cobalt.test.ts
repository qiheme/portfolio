import { describe, expect, it } from 'vitest'
import { dropRemoteFontImports, isCobaltCss } from '../../src/lib/cobalt'

const TOKENS =
  '@import"https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400&display=swap";:root{--cobalt-500: #2563EB}'

describe('dropRemoteFontImports', () => {
  it("removes the Google Fonts @import from Cobalt's minified tokens", () => {
    expect(dropRemoteFontImports(TOKENS)).toBe(':root{--cobalt-500: #2563EB}')
  })

  it('removes the spaced, single-quoted and url() forms', () => {
    const css = [
      "@import 'https://fonts.googleapis.com/css2?family=A';",
      '@import url("https://fonts.googleapis.com/css2?family=B");',
      '@import url(https://fonts.googleapis.com/css2?family=C);',
      'a{color:red}',
    ].join('\n')
    expect(dropRemoteFontImports(css).trim()).toBe('a{color:red}')
  })

  it('keeps every other @import', () => {
    const css = '@import "./tokens.css";@import "https://example.com/x.css";'
    expect(dropRemoteFontImports(css)).toBe(css)
  })
})

describe('isCobaltCss', () => {
  it("matches Cobalt's stylesheets, with or without a query", () => {
    expect(isCobaltCss('/repo/node_modules/@q-labs/cobalt/dist/esm/tokens/index.css')).toBe(true)
    expect(isCobaltCss('/repo/node_modules/@q-labs/cobalt/dist/cobalt.css?used')).toBe(true)
  })

  it('ignores Cobalt scripts and other packages', () => {
    expect(isCobaltCss('/repo/node_modules/@q-labs/cobalt/dist/esm/index.js')).toBe(false)
    expect(isCobaltCss('/repo/node_modules/@fontsource-variable/dm-sans/index.css')).toBe(false)
  })
})
