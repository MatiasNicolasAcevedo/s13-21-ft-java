# Walam_Front · front (React + Vite)

Interfaz de EcoPay. Visión general y modo "todo en contenedores": [README raíz](../README.md).

## Configurar y correr (desde `Walam_Front/`)
1. **Node 24** (`.nvmrc` en la raíz): `nvm install` desde la raíz. Resultado esperado: `node -v` → `v24.x`.
2. **Configuración local:**
   ```bash
   cp .env.example .env.local
   ```
   Resultado esperado: existe `.env.local`. `VITE_API_URL` apunta al back local.
3. **Dependencias:**
   ```bash
   npm ci
   ```
   Resultado esperado: `added NNN packages`.
4. **Arrancar:**
   ```bash
   npm run dev
   ```
   Resultado esperado: `Local: http://localhost:5173/`.

## Comandos
| Para | Comando |
|---|---|
| Gate del front (lint + build + tests) | `../scripts/verify.sh --client` |
| Desarrollo | `npm run dev` |
| Lint | `npm run lint` |
| Build | `npm run build` → `dist/` |
| Preview del build | `npm run preview` |
| Tests | `npm test` |
| Un solo test | `npx vitest run src/test/wallet.test.jsx` |
| Cobertura, con umbral | `npm run test:coverage` |
| Imagen Docker local | `docker build -t walam-client .` (nginx; no es la de Vercel) |

## Estructura
```
src/
  Router/index.jsx           rutas
  Layouts/                   MainLayout (público), UserLayout (exige sesión)
  Routes/<Pantalla>/
    Component/<Pantalla>.jsx contenedor
    Presentation/*Layout.jsx, *Info.jsx  vista
  components/<Nombre>/       reutilizables (Navbar, FormInput, Modal, …)
  services/                  apiClient (red y errores), session, wallet (operaciones)
  Context/                   usuario con sesión: UserProvider y useUser
  utils/                     formato de dinero y fechas
  test/                      recorridos y API simulada (MSW)
src/assets/                  capturas de la app que usa la portada
```
Instrucciones para agentes: [AGENTS.md](AGENTS.md).
