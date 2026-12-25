# T-011 · Version the schema and store money as decimals
- Estado: En revisión · Etapa: 2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-011-flyway-baseline` (desde `develop` actualizado) · Depende de: T-002 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
`ddl-auto: create` borra la base en cada arranque. El dinero está en `Double`, que acumula errores de redondeo.

## Objetivo
El esquema lo define Flyway y los importes son `numeric(19,2)`.

## Alcance
- Migración inicial, `ddl-auto: validate`, `BigDecimal` en entidades, DTO y servicios.
- Importes con dos decimales como máximo; más decimales → 400. El tope por operación (T-002) se conserva.
- Quitar las tablas sin uso `account_card` y `user_support_ticket`, con sus clases (`AccountCard`, `UserSupportTicket`).
- La fecha de nacimiento pasa de `Date` a `LocalDate`.
- **No incluye:** migrar datos viejos: no hay ninguno que conservar.

## Criterios de aceptación
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Reiniciar el back conserva usuarios y saldos
- [x] Varias operaciones a la vez no pierden ni crean dinero (test con hilos)
- [x] 0,10 + 0,20 da 0,30 en un test de integración

## Notas de implementación
- La migración inicial suma controles que antes no existían: saldo nunca negativo, importe mayor que cero y alias único.
- Una base local anterior no arranca con Flyway: hay que recrearla (README, «Problemas frecuentes»). No se usa `baseline-on-migrate` porque saltearía la migración inicial.
- El pool pasa de 1 a 5 conexiones: Flyway necesita al menos dos al arrancar. Con una sola, las operaciones iban en fila; con cinco se perdía o se creaba dinero, así que cada operación bloquea las cuentas que toca, en orden de id (`AccountRepository`). Lo cubre `ConcurrentTransactionTest`.
- Flyway 9 avisa que PostgreSQL 17 es más nuevo que lo que probó; funciona. Se resuelve con T-022.

## Resultado
- PR: #8 · Qué cambió: esquema con Flyway, importes en `BigDecimal`, fecha de nacimiento como `LocalDate` y sin las clases sin uso · Pendientes → —
