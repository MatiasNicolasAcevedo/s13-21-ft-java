# T-031 · Refresh Docker images and deploy setup
- Estado: Lista · Etapa: 4 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `build/T-031-docker-and-deploy` (desde `develop` actualizado) · Depende de: T-022, T-025 y T-028 · Spec/ADR: —
- Revisa: 🧠 sesión nueva

## Por qué
Matias pidió dejar Docker actualizado para desplegar. Las imágenes corren como root, sin health y sin cabeceras de seguridad.

## Objetivo
Un comando levanta todo desde un clon limpio, y hay una guía para desplegarlo.

## Alcance
- Imágenes vigentes, en capas, sin root y con health; nginx con cabeceras, compresión y caché.
- `compose` espera a que cada servicio esté sano. Guía de despliegue con variables y límites.
- `VITE_API_URL` se fija al construir: documentar cómo configurarla donde se publique el front.
- **No incluye:** contratar o publicar un back: es decisión del dueño.

## Criterios de aceptación
- [ ] `./scripts/e2e.sh` pasa contra los contenedores
- [ ] `docker compose --profile app up -d --build --wait` deja la app usable y con los datos de demo
- [ ] Los contenedores no corren como root

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
