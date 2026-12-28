<h1 align="center">EcoPay</h1>

<p align="center">
  Billetera virtual de demostración: transferir, cobrar con QR y donar, con dinero ficticio.<br>
  Java 21 · Spring Boot 4 · React 19 · PostgreSQL 17
</p>

<p align="center">
  <a href="#levantar-el-proyecto-en-local">Levantarla en local</a> ·
  <a href="docs/ARCHITECTURE.md">Arquitectura</a> ·
  <a href="docs/DEPLOY.md">Desplegarla</a> ·
  <a href="docs/STATUS.md">Estado</a>
</p>

<p align="center">
  <img src="docs/images/portada.webp" alt="Portada de EcoPay: «Una billetera virtual para probar sin arriesgar un peso», con el botón para entrar con la cuenta de demo" width="800">
</p>

Nació en 2024 como proyecto de equipo en [No Country](https://www.nocountry.tech/) y se retomó en 2026 para terminarlo como pieza de portfolio. No es un servicio financiero: nada de lo que muestra mueve dinero real.

## Qué se puede hacer

- **Entrar** con una cuenta nueva o con la de demo, que ya tiene movimientos.
- **Cargar y retirar** saldo, y **transferir** por alias, CVU o número de cuenta. Antes de confirmar se ve a quién le llega.
- **Cobrar y pagar con QR.** Quien cobra ve el pago sin recargar la página.
- **Seguir la actividad** con filtros, comprobantes y un resumen del mes que dice en qué se fue la plata.
- **Donar** a proyectos ambientales y ver el impacto acumulado.
- **Usar una tarjeta virtual:** pedirla, ver sus datos y pausarla.

| Inicio | Actividad |
|---|---|
| ![Inicio con el saldo, los accesos y los últimos movimientos](docs/images/inicio.webp) | ![Actividad con filtros y el resumen del mes por tipo](docs/images/actividad.webp) |

<p align="center">
  <img src="docs/images/inicio-celular.webp" alt="Inicio en el celular" width="190">
  <img src="docs/images/transferir-celular.webp" alt="Confirmación de una transferencia de $ 12.500 a Tomás Rivas" width="190">
  <img src="docs/images/cobrar-celular.webp" alt="Cobro de $ 8.500 con su código QR" width="190">
  <img src="docs/images/tarjeta-celular.webp" alt="Tarjeta virtual activa, con los botones para ver sus datos y pausarla" width="190">
</p>

![Donar: impacto acumulado y proyectos con lo que rinde cada donación](docs/images/donar.webp)

## Cómo está hecha

```mermaid
flowchart LR
  user([Navegador]) --> client["nginx<br/>React + Vite"]
  client -->|"/api y /auth"| server["API<br/>Spring Boot + JWT"]
  server --> db[("PostgreSQL")]
```

| Parte | Tecnologías |
|---|---|
| Back (`Walam/`) | Java 21, Spring Boot 4.2, Spring Security con JWT, JPA, Flyway, springdoc |
| Front (`Walam_Front/`) | React 19, Vite 8, React Router 8, Tailwind CSS 4, Formik y Yup |
| Pruebas | JUnit y Testcontainers, Vitest y MSW, Playwright y axe |
| Contenedores | Docker Compose para local y para un servidor, con HTTPS opcional |

Algunas decisiones que vale la pena mirar:

- **El dinero no se mueve dos veces.** Cada operación lleva una clave propia. Si la red se corta y la persona reintenta, la API devuelve el comprobante original.
- **Dos operaciones a la vez no rompen el saldo.** Las cuentas se bloquean siempre en el mismo orden dentro de una sola transacción ([cómo se mueve el dinero](docs/ARCHITECTURE.md#cómo-se-mueve-el-dinero)).
- **Los importes son decimales exactos** en la base, en la API y en la pantalla.
- **Las pruebas del back usan un PostgreSQL real,** no una base en memoria ([ADR 0001](docs/adr/0001-testcontainers-over-h2.md)).
- **La interfaz se prueba en celular y escritorio,** con revisión automática de accesibilidad en cada pantalla.

## Qué es simulado

- **El dinero, los bancos y la tarjeta.** Cargar y retirar no se conectan con ningún banco. El número de la tarjeta empieza con 9990, que no es de ninguna marca.
- **Los proyectos ambientales** son inventados, y lo que rinde cada donación es una ilustración.
- **Las personas de demo** y sus movimientos.

Todavía no se puede recuperar la contraseña por mail. Lo demás que falta está en el [backlog](docs/BACKLOG.md).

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

Detalle de cada variable: [docs/SETUP.md](docs/SETUP.md). Para publicarla en un servidor: [docs/DEPLOY.md](docs/DEPLOY.md).

### Opción A · Todo en contenedores (la más simple)

Desde la raíz del repo:

```bash
docker compose --profile app up -d --build --wait
```

**Resultado esperado:** `walam-db-1`, `walam-server-1` y `walam-client-1` en `Healthy`. Después, cargá las cuentas de demo (`demo` y `demo2`, contraseña `Demo1234!`):

```bash
./scripts/seed-demo.sh
```

**Resultado esperado:** `✅ cuentas de demo listas`. App en http://localhost:5173 · Swagger en http://localhost:8080/swagger-ui/index.html.

Para probar el cobro con QR desde un celular en la misma red, abrí la app con la dirección de tu computadora en vez de `localhost`, por ejemplo `http://192.168.0.10:5173`.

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

Verificado el 2026-12-28 desde un clon limpio, en Ubuntu 24.04 con Java 21, Node 24 y Docker 29. En Windows y macOS no se probó.

## Tests y calidad

```bash
./scripts/verify.sh
```

Compila, revisa el estilo y corre los tests del back (197) y del front (172), con un mínimo de cobertura de 95 % y 97 % de líneas. Los registros quedan en `.verify-logs/`.

```bash
./scripts/e2e.sh
```

Recorre la app real en celular y escritorio, y busca problemas de accesibilidad. Cómo correr un solo test y qué se prueba: [docs/TESTING.md](docs/TESTING.md).

## Cómo se trabaja

Una rama y un PR por tarea, con sus tests: [CONTRIBUTING.md](CONTRIBUTING.md). La cola está en [docs/BACKLOG.md](docs/BACKLOG.md) y los cambios, en [CHANGELOG.md](CHANGELOG.md). El repositorio está preparado para trabajar con agentes de IA: las instrucciones están en [AGENTS.md](AGENTS.md).

## Quién hizo qué

**2024 · El equipo** s13-21-ft-java hizo la primera versión en No Country:

| Rol | Integrantes |
|---|---|
| Back-End | [Matias Acevedo](https://github.com/MatiasNicolasAcevedo) (mantenedor), [Juan Ortega](https://github.com/Full-Juan-Ortega), [Valerie Ramos](https://github.com/valeday), [Dario Benitez](https://github.com/DDarioBenitez), [Joshua Frias](https://github.com/joshuaFrias95), [Josue Zorrilla](https://github.com/josuejs23), [Leonardo Cortés](https://github.com/leosirx), [Enzo Sierra](https://github.com/enzogsierra), [Alejandro Pacheco](https://github.com/JAPMagdaleno) |
| Front-End | [Leandro Rossi](https://github.com/leandrofrossi), [Diana Castaño](https://github.com/Natsumychan), [Jorge Beja](https://github.com/JornabeDV), [Ricar Patiño](https://github.com/patinoricar) |
| UX/UI | [Diego Gonzalez](https://www.linkedin.com/in/diego-gonzalez-7937aa16/), [Yuli Riveros](https://www.linkedin.com/in/yuliriverosortiz/) |
| Testing | [Ariadna Menendez](https://www.linkedin.com/in/ariadna-menendez/) |

**2026 · La retoma.** Matias Acevedo retomó el proyecto con agentes de IA, sobre todo Claude. Matias fijó el objetivo y las prioridades; los agentes escribieron casi todo el código, los tests y la documentación de esta etapa, y otro agente revisó cada PR en una sesión nueva. La retoma cerró el acceso a los datos de otras cuentas, hizo que reintentar no mueva el dinero dos veces, rehízo el diseño y agregó los cobros con QR, el impacto de las donaciones, los tests y los contenedores.

Recursos de 2024: [video](https://drive.google.com/file/d/1muqouh6NgJBvyqeK7ocU4OD4Qa_R5T6V/view?usp=sharing) · [prototipo en Figma](https://www.figma.com/proto/JqeVizlLMPgJSF8Hi4iWQM/s13-21-ft-Java-Dise%C3%B1o?node-id=1166-989&scaling=scale-down) · [colección de Postman](https://drive.google.com/file/d/1V16jwVYbMnqIDw6iH2M6pC28MOALSR4A/view?usp=drive_link) · [DER](https://i.ibb.co/tYnTpxz/ingenieria-inversa-der.png) · [diagrama en draw.io](https://app.diagrams.net/#G1F_qXfrsFEWTUob3Hx7nafSsru8PtKZfG).

Licencia: todavía sin definir. Hasta entonces, el código se puede leer, pero no hay permiso para reutilizarlo.
