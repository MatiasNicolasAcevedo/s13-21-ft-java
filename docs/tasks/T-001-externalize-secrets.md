# T-001 · Remove leaked secrets and dead modules
- Estado: En revisión · Etapa: 1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/verify.sh`: back en verde con 12 tests (antes, 1); front sin problemas nuevos respecto de `develop` (64 de lint hasta T-021)
- [x] Los valores viejos no aparecen en el árbol: los tres, tomados del historial, buscados con `git grep -F`, sin resultados
- [x] Sin `JWT_SECRET` el back no arranca («Falta la variable JWT_SECRET…»); con los valores del `.example` arranca, y registro y login dan token
- [x] `JwtServiceTest`: token válido, de otra clave y vencido, y clave ausente, corta o que no es Base64

## Notas de implementación
- También salieron MapStruct y `AccountMapper`: solo los usaba el controller de prueba.
- Un `Walam/.env` anterior a esta tarea necesita las líneas `JWT_*` del `.example`; el README lo explica en «Problemas frecuentes».
- La clave web de Firebase sigue en el front hasta T-021.

## Resultado
- Qué cambió: secreto por entorno con validación al arrancar; sin `email/`, `googleauth/` ni controllers de prueba · Pendientes → T-015, del dueño
