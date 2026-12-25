package org.nocountry.walam.main.auth;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.auth.service.AuthService;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.Map;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

/** Registro, login y acceso con token. */
class AuthFlowTest extends IntegrationTest {

    @Test
    void registro_creaUnaCuentaVaciaConSusIdentificadores() {
        String username = uniqueUsername();

        Response response = post("/auth/register", credentials(username), null);

        assertThat(response.status()).isEqualTo(200);
        JsonNode me = me(response.json().get("token").asText());
        assertThat(me.get("username").asText()).isEqualTo(username);
        assertThat(me.get("alias").asText()).matches("[a-z]+\\.[a-z]+\\.eco");
        assertThat(me.at("/account/numberAccount").asText()).matches("WL\\d{8}");
        assertThat(me.at("/account/cvu").asText()).matches("\\d+");
        assertThat(me.at("/account/balance").asDouble()).isZero();
        assertThat(me.at("/account/transactions")).isEmpty();
    }

    @Test
    void alias_nuncaSuperaElLargoDeLaColumna() {
        assertThat(Stream.generate(AuthService::generateAlias).limit(50_000)).allMatch(alias -> alias.length() <= 25);
    }

    @Test
    void login_conLaClaveCorrecta_daUnTokenQueSirve() {
        TestUser user = registerUser();

        Response response = post("/auth/login", Map.of("username", user.username(), "password", PASSWORD), null);

        assertThat(response.status()).isEqualTo(200);
        assertThat(me(response.json().get("token").asText()).get("username").asText()).isEqualTo(user.username());
    }

    // Comportamiento actual: /error está bloqueado y todo error sale como 403. Lo corrige T-002.

    @Test
    void registro_conUsuarioRepetido_noDaToken() {
        TestUser user = registerUser();

        Response response = post("/auth/register", credentials(user.username()), null);

        assertThat(response.status()).isEqualTo(403);
        assertThat(response.body()).isEmpty();
    }

    @Test
    void registro_vacio_noDaToken() {
        assertThat(post("/auth/register", "{}", null).status()).isEqualTo(403);
    }

    @Test
    void login_conClaveOUsuarioIncorrectos_respondeLoMismo() {
        TestUser user = registerUser();

        Response wrongPassword = post("/auth/login", Map.of("username", user.username(), "password", "Otra1234!"), null);
        Response unknownUser = post("/auth/login", Map.of("username", uniqueUsername(), "password", PASSWORD), null);

        assertThat(wrongPassword.status()).isEqualTo(403);
        assertThat(unknownUser.status()).isEqualTo(403);
        assertThat(unknownUser.body()).isEqualTo(wrongPassword.body());
    }

    @Test
    void sinToken_oConUnoInvalido_noHayDatosDelUsuario() {
        assertThat(get("/api/v1/users", null).status()).isEqualTo(403);
        assertThat(get("/api/v1/users", "no.es.un-token").status()).isEqualTo(403);
    }
}
