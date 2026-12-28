# Roadmap

Destino: una billetera de demo completa, que se abre con un clic, se recorre en pocos minutos y muestra buen trabajo de back y front. El recorrido está en la [spec](specs/wallet.md) y el aspecto en la [guía visual](specs/design.md).

## Etapa 1 · Segura y verificable
Tareas: T-001, T-006, T-002, T-021.
- [x] Sin credenciales en el código; nadie accede a datos ajenos.
- [x] `./scripts/verify.sh` en verde, con tests de los flujos de dinero.
- [x] El front habla con el back local y no miente sobre el resultado.

## Etapa 2 · Una billetera creíble
Tareas: T-011, T-022, T-023, T-024, T-025.
- [x] Esquema versionado, importes exactos y operaciones seguras ante reintentos.
- [x] Donaciones con impacto, tarjeta y una cuenta de demo con historia.
- [x] Java 21 y Spring Boot 4.

## Etapa 3 · Diseño nuevo, celular y escritorio
Tareas: T-026, T-027, T-028, T-029.
- [x] Todas las pantallas según la guía visual, sin scroll horizontal desde 360 px.
- [x] Ninguna opción sin función.

## Etapa 4 · Portfolio → `v1.0.0`
Tareas: T-030, T-031, T-032, T-033, T-034.
- [x] Pruebas de punta a punta y de accesibilidad.
- [x] Docker listo para desplegar.
- [x] README con capturas y notas de la versión.
- [ ] Demo online publicada.
- [ ] Tráiler y recorrido narrado.
