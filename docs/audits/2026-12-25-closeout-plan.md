# Revisión para el cierre · 2026-12-25

Actualiza la [auditoría inicial](2026-10-10-initial.md) sobre `develop` en `38f8997`. No hubo cambios de código desde entonces: **sus hallazgos siguen vigentes**.

## Comprobado hoy
| Qué | Resultado |
|---|---|
| `verify.sh` | back ✅ build y 1 test · front ❌ lint, 64 problemas (62 errores) · build ✅ |
| Entorno | JDK 21.0.13, Node 22.24, Docker 29.10 |
| Versiones publicadas | Spring Boot 4.2.1 · springdoc 3.3.1 · React 19.3 · Vite 8.4 · Vitest 5.1 · Tailwind 4.3 · Playwright 1.66 |
| Repositorio | público, fork, sin licencia, sin GitHub Pages |
| PR abiertos | #2, solo documentación del flujo con Junie Lite |

## Hallazgos nuevos (lectura del código)
- 🔴 El front confirma operaciones sin esperar a la API: `TransferInfo.jsx`, `VirtualCashierInfo.jsx` y `DonateInfo.jsx` abren «Operación Exitosa» en el clic y mandan el error a la consola.
- 🟠 `parseInt(amount)` descarta los centavos y la pantalla agrega `,00` a mano.
- 🟠 Dos operaciones a la vez leen el mismo saldo: no hay bloqueo ni versión en `Account`.
- 🟠 Pedir la tarjeta crea una nueva en cada clic, y el perfil trae siempre número completo y CVV.
- 🟡 `DashboardDesktop.jsx` y `DashboardUserInfo.jsx` piden el usuario más veces de las necesarias: `updateBalance` se crea de nuevo en cada render del contexto y es dependencia del efecto.
- 🟡 Divisas muestra cotizaciones fijas de marzo de 2024; QR, «Ver más» y «¿Olvidaste tu contraseña?» no llevan a nada.
- 🟡 La portada ofrece préstamos y apps que no existen, y usa logos de ONG y billeteras reales.

## Decisiones de esta revisión
Las tomó el agente, con la autonomía que pidió el dueño. Todas se pueden revertir en su tarea.
| Decisión | Motivo |
|---|---|
| Rehacer las pantallas en vez de parcharlas | [ADR 0003](../adr/0003-front-rebuild.md) |
| Quitar login con Google, segundo factor, mail, divisas y préstamos | ninguno funciona; [spec](../specs/wallet.md) |
| Proyectos ambientales ficticios en lugar de ONG reales | no hay relación con ellas |
| Sin CI: el control corre en local | el dueño no tiene minutos de GitHub Actions |
| Demo online con API simulada | gratis y siempre disponible, igual que Clonair |
| Mantener `develop` y los nombres de carpetas | cambiarlos no suma a la demo |
