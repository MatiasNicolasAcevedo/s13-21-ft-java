# T-002 · Lock down the API and return correct errors
- Estado: Lista · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- Alias generado: puede medir hasta 27 caracteres y la columna admite 25, así que algunos registros fallan al azar.
- Orígenes de CORS por variable y cabeceras de seguridad activas; Actuator con `/actuator/health`.
- **No incluye:** cambiar el modelo de movimientos (T-023), roles.

## Criterios de aceptación
- [ ] `./scripts/verify.sh`: back en verde; front sin problemas nuevos respecto de `develop` (64 de lint hasta T-021) y la cobertura no baja
- [ ] Los probes de la auditoría §4 repetidos: obtenido igual a esperado
- [ ] Sin token, todo lo que no es público da 401
- [ ] Pedir el movimiento de otro usuario da 404
- [ ] Ninguna respuesta contiene `password`

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
