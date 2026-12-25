# 0003 · Rehacer las pantallas del front sobre una base nueva

- Estado: Aceptado · Fecha: 2026-12-25 · Decide: 🧠, por el pedido del dueño de actualizar todo y avanzar sin fricciones

## Contexto
El front tiene 64 errores de lint, ningún test, la URL de producción escrita en 15 lugares y pantallas que dicen «operación exitosa» aunque la API falle. El ADR 0002 proponía un PR por versión mayor, con tests previos.

## Decisión
1. Cambiar la base de una sola vez (T-021): React 19, Vite 8, Tailwind 4, ESLint flat, Vitest y MSW.
2. Rehacer las pantallas por recorrido (T-026 a T-029), cada una con sus tests.
3. Seguir en JavaScript y en `Walam_Front/`.

## Alternativas
- Fijar con tests las pantallas actuales y migrar versión por versión: protege un comportamiento que igual se descarta.
- Pasar a TypeScript: suma trabajo a todas las pantallas sin cambiar la demo. Queda en el Backlog.
- Renombrar las carpetas a `backend/` y `frontend/`: ensucia el historial y no aporta a quien usa la app.

## Consecuencias
Entre T-021 y T-028 conviven pantallas viejas y nuevas. El back sí conserva el camino del ADR 0002: tests primero, después cambios.
