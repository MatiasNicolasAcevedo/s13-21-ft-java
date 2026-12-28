# Walam_Front (front) · específico para agentes
Leé primero el [AGENTS.md raíz](../AGENTS.md). Esto solo agrega lo del front.

- Corré todo desde `Walam_Front/`. Gate: `../scripts/verify.sh --client` (lint + build + tests si existen).
- JavaScript (JSX), 2 espacios, sin `;`, comillas simples, Tailwind en `className`, `react-icons`.
- **Diseño:** [guía visual](../docs/specs/design.md). Colores, radios y tipografías son los de `@theme` en `src/index.css` (`bg-hoja`, `text-muted`, `rounded-control`, `font-display`); no uses colores sueltos.
- Una pantalla por archivo: `src/Routes/<Pantalla>/<Pantalla>.jsx`, dentro de `components/Page.jsx`, que pone el título de la pestaña y el `h1`. Piezas comunes: `Button`, `TextField` (Formik), `Notice` y `States` (cargando, error con reintento, vacío). Referencias: `src/Routes/Login/Login.jsx` y, con datos, `src/Routes/Receipt/Receipt.jsx` con `utils/useLoad.js`. Importes: `AmountField` y `utils/amount.js`.
- Menú y barra inferior: `src/Layouts/sections.js`.
- **API:** solo desde `src/services/wallet.js`, que usa `apiClient.js`. ESLint rechaza `fetch` en otro lado. Los errores llegan como `ApiError`: `message` se le muestra al usuario y `fields` marca los campos.
- **Nunca avises éxito antes de que la API responda.** Después de una operación, `await refresh()` de `useUser()` actualiza saldo, movimientos y tarjeta.
- Sesión: `src/services/session.js`. Un 401 la cierra, `UserLayout` lleva a entrar y `AuthLayout` vuelve a la pantalla que se había pedido.
- Formularios: Formik + Yup, con las mismas reglas y textos que el back.
- La portada (`src/Routes/OnBoarding/`) se rehace en T-029: no inviertas en su diseño.
- El saldo no se pide a mano: `UserProvider` lo actualiza en cada pantalla. Después de una operación fallida, `refresh()`.
- Pantallas que necesitan al usuario: `UserGate`.
- No abras `package-lock.json` ni `dist/`. `npm audit` está en 0.
- Variables nuevas: `VITE_*` en `.env.example` con comentario (regla de `.example`).
