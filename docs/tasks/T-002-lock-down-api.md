# T-002 · Lock down the API and return correct errors
- Estado: En revisión · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `fix/T-002-lock-down-api` (desde `develop` actualizado) · Depende de: T-006 · Spec/ADR: —
- Revisa: 🧠 sesión nueva

## Por qué
🔴 `SecurityConfig.java:44` deja `/api/**` público: sin token se leen hashes, emails, saldos y CVU de todos. Además `/error` está bloqueado y todo error sale como 403.

## Objetivo
Solo el login, el registro, la documentación y el health son públicos; cada usuario ve solo lo suyo; los errores tienen el código y el formato correctos.

## Alcance
- Lista explícita de rutas públicas; 401 sin sesión y 403 sin permiso.
- Borrar `users-all`, `user/{id}`, `/transactions` y los ocho `PATCH user/update-*`, que ninguna pantalla usa. `transaction/{id}` solo para su dueño.
- DTO de respuesta sin contraseña; ninguna entidad JPA sale por la API.
- `application/problem+json` para 400, 401, 403, 404, 409 y 500 sin detalles internos; registro validado y usuario repetido → 409.
- Orígenes de CORS por variable y cabeceras de seguridad activas; Actuator con `/actuator/health`.
- **No incluye:** cambiar el modelo de movimientos (T-023), roles.

## Criterios de aceptación
- [x] `./scripts/verify.sh`: back en verde; front sin problemas nuevos respecto de `develop` (64 de lint hasta T-021) y la cobertura no baja
- [x] Los probes de la auditoría §4 repetidos: obtenido igual a esperado
- [x] Sin token, todo lo que no es público da 401
- [x] Pedir el movimiento de otro usuario da 404
- [x] Ninguna respuesta contiene `password`

## Notas de implementación
- Los tests nuevos se escribieron primero: contra el código anterior fallaban 55 de 78.
- Un token inválido o vencido no corta el pedido: sigue sin sesión, así que las rutas públicas funcionan y el resto da 401.
- Un movimiento ajeno da 404 y no 403, para no revelar que existe.
- Se agregó 422 para saldo insuficiente, que ya estaba en la [spec](../specs/wallet.md).
- Una falla del servidor, como la base caída, da 500 y no 401: así el front no la confunde con una sesión vencida.
- Se agregó un tope de $ 10.000.000 por operación: antes `1e999` se aceptaba como infinito y rompía los saldos.
- Desde esta tarea el front publicado no funciona contra este back (rutas y errores nuevos): se corrige en T-021.

## Resultado
- PR: #6 · Qué cambió: API cerrada, errores `application/problem+json`, respuestas sin contraseña, registro validado, CORS por `CORS_ALLOWED_ORIGINS` y `/actuator/health` · Pendientes → fecha de nacimiento como `LocalDate` y clases sin uso (T-011)
