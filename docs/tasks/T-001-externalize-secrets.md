# T-001 · Remove leaked secrets and dead modules
- Estado: Lista · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `fix/T-001-externalize-secrets` (desde `develop` actualizado) · Depende de: — · Spec/ADR: —
- Revisa: 🧠 sesión nueva

## Por qué
🔴 El secreto del JWT está en `auth/service/JwtService.java:25` y una app password de Gmail en `application.yaml:34-35` y `email/config/EmailConfig.java:16,19`. El módulo de mail no tiene ningún flujo que lo use, y `googleauth/` es un `main` suelto con un `while (true)`.

## Objetivo
El back lee el secreto del JWT solo del entorno y ya no tiene el código muerto que traía las otras credenciales.

## Alcance
- `JWT_SECRET` obligatorio y `JWT_EXPIRATION_MS` opcional (3 h); el back no arranca sin el primero y el mensaje dice qué falta.
- Valor local nuevo e inventado en `Walam/.env.example` y `docker-compose.yml`; tabla de SETUP y README al día.
- Borrar `email/`, `googleauth/`, `DemoController`, `AccountController`, sus plantillas y dependencias (mail, thymeleaf, zxing, totp).
- Quitar el estado compartido `userDetails` de `AuthService` (mezcla usuarios si dos entran a la vez).
- **No incluye:** rotar las credenciales reales (T-015, dueño), reescribir el historial de git, autorización de endpoints (T-002).

## Criterios de aceptación
- [ ] `./scripts/verify.sh`: back en verde; front sin problemas nuevos respecto de `develop` (64 de lint hasta T-021)
- [ ] Los valores viejos no aparecen en el árbol (`git grep`)
- [ ] Sin `JWT_SECRET` el back no arranca y el log lo explica; con el `.example` copiado arranca sin editar nada
- [ ] `JwtServiceTest`: token válido, de otra clave y vencido

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
