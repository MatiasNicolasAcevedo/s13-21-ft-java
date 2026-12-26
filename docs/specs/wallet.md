# Spec · Billetera de demo
- Estado: Aprobada para implementar · Autor: 🧠 · Fecha: 2026-12-25

## Problema
EcoPay tiene que contar una historia completa en pocos minutos a quien evalúa el portfolio. Hoy confirma operaciones que fallan, muestra importes mal escritos y ofrece opciones que no hacen nada.

El dinero es ficticio. La app lo dice en la portada, en la demo online y en cada pantalla que simula un servicio externo.

## Recorrido (en este orden se muestra la demo)
1. **Entrar.** Como visitante quiero crear una cuenta o entrar con la de demo para ver la app sin trabas.
2. **Cargar saldo** desde una cuenta bancaria simulada, y retirar.
3. **Transferir** a otra persona por alias, CVU o número de cuenta. Antes de confirmar veo a quién le mando.
4. **Ver mi actividad**: historial con filtros, detalle y comprobante.
5. **Donar** a un proyecto ambiental y ver mi impacto acumulado.
6. **Entender mi mes**: cuánto entró, cuánto salió y en qué.
7. **Usar mi tarjeta virtual**: pedirla, ver los datos cuando los necesito y pausarla.
8. **Cobrar y pagar con QR**: genero un código con importe; la otra persona lo abre y paga.

## Criterios de aceptación (→ tests)
- [x] Un importe inválido (cero, negativo, más de dos decimales, mayor al saldo) se rechaza con un mensaje que dice cómo seguir, y el saldo no cambia.
- [x] La pantalla dice que una operación salió bien solo si el back la confirmó.
- [x] Repetir un envío (doble clic, reintento de red) no mueve el dinero dos veces.
- [x] Nadie puede ver movimientos, tarjeta ni datos de otra cuenta.
- [x] Buscar un destinatario muestra solo nombre y alias.
- [x] Una tarjeta pausada se ve pausada en todas las pantallas.
- [x] La donación aparece en el historial con el nombre del proyecto y suma al impacto.
- [x] Un QR vencido o ya pagado lo dice y no cobra.

## Diseño
**Movimiento:** `type` (`TOP_UP`, `WITHDRAWAL`, `TRANSFER_OUT`, `TRANSFER_IN`, `DONATION`, `QR_PAYMENT`, `QR_COLLECTION`), `amount` `numeric(19,2)` siempre positivo, `counterparty` (nombre al momento de operar) y su alias, `note`, `receipt` único por cuenta (los dos lados de una transferencia comparten el número), `created_at`, `idempotency_key` única por cuenta.

| Método y ruta (`/api/v1`) | Para qué |
|---|---|
| `GET /me` · `PUT /me` | perfil, alias, CVU y saldo |
| `POST /movements/top-up` · `/withdrawal` (`amount`, `entity`) · `/transfer` (`to`, `amount`, `note`) · `/donation` | operaciones; llevan la cabecera `Idempotency-Key` y devuelven el comprobante |
| `GET /movements?type=&q=&from=&to=&page=` · `GET /movements/{receipt}` | historial y detalle |
| `GET /movements/summary?month=` | resumen del mes |
| `GET /recipients?q=` | destinatario por alias, CVU o cuenta (coincidencia exacta) |
| `GET /projects` · `GET /impact` | proyectos e impacto |
| `POST /card` · `GET /card/secrets` · `PATCH /card` (`active`) | tarjeta; su resumen, sin número ni CVV, viene en `GET /me` |
| `POST /payment-requests` (`amount`, `note`) · `GET /payment-requests/{code}` · `POST /payment-requests/{code}/pay` | cobro con QR; vence a los 30 minutos |

Errores en `application/problem+json`: 400 dato inválido, 401 sin sesión, 404 no existe o no es tuyo, 409 repetido, ya pagado o clave usada con otros datos, 422 saldo insuficiente.

**Saldo:** una operación bloquea las cuentas que toca, siempre en orden de `id`, y las guarda junto con sus movimientos en una sola transacción.

## Fuera de alcance
Dinero, bancos y tarjetas reales; cotizaciones de divisas; préstamos; recuperar contraseña por mail; login con Google; segundo factor. Si alguna vuelve, entra con su propia spec.

## Tareas derivadas
T-011, T-023, T-024, T-025, T-027, T-028. El detalle fino de cada endpoint se ajusta en su tarea y se corrige acá en el mismo PR.
