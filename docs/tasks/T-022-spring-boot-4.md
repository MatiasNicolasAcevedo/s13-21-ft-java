# T-022 · Upgrade to Java 21 and Spring Boot 4
- Estado: En revisión · Etapa: 2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `build/T-022-spring-boot-4` (desde `develop` actualizado) · Depende de: T-011 · Spec/ADR: [ADR 0002](../adr/0002-upgrade-path.md)
- Revisa: 🧠 sesión nueva

## Por qué
Spring Boot 3.2 no recibe parches desde 2024. Clonair ya hizo este salto.

## Objetivo
Back en Java 21 y Spring Boot 4 con todos los tests en verde.

## Alcance
- Actualizar Boot, springdoc, jjwt, Lombok, el wrapper de Maven y la imagen del `Dockerfile`.
- ADR 0002 marcado como hecho y versiones de README y AGENTS al día.
- **No incluye:** cambios de comportamiento.

## Criterios de aceptación
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Swagger y health responden
- [x] La imagen de Docker construye y arranca

## Notas de implementación
- Directo de 3.2.2 a 4.2.1. Para ver qué cambiaba se mandaron los mismos 404 pedidos a las dos versiones, sobre la misma base.
- **Cambios que ve quien usa la API:** los errores ya no traen `type` cuando vale `about:blank` (es lo mismo según la RFC 9457); los campos salen en orden alfabético; el 422 se titula «Unprocessable Content»; un JSON con texto sobrante detrás (`{…} x`) ahora da 400; `/actuator/health` lista sus grupos, y `/liveness` y `/readiness` existen pero piden sesión; `TRACE` da 405 en vez de 400.
- Swagger trae un lector de YAML que Spring activaba solo en la API: `WebConfig` lo quita, porque leer 3 MB de YAML sin sesión tardaba 5 segundos.
- Spring 7 dejó de completar `instance` en los errores: lo hace `ProblemInstanceAdvice`.
- `spring-dotenv` pasó a `springboot4-dotenv`, el módulo para Boot 4.

## Resultado
- PR: #9 · Qué cambió: versiones del back e imagen de Docker · Pendientes → —
