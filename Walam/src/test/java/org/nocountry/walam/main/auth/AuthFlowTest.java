package org.nocountry.walam.main.auth;

import com.fasterxml.jackson.databind.JsonNode;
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

    @Test
    void registro_conUsuarioRepetido_da409() {
        TestUser user = registerUser();

        assertProblem(post("/auth/register", credentials(user.username()), null), 409);
    }

    @Test
    void registro_vacio_da400_yNombraCadaCampo() {
        Response response = post("/auth/register", "{}", null);

        assertProblem(response, 400);
        assertThat(response.json().get("errors").fieldNames()).toIterable()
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
        assertThat(response.json().get("errors").fieldNames()).toIterable().containsExactly(field);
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

    @ParameterizedTest
    @ValueSource(strings = {"{", "{}", ""})
    void login_malFormado_da400(String body) {
        assertProblem(post("/auth/login", body, null), 400);
    }
}
