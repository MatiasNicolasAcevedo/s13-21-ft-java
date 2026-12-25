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
import java.util.Map;
import java.util.UUID;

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
        return get("/api/v1/users", token).json();
    }
}
