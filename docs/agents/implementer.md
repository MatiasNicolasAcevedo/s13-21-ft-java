# Protocolo · Implementador

Una tarea = una rama = un PR. Respuestas cortas; no pegues logs largos.

## 1. Orientarte
- Leé `AGENTS.md`, `docs/STATUS.md` y `docs/BACKLOG.md`. Mirá `git status --short` y los PR abiertos.

## 2. Elegir
1. PR tuyo con cambios pedidos → atendelo en su rama.
2. Si no, la primera de la cola cuyas dependencias estén mergeadas **o en un PR abierto** (en ese caso, apilada). Las 👤 no se toman ni frenan.

## 3. Rama
```bash
git fetch origin && git switch -c <tipo>/T-NNN-slug origin/<base>
```
Independiente: desde `develop`. Dependiente: desde la rama del PR del que depende, con ese PR como base. Si `verify.sh` ya falla en la base por algo sin tarea, resolvé eso primero.

## 4. Implementar
- Leé la tarea y lo que enlaza. Respetá "No incluye".
- **Falla: primero el test que la reproduce.**
- Entre pasos corré solo el test afectado; al final `./scripts/verify.sh` completo una vez.
- Pantallas: probalas en el navegador a 375 y 1280 px, contra la [guía visual](../specs/design.md), y adjuntá capturas al PR.
- Variable nueva: `.example`, compose, `docs/SETUP.md` y README en el mismo PR.
- Commits `tipo(alcance): descripción` + `Refs: T-NNN`.

## 5. Cerrar
- Marcá cada criterio con su evidencia. Si algo no se pudo comprobar, dejalo sin marcar y decí por qué.
- `BACKLOG.md`: tu línea a "En revisión". `STATUS.md`: salud y próximo paso.
- PR con el template y el resultado **real** de `verify.sh`. Si está apilado, `Depende de #N`.
- Pedí la revisión en una sesión nueva con `reviewer.md`. Mientras tanto, seguí con la próxima tarea.

## 6. Merge
- Squash, solo cuando la revisión independiente aprobó el último commit y `verify.sh` pasó en local sobre ese commit. No hay CI: esa corrida es el control. Excepción hasta T-021: [CONTRIBUTING](../../CONTRIBUTING.md) §5.
- PR apilado: cambiá su base a `develop`, incorporá `develop` con **merge** (sin force push) y volvé a correr `verify.sh`.
- La tarea mergeada pasa a "Hecho" en el PR siguiente.

## 7. Cuando algo se traba
- Decisión del dueño → preguntá **una vez**, con tu recomendación, y seguí con otra tarea.
- Dos intentos fallidos → anotá qué probaste en Notas y seguí con otra tarea.
- Trabajo extra → una línea en "Backlog".

## 8. Si la sesión se corta
Dejá en "Notas de implementación" lo hecho, lo pendiente y el próximo comando; commit y push. Quien retoma usa la misma rama y el mismo PR.
