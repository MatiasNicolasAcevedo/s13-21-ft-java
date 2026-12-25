# T-026 · Build the design system, shell and auth screens
- Estado: Lista · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Sin scroll horizontal a 360, 768 y 1280 px
- [ ] Todo se puede usar con teclado y con foco visible
- [ ] Entrar sin sesión a una ruta privada lleva al login y vuelve

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
