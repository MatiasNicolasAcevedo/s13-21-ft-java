# T-027 · Build home, transfers and activity
- Estado: Lista · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-027-money-screens` (desde `develop` actualizado) · Depende de: T-026 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Son el corazón de la app: hoy muestran `,00` pegado al saldo y confirman operaciones que fallaron.

## Objetivo
Inicio, cargar, retirar, transferir, historial y comprobante, completos.

## Alcance
- Inicio con saldo, accesos, últimos movimientos e impacto del mes.
- Transferir en tres pasos: destinatario, importe y confirmación; termina en el comprobante.
- Historial con filtros y detalle; importes en formato argentino.
- Cargar y retirar aceptan centavos: hoy escribir `100.50` da `$10050` (`MoneyInput.jsx`).
- El detalle de un movimiento mide 419 px en una pantalla de 375 (`HistoryDetails`).
- **No incluye:** donaciones, tarjeta y QR (T-028).

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Recorridos 1 a 4 y 6 de la spec probados a 375 y 1280 px contra el back
- [ ] Cada pantalla tiene carga, vacío y error

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
