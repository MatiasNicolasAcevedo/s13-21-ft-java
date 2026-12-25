# Arquitectura

## Componentes (incluidos los contenedores locales)
```mermaid
flowchart LR
  user([Navegador]) -->|HTTP 5173| client
  subgraph compose["docker compose (local)"]
    client["client<br/>React + Vite build<br/>nginx :80"]
    server["server<br/>Spring Boot :8080"]
    db[("db<br/>PostgreSQL 17 :5432<br/>volumen walam-db")]
  end
  client -.->|"hoy: API de producción (Render)<br/>objetivo: VITE_API_URL (T-021)"| server
  server -->|JDBC| db
  client -->|Analytics / login Google| firebase[(Firebase)]
  subgraph prod["producción (⚠️ no verificada)"]
    vercel[Vercel: front] --> render[Render: back Docker] --> pg[(PostgreSQL)]
  end
```

## Flujo de una request
```mermaid
sequenceDiagram
  participant F as Front (axios)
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
  ACCOUNT ||--o{ TRANSACTION : "account_id"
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
    double balance "Double → BigDecimal (backlog)"
  }
  TRANSACTION {
    int id PK
    double amount
    datetime date
    string type "DEPOSIT/WITHDRAW"
    string origin_account
    string destiny_account
  }
  CARDS {
    int id PK
    string card_number
    int cvv
    date expiration_date
  }
```
También existen `account_card` y `user_support_ticket` sin uso desde la API. Esquema generado por Hibernate (`ddl-auto: create`), sin migraciones (T-011).

## Endpoints
| Método y ruta | Sesión | Pantalla |
|---|---|---|
| `POST /auth/register` · `POST /auth/login` | no | Registro, Login |
| `GET /api/v1/users` (perfil, cuenta, movimientos y tarjeta) | sí | Inicio, CVU, Tarjeta, Historial, Datos |
| `PUT /api/v1/user-update` | sí | Datos del usuario |
| `POST /api/v1/deposit` · `/withdraw` · `/transfer` | sí | Cajero, Donaciones, Transferir |
| `GET /api/v1/transaction/{id}` (solo del dueño) | sí | Detalle del movimiento |
| `POST /api/v1/card/create` | sí | Inicio |
| `GET /actuator/health` · `/v3/api-docs` · `/swagger-ui/index.html` | no | — |

Contrato completo: `http://localhost:8080/v3/api-docs`. El contrato al que apunta la etapa 2 está en la [spec](specs/wallet.md).

**Errores:** `application/problem+json` con `status` y un `detail` que se le puede mostrar al usuario; en datos inválidos, `errors` dice qué pasa en cada campo.

## Arquitectura objetivo
- Tests de integración contra PostgreSQL real con Testcontainers → [ADR 0001](adr/0001-testcontainers-over-h2.md).
- Migración de versiones en pasos chicos protegidos por tests → [ADR 0002](adr/0002-upgrade-path.md).
- Esquema versionado con Flyway → T-011.
- Front con un único cliente HTTP configurado por `VITE_API_URL` → T-021.
