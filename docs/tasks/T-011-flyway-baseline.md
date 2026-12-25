# T-011 · Version the schema and store money as decimals
- Estado: Lista · Etapa: 2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Reiniciar el back conserva usuarios y saldos
- [ ] 0,10 + 0,20 da 0,30 en un test de integración

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
