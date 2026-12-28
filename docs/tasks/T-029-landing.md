# T-029 · Redesign the landing page
- Estado: En revisión · Etapa: 3 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-029-landing` (desde `develop` actualizado) · Depende de: T-026 · Spec/ADR: [guía visual](../specs/design.md)
- Revisa: 🧠 sesión nueva

## Por qué
Promete préstamos y apps que no existen, y sus imágenes pesan más de 2 MB.

## Objetivo
Una portada que cuenta en un vistazo qué es EcoPay y lleva a probarlo.

## Alcance
- Portada nueva según la guía visual, con el producto real a la vista y aviso de proyecto de portfolio.
- Imágenes livianas, título y descripción por página.
- **No incluye:** textos de productos que no existen.

## Criterios de aceptación
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Sin scroll horizontal de 360 a 1440 px
- [x] Lighthouse en local: 90 o más en rendimiento, accesibilidad y buenas prácticas

## Notas de implementación
- Las dos capturas son de la app con la cuenta de demo (`src/assets/`, 60 KB en total). Si cambia el inicio o el cobro, hay que sacarlas de nuevo a 375×780.
- La sección de donaciones usa el mismo dibujo que la app: cada toque suma una sierra.
- Lighthouse sobre el build (`npm run build` y `npm run preview`), en celular y escritorio: 100 en rendimiento, accesibilidad y buenas prácticas.
- Con `VITE_DEMO_LOGIN=true`, el botón principal entra con la cuenta de demo.

## Resultado
- PR: #16 · Qué cambió: portada nueva; salieron 2,9 MB de imágenes y los textos sobre préstamos, divisas y apps que no existen · Pendientes → ninguno
