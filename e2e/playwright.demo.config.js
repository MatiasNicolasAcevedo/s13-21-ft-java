import { defineConfig } from '@playwright/test'
import base from './playwright.config.js'

/** Demo online: el build de `npm run build:demo`, servido como GitHub Pages y sin API. */
export default defineConfig({
  ...base,
  testDir: './demo-tests',
  use: { ...base.use, baseURL: `http://localhost:4173${process.env.DEMO_BASE || '/demo/'}` },
  webServer: { command: 'node pages-server.js 4173', port: 4173 }
})
