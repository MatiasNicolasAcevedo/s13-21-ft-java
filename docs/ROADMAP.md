# Roadmap

Destino: una billetera de demo completa, que se abre con un clic, se recorre en pocos minutos y muestra buen trabajo de back y front. El recorrido está en la [spec](specs/wallet.md) y el aspecto en la [guía visual](specs/design.md).

## Etapa 1 · Segura y verificable
Tareas: T-001, T-006, T-002, T-021.
- [ ] Sin credenciales en el código; nadie accede a datos ajenos.
- [ ] `./scripts/verify.sh` en verde, con tests de los flujos de dinero.
- [ ] El front habla con el back local y no miente sobre el resultado.

## Etapa 2 · Una billetera creíble
Tareas: T-011, T-022, T-023, T-024, T-025.
- [ ] Esquema versionado, importes exactos y operaciones seguras ante reintentos.
- [ ] Donaciones con impacto, tarjeta y una cuenta de demo con historia.
- [ ] Java 21 y Spring Boot 4.

## Etapa 3 · Diseño nuevo, celular y escritorio
Tareas: T-026, T-027, T-028, T-029.
- [ ] Todas las pantallas según la guía visual, sin scroll horizontal desde 360 px.
- [ ] Ninguna opción sin función.

## Etapa 4 · Portfolio → `v1.0.0`
Tareas: T-030, T-031, T-032, T-033, T-034.
- [ ] Pruebas de punta a punta y de accesibilidad.
- [ ] Docker listo para desplegar y demo online publicada.
- [ ] README con capturas, tráiler y recorrido narrado.
