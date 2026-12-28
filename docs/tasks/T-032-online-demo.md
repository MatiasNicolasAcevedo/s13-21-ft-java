# T-032 · Publish an online demo
- Estado: En revisión · Etapa: 4 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-032-online-demo` (desde `develop` actualizado) · Depende de: T-025 y T-030 · Spec/ADR: —
- Revisa: 🧠 sesión nueva

## Por qué
Una demo que se abre con un clic vale más que un README. Es la misma solución de Clonair.

## Objetivo
Un enlace público con todos los recorridos y la API simulada en el navegador.

## Alcance
- Build de demo con la API simulada y los datos de T-025; aviso visible de datos simulados.
- Publicación desde un repositorio aparte: este es un fork y GitHub Pages puede estar deshabilitado.
- **No incluye:** datos reales o llamadas a otros sitios.

## Criterios de aceptación
- [x] El build normal no incluye código de demo
- [ ] Los recorridos pasan contra el sitio publicado
- [x] La página no hace pedidos fuera de su sitio

## Notas de implementación
- `npm run build:demo` cambia el punto de entrada a `src/demo/main.jsx`, que responde los pedidos en el navegador (`src/demo/demoApi.js`). Ninguna pantalla sabe que está en la demo.
- Los datos salen de `scripts/demo-movements.tsv`, los mismos que carga `seed-demo.sh`; un test compara los proyectos con la migración V3. Se guardan en el navegador y se renuevan cada día.
- Un cobro que nadie paga se paga solo a los 10 segundos. El código lleva el importe, así se puede abrir y pagar desde un celular, aunque cada dispositivo tiene sus propios datos.
- Las claves del almacenamiento empiezan con `ecopay-`: varias demos comparten la misma dirección de GitHub Pages.
- La contraseña de una cuenta nueva no se guarda, porque podría ser una de verdad: esa cuenta entra con cualquiera.
- Pendiente: publicar en el repositorio `portfolio-demos`, que crea el dueño. En una subcarpeta, GitHub usa solo el `404.html` de la raíz: ese repositorio tiene que pasar al de cada proyecto las direcciones con código, como `/pagar/<código>`.

## Resultado
- PR: #19 · Qué cambió: build de demo sin back y 4 recorridos que lo prueban en celular y escritorio · Pendientes → publicar y correr las pruebas contra el sitio
