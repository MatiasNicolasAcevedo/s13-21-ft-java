# T-021 · Rebuild the front toolchain and API client
- Estado: Lista · Etapa: 1 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `build/T-021-front-toolchain` (desde `develop` actualizado) · Depende de: T-002 · Spec/ADR: [ADR 0003](../adr/0003-front-rebuild.md)
- Revisa: 🧠 sesión nueva

## Por qué
El front llama a producción en 15 lugares, tiene 64 errores de lint, 28 vulnerabilidades graves, ningún test y dependencias que no usa. Como la etapa 3 rehace las pantallas, conviene cambiar la base de una vez. Reemplaza a T-003, T-004, T-005, T-008 y T-017.

## Objetivo
Base del front en versiones vigentes, con lint y tests en verde y un único cliente de API que apunta a `VITE_API_URL`.

## Alcance
- Node 24, React 19, Vite 8, React Router, Tailwind 4, ESLint con flat config, Vitest, Testing Library y MSW.
- `src/services/` con el cliente de API, la sesión y los errores; ninguna URL fija.
- Quitar Firebase, Redux, `json-server`, `standard`, `router`, `dom` y el login con Google.
- Corregir los avisos que muestran «operación exitosa» aunque la API falle.
- **No incluye:** rediseñar pantallas (etapa 3).

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa entero, lint incluido
- [ ] `grep -rn onrender Walam_Front/src` no encuentra nada
- [ ] `npm audit` sin vulnerabilidades altas ni críticas
- [ ] Depositar contra el back local cambia el saldo; si la API falla, la pantalla lo dice

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
