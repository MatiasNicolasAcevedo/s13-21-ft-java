# Setup detallado

Lo que no entra en el [README](../README.md) (no lo repite). Lo marcado con † no se ejecutó en el bootstrap (2026-10-10): confirmalo al usarlo y sacá la marca.

## Variables de entorno

| Nombre | Para qué | Valor local | Obligatoria | Dónde se define en prod |
|---|---|---|---|---|
| `DB_URL` | URL JDBC de PostgreSQL | `jdbc:postgresql://localhost:5432/walam` (en compose: `db:5432`) | sí | `docs/DEPLOY.md` |
| `DB_USERNAME` | usuario de la DB | `walam` | sí | `docs/DEPLOY.md` |
| `DB_PASSWORD` | contraseña de la DB | `walam_local_pw` | sí | `deploy/.env` |
| `DB_PORT` | puerto publicado de la DB en compose (no la lee la app) | `5432` | no | — |
| `VITE_API_URL` | URL base del back para el front | `http://localhost:8080`; en contenedores, vacía: misma dirección que el front | no: por defecto usa `http://localhost:8080` | al construir el front |
| `VITE_DEMO_LOGIN` | `true` muestra «Probar con la cuenta de demo» en el ingreso | `true` | no: sin valor, el botón no aparece | `DEMO_LOGIN` en `deploy/.env`, solo en una demo |
| `DEMO_BASE` | carpeta donde se publica la demo online; la leen `build:demo` y `test:demo` | `/demo/` | no | el repositorio de la demo |
| `JWT_SECRET` | clave que firma los tokens: Base64 de 32 bytes o más. Sin ella el back no arranca | la inventada del `.example` | sí | generar una propia con `openssl rand -base64 32` |
| `JWT_EXPIRATION_MS` | duración del token | `10800000` (3 h) | no | — |
| `CORS_ALLOWED_ORIGINS` | orígenes desde los que el navegador puede llamar a la API, separados por coma | `http://localhost:5173` | no | la dirección del front |

`Walam/.env` lo carga **spring-dotenv** desde el **directorio de trabajo** del proceso (no desde el classpath): correr `./mvnw` dentro de `Walam/`. Las variables de entorno del sistema tienen prioridad sobre el `.env`. En contenedores, `docker-compose.yml` las pasa directamente. En un servidor, `deploy/.env` (copiado de `deploy/.env.example`) define además `DOMAIN`, `HTTP_PORT` y `DEMO_LOGIN`.

## Correr sin Docker †
Necesitás un PostgreSQL 14+ propio: creá la base y el usuario (`createdb walam`, etc.) y ajustá `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` en `Walam/.env`. El resto es igual a la opción B del README.

## Puertos
| Servicio | Puerto | Cómo cambiarlo |
|---|---|---|
| PostgreSQL | 5432 | `DB_PORT=5433 docker compose up -d --wait` + `DB_URL` con `:5433` |
| Back | 8080 | † `cd Walam && ./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081` (y `VITE_API_URL`) |
| Front (Vite) | 5173 | † `npm run dev -- --port 5174` |
| Front (compose) | 5173 → 8080 (nginx) | editar `ports` del servicio `client` |

## IDE
- **IntelliJ IDEA:** abrí la **raíz** del repo; importá `Walam/pom.xml` como proyecto Maven (o "Add as Maven project"). SDK: Temurin 21. Activá *annotation processing* (Lombok). Run config: `WalamApplication` con *Working directory* = `$MODULE_WORKING_DIR$` (`Walam/`) para que lea `Walam/.env`.
- **VS Code:** extensiones "Extension Pack for Java", "Spring Boot Extension Pack", "ESLint", "Tailwind CSS IntelliSense".

## Debugging
- † Back: `cd Walam && ./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"` y "Attach to remote JVM" en el puerto 5005.
- SQL: poner `spring.jpa.show-sql: true` solo localmente (no commitear).
- Front: React DevTools + pestaña Network (fijate a qué host van las llamadas).

## Resetear datos
Los datos se conservan entre arranques. Para empezar de cero: `docker compose down -v && docker compose up -d --wait`. Cuentas de demo (`demo` y `demo2`): las carga `./scripts/dev.sh`; a mano, `./scripts/seed-demo.sh`.

## Agentes
Claude Code lee `CLAUDE.md` → `AGENTS.md`; Junie y AI Assistant, sus punteros en `.junie/` y `.aiassistant/`. Permisos de Claude Code en `.claude/settings.json`. Frase de arranque: «Leé `AGENTS.md` y seguí la cola».

## En la nube
Comprobado el 2026-12-25 en un contenedor de Claude Code con proxy:
- **Docker** puede no estar corriendo. Con `{"registry-mirrors":["https://mirror.gcr.io"]}` en `/etc/docker/daemon.json` (evita el 429 de Docker Hub), arrancá `dockerd` en segundo plano.
- **Maven:** si Maven Central responde 429, `export MVNW_REPOURL=https://maven-central.storage.googleapis.com/maven2`.
- **`docker build`** falla porque las imágenes no conocen el certificado del proxy: para probar la app usá `./scripts/dev.sh`. Para probar los `Dockerfile`, reetiquetá en local `node:24-alpine` y `maven:3.9-eclipse-temurin-21-alpine` con ese certificado y `HTTPS_PROXY`, y construí con `network: host` en un archivo de compose fuera del repo (`COMPOSE_FILE`). Nunca desactives la validación TLS.
- El entorno se descarta: hacé commit y push antes de cerrar.
