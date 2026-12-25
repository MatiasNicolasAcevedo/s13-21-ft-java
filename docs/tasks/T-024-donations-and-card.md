# T-024 · Add donations with impact, a manageable card and QR payment requests
- Estado: Lista · Etapa: 2 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-024-donations-and-card` (desde `develop` actualizado) · Depende de: T-023 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Donar es hoy una extracción sin destino, con logos de ONG reales. La tarjeta se crea de nuevo en cada clic, y número y CVV viajan siempre. El botón QR no hace nada.

## Objetivo
Donaciones a proyectos ficticios con su impacto, una tarjeta que se pide una vez y se puede pausar, y cobros con QR.

## Alcance
- Proyectos ambientales ficticios en una migración; donación con equivalencia declarada como ilustrativa.
- Tarjeta: pedir una sola vez, pausar y reactivar; número completo y CVV solo en un pedido aparte.
- Cobro con QR: tabla y endpoints de `/payment-requests`, con vencimiento; pagar uno usa el mismo bloqueo e idempotencia de T-023.
- `SecureRandom` para tarjeta, cuenta, CVU y alias. Hoy casi todos los CVU salen iguales (`Math.round` se satura en `UtilsAccount.java`) y registrar reintenta hasta encontrar uno libre.
- **No incluye:** pagos con la tarjeta.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Pedir la tarjeta dos veces devuelve la misma, y sin datos personales el titular no sale «null null»
- [ ] El perfil nunca incluye el CVV
- [ ] Las historias 5, 7 y 8 de la spec tienen test de integración
- [ ] Un cobro vencido o ya pagado no mueve dinero y dice por qué; dos pagos a la vez cobran una sola vez

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
