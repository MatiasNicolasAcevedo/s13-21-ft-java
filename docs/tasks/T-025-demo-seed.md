# T-025 · Seed a believable demo account
- Estado: En revisión · Etapa: 2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] Correrlo dos veces no duplica nada
- [x] README actualizado con los usuarios de demo

## Notas de implementación
- Las operaciones están en `scripts/demo-movements.tsv` y se crean por la API. Cada una lleva una clave fija: al repetir, la API devuelve el mismo comprobante.
- La API pone la fecha del momento, así que las fechas se reparten después en la base. Al repetir se acercan a hoy, y la demo nunca queda vieja.
- Usa la base del compose y `localhost:8080`, sin opción de apuntar a otro lado: no puede correr contra producción.

## Resultado
- PR: #12 · Qué cambió: dos cuentas de demo con 26 operaciones en 44 días · Pendientes → ninguno
