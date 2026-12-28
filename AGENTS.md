# AGENTS.md · Cómo trabajar en este repo

Instrucciones para un agente que llega sin contexto. Lo que cambia (salud, próximo paso) está en `docs/STATUS.md`; la única cola es `docs/BACKLOG.md`.

## 1. Proyecto y mapa
EcoPay (en el código, Walam): billetera virtual de demo, nacida en No Country (2024) y retomada para portfolio. El dinero es ficticio.

| Carpeta | Qué es |
|---|---|
| `Walam/` | API Spring Boot + JWT + PostgreSQL → [Walam/AGENTS.md](Walam/AGENTS.md) |
| `Walam_Front/` | SPA React + Vite → [Walam_Front/AGENTS.md](Walam_Front/AGENTS.md) |
| `scripts/` | `verify.sh` (control de calidad), `dev.sh` (entorno local), `seed-demo.sh` (cuentas de demo), `e2e.sh` (punta a punta) |
| `e2e/` | pruebas de punta a punta (Playwright) |
| `deploy/` | compose para un servidor → [docs/DEPLOY.md](docs/DEPLOY.md) |
| `docs/` | STATUS · BACKLOG · ROADMAP · `tasks/` · `specs/` · `adr/` · `agents/` |

Qué se construye: [spec de la billetera](docs/specs/wallet.md) y [guía visual](docs/specs/design.md).

## 2. Stack (versiones reales)
Back: Java 21, Spring Boot 4.2.1, Spring Security + jjwt 0.13.0, Data JPA/Hibernate y Flyway (`ddl-auto: validate`), PostgreSQL 17 (local), Lombok, springdoc 3.3.1, Maven Wrapper (Maven 3.9.16). Front: React 19, Vite 8, JavaScript (sin TS), React Router 8, Tailwind 4 (tema en `src/index.css`), Formik + Yup, ESLint 10, Vitest + Testing Library + MSW. Node 24 (`.nvmrc`; funciona con 22.22.2 o posterior).

## 3. Comandos verificados
| Para | Comando (desde la raíz salvo indicación) |
|---|---|
| Setup completo | ver [README → Levantar el proyecto en local](README.md#levantar-el-proyecto-en-local) |
| Solo la DB | `docker compose up -d --wait` |
| Todo en contenedores | `docker compose --profile app up -d --build --wait` · apagar: `docker compose --profile app down -v` |
| Desarrollo | `./scripts/dev.sh` (`Ctrl+C` corta; `--down` apaga la DB) |
| Cuentas de demo (`demo`, `demo2` / `Demo1234!`) | `./scripts/seed-demo.sh`; `dev.sh` lo corre solo |
| Demo online en local (API simulada, sin back) | `cd Walam_Front && npm run dev:demo` → http://localhost:5173/demo/ · probar el build: ver `docs/TESTING.md` §3 |
| **Gate** | `./scripts/verify.sh` (o `--server` / `--client`); logs en `.verify-logs/` |
| Un test de back | `cd Walam && ./mvnw -B test -Dtest=AuthFlowTest` (con Docker corriendo) |
| Un test de front | `cd Walam_Front && npx vitest run src/test/money.test.jsx` |
| Umbral de cobertura del front | `cd Walam_Front && npm run test:coverage` |
| Punta a punta (celular y escritorio, con axe) | `./scripts/e2e.sh`; usa la app de `dev.sh` si está levantada. Reporte en `e2e/playwright-report/` |

## 4. Cómo se trabaja
1. Leé `docs/STATUS.md` y `docs/BACKLOG.md`, y mirá los PR abiertos.
2. Primero lo que está en vuelo: cambios pedidos o PR aprobados sin mergear. Después, la primera de la cola que no dependa de algo pendiente. Las 👤 son del dueño y no la frenan.
3. Implementá con [implementer](docs/agents/implementer.md): una rama y un PR por tarea, con tests y docs. Si cambia una pantalla o un recorrido, corré también `./scripts/e2e.sh`. En una falla, primero el test que la reproduce.
4. Otro agente revisa en una **sesión nueva** con [reviewer](docs/agents/reviewer.md). Mientras tanto, seguí con la próxima tarea, apilada si hace falta.
5. Un agente puede mergear cuando esa revisión aprobó el último commit y `./scripts/verify.sh` pasó en local sobre él. No hay CI.
6. Una decisión del dueño se pregunta una vez, con recomendación, y se sigue con otra tarea.

## 5. Configuración
**Regla permanente:** todo archivo de configuración con valores por entorno tiene su `.example` commiteado y el real en `.gitignore`.
| Ejemplo | Copiar a | Lo lee |
|---|---|---|
| `Walam/.env.example` | `Walam/.env` | spring-dotenv, desde el directorio de trabajo (`Walam/`) |
| `Walam_Front/.env.example` | `Walam_Front/.env.local` | Vite (`VITE_*`) |
| `deploy/.env.example` | `deploy/.env` | `deploy/compose.yml` |
Si agregás o renombrás una variable: actualizá en el **mismo PR** su `.example` (con comentario y valor local válido), `docker-compose.yml`, `docs/SETUP.md` y el README si cambia un paso. Nunca valores reales.

## 6. Qué leer
Siempre: STATUS, BACKLOG y tu tarea. Si la tarea lo pide: `docs/TESTING.md`, `docs/ARCHITECTURE.md`, `docs/SETUP.md`, specs y ADR. `docs/audits/` y `docs/archive/` son historia: solo si la tarea los enlaza. No abras lockfiles, `target/`, `node_modules/`, `dist/` ni `.verify-logs/`.

## 7. Convenciones actuales (no las ideales)
- Back: paquetes por capa en `org.nocountry.walam.main` (`controller/`, `service/` + `service/impl/`, `model/{entity,dto,repository}`, `auth/`, `config/`). Referencia: `controller/MovementController.java` + `service/impl/MovementServiceImpl.java`. Lombok (`@RequiredArgsConstructor`, `@Builder`). 4 espacios.
- Front: una pantalla por archivo, `src/Routes/<Pantalla>/<Pantalla>.jsx`, y componentes en `src/components/<Nombre>.jsx`, Tailwind en `className`. La API se llama **solo** desde `src/services/`. Referencia: `src/Routes/Login/Login.jsx`. 2 espacios, sin `;` (estilo standard).
- Tests: back `src/test/java/...` espejando el paquete, sufijo `Test`; referencias por tipo en `docs/TESTING.md` §3. Front: `src/test/` (recorridos) y `*.test.js` junto a cada servicio.

## 8. Git (detalle en [CONTRIBUTING.md](CONTRIBUTING.md))
Rama principal: **`develop`**. Ramas `<tipo>/T-NNN-slug`, Conventional Commits en inglés con `Refs: T-NNN`, squash.

## 9. Límites
- No commitear ni pushear a `develop`, no usar force push, no mergear sin revisión independiente aprobada.
- No leer ni subir `.env` reales; no copiar secretos a docs, PR ni chats.
- No borrar, deshabilitar ni debilitar tests, ni bajar umbrales.
- No tocar versiones mayores, esquema, seguridad, Docker ni deploy sin una tarea que lo pida.
- Nada de arreglos de paso: lo que aparezca va al Backlog.

## 10. Gotchas del entorno
- `Walam/.env` se lee **desde el directorio de trabajo**: corré `./mvnw` dentro de `Walam/`.
- Los tests del back levantan su propio PostgreSQL: necesitan Docker corriendo, no la DB del compose ni `Walam/.env`.
- **Esquema:** solo cambia con una migración nueva en `Walam/src/main/resources/db/migration/` (`V2__…`). Las ya mergeadas no se editan: Flyway no arranca si cambian.
- Dinero: siempre `BigDecimal` y `numeric(19,2)`, nunca `double`.
- Errores de la API: `application/problem+json` con 400, 401, 403, 404, 409, 422 (saldo) y 500 sin detalles. Lanzá las excepciones de `common/error`; no armes respuestas de error en controllers.
- Todo endpoint nuevo exige sesión salvo que se agregue a `PUBLIC_PATHS` en `SecurityConfig`. Health: `GET /actuator/health`.
- En contenedores, nginx sirve el front y pasa `/api` y `/auth` al back: una ruta nueva de la API fuera de esos prefijos hay que sumarla en `Walam_Front/nginx.conf`.
- `VITE_API_URL` se fija al construir el front: si cambia, hay que construir de nuevo o reiniciar Vite.
- Hay credenciales viejas en el historial de git (T-015): **no las copies** a ningún lado.
- Docker Hub puede responder 429: `docker login` o reintentar.
- Nube con proxy: Docker Hub o Maven pueden dar 429 y `docker build` puede fallar con `PKIX path building failed`. Ver [SETUP](docs/SETUP.md) → En la nube.
