# Cómo contribuir

Vale para personas y agentes. Ver también [AGENTS.md](AGENTS.md).

## 1. Ramas (GitHub Flow)
- La rama por defecto es **`develop`** y está siempre en verde. Nadie commitea directo a `develop`.
- **Antes del primer commit de cualquier tarea** se crea su rama desde `develop` actualizado, con el nombre exacto que figura en la tarea:
  `<tipo>/T-NNN-slug-corto` con `tipo` ∈ `feat fix test refactor chore docs ci build perf`.
  ```bash
  git switch develop && git pull && git switch -c fix/T-001-externalize-secrets
  ```
- Ramas de vida corta. Si `develop` avanzó: `git fetch origin && git rebase origin/develop` (en tu rama, nunca en una ajena).

## 2. Commits (Conventional Commits)
`tipo(alcance): descripción en imperativo` + cuerpo opcional con el porqué + footer `Refs: T-NNN`.
```
fix(auth): read JWT secret from environment

The key was hardcoded in JwtService and is in the git history.

Refs: T-001
```
Atómicos. `!` y `BREAKING CHANGE:` para cambios incompatibles. Prohibido: "wip", "fix", "cambios", "Update README.md".

## 3. Pull requests
- **Uno por tarea**. Se puede empezar la siguiente mientras el anterior espera revisión; si depende de él, se apila sobre su rama.
- **Título = Conventional Commit** (lo valida `.github/workflows/pr-title.yml`; con squash, el título es el commit final).
- Con el template completo y el resultado real de `./scripts/verify.sh`. Si hay pantallas, capturas a 375 y 1280 px.

## 4. Revisión
Siempre en una **sesión nueva**, con [docs/agents/reviewer.md](docs/agents/reviewer.md); nadie revisa su propio PR. El veredicto es un comentario sobre un commit concreto: `APROBADO`, `CAMBIOS REQUERIDOS` o `DECIDE EL DUEÑO`. Máximo dos rondas.

## 5. Merge
Squash. Lo hace quien implementó, o el dueño, con la revisión aprobada sobre el último commit y `verify.sh` en verde en local sobre ese mismo commit. No hay CI mientras no haya minutos de GitHub Actions. **Hasta que se mergee T-021**, el front falla por 64 problemas de lint heredados: alcanza con el back en verde y ningún problema nuevo en el front respecto de `develop`. Después se borra la rama.

## 6. Protección de la rama por defecto
Pasos exactos en [T-016](docs/tasks/T-016-protect-default-branch.md) (👤).

## 7. Releases
`v1.0.0` al cerrar el [ROADMAP](docs/ROADMAP.md) (T-033). El tag se crea solo con pedido del dueño.

## 8. Configuración de ejemplo
Todo archivo con valores por entorno tiene su `.example` commiteado y el real en `.gitignore`. Todo cambio que agregue o renombre una variable actualiza en el **mismo PR** su `.example`, `docker-compose.yml`, `docs/SETUP.md` y el README si cambia un paso.

## 9. Tests
Reglas en [docs/TESTING.md](docs/TESTING.md): tests en el mismo PR, bugfix = primero un test que falla, prohibido borrar/deshabilitar/debilitar tests o bajar umbrales.
