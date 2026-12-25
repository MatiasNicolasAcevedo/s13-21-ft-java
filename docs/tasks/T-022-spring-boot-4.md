# T-022 · Upgrade to Java 21 and Spring Boot 4
- Estado: Lista · Etapa: 2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Swagger y health responden
- [ ] La imagen de Docker construye y arranca

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
