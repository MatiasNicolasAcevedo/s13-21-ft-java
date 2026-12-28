# Estado del proyecto

_Actualizado: 2026-12-28 · T-033, README y notas de la versión_

## Próximo paso exacto
1. 🧠 Seguir la cola de [BACKLOG](BACKLOG.md) desde [T-034](tasks/T-034-trailer-and-voice-tour.md).
2. 👤 [T-015](tasks/T-015-rotate-leaked-credentials.md), paso 1: revocar la contraseña de aplicación de Gmail, que sigue en el historial público.

Para arrancar una sesión nueva: «Leé `AGENTS.md` y seguí la cola».

## Salud
| Qué | Estado | Detalle |
|---|---|---|
| `verify.sh` | ✅ | 2026-12-28: back 197 tests · front lint, build y 171 tests |
| Seguridad | 🟡 | API cerrada y código sin credenciales. Falta revocar las viejas, que siguen en el historial (T-015) |
| Uso en local | ✅ | front y back conectados, con cuentas de demo; los datos se conservan al reiniciar |
| Tests | ✅ | back: 98 % de líneas; front: 99 %; de punta a punta, 29 en celular y escritorio, sin fallas de accesibilidad serias ni críticas |
| Demo online | 🟡 | construida y probada en local; falta el repositorio donde se publica |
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
- Publicar `v1.0.0`: las [notas](releases/v1.0.0.md) están listas.
- Licencia: MIT sugerida, si el equipo original está de acuerdo.
- Para la etapa 4: el repositorio público `portfolio-demos`, con Pages en «GitHub Actions», y su cuenta de ElevenLabs conectada.
