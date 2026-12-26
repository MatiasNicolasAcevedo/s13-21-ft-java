# T-030 · Add end-to-end and accessibility checks
- Estado: Lista · Etapa: 4 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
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
- [ ] Todos los recorridos pasan a 375 y 1280 px
- [ ] axe sin fallas serias ni críticas

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
