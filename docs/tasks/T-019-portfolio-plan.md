# T-019 · Plan the portfolio closeout
- Estado: En revisión · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `docs/T-019-portfolio-plan` · Depende de: —
- Revisa: 🧠 sesión nueva

## Por qué
La cola de octubre repartía 17 tareas entre dos agentes, de a una y con merge manual. Matias pidió terminar el proyecto con agilidad y con el método de Clonair.

## Alcance
- Incluye: revisión del estado, spec, guía visual, roadmap por etapas, cola nueva y protocolos más cortos; `verify.sh` corre back y front a la vez.
- **No incluye:** cambios en la aplicación.

## Criterios de aceptación
- [x] Cada tarea de la cola tiene archivo, alcance y criterios comprobables
- [x] Ningún documento vigente manda a una tarea reemplazada
- [x] `verify.sh` da el mismo resultado que antes: back en verde y front con los 64 problemas de lint conocidos

## Notas de implementación
- Reemplaza el reparto entre agentes que también toca el PR #2. Ese PR queda abierto: lo decide el dueño.
