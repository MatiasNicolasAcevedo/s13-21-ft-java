# Walam (back) · específico para agentes
Leé primero el [AGENTS.md raíz](../AGENTS.md). Esto solo agrega lo del back.

- Corré todo desde `Walam/` (spring-dotenv lee `.env` del directorio de trabajo). Gate: `../scripts/verify.sh --server`.
- Los tests levantan su propio PostgreSQL con Testcontainers: hace falta Docker, no la DB del compose. Para uno nuevo, extendé `support/IntegrationTest`.
- Referencias por capa: controller `controller/MovementController.java` · servicio `service/impl/MovementServiceImpl.java` · entidad `model/entity/Account.java` · DTO `model/dto/UserDTO.java` · repo `model/repository/AccountRepository.java` · request validado `controller/TransferRequest.java`, con importes `@Amount`.
- **Mover dinero:** solo con `service/impl/Ledger.java`. La cuenta se lee con un método `lock…` de `AccountRepository`, nunca con `find…`; si son dos, en una sola consulta ordenada por id. La operación recibe `Idempotency-Key` y busca el movimiento anterior con la cuenta ya bloqueada.
- Inyección: preferí `@RequiredArgsConstructor` + `private final` (hay `@Autowired` en campos heredado; no lo copies).
- **Zona sensible:** `config/SecurityConfig.java`, `auth/**`, entidades (`model/entity/**`), `application.yaml`, `pom.xml`, `Dockerfile`: no los toques si la tarea no lo pide.
- Nunca devuelvas entidades JPA desde un controller: usá DTOs (las entidades arrastran `password`).
- Errores: lanzá las excepciones de `common/error`; `ApiExceptionHandler` arma la respuesta. El usuario sale de la sesión, nunca del cuerpo del pedido.
- Sin `JWT_SECRET` el back no arranca. Los tests unitarios usan su propia clave; nunca copies la de un entorno real.
