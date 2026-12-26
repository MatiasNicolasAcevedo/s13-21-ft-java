package org.nocountry.walam.main.support;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Base de los tests de integración: la aplicación completa, por HTTP, contra un PostgreSQL descartable.
 * El contenedor se comparte entre todas las clases. Cada test crea sus propios usuarios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public abstract class IntegrationTest {

    public static final String PASSWORD = "Demo1234!";

    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    static {
        POSTGRES.start();
    }

    private static final HttpClient HTTP = HttpClient.newHttpClient();

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper json;

    /** Respuesta HTTP: código y cuerpo, como texto o como JSON. */
    public record Response(int status, String body, HttpResponse<String> raw, ObjectMapper mapper) {
        public JsonNode json() {
            try {
                return mapper.readTree(body);
            } catch (JacksonException e) {
                throw new AssertionError("La respuesta no es JSON: " + body, e);
            }
        }
    }

    /** Usuario recién registrado, con su sesión y su número de cuenta. */
    public record TestUser(String username, String token, String account) {
    }

    protected Response get(String path, String token) {
        return send("GET", path, null, token);
    }

    protected Response post(String path, Object body, String token) {
        return send("POST", path, body, token);
    }

    /** @param body un {@code String} se manda tal cual; cualquier otro objeto, como JSON */
    protected Response send(String method, String path, Object body, String token) {
        return send(method, path, body, token, Map.of());
    }

    protected Response send(String method, String path, Object body, String token, Map<String, String> headers) {
        try {
            String payload = body == null || body instanceof String ? (String) body : json.writeValueAsString(body);
            HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                    .header("Content-Type", "application/json")
                    .method(method, payload == null
                            ? HttpRequest.BodyPublishers.noBody()
                            : HttpRequest.BodyPublishers.ofString(payload));
            headers.forEach(request::setHeader);
            if (token != null) {
                request.header("Authorization", "Bearer " + token);
            }
            HttpResponse<String> response = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
            return new Response(response.statusCode(), response.body(), response, json);
        } catch (IOException e) {
            throw new AssertionError(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AssertionError(e);
        }
    }

    /** La respuesta es un error con el formato común (RFC 9457) y no filtra detalles internos. */
    protected static void assertProblem(Response response, int status) {
        assertThat(response.status()).as(response.body()).isEqualTo(status);
        assertThat(response.raw().headers().firstValue("Content-Type")).contains("application/problem+json");
        assertThat(response.json().get("status").asInt()).isEqualTo(status);
        assertThat(response.json().get("detail").asString()).isNotBlank();
        assertThat(response.body()).doesNotContain("Exception", "org.", "SQL");
    }

    protected static String uniqueUsername() {
        return "u" + UUID.randomUUID().toString().substring(0, 12);
    }

    protected static Map<String, Object> credentials(String username) {
        return Map.of("username", username, "password", PASSWORD, "email", username + "@example.com");
    }

    protected TestUser registerUser() {
        String username = uniqueUsername();
        String token = post("/auth/register", credentials(username), null).json().get("token").asString();
        return new TestUser(username, token, me(token).at("/account/numberAccount").asString());
    }

    protected JsonNode me(String token) {
        return get("/api/v1/me", token).json();
    }

    protected double balance(TestUser user) {
        return me(user.token()).at("/account/balance").asDouble();
    }

    /** Operación que mueve dinero, con una clave nueva. */
    protected Response operate(String operation, Object body, TestUser user) {
        return operate(operation, body, user, UUID.randomUUID().toString());
    }

    protected Response operate(String operation, Object body, TestUser user, String key) {
        return send("POST", "/api/v1/movements/" + operation, body, user.token(), Map.of("Idempotency-Key", key));
    }

    protected Response topUp(TestUser user, double amount) {
        return operate("top-up", Map.of("amount", amount, "entity", "Banco Demo"), user);
    }

    protected Response withdraw(TestUser user, double amount) {
        return operate("withdrawal", Map.of("amount", amount, "entity", "Banco Demo"), user);
    }

    protected Response transfer(TestUser from, String to, double amount) {
        return operate("transfer", Map.of("to", to, "amount", amount), from);
    }

    /** Datos personales válidos, con un documento que no usa nadie más. */
    protected static Map<String, Object> profile() {
        return new HashMap<>(Map.of(
                "firstName", "Ana", "lastName", "Gómez", "phone", "1155550123", "birthday", "1995-04-12",
                "country", "Argentina",
                "noIdentidad", String.valueOf(ThreadLocalRandom.current().nextLong(10_000_000_000L, 99_999_999_999L))));
    }

    protected void completeProfile(TestUser user, String firstName, String lastName) {
        Map<String, Object> profile = profile();
        profile.put("firstName", firstName);
        profile.put("lastName", lastName);
        assertThat(send("PUT", "/api/v1/me", profile, user.token()).status()).isEqualTo(200);
    }

    protected interface Operation {
        Response run(int index);
    }

    /** Manda {@code times} pedidos desde varios hilos y devuelve el código de cada respuesta. */
    protected static List<Integer> atOnce(int times, Operation operation) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(10);
        try {
            List<Callable<Integer>> calls = IntStream.range(0, times)
                    .<Callable<Integer>>mapToObj(i -> () -> operation.run(i).status())
                    .toList();
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> result : pool.invokeAll(calls)) {
                statuses.add(result.get());
            }
            return statuses;
        } finally {
            pool.shutdown();
        }
    }
}
