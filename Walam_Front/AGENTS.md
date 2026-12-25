# Walam_Front (front) · específico para agentes
Leé primero el [AGENTS.md raíz](../AGENTS.md). Esto solo agrega lo del front.

- Corré todo desde `Walam_Front/`. Gate: `../scripts/verify.sh --client` (lint + build + tests si existen).
- JavaScript (JSX), 2 espacios, sin `;`, comillas simples, Tailwind en `className`, `react-icons`.
- Patrón por pantalla: `src/Routes/<Pantalla>/Component/<Pantalla>.jsx` (contenedor) + `Presentation/<Pantalla>Layout.jsx` y `<Pantalla>Info.jsx` (vista). Referencia: `src/Routes/Transfer/`.
- **API:** solo desde `src/services/wallet.js`, que usa `apiClient.js`. ESLint rechaza `fetch` en otro lado. Los errores llegan como `ApiError`: `message` se le muestra al usuario y `fields` marca los campos.
- **Nunca avises éxito antes de que la API responda.** Después de una operación, `await refresh()` de `useUser()` actualiza saldo, movimientos y tarjeta.
- Sesión: `src/services/session.js`. Un 401 la cierra y `UserLayout` lleva al login.
- Formularios: Formik + Yup, con las mismas reglas y textos que el back.
- Colores y fondos: `@theme` en `src/index.css` (Tailwind 4 no usa `tailwind.config.js`).
- Las pantallas actuales se rehacen en T-026 a T-029: no inviertas en su diseño.
- No abras `package-lock.json` ni `dist/`. `npm audit` está en 0.
- Variables nuevas: `VITE_*` en `.env.example` con comentario (regla de `.example`).
