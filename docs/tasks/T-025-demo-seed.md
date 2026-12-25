# T-025 · Seed a believable demo account
- Estado: Lista · Etapa: 2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-025-demo-seed` (desde `develop` actualizado) · Depende de: T-024 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Una billetera vacía no muestra nada. Hoy el usuario de demo se crea por `curl`, con saldo cero.

## Objetivo
Un comando deja dos cuentas con un mes de actividad creíble.

## Alcance
- `scripts/seed-demo.sh` por la API, repetible, usado por `dev.sh` y por las pruebas de punta a punta.
- Los mismos datos sirven de base a la demo online (T-032).
- **No incluye:** datos de demo en producción.

## Criterios de aceptación
- [ ] Correrlo dos veces no duplica nada
- [ ] README actualizado con los usuarios de demo

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
