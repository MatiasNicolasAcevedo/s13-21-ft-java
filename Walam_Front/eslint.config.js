import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist', 'dist-demo', 'coverage']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite()],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    rules: {
      'no-console': 'error',
      // La red pasa siempre por src/services: así no vuelven las URL fijas.
      'no-restricted-globals': ['error', { name: 'fetch', message: 'Usá las funciones de src/services.' }]
    }
  },
  {
    files: ['src/services/apiClient.js'],
    rules: { 'no-restricted-globals': 'off' }
  },
  {
    files: ['*.config.js', '*.vite.js'],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['src/test/**', '**/*.test.{js,jsx}'],
    rules: { 'react-refresh/only-export-components': 'off' }
  }
])
