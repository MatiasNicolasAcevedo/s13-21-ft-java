# T-024 · Add donations with impact, a manageable card and QR payment requests
- Estado: En revisión · Etapa: 2 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- `SecureRandom` también para la tarjeta y el alias (cuenta y CVU ya lo usan desde T-023).
- **No incluye:** pagos con la tarjeta.

## Criterios de aceptación
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Pedir la tarjeta dos veces devuelve la misma, y sin datos personales el titular no sale «null null»
- [x] El perfil nunca incluye el CVV
- [x] Las historias 5, 7 y 8 de la spec tienen test de integración
- [x] Un cobro vencido o ya pagado no mueve dinero y dice por qué; dos pagos a la vez cobran una sola vez

## Notas de implementación
- El manejo de saldos salió de `MovementServiceImpl` a `Ledger`: lo usan movimientos, donaciones y cobros.
- `V3__donations_card_and_payment_requests.sql` conserva las tarjetas que ya existían, con el prefijo 9990: el anterior podía coincidir con el de una marca real.
- El titular de la tarjeta sale del perfil; sin nombre cargado, es el alias.
- El impacto cuenta unidades completas de lo acumulado, no de cada donación.
- Un cobro vence a los 30 minutos (`app.payment-request-validity`).
- De paso: registrarse con una contraseña de más de 72 bytes (por ejemplo, con muchas letras con tilde) daba 500. Ahora es un 400 en el campo. El login ya respondía igual exista o no el usuario; quedó con su test.
- El front dona y maneja la tarjeta con las pantallas de siempre. Impacto y QR llegan con T-028.

## Resultado
- PR: #11 · Qué cambió: donaciones con impacto, tarjeta única que se pausa y cobros con QR · Pendientes → pantallas (T-028)
