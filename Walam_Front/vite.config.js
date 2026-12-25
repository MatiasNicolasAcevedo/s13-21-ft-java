import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    env: { VITE_API_URL: 'http://api.test' },
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/test/**', 'src/main.jsx', '**/*.test.{js,jsx}'],
      reporter: ['text-summary', 'html', 'json-summary'],
      // Piso medido en T-021. No se baja.
      thresholds: { lines: 97 }
    }
  }
})
