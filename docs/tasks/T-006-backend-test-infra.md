# T-006 · Set up backend test infrastructure
- Estado: Lista · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] `./scripts/verify.sh --server` pasa con la base del compose apagada
- [ ] Los cinco flujos tienen test de éxito y de error
- [ ] Umbral de cobertura fijado en el valor medido, redondeado hacia abajo
- [ ] TESTING.md lista los archivos de referencia

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
