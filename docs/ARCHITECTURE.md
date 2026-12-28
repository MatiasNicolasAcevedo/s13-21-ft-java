# Arquitectura

## Componentes (incluidos los contenedores locales)
```mermaid
flowchart LR
  user([Navegador]) -->|HTTP 5173| client
  subgraph compose["docker compose (local)"]
    client["client<br/>React + Vite build<br/>nginx :8080"]
    server["server<br/>Spring Boot :8080"]
    db[("db<br/>PostgreSQL 17 :5432<br/>volumen walam-db")]
  end
  client -->|"/api y /auth"| server
  server -->|JDBC| db
```
En un servidor es igual, con Caddy adelante para HTTPS y sin publicar el back ni la base: [DEPLOY](DEPLOY.md). Con `dev.sh`, el front corre en Vite y llama al back en `VITE_API_URL`.

## Flujo de una request
```mermaid
sequenceDiagram
  participant F as Front (services/apiClient)
  participant J as JwtAuthenticationFilter
  participant S as SecurityFilterChain
  participant C as Controller
  participant Sv as Service
  participant R as Repository (JPA)
  participant D as PostgreSQL
  F->>J: Authorization: Bearer <jwt>
  J->>J: valida firma y expiración, carga User
  J->>S: SecurityContext con el usuario
  S->>C: público o con sesión; si no, 401
  C->>Sv: DTO validado (@Valid)
  Sv->>R: save / find
  R->>D: SQL (Hibernate)
  Sv-->>C: DTO o excepción
  C-->>F: JSON (DTO o problem+json)
```

## Autenticación
```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as Front
  participant A as AuthController /auth
  participant AS as AuthService
  U->>F: usuario + contraseña
  F->>A: POST /auth/login
  A->>AS: AuthenticationManager.authenticate (BCrypt)
  AS-->>F: {"token": JWT HS256, 3 h}
  F->>F: localStorage.token
  F->>A: siguientes requests con Bearer
```
Registro (`POST /auth/register`): crea `User` (rol USER, password BCrypt), alias aleatorio `palabra.palabra.eco`, `Account` con número de cuenta y CVU aleatorios, saldo 0, y devuelve un JWT.

## Modelo de datos
```mermaid
erDiagram
  USERS ||--|| ACCOUNT : "account_id"
  USERS ||--o| CARDS : "card_id"
  ACCOUNT ||--o{ MOVEMENT : "account_id"
  PROJECT |o--o{ MOVEMENT : "project"
  PAYMENT_REQUEST |o--o{ MOVEMENT : "payment_request"
  ACCOUNT ||--o{ PAYMENT_REQUEST : "account"
  USERS {
    int id PK
    string username UK
    string alias
    string email
    string password "BCrypt"
    string no_identidad UK
    string rol "USER/ADMIN"
  }
  ACCOUNT {
    int id PK
    string number_account UK
    string cvu UK
    numeric balance "19,2 · nunca negativo"
  }
  MOVEMENT {
    bigint id PK
    string type "TOP_UP/WITHDRAWAL/TRANSFER_OUT/TRANSFER_IN/DONATION/QR_…"
    numeric amount "19,2 · mayor que cero"
    string counterparty "nombre de la otra parte al operar"
    string note
    string receipt "único por cuenta"
    string idempotency_key "única por cuenta"
    timestamptz created_at
  }
  CARDS {
    int id PK
    string card_number UK "prefijo 9990, de ninguna marca"
    string cvv
    date expiration_date
    boolean active "false: pausada"
  }
  PROJECT {
    int id PK
    string slug UK
    string name "ficticio"
    numeric unit_cost "dinero por unidad de impacto, ilustrativo"
  }
  PAYMENT_REQUEST {
    bigint id PK
    string code UK "el del QR"
    numeric amount "19,2"
    timestamptz expires_at "30 minutos"
    timestamptz paid_at "vacío: sin pagar"
  }
```
El esquema lo define Flyway, en `Walam/src/main/resources/db/migration/`. Hibernate solo comprueba que las entidades coincidan.

## Cómo se mueve el dinero
Todo cambio de saldo pasa por `service/impl/Ledger.java`, en este orden:
1. La cuenta se bloquea (`select … for update`) hasta el final de la transacción. Una transferencia bloquea las dos en una sola consulta, ordenada por id: así dos cruzadas no se traban.
2. Con la cuenta bloqueada se busca la `Idempotency-Key`. Si ya se usó para la misma operación, se devuelve el comprobante original; si se usó con otros datos, 409.
3. Se cambia el saldo y se guarda el movimiento, todo junto. Una transferencia deja uno en cada cuenta, con el mismo comprobante.

Pagar un cobro con QR bloquea también la cuenta de quien cobra. Por eso dos pagos a la vez pasan de a uno, y el segundo ya lo encuentra pagado.

El front manda la misma clave al reintentar una operación que quedó sin respuesta (`src/services/wallet.js`).

## Endpoints
| Método y ruta | Sesión | Pantalla |
|---|---|---|
| `POST /auth/register` · `POST /auth/login` | no | Registro, Login |
| `GET /api/v1/me` (perfil, cuenta y tarjeta) · `PUT /api/v1/me` | sí | Inicio, CVU, Tarjeta, Datos |
| `POST /api/v1/movements/top-up` · `/withdrawal` · `/transfer` · `/donation` | sí | Cargar, Retirar, Transferir, Donar |
| `GET /api/v1/movements` (filtros `type`, `q`, `from`, `to`; páginas) · `/movements/{receipt}` | sí | Inicio, Actividad, Comprobante |
| `GET /api/v1/movements/summary?month=2026-12` | sí | Inicio, Actividad |
| `GET /api/v1/recipients?q=` (alias, CVU o cuenta exactos) | sí | Transferir |
| `GET /api/v1/projects` | sí | Donar |
| `GET /api/v1/impact` | sí | Donar |
| `POST /api/v1/card` (la pide o devuelve la que hay) · `PATCH /api/v1/card` (pausa) · `GET /api/v1/card/secrets` (número y CVV) | sí | Inicio, Tarjeta |
| `POST /api/v1/payment-requests` · `GET /payment-requests/{code}` · `POST /payment-requests/{code}/pay` | sí | Cobrar con QR, Pagar con QR |
| `GET /actuator/health` · `/v3/api-docs` · `/swagger-ui/index.html` | no | — |

Contrato completo: `http://localhost:8080/v3/api-docs`. El contrato al que apunta la etapa 2 está en la [spec](specs/wallet.md).

**Errores:** `application/problem+json` con `status` y un `detail` que se le puede mostrar al usuario; en datos inválidos, `errors` dice qué pasa en cada campo.

## Arquitectura objetivo
- Tests de integración contra PostgreSQL real con Testcontainers → [ADR 0001](adr/0001-testcontainers-over-h2.md).
- Migración de versiones en pasos chicos protegidos por tests → [ADR 0002](adr/0002-upgrade-path.md).
