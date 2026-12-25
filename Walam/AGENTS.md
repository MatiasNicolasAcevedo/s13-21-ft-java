# Walam (back) · específico para agentes
Leé primero el [AGENTS.md raíz](../AGENTS.md). Esto solo agrega lo del back.

- Corré todo desde `Walam/` (spring-dotenv lee `.env` del directorio de trabajo). Gate: `../scripts/verify.sh --server`.
- Los tests levantan su propio PostgreSQL con Testcontainers: hace falta Docker, no la DB del compose. Para uno nuevo, extendé `support/IntegrationTest`.
- Referencias por capa: controller `controller/TransactionController.java` · servicio `service/impl/TransactionServiceImpl.java` · entidad `model/entity/Account.java` · DTO `model/dto/UserDTO.java` · repo `model/repository/AccountRepository.java` · request validado `controller/WithdrawOrDepositRequest.java`.
- Inyección: preferí `@RequiredArgsConstructor` + `private final` (hay `@Autowired` en campos heredado; no lo copies).
- **Zona sensible:** `config/SecurityConfig.java`, `config/CorsConfig.java`, `auth/**`, entidades (`model/entity/**`), `application.yaml`, `pom.xml`, `Dockerfile`: no los toques si la tarea no lo pide.
- Nunca devuelvas entidades JPA desde un controller nuevo: usá DTOs (las entidades arrastran `password`).
- Sin `JWT_SECRET` el back no arranca. Los tests unitarios usan su propia clave; nunca copies la de un entorno real.
- Archivos grandes para leer por rangos: `controller/UserController.java` (183 líneas), `service/impl/UserServiceImpl.java` (171).
