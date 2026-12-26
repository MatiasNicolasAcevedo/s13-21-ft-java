# T-027 · Build home, transfers and activity
- Estado: En revisión · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Recorridos 1 a 4 y 6 de la spec probados a 375 y 1280 px contra el back
- [x] Cada pantalla tiene carga, vacío y error

## Notas de implementación
- Toda operación termina en el mismo comprobante, `/actividad/{receipt}`: también se puede volver a abrir desde el historial.
- Los pasos de una transferencia van en el historial del navegador: «atrás» vuelve al paso anterior.
- Los importes aceptan `12.500,50` y también `100.50`; lo dudoso (`1,234`) se rechaza con un ejemplo.
- Dentro del campo el importe va sin puntos de miles: con ellos, borrar un cero de «100.000» dejaba cien pesos.
- La clave de una operación sin respuesta queda en `sessionStorage`, por persona y durante una hora: recargar y confirmar de nuevo no mueve el dinero dos veces.
- El saldo se pide en cada pantalla y después de una operación fallida; si no se puede actualizar, se avisa.
- Los días y los meses se calculan con la hora de Argentina, como en el back.
- Los bancos son inventados: salieron los logos de billeteras reales. También salió Divisas, que mostraba cotizaciones fijas de 2024.

## Resultado
- PR: #14 · Qué cambió: inicio, cargar, retirar, transferir en tres pasos, actividad con filtros y resumen, comprobante · Pendientes → donaciones, tarjeta, QR y perfil (T-028)
