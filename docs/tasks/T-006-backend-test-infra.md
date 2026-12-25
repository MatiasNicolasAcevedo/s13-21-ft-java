# T-006 · Set up backend test infrastructure
- Estado: En revisión · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `test/T-006-backend-test-infra` (desde `develop` actualizado) · Depende de: T-001 · Spec/ADR: [ADR 0001](../adr/0001-testcontainers-over-h2.md)
- Revisa: 🧠 sesión nueva

## Por qué
Hay un solo test, sin aserciones, que depende de la base del compose. Las tareas que siguen cambian seguridad y dinero.

## Objetivo
Los tests del back corren contra un PostgreSQL descartable y fijan cómo se comportan hoy los flujos críticos.

## Alcance
- Testcontainers con PostgreSQL 17 ([ADR 0001](../adr/0001-testcontainers-over-h2.md)), JaCoCo con umbral en `verify` y una clase base de integración.
- Caracterización de registro, login, depósito, extracción y transferencia, con sus casos de error.
- `verify.sh` deja de levantar la base del compose.
- **No incluye:** arreglar lo que los tests muestren: va en T-002, T-011 y T-023.

## Criterios de aceptación
- [x] `./scripts/verify.sh --server` pasa con la base del compose apagada: 41 tests
- [x] Los cinco flujos tienen test de éxito y de error
- [x] Umbral de cobertura fijado en el valor medido: 60 % de líneas (277 de 461)
- [x] TESTING.md lista los archivos de referencia

## Notas de implementación
- Los tests van por HTTP real: así se ve que hoy todo error sale como 403. T-002 cambia esas expectativas.
- Testcontainers 1.21.4 fijado a mano: la versión que trae Spring Boot 3.2 no funciona con Docker 29. Revisar en T-022.
- Cambiar `>=` por `>` en la comparación de saldo rompe dos tests.
- El alias podía medir más de 25 caracteres y el registro fallaba al azar, así que los tests también. El arreglo estaba en T-002 y se adelantó acá, con su test.
- 277 líneas es el piso: ninguna corrida cubre menos. La única que depende del azar (repetir un alias en uso) solo suma.
- Queda para otra tarea: los CVU casi siempre iguales (T-024).

## Resultado
- Qué cambió: Testcontainers, JaCoCo y 29 tests nuevos; `verify.sh` ya no usa la base del compose e informa la cobertura
