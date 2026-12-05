/**
 * ESLint flat config. Run with `npm run lint` (zero warnings allowed).
 * Standard: https://qiheme.github.io/handbook/#/standards/stack
 *
 * Needs: eslint @eslint/js typescript-eslint eslint-plugin-jsdoc globals
 *
 * Copied from the handbook kit. Removed for this static site: the React hooks
 * plugin and the TanStack note (no React), and the logger exception (no logger
 * module yet). `.astro` files are checked by `astro check`, not ESLint.
 */
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores([
    'dist/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    'storybook-static/**',
    // Framework output and generated files. Never hand-edited.
    '.output/**',
    '.nitro/**',
    '.tanstack/**',
    '.astro/**',
    '.netlify/**',
    'drizzle/**',
    'src/routeTree.gen.ts',
    '.vercel/**',
    // The handbook skills are installed copies; they change in the handbook.
    '.claude/skills/handbook-*/**',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // Front-End Checklist, Critical: never run strings as code.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // Logging (D29): one module writes records, and nothing else calls
      // console. This site has no logger module yet, so nothing may.
      'no-console': 'error',
      // A leading underscore marks a deliberately unused name.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Web projects (D27): every export in src/ has a JSDoc comment, with no
  // types in it (TypeScript owns them). Tests, stories and test setup are
  // exempt. Other blueprints may delete this block.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.*', '**/*.stories.*', 'src/test/**'],
    extends: [jsdoc.configs['flat/recommended-typescript-error']],
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: true,
          // Off, so `eslint --fix` in the commit hook cannot satisfy the
          // rule by inserting an empty comment.
          enableFixer: false,
          require: {
            FunctionDeclaration: true,
            ArrowFunctionExpression: true,
            ClassDeclaration: true,
            FunctionExpression: true,
            MethodDefinition: true,
          },
          // Exported constants too: `export const Button = memo(...)` and
          // `export const settings = { ... }` match no function node.
          contexts: [
            'ExportNamedDeclaration > VariableDeclaration',
            'TSTypeAliasDeclaration',
            'TSInterfaceDeclaration',
            'TSEnumDeclaration',
          ],
        },
      ],
    },
  },
])
