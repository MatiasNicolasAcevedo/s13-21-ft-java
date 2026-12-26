package org.nocountry.walam.main.auth;

import tools.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.auth.service.AuthService;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.HashMap;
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
        JsonNode me = me(response.json().get("token").asString());
        assertThat(me.get("username").asString()).isEqualTo(username);
        assertThat(me.get("alias").asString()).matches("[a-z]+\\.[a-z]+\\.eco");
        assertThat(me.at("/account/numberAccount").asString()).matches("WL\\d{8}");
        assertThat(me.at("/account/cvu").asString()).matches("\\d+");
        assertThat(me.at("/account/balance").asDouble()).isZero();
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
        assertThat(me(response.json().get("token").asString()).get("username").asString()).isEqualTo(user.username());
    }

    @Test
    void registro_conUsuarioRepetido_da409() {
        TestUser user = registerUser();

        assertProblem(post("/auth/register", credentials(user.username()), null), 409);
    }

    @Test
    void registro_vacio_da400_yNombraCadaCampo() {
        Response response = post("/auth/register", "{}", null);

        assertProblem(response, 400);
        assertThat(response.json().get("errors").propertyNames())
                .containsExactlyInAnyOrder("username", "email", "password");
    }

    @ParameterizedTest
    @CsvSource({
            "username, ab", "username, con espacio", "username, unnombredeusuariolargo",
            "email, no-es-un-mail", "password, Corta1!", "password, sinmayuscula1!", "password, SinNumero!", "password, SinSimbolo1"})
    void registro_conUnDatoInvalido_da400(String field, String value) {
        Map<String, Object> body = new HashMap<>(credentials(uniqueUsername()));
        body.put(field, value);

        Response response = post("/auth/register", body, null);

        assertProblem(response, 400);
        assertThat(response.json().get("errors").propertyNames()).containsExactly(field);
    }

    @Test
    void login_conClaveOUsuarioIncorrectos_respondeLoMismo() {
        TestUser user = registerUser();

        Response wrongPassword = post("/auth/login", Map.of("username", user.username(), "password", "Otra1234!"), null);
        Response unknownUser = post("/auth/login", Map.of("username", uniqueUsername(), "password", PASSWORD), null);

        assertProblem(wrongPassword, 401);
        assertThat(unknownUser.status()).isEqualTo(401);
        assertThat(unknownUser.body()).isEqualTo(wrongPassword.body());
    }

    /** BCrypt falla con más de 72 bytes: no puede dar 500 ni delatar qué usuarios existen. */
    @Test
    void login_conUnaClaveLarguisima_respondeComoCualquierOtraIncorrecta() {
        TestUser user = registerUser();
        String longPassword = "ñ".repeat(37);

        Response known = post("/auth/login", Map.of("username", user.username(), "password", longPassword), null);
        Response unknown = post("/auth/login", Map.of("username", uniqueUsername(), "password", longPassword), null);

        assertProblem(known, 401);
        assertThat(unknown.status()).isEqualTo(401);
        assertThat(unknown.body()).isEqualTo(known.body());
    }

    @Test
    void registro_conUnaClaveQuePasaElLimiteEnBytes_da400() {
        Map<String, Object> body = new HashMap<>(credentials(uniqueUsername()));
        body.put("password", "Aa1!" + "ñ".repeat(35));

        Response response = post("/auth/register", body, null);

        assertProblem(response, 400);
        assertThat(response.json().get("errors").propertyNames()).containsExactly("password");
    }

    @ParameterizedTest
    @ValueSource(strings = {"{", "{}", ""})
    void login_malFormado_da400(String body) {
        assertProblem(post("/auth/login", body, null), 400);
    }
}
