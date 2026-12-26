<h1 align="center">💸 EcoPay · Billetera digital ecológica ♻</h1>

<p align="center">
  Billetera virtual full stack (Spring Boot + React) creada por el equipo <b>s13-21-ft-java</b> de <a href="https://www.nocountry.tech/">No Country</a>.<br>
  <a href="https://s13-21-ft-java.vercel.app/">Demo</a> ·
  <a href="https://drive.google.com/file/d/1muqouh6NgJBvyqeK7ocU4OD4Qa_R5T6V/view?usp=sharing">Video</a> ·
  <a href="https://www.figma.com/file/JqeVizlLMPgJSF8Hi4iWQM/s13-21-ft-Java-Dise%C3%B1o?type=design&node-id=85-733&mode=design&t=MAb1QJJkOiGGJMGP-0">Figma</a> ·
  <a href="docs/STATUS.md">Estado</a>
</p>

<p align="center">
  <img alt="Java 21" src="https://img.shields.io/badge/Java-21-orange">
  <img alt="Spring Boot 4.2" src="https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB">
  <img alt="PostgreSQL 17" src="https://img.shields.io/badge/PostgreSQL-17-336791">
  <!-- Licencia: decisión pendiente del dueño. -->
</p>

<p align="center">
  <a href="https://s13-21-ft-java.vercel.app/"><img src="https://github.com/MatiasNicolasAcevedo/s13-21-ft-java/assets/109118183/6f72c4c5-a7a4-4aad-bf74-0ab1a15364d0" alt="Banner de EcoPay" width="720"></a>
</p>

> ⚠️ **Estado:** el proyecto se está retomando para dejarlo como pieza de portfolio. Hay problemas de seguridad conocidos en curso de corrección (ver [docs/STATUS.md](docs/STATUS.md)). No uses datos reales.

## Qué es

EcoPay es una billetera virtual pensada para reducir el uso de papel, plástico y efectivo: registro e inicio de sesión, depósitos, extracciones, transferencias entre cuentas, historial de movimientos, tarjeta virtual y donaciones a proyectos ambientales ficticios.

| Feature | Estado |
|---|---|
| Registro e inicio de sesión con JWT | ✅ |
| Cargar, retirar y transferir por alias, CVU o número de cuenta | ✅ |
| Actividad con filtros, resumen del mes y comprobantes | ✅ |
| Tarjeta virtual: pedirla, ver sus datos y pausarla | ✅ |
| Donaciones a proyectos ficticios | ✅ |
| Cobrar y pagar con QR | 🟡 lista en la API, sin pantalla todavía |
| Diseño nuevo en todas las pantallas | 🟡 faltan donaciones, tarjeta, perfil, ayuda y portada |

| Escritorio | Mobile |
|---|---|
| ![Inicio en escritorio](docs/images/home-desktop.png) | ![Inicio en mobile](docs/images/home-mobile.png) |
| ![Dashboard](docs/images/dashboard-desktop.png) | ![Login en mobile](docs/images/login-mobile.png) |

## Stack

| Parte | Tecnologías |
|---|---|
| Back (`Walam/`) | Java 21, Spring Boot 4.2.1 (Web, Data JPA, Security, Validation), JWT (jjwt 0.13.0), PostgreSQL, Lombok, springdoc-openapi 3.3.1, Maven Wrapper |
| Front (`Walam_Front/`) | React 19, Vite 8, React Router 8, Tailwind CSS 4, Formik + Yup; tests con Vitest, Testing Library y MSW |
| Infra local | Docker Compose: PostgreSQL 17, back y front en contenedores |

Arquitectura, modelo de datos y endpoints: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Levantar el proyecto en local

### Prerrequisitos

| Herramienta | Versión | Cómo comprobarla | Cómo instalarla |
|---|---|---|---|
| Git | cualquiera | `git --version` | https://git-scm.com/downloads |
| Docker + Compose | Docker 24+ con Compose v2 | `docker compose version` | https://docs.docker.com/get-docker/ |
| JDK (solo opción B) | 21 o posterior | `java -version` | [SDKMAN](https://sdkman.io/): `sdk env install` en la raíz (lee `.sdkmanrc`) |
| Node.js (solo opción B) | 24 (lee `.nvmrc`; también funciona con 22.22.2 o posterior) | `node -v` | [nvm](https://github.com/nvm-sh/nvm): `nvm install` en la raíz |

Para la **opción A** alcanza con Git y Docker.

### Configurar variables de entorno

Cada parte tiene un archivo de ejemplo **commiteado**; el archivo real está en `.gitignore`. **Los valores de ejemplo sirven tal cual para local** (coinciden con `docker-compose.yml`).

| Archivo de ejemplo | Copiar a | Quién lo lee | Qué contiene |
|---|---|---|---|
| `Walam/.env.example` | `Walam/.env` | back (spring-dotenv, desde el directorio `Walam/`) | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `CORS_ALLOWED_ORIGINS` |
| `Walam_Front/.env.example` | `Walam_Front/.env.local` | front (Vite) | `VITE_API_URL`: dirección del back · `VITE_DEMO_LOGIN`: botón para entrar con la cuenta de demo |

Desde la raíz del repo:

```bash
cp Walam/.env.example Walam/.env
```

```bash
cp Walam_Front/.env.example Walam_Front/.env.local
```

En producción hay que definir en el proveedor (Render): `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, un `JWT_SECRET` propio y `CORS_ALLOWED_ORIGINS` con la dirección del front. Detalle de cada variable: [docs/SETUP.md](docs/SETUP.md).

### Opción A · Todo en contenedores (la más simple)

Desde la raíz del repo:

```bash
docker compose --profile app up -d --build --wait
```

**Resultado esperado:** `Container walam-db-1 Healthy`, `walam-server-1` y `walam-client-1` `Started`/`Healthy`. El back tarda ~20 s en responder:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/actuator/health
```

**Resultado esperado:** `200`. Front en http://localhost:5173 · Swagger en http://localhost:8080/swagger-ui/index.html.

Con la app arriba, `./scripts/seed-demo.sh` carga dos cuentas de demo: `demo` y `demo2`, contraseña `Demo1234!`.

Apagar y borrar los datos:

```bash
docker compose --profile app down -v
```

### Opción B · Desarrollo (DB en contenedor, back y front locales)

**Inicio rápido** (hace los pasos 3 a 7 y carga las cuentas de demo; `Ctrl+C` corta back y front):

```bash
./scripts/dev.sh
```

**Paso a paso:**

1. **Clonar.**
   ```bash
   git clone https://github.com/MatiasNicolasAcevedo/s13-21-ft-java.git
   ```
   ```bash
   cd s13-21-ft-java
   ```
   Resultado esperado: carpetas `Walam/` y `Walam_Front/`.
2. **Fijar versiones de Java y Node** (si usás SDKMAN y nvm; si no, alcanza con JDK 21+ y Node 24).
   ```bash
   sdk env install
   ```
   ```bash
   nvm install
   ```
   Resultado esperado: `java -version` muestra 21 y `node -v` muestra v24.
3. **Copiar los `.example`** (ver la sección anterior). Resultado esperado: existen `Walam/.env` y `Walam_Front/.env.local`.
4. **Levantar la DB.**
   ```bash
   docker compose up -d --wait
   ```
   Resultado esperado: `Container walam-db-1 Healthy`.
5. **Levantar el back** (deja la terminal ocupada; abrí otra para los pasos siguientes).
   ```bash
   cd Walam && ./mvnw spring-boot:run
   ```
   Chequeo, desde otra terminal:
   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/actuator/health
   ```
   Resultado esperado: `200` (tarda ~20 s la primera vez).
6. **Levantar el front** (otra terminal, desde la raíz).
   ```bash
   cd Walam_Front && npm ci && npm run dev
   ```
   Resultado esperado: `Local: http://localhost:5173/`.
7. **Cargar las cuentas de demo** (repetible: no duplica nada y acerca las fechas a hoy).
   ```bash
   ./scripts/seed-demo.sh
   ```
   Resultado esperado: `✅ cuentas de demo listas`. En el ingreso, «Probar con la cuenta de demo» entra como `demo`. También podés usar cualquiera de las dos; la contraseña es `Demo1234!`:

   | Usuario | Quién es | Alias para transferirle |
   |---|---|---|
   | `demo` | Sofía Ledesma, con tarjeta y donaciones | `sofia.ledesma.eco` |
   | `demo2` | Tomás Rivas | `tomas.rivas.eco` |
8. **Verificar todo** (build + lint + tests).
   ```bash
   ./scripts/verify.sh
   ```
   Resultado esperado: `Resumen: server: ✅ build ✅ tests (...) · client: ✅ lint ✅ build ✅ tests ...`.
9. **Apagar y limpiar.** `Ctrl+C` en las terminales del back y del front, y después:
   ```bash
   docker compose down -v
   ```
   Resultado esperado: `Container walam-db-1 Removed` y `Volume walam_walam-db Removed`.

### Windows

- Usá **Git Bash** o **WSL** para los `.sh`; en PowerShell/CMD el back se levanta con `cd Walam` y `mvnw.cmd spring-boot:run`.
- Copiar archivos en CMD: `copy Walam\.env.example Walam\.env` y `copy Walam_Front\.env.example Walam_Front\.env.local`.
- Antes de clonar: `git config --global core.autocrlf input` (el repo usa LF; `.gitattributes` lo fuerza).

### Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `./mvnw: Permission denied` | clon viejo sin el bit de ejecución | `chmod +x Walam/mvnw` o `sh mvnw ...` |
| `URL must start with 'jdbc'` al arrancar o testear el back | falta `Walam/.env` o corriste `./mvnw` fuera de `Walam/` | copiá el `.example` y corré desde `Walam/` |
| `Falta la variable JWT_SECRET` al arrancar el back | tu `Walam/.env` es anterior a esa variable | copiá las líneas `JWT_*` de `Walam/.env.example` |
| `Connection refused` a `localhost:5432` | la DB no está arriba | `docker compose up -d --wait` |
| `port is already allocated` (5432) | hay otro Postgres local | `DB_PORT=5433 docker compose up -d --wait` y en `Walam/.env` usá `localhost:5433` |
| Puerto 8080 o 5173 ocupado | otro proceso | cerralo o ver "Puertos" en [docs/SETUP.md](docs/SETUP.md) |
| El front dice «No pudimos conectarnos» | el back no está arriba, o `VITE_API_URL` apunta a otra dirección | revisá `/actuator/health` y `Walam_Front/.env.local`; después de cambiarlo, reiniciá Vite |
| `Found non-empty schema(s) "public" but no schema history table` al arrancar el back | tu base local es anterior a las migraciones | `docker compose down -v` (borra los datos locales) y volvé a levantarla |
| `toomanyrequests` al bajar imágenes de Docker | límite anónimo de Docker Hub | `docker login` o reintentar más tarde |

Verificado el 2026-10-10 en Ubuntu 24.04 con Java 21.0.12 (y 17.0.20 en contenedor), Node 22.22.0, Docker 29.8.2 / Compose 5.6.0. La opción A se verificó con imágenes construidas desde estos `Dockerfile`s (el proxy del entorno de verificación exigió inyectar su CA; ver la auditoría).

## Tests y calidad

```bash
./scripts/verify.sh
```

Opciones `--server` y `--client`; los logs quedan en `.verify-logs/`. Hoy hay 1 test de back (cobertura de línea 11 %) y ninguno de front. Estrategia, convenciones y cómo correr un solo test: [docs/TESTING.md](docs/TESTING.md).

## Cómo se trabaja

GitHub Flow con Conventional Commits y un PR por tarea: [CONTRIBUTING.md](CONTRIBUTING.md). El repo está preparado para desarrollo asistido por agentes ([AGENTS.md](AGENTS.md)), con la cola en [docs/BACKLOG.md](docs/BACKLOG.md).

## Estado y roadmap

[docs/STATUS.md](docs/STATUS.md) · [docs/ROADMAP.md](docs/ROADMAP.md) · [Revisión para el cierre](docs/audits/2026-12-25-closeout-plan.md)

Recursos originales del equipo: [prototipo en Figma](https://www.figma.com/proto/JqeVizlLMPgJSF8Hi4iWQM/s13-21-ft-Java-Dise%C3%B1o?node-id=1166-989&scaling=scale-down) · [colección de Postman](https://drive.google.com/file/d/1V16jwVYbMnqIDw6iH2M6pC28MOALSR4A/view?usp=drive_link) · [DER](https://i.ibb.co/tYnTpxz/ingenieria-inversa-der.png) · [diagrama en draw.io](https://app.diagrams.net/#G1F_qXfrsFEWTUob3Hx7nafSsru8PtKZfG).

## Equipo y licencia

Hecho en No Country (cohorte s13-21, 2024) por:

| Rol | Integrantes |
|---|---|
| Back-End | [Matias Acevedo](https://github.com/MatiasNicolasAcevedo) (mantenedor), [Juan Ortega](https://github.com/Full-Juan-Ortega), [Valerie Ramos](https://github.com/valeday), [Dario Benitez](https://github.com/DDarioBenitez), [Joshua Frias](https://github.com/joshuaFrias95), [Josue Zorrilla](https://github.com/josuejs23), [Leonardo Cortés](https://github.com/leosirx), [Enzo Sierra](https://github.com/enzogsierra), [Alejandro Pacheco](https://github.com/JAPMagdaleno) |
| Front-End | [Leandro Rossi](https://github.com/leandrofrossi), [Diana Castaño](https://github.com/Natsumychan), [Jorge Beja](https://github.com/JornabeDV), [Ricar Patiño](https://github.com/patinoricar) |
| UX/UI | [Diego Gonzalez](https://www.linkedin.com/in/diego-gonzalez-7937aa16/), [Yuli Riveros](https://www.linkedin.com/in/yuliriverosortiz/) |
| Testing | [Ariadna Menendez](https://www.linkedin.com/in/ariadna-menendez/) |

Licencia: pendiente de definir por el dueño del repo (ver [docs/STATUS.md](docs/STATUS.md)).
