# 0002 · Camino de actualización de versiones

- Estado: Hecho para el back (T-022, Spring Boot 4.2.1 y Java 21); el punto 3 (front) lo reemplaza el [ADR 0003](0003-front-rebuild.md) · Fecha: 2026-10-10, revisado 2026-12-25 · Decide: 🧠

## Contexto
Spring Boot 3.2.2 (sin soporte OSS desde 2024-12), Java 17, Vite 5, ESLint 8, React 18, con 1 test y sin CI. Versiones vigentes verificadas el 2026-10-10: Boot 3.5.16 / 4.1.1, Java 25 LTS, Node 24 LTS, React 19.3, Vite 8, Vitest 5, Playwright 1.64.

## Decisión
1. **Primero la red (P0):** T-006 y T-002.
2. **Back:** Flyway y `BigDecimal` (T-011), después Java 21 y Spring Boot 4 (T-022). Se saltó 3.5: los 107 tests y la comparación de respuestas entre las dos versiones alcanzaron para ver qué cambiaba.
3. **Front:** Node 24 → Vite 8 + plugin React → React 19 → ESLint flat config → React Router 7 → Tailwind 4; un paso por PR, con Vitest en verde.
4. Cada salto mayor: su propia tarea 🧠, con caracterización previa.

## Alternativas
- Saltar directo a Boot 4: demasiados cambios a la vez sin tests.
- Reescribir el front en TypeScript ya: posible después (P2), no bloquea.

## Consecuencias
P1 no empieza hasta cumplir el criterio de salida de P0 ([ROADMAP](../ROADMAP.md)). Dependabot agrupa minor/patch; los mayores pasan por tarea 🧠.
