# T-021 · Rebuild the front toolchain and API client
- Estado: En revisión · Etapa: 1 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/verify.sh` pasa entero, lint incluido
- [x] `grep -rn onrender Walam_Front/src` no encuentra nada
- [x] `npm audit` sin vulnerabilidades altas ni críticas
- [x] Depositar contra el back local cambia el saldo; si la API falla, la pantalla lo dice

## Notas de implementación
- `fetch` en vez de axios: una dependencia menos, y ESLint impide usarlo fuera de `src/services/`.
- Se sacó también lo que mostraba datos inventados o no hacía nada: la pantalla «Confirmar transferencia», los botones «QR» y «Ver más», y «Eliminar cuenta», que solo volvía al inicio.
- Las pantallas privadas exigen sesión, y «Cerrar sesión» la cierra: antes el token quedaba guardado.
- ESLint 10 todavía no es compatible con `eslint-plugin-react` ni `eslint-plugin-jsx-a11y`. La accesibilidad se controla en T-030.
- jsdom queda en 31.2.0: la 31.3.0 rompe `FormData` con archivos en Vitest 5.

## Resultado
- PR: #7 · Qué cambió: base nueva del front, cliente de API único, 40 tests y lint en verde · Pendientes → diseño (T-026 a T-029), «Recuperar contraseña» sigue sin función (T-026), configurar `VITE_API_URL` donde se publique (T-031)
