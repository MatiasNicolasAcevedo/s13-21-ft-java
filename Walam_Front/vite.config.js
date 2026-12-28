import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { demo } from './demo.vite.js'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode === 'demo' && demo()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    // También pisa lo que haya en .env.local: los tests no dependen de cada computadora.
    env: { VITE_API_URL: 'http://api.test', VITE_DEMO_LOGIN: '' },
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/test/**', 'src/main.jsx', 'src/demo/main.jsx', '**/*.test.{js,jsx}'],
      reporter: ['text-summary', 'html', 'json-summary'],
      // Piso medido en T-021. No se baja.
      thresholds: { lines: 97 }
    }
  }
}))
