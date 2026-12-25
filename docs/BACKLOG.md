# Tablero

> Única cola del proyecto, en orden. Se toma la primera que no dependa de algo pendiente. Las 👤 son del dueño y no la frenan.
> Próximo ID libre: T-035

## 🔨 En curso / en revisión
- T-022 · Upgrade to Java 21 and Spring Boot 4 · PR #9 → [tarea](tasks/T-022-spring-boot-4.md)

## ✅ Cola

**Etapa 1 · Segura y verificable**

**Etapa 2 · Una billetera creíble**

- T-023 · L · Model wallet movements properly → [tarea](tasks/T-023-wallet-movements.md)
- T-024 · L · Add donations, a manageable card and QR payment requests → [tarea](tasks/T-024-donations-and-card.md)
- T-025 · S · Seed a believable demo account → [tarea](tasks/T-025-demo-seed.md)

**Etapa 3 · Diseño nuevo**

- T-026 · L · Build the design system, shell and auth screens → [tarea](tasks/T-026-design-system-and-auth.md)
- T-027 · L · Build home, transfers and activity → [tarea](tasks/T-027-money-screens.md)
- T-028 · L · Build donations, card, QR, profile and help → [tarea](tasks/T-028-donations-card-qr-screens.md)
- T-029 · M · Redesign the landing page → [tarea](tasks/T-029-landing.md)

**Etapa 4 · Portfolio**

- T-030 · M · Add end-to-end and accessibility checks → [tarea](tasks/T-030-e2e-and-accessibility.md)
- T-031 · M · Refresh Docker images and deploy setup → [tarea](tasks/T-031-docker-and-deploy.md)
- T-032 · M · Publish an online demo → [tarea](tasks/T-032-online-demo.md)
- T-033 · S · Refresh README and prepare v1.0.0 → [tarea](tasks/T-033-readme-and-release.md)
- T-034 · M · Record a trailer and a narrated tour → [tarea](tasks/T-034-trailer-and-voice-tour.md)

## 👤 Del dueño (no frenan la cola)
- T-015 · Rotate the credentials leaked in the repository. **El paso 1 conviene hacerlo ya** → [tarea](tasks/T-015-rotate-leaked-credentials.md)
- T-016 · Protect the default branch → [tarea](tasks/T-016-protect-default-branch.md)

## 📥 Backlog (sin refinar)
- Recuperar contraseña por mail, con un servidor de correo local en compose
- `Ana` y `ana` se pueden registrar como usuarios distintos
- Un login con un carácter nulo (`\u0000`) en el usuario da 500; debería dar 400
- Límite de intentos de login (antes de publicar el back)
- E2E en Firefox y WebKit
- TypeScript en el front
- Formateador en el back (Spotless)
- Licencia: MIT sugerida; la decide el dueño con el equipo original
- La API acepta y devuelve YAML además de JSON desde Spring Boot 4 (lo activa una dependencia de Swagger): dejar solo JSON

## ⏸️ En pausa
- T-007 (CI) y T-013 (Dependabot): sin minutos de GitHub Actions → [archivo](archive/tasks/)

## 🔁 Reemplazadas
- T-003, T-004, T-005, T-008 y T-017 → T-021 · T-009 y T-010 → T-006 · T-012 → T-026 · T-014 → T-030
- T-018 está tomada por el PR #2

## 🏁 Hecho
- T-011 · Version the schema and store money as decimals · PR #8 → [tarea](tasks/T-011-flyway-baseline.md)
- T-021 · Rebuild the front toolchain and API client · PR #7 → [tarea](tasks/T-021-front-toolchain.md)
- T-002 · Lock down the API and return correct errors · PR #6
- T-006 · Set up backend test infrastructure · PR #5
- T-001 · Remove leaked secrets and dead modules · PR #4
- T-019 · Plan the portfolio closeout · PR #3
- T-000 · Bootstrap the agent harness and audit the project · PR #1
