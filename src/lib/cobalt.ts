/*
 * Cobalt's token stylesheet (@q-labs/cobalt/tokens, 0.4.0) starts with an
 * @import of Google Fonts. This site self-hosts the same fonts, and its
 * Content-Security-Policy allows styles and fonts from its own origin only. Left
 * in, that import would be blocked on every page (a console error) and would
 * tell Google about every visit. The build drops it; the tokens are untouched.
 */

// The URL is quoted or wrapped in url(), and its query holds semicolons
// (wght@300;400), so each form is matched to its own closing character.
const FONTS = 'https://fonts\\.googleapis\\.com/'
const REMOTE_FONT_IMPORT = new RegExp(
  `@import\\s*(?:url\\(\\s*)?(?:"${FONTS}[^"]*"|'${FONTS}[^']*'|${FONTS}[^)]*)\\s*\\)?\\s*;`,
  'g',
)

/**
 * Removes every `@import` of a Google Fonts stylesheet and keeps everything else.
 * @param css A stylesheet's source.
 * @returns The stylesheet without those imports.
 */
export const dropRemoteFontImports = (css: string) => css.replace(REMOTE_FONT_IMPORT, '')

/**
 * Whether a Vite module id is one of Cobalt's stylesheets.
 * @param id The module id, possibly with a query such as `?used`.
 * @returns True for a `.css` file inside `@q-labs/cobalt`.
 */
export const isCobaltCss = (id: string) => /\/@q-labs\/cobalt\/.*\.css(\?|$)/.test(id)
