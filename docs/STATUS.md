# Estado del proyecto

_Actualizado: 2026-12-26 · T-027, pantallas de dinero_

## Próximo paso exacto
1. 🧠 Seguir la cola de [BACKLOG](BACKLOG.md) desde [T-028](tasks/T-028-donations-card-qr-screens.md).
2. 👤 [T-015](tasks/T-015-rotate-leaked-credentials.md), paso 1: revocar la contraseña de aplicación de Gmail, que sigue en el historial público.

Para arrancar una sesión nueva: «Leé `AGENTS.md` y seguí la cola».

## Salud
| Qué | Estado | Detalle |
|---|---|---|
| `verify.sh` | ✅ | 2026-12-25: back 196 tests · front lint, build y 109 tests |
| Seguridad | 🟡 | API cerrada y código sin credenciales. Falta revocar las viejas, que siguen en el historial (T-015) |
| Uso en local | ✅ | front y back conectados, con cuentas de demo; los datos se conservan al reiniciar |
| Tests | 🟡 | back: 98 % de líneas; front: 97 %, con sesión, movimientos, donaciones, tarjeta y perfil; de punta a punta, ninguno (T-030) |
| CI | — | no hay minutos de GitHub Actions: el control de calidad corre en local |
| Última revisión | 2026-12-25 | [revisión para el cierre](audits/2026-12-25-closeout-plan.md) |

## Decisiones del dueño
| Fecha | Decisión |
|---|---|
| 2026-12-25 | Terminar el proyecto para el portfolio: documentado, con Docker al día, usable en celular y escritorio, y con demo, tráiler y recorrido narrado |
| 2026-12-25 | Los agentes avanzan y mergean con las pruebas locales, sin CI. Cada PR lleva revisión independiente |

Las que tomó el agente están en la [revisión](audits/2026-12-25-closeout-plan.md#decisiones-de-esta-revisión).

## Pendiente del dueño
- T-015 y T-016 (ver BACKLOG).
- Licencia: MIT sugerida, si el equipo original está de acuerdo.
- Para la etapa 4: un repositorio público para la demo y su cuenta de ElevenLabs conectada.
