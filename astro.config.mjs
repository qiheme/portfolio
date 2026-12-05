// @ts-check
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { dropRemoteFontImports, isCobaltCss } from './src/lib/cobalt.ts'

/**
 * Shiki transformer: label code blocks for screen readers (C9).
 * Uses a `title="…"` from the fence meta when present, otherwise the language.
 * Astro already gives each <pre> tabindex="0" so it can be scrolled by keyboard.
 * @type {import('shiki').ShikiTransformer}
 */
const labelCodeBlocks = {
  name: 'label-code-blocks',
  pre(node) {
    const meta = this.options.meta?.__raw ?? ''
    const title = meta.match(/title="([^"]+)"/)?.[1]
    const caption =
      title ?? (this.options.lang && this.options.lang !== 'plaintext' ? this.options.lang : 'text')
    node.properties['aria-label'] = `Code example: ${caption}`
  },
}

/**
 * Vite plugin: strip the Google Fonts import from Cobalt's tokens (see src/lib/cobalt.ts).
 * @type {import('vite').Plugin}
 */
const dropCobaltFontImport = {
  name: 'drop-cobalt-font-import',
  enforce: 'pre',
  transform(code, id) {
    return isCobaltCss(id) ? { code: dropRemoteFontImports(code), map: null } : undefined
  },
}

// https://astro.build/config
// Fully static with no adapter. GitHub Actions builds dist/ and deploys it to
// Netlify prebuilt; public/_headers sets the security and caching headers.
export default defineConfig({
  site: 'https://www.quincyihe.me',
  output: 'static',
  trailingSlash: 'never',
  build: {
    // /blog is written as blog.html, not blog/index.html. Netlify answers a
    // folder with a redirect to /blog/, which would contradict the canonical
    // URLs (trailingSlash: 'never'). A file is served at /blog as it is.
    format: 'file',
    // Keep all CSS in external files so the CSP can stay at style-src 'self'.
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [dropCobaltFontImport],
    build: {
      // Never inline fonts or scripts: the CSP allows only same-origin files
      // (font-src 'self', script-src 'self'), not data: URIs or inline <script>.
      assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf|m?js)$/.test(file) ? false : undefined),
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      transformers: [labelCodeBlocks],
    },
  },
})
