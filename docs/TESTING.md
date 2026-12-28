# Estrategia de testing

Medido el 2026-12-28: back **197 tests**, **98 %** de líneas; punto de partida (2026-10-10): 1 test y 11 %. Front: **171 tests**, **99 %** de líneas. Punta a punta: **29 pruebas** entre celular y escritorio, y 8 más para la demo online.

## 1. Pirámide y herramientas
| Capa | Herramientas | Para qué |
|---|---|---|
| Back · unitarios | JUnit 5 (Jupiter), AssertJ, Mockito con mesura | reglas de servicios/dominio (saldo, transferencias, generación de cuenta/CVU) |
| Back · controllers | `@WebMvcTest` + `spring-security-test` | validación, códigos HTTP, formato de error, quién puede llamar qué |
| Back · repositorios | `@DataJpaTest` + Testcontainers | solo queries propias (`findByNumberAccount`, `existsByCvu`, …) |
| Back · integración | `@SpringBootTest` + **Testcontainers PostgreSQL** | flujos completos contra la misma DB que producción (sin H2: [ADR 0001](adr/0001-testcontainers-over-h2.md)) |
| Back · cobertura | **JaCoCo** con umbral en `verify` | trinquete (§5) |
| Front · componentes | **Vitest** + **React Testing Library** (+ `user-event`) | comportamiento visible; consultas por rol/label |
| Front · API | **MSW** | mocks de red basados en el contrato OpenAPI del back |
| Front · cobertura | v8 (Vitest) | trinquete |
| E2E | **Playwright** + axe (375 y 1280 px, trazas y capturas en fallos) | los ocho recorridos de la [spec](specs/wallet.md) y la accesibilidad de cada pantalla |

Hecho: back ([T-006](tasks/T-006-backend-test-infra.md)) y front ([T-021](tasks/T-021-front-toolchain.md)) y punta a punta ([T-030](tasks/T-030-e2e-and-accessibility.md)).

## 2. Qué testear y qué no
- **Sí:** reglas de negocio, validaciones, permisos (con y sin token, dueño vs. otro usuario), contratos de API (status + cuerpo), estados de UI (cargando/error/vacío), bugs corregidos.
- **No:** getters/setters, código generado (Lombok), el framework en sí, estilos.

## 3. Convenciones
- Back: `Walam/src/test/java/` espejando el paquete; `<Clase>Test` (unitario) y `<Clase>IT` o `<Flujo>IntegrationTest` (integración). Nombres `metodo_condicion_resultado` o `@DisplayName` en español.
- Front: los recorridos van en `src/test/` y abren la app completa en una ruta con `renderApp(ruta)`; la API la simula MSW (`src/test/server.js`). La lógica suelta se testea al lado (`src/services/apiClient.test.js`). Se busca por rol o etiqueta, como lo ve el usuario.
- **Arrange / Act / Assert** separados por una línea en blanco. Datos con builders (`User.builder()`, `Account.builder()` ya existen por Lombok).
- **Archivo de referencia por tipo** (copiá su estilo): unitario `auth/service/JwtServiceTest.java` · integración `movement/MovementFlowTest.java`, sobre la base común `support/IntegrationTest.java`. front `src/test/money.test.jsx` y `src/services/apiClient.test.js`. punta a punta `e2e/tests/money.spec.js`: cada prueba crea sus cuentas con `createUser` (`e2e/support.js`), así no dependen del orden ni de los datos de demo. Para corregir un importe ya escrito, `retypeAmount`.
- **Un solo test:** back `cd Walam && ./mvnw -B test -Dtest=Clase#metodo` (con Docker corriendo) · front `cd Walam_Front && npx vitest run src/test/money.test.jsx` · punta a punta `./scripts/e2e.sh tests/money.spec.js --project=celular`.
- **Demo online:** `cd Walam_Front && npm run build:demo`, y después `cd e2e && npm run test:demo`. Sirve el build como GitHub Pages y falla si algún pedido sale del sitio.

## 4. Reglas para todas las tareas
1. Los tests van **en el mismo PR** que el cambio.
2. **Bugfix = primero un test que falla** y que pasa con el fix.
3. **Caracterización antes de refactorizar o migrar** (fijar el comportamiento actual, aunque sea raro, y anotarlo).
4. **Prohibido** borrar, deshabilitar (`@Disabled`, `.skip`), debilitar asserts o bajar umbrales.
5. Tests deterministas: sin depender del orden, la hora (`Clock` inyectable), la red ni datos compartidos entre tests.

## 5. Cobertura como trinquete
Medir la base, fijar el umbral en ese valor **redondeado hacia abajo** y **no bajarlo nunca**; cada auditoría lo sube. Umbral del back: **95 % de líneas** (T-024), en `Walam/pom.xml`; el código que genera Lombok no se cuenta. Umbral del front: **97 % de líneas** (T-021), en `Walam_Front/vite.config.js`. Los dos los controla `verify.sh`. Meta orientativa: ≥ 70–80 % en servicios/dominio y lógica de front.

## 6. Opcional
Mutation testing puntual en auditorías: PIT (`org.pitest:pitest-maven`) en `service/impl` y Stryker en el front.
