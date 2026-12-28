# T-033 · Refresh README and prepare v1.0.0
- Estado: En revisión · Etapa: 4 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `docs/T-033-readme-and-release` (desde `develop` actualizado) · Depende de: T-031 y T-032 · Spec/ADR: —
- Revisa: 🧠 sesión nueva

## Por qué
El README es lo primero que lee quien evalúa el portfolio.

## Objetivo
README con demo, capturas actuales, arquitectura y límites; notas de la versión listas.

## Alcance
- Capturas nuevas, diagrama, decisiones y lo que es simulado.
- CHANGELOG y notas de `v1.0.0`; el tag se crea con el pedido del dueño.
- **No incluye:** crear el tag sin pedido.

## Criterios de aceptación
- [x] Los pasos del README funcionan desde un clon limpio
- [ ] Todos los enlaces abren

## Notas de implementación
- Pasos comprobados desde un clon limpio: opción A (en la nube, con las imágenes reetiquetadas que explica [SETUP](../SETUP.md#en-la-nube)), opción B paso a paso y `verify.sh`.
- Las capturas salen del build de demo, sin el aviso de arriba, con los datos de `seed-demo.sh`.
- El QR de la captura apunta a la dirección prevista de la demo en `portfolio-demos`.
- Los enlaces internos se comprobaron con un script. Los externos (perfiles, Figma, Drive, draw.io) no abren desde la red de la nube.
- Se sacó el enlace a la demo de 2024 (`s13-21-ft-java.vercel.app`): ya no corresponde a esta versión.

## Resultado
- PR: #20 · Qué cambió: README nuevo con capturas, CHANGELOG y notas de `v1.0.0` · Pendientes → enlazar la demo cuando esté publicada y abrir los enlaces externos
