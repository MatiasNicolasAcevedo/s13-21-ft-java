package org.nocountry.walam.main.security;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Quién puede llamar a qué y qué se ve en cada respuesta. */
class ApiSecurityTest extends IntegrationTest {

    @ParameterizedTest
    @CsvSource({
            "GET,/api/v1/me", "PUT,/api/v1/me", "GET,/api/v1/movements",
            "GET,/api/v1/movements/EP0000000000", "GET,/api/v1/movements/summary", "GET,/api/v1/recipients?q=a",
            "POST,/api/v1/movements/top-up", "POST,/api/v1/movements/withdrawal", "POST,/api/v1/movements/transfer", "POST,/api/v1/movements/donation",
            "POST,/api/v1/card", "GET,/api/v1/card/secrets", "PATCH,/api/v1/card", "GET,/api/v1/projects", "GET,/api/v1/impact",
            "POST,/api/v1/payment-requests", "GET,/api/v1/payment-requests/ABC", "POST,/api/v1/payment-requests/ABC/pay",
            "GET,/api/v1/users-all", "GET,/api/v1/user/1", "GET,/api/v1/transactions",
            "GET,/actuator/env", "GET,/cualquier-cosa", "GET,/error"})
    void sinSesion_todoLoQueNoEsPublicoDa401(String method, String path) {
        Response response = send(method, path, null, null);

        assertThat(response.status()).isEqualTo(401);
        assertProblem(response, 401);
    }

    @Test
    void conUnTokenInvalido_da401_peroLoPublicoSigueAndando() {
        assertThat(get("/api/v1/me", "no.es.un-token").status()).isEqualTo(401);
        assertThat(get("/actuator/health", "no.es.un-token").status()).isEqualTo(200);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/v3/api-docs", "/swagger-ui/index.html", "/actuator/health"})
    void documentacionYHealth_sonPublicos(String path) {
        assertThat(get(path, null).status()).isEqualTo(200);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/v1/users-all", "/api/v1/user/1", "/api/v1/transactions"})
    void listadosDeTodosLosUsuarios_yaNoExisten(String path) {
        assertProblem(get(path, registerUser().token()), 404);
    }

    @ParameterizedTest
    @CsvSource({"GET,/api//v1/me,400", "GET,/api/v1/movements?page=abc,400", "GET,/error,404",
            "DELETE,/api/v1/me,405", "GET,/cualquier-cosa,404"})
    void conSesion_unPedidoMalArmadoDiceQuePasaEnEspaniol(String method, String path, int status) {
        Response response = send(method, path, null, registerUser().token());

        assertProblem(response, status);
        assertThat(response.json().get("detail").asString()).endsWith(".").matches(".*(pedido|dirección|operación).*");
        assertThat(response.json().get("instance").asString()).endsWith(path.substring(path.lastIndexOf('/')).replaceAll("\\?.*", ""));
    }

    /** Leer YAML es mucho más caro que leer JSON: sin sesión, alcanzaría para saturar el servidor. */
    @Test
    void soloSeAceptaJson() {
        String body = "username: ana\npassword: " + PASSWORD;

        assertProblem(send("POST", "/auth/login", body, null, Map.of("Content-Type", "application/yaml")), 415);
    }

    @Test
    void elPerfil_noIncluyeLaClave() {
        assertThat(get("/api/v1/me", registerUser().token()).body()).doesNotContainIgnoringCase("password").doesNotContain("$2a$");
    }

    @Test
    void unMovimiento_soloLoVeSuDuenio() {
        TestUser ana = registerUser();
        TestUser beto = registerUser();
        String path = "/api/v1/movements/" + topUp(ana, 10).json().get("receipt").asString();

        Response own = get(path, ana.token());

        assertThat(own.status()).isEqualTo(200);
        assertThat(own.json().get("amount").asDouble()).isEqualTo(10);
        assertThat(own.json().has("account")).isFalse();
        assertProblem(get(path, beto.token()), 404);
    }

    @Test
    void cors_soloAceptaLosOrigenesConfigurados() {
        assertThat(corsOrigin("http://localhost:5173")).contains("http://localhost:5173");
        assertThat(corsOrigin("https://otro.example")).isEmpty();
    }

    @Test
    void cors_detrasDeUnProxyConHttps_aceptaLaMismaDireccion() {
        assertThat(statusBehindHttps("https://ecopay.example")).isEqualTo(200);
        assertThat(statusBehindHttps("https://otro.example")).isEqualTo(403);
    }

    @Test
    void lasRespuestas_traenCabecerasDeSeguridad() {
        var headers = get("/actuator/health", null).raw().headers();

        assertThat(headers.firstValue("X-Content-Type-Options")).contains("nosniff");
        assertThat(headers.firstValue("X-Frame-Options")).contains("DENY");
    }

    private int statusBehindHttps(String origin) {
        return send("GET", "/actuator/health", null, null, Map.of(
                "Origin", origin,
                "X-Forwarded-Proto", "https",
                "X-Forwarded-Host", "ecopay.example")).raw().statusCode();
    }

    private java.util.Optional<String> corsOrigin(String origin) {
        return send("GET", "/actuator/health", null, null, Map.of("Origin", origin))
                .raw().headers().firstValue("Access-Control-Allow-Origin");
    }
}
