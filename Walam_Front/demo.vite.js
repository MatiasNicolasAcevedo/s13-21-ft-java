import { copyFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'

/** Pantallas con dirección fija: cada una tiene su página, así GitHub Pages responde 200 al abrirla o recargarla. */
const PAGES = [
  'ingresar', 'registro', 'inicio', 'actividad', 'transferir', 'cargar', 'retirar', 'donar', 'tarjeta', 'cobrar', 'pagar',
  'cuenta', 'perfil', 'ayuda', 'mas'
]

/**
 * Demo online: la misma app con la API simulada en el navegador (`src/demo/`). Cambia el punto de entrada, así el
 * build normal no sabe que existe. `DEMO_BASE`: la carpeta donde se publica.
 */
export const demo = () => {
  let folder
  return {
    name: 'demo',
    config: () => ({
      base: process.env.DEMO_BASE || '/demo/',
      build: { outDir: 'dist-demo' },
      define: {
        'import.meta.env.VITE_API_URL': JSON.stringify('https://demo.invalid'),
        'import.meta.env.VITE_DEMO_LOGIN': JSON.stringify('true')
      },
      // Los datos salen de scripts/demo-movements.tsv, los mismos que carga seed-demo.sh.
      server: { fs: { allow: ['..'] } }
    }),
    configResolved: ({ root, build }) => { folder = join(root, build.outDir) },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('/src/main.jsx', '/src/demo/main.jsx')
    },
    async closeBundle () {
      // GitHub Pages muestra 404.html en cualquier otra dirección, y ahí sigue el router.
      for (const page of ['404', ...PAGES]) {
        const file = join(folder, `${page}.html`)
        await mkdir(dirname(file), { recursive: true })
        await copyFile(join(folder, 'index.html'), file)
      }
    }
  }
}
