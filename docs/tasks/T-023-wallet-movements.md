# T-023 · Model wallet movements properly
- Estado: En revisión · Etapa: 2 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Dos extracciones a la vez no dejan saldo negativo (test con hilos)
- [x] Repetir un pedido con la misma clave devuelve el mismo comprobante
- [x] Las historias 2, 3, 4 y 6 de la spec tienen test de integración

## Notas de implementación
- Las rutas viejas (`/users`, `/user-update`, `/deposit`, `/withdraw`, `/transfer`, `/transaction/{id}`) salieron: el único cliente es este front, que ya usa las nuevas.
- `V2__wallet_movements.sql` pasa los movimientos viejos a la tabla nueva y borra la anterior. Probada con carga, retiro y transferencia sobre una base V1.
- El destinatario se busca por coincidencia exacta y sin traer la entidad: si la cuenta ya estuviera cargada, el bloqueo no refrescaría el saldo.
- El 99 % de los CVU salía igual y cada registro consultaba la base unas 100 veces hasta encontrar uno libre: ahora son 22 dígitos al azar.
- Los días y los meses empiezan según `app.time-zone` (Buenos Aires).
- El front usa la API nueva con las pantallas de siempre. Ver a quién se le manda antes de confirmar, los filtros y el resumen llegan con T-027. Donar sigue siendo un retiro hasta T-024.

## Resultado
- PR: #10 · Qué cambió: movimientos con contraparte, concepto y comprobante, historial con filtros, resumen del mes e idempotencia · Pendientes → pantallas (T-027)
