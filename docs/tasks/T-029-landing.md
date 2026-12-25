# T-029 · Redesign the landing page
- Estado: Lista · Etapa: 3 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Sin scroll horizontal de 360 a 1440 px
- [ ] Lighthouse en local: 90 o más en rendimiento, accesibilidad y buenas prácticas

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
