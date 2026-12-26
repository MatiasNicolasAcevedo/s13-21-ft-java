# T-026 · Build the design system, shell and auth screens
- Estado: En revisión · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-026-design-system-and-auth` (desde `develop` actualizado) · Depende de: T-021 y T-023 · Spec/ADR: [guía visual](../specs/design.md)
- Revisa: 🧠 sesión nueva

## Por qué
El tablero tiene alto fijo, scroll horizontal a 1280 px y doce opciones de menú con el mismo peso. En el celular no hay navegación a la vista.

## Objetivo
Identidad visual propia y una estructura que funciona en celular y escritorio, estrenada en registro y login.

## Alcance
- [Guía visual](../specs/design.md) aplicada: colores, tipografía, espacios, botones, campos, avisos, diálogos y estados de carga, vacío y error.
- Barra inferior en celular y lateral en escritorio.
- Rutas privadas, cierre de sesión real y aviso de sesión vencida.
- «Recuperar contraseña» hoy no hace nada: quitar el enlace y la pantalla, o avisar cómo se resuelve en la demo.
- **No incluye:** las pantallas de dinero (T-027).

## Criterios de aceptación
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Sin scroll horizontal a 360, 768 y 1280 px
- [x] Todo se puede usar con teclado y con foco visible
- [x] Entrar sin sesión a una ruta privada lleva al login y vuelve

## Notas de implementación
- «Recuperar contraseña» no hacía nada: salió. Si alguna vez vuelve, está en el Backlog con un servidor de correo local.
- Registrarse deja la sesión abierta: antes había que escribir los mismos datos otra vez.
- Con la sesión vencida se avisa, y al entrar se vuelve a la pantalla de antes. Si la cerró la persona, empieza desde el inicio.
- Las rutas pasaron a español (`/inicio`, `/actividad`, `/transferir`). Las pantallas de dinero siguen con el diseño anterior, sobre un panel oscuro, hasta T-027 y T-028.
- No se hizo un diálogo: la guía pide páginas con pasos y ninguna pantalla nueva lo necesita.
- Tipografías servidas desde la app (`@fontsource-variable`, licencia OFL).

## Resultado
- PR: #13 · Qué cambió: identidad visual, navegación de celular y escritorio, registro e ingreso · Pendientes → resto de las pantallas (T-027 a T-029)
