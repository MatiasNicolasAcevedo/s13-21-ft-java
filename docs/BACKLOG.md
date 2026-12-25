# Tablero

> Única cola del proyecto, en orden. Se toma la primera que no dependa de algo pendiente. Las 👤 son del dueño y no la frenan.
> Próximo ID libre: T-035

## 🔨 En curso / en revisión
- T-019 · 🧠 · Plan the portfolio closeout → [tarea](tasks/T-019-portfolio-plan.md)

## ✅ Cola

**Etapa 1 · Segura y verificable**
1. T-001 · M · Remove leaked secrets and dead modules → [tarea](tasks/T-001-externalize-secrets.md)
2. T-006 · M · Set up backend test infrastructure → [tarea](tasks/T-006-backend-test-infra.md)
3. T-002 · M · Lock down the API and return correct errors → [tarea](tasks/T-002-lock-down-api.md)
4. T-021 · L · Rebuild the front toolchain and API client → [tarea](tasks/T-021-front-toolchain.md)

**Etapa 2 · Una billetera creíble**

5. T-011 · M · Version the schema and store money as decimals → [tarea](tasks/T-011-flyway-baseline.md)
6. T-022 · M · Upgrade to Java 21 and Spring Boot 4 → [tarea](tasks/T-022-spring-boot-4.md)
7. T-023 · L · Model wallet movements properly → [tarea](tasks/T-023-wallet-movements.md)
8. T-024 · L · Add donations, a manageable card and QR payment requests → [tarea](tasks/T-024-donations-and-card.md)
9. T-025 · S · Seed a believable demo account → [tarea](tasks/T-025-demo-seed.md)

**Etapa 3 · Diseño nuevo**

10. T-026 · L · Build the design system, shell and auth screens → [tarea](tasks/T-026-design-system-and-auth.md)
11. T-027 · L · Build home, transfers and activity → [tarea](tasks/T-027-money-screens.md)
12. T-028 · L · Build donations, card, QR, profile and help → [tarea](tasks/T-028-donations-card-qr-screens.md)
13. T-029 · M · Redesign the landing page → [tarea](tasks/T-029-landing.md)

**Etapa 4 · Portfolio**

14. T-030 · M · Add end-to-end and accessibility checks → [tarea](tasks/T-030-e2e-and-accessibility.md)
15. T-031 · M · Refresh Docker images and deploy setup → [tarea](tasks/T-031-docker-and-deploy.md)
16. T-032 · M · Publish an online demo → [tarea](tasks/T-032-online-demo.md)
17. T-033 · S · Refresh README and prepare v1.0.0 → [tarea](tasks/T-033-readme-and-release.md)
18. T-034 · M · Record a trailer and a narrated tour → [tarea](tasks/T-034-trailer-and-voice-tour.md)

## 👤 Del dueño (no frenan la cola)
- T-015 · Rotate the credentials leaked in the repository. **El paso 1 conviene hacerlo ya** → [tarea](tasks/T-015-rotate-leaked-credentials.md)
- T-016 · Protect the default branch → [tarea](tasks/T-016-protect-default-branch.md)

## 📥 Backlog (sin refinar)
- Recuperar contraseña por mail, con un servidor de correo local en compose
- Límite de intentos de login (antes de publicar el back)
- E2E en Firefox y WebKit
- TypeScript en el front
- Formateador en el back (Spotless)
- Licencia: MIT sugerida; la decide el dueño con el equipo original

## ⏸️ En pausa
- T-007 (CI) y T-013 (Dependabot): sin minutos de GitHub Actions → [archivo](archive/tasks/)

## 🔁 Reemplazadas
- T-003, T-004, T-005, T-008 y T-017 → T-021 · T-009 y T-010 → T-006 · T-012 → T-026 · T-014 → T-030
- T-018 está tomada por el PR #2

## 🏁 Hecho
- T-000 · Bootstrap the agent harness and audit the project · PR #1
