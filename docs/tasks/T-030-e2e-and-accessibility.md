# T-030 · Add end-to-end and accessibility checks
- Estado: En revisión · Etapa: 4 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `test/T-030-e2e-and-accessibility` (desde `develop` actualizado) · Depende de: T-025, T-028 y T-029 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Sin CI, las pruebas locales son la única red antes de mergear.

## Objetivo
`./scripts/e2e.sh` recorre la app en celular y escritorio.

## Alcance
- Playwright con los ocho recorridos de la spec y axe en cada pantalla.
- **No incluye:** otros navegadores (Backlog).
- Casos que jsdom no reproduce: volver a un importe con Tab y escribir otro lo reemplaza (1000 → 500 carga $ 500), y la barra inferior no tapa el foco.

## Criterios de aceptación
- [x] Todos los recorridos pasan a 375 y 1280 px
- [x] axe sin fallas serias ni críticas

## Notas de implementación
- Cada prueba crea sus cuentas por la API: no depende del orden ni ensucia la cuenta de demo.
- `e2e.sh` usa la app de `dev.sh` si está levantada; si no, la levanta en contenedores con una base aparte. En la nube con proxy no se pueden construir las imágenes, así que acá se corrió contra `dev.sh`.
- axe encontró una falla, ya corregida: el lector de pantalla no asociaba el vencimiento y el código de la tarjeta con sus nombres.

## Resultado
- PR: #17 · Qué cambió: `e2e/` y `scripts/e2e.sh` · Pendientes → probar `e2e.sh` con contenedores en T-031
