# T-023 · Model wallet movements properly
- Estado: Lista · Etapa: 2 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-023-wallet-movements` (desde `develop` actualizado) · Depende de: T-011 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Una transferencia se guarda como un depósito y una extracción sin contraparte visible, el historial llega sin orden ni páginas dentro del usuario, y un doble clic mueve el dinero dos veces.

## Objetivo
API de movimientos lista para una billetera creíble.

## Alcance
- Tipos: carga, retiro, transferencia enviada y recibida, donación y pago con QR; contraparte, concepto y número de comprobante.
- Buscar destinatario por alias, CVU o número de cuenta antes de confirmar; muestra solo nombre y alias.
- Historial con páginas, filtros y orden; resumen del mes.
- Clave de idempotencia, sobre el bloqueo de cuentas que ya trae T-011: un doble clic no paga dos veces.
- **No incluye:** dinero real, bancos o tarjetas reales.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Dos extracciones a la vez no dejan saldo negativo (test con hilos)
- [ ] Repetir un pedido con la misma clave devuelve el mismo comprobante
- [ ] Las historias 2, 3, 4 y 6 de la spec tienen test de integración

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
