# T-031 · Refresh Docker images and deploy setup
- Estado: En revisión · Etapa: 4 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/e2e.sh` pasa contra los contenedores
- [x] `docker compose --profile app up -d --build --wait` deja la app usable; `./scripts/seed-demo.sh` carga los datos de demo
- [x] Los contenedores no corren como root

## Notas de implementación
- En contenedores el navegador usa una sola dirección: nginx sirve el front y pasa `/api` y `/auth` al back. Así no hace falta CORS y el QR se puede abrir desde un celular en la misma red.
- nginx resuelve la dirección del back en cada pedido (variable en `proxy_pass`). Con una dirección fija, si el back cambia de IP al actualizarlo, da 502 con todo en `healthy`.
- El back lee `X-Forwarded-*` (`forward-headers-strategy: framework`). Sin eso, detrás de HTTPS rechaza el `Origin` del navegador con 403. nginx pisa lo que mande quien llama.
- Vite mete las fuentes chicas en el CSS: la CSP necesita `font-src data:`.

## Resultado
- PR: #18 · Qué cambió: imágenes sin root y con health, `deploy/`, [DEPLOY](../DEPLOY.md) y límite de intentos de ingreso · Pendientes → ninguno
