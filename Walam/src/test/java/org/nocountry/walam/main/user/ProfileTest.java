package org.nocountry.walam.main.user;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

import static org.assertj.core.api.Assertions.assertThat;

/** Datos personales del usuario con sesión. */
class ProfileTest extends IntegrationTest {

    @Test
    void actualizar_guardaLosDatos() {
        TestUser ana = registerUser();
        Map<String, Object> profile = profile();

        assertThat(send("PUT", "/api/v1/user-update", profile, ana.token()).status()).isEqualTo(200);

        JsonNode me = me(ana.token());
        assertThat(me.get("firstName").asText()).isEqualTo("Ana");
        assertThat(me.get("noIdentidad").asText()).isEqualTo(profile.get("noIdentidad"));
        assertThat(me.get("country").asText()).isEqualTo("Argentina");
    }

    @Test
    void actualizar_dosVecesConElMismoDocumento_noChocaConsigoMismo() {
        TestUser ana = registerUser();
        Map<String, Object> profile = profile();
        send("PUT", "/api/v1/user-update", profile, ana.token());

        assertThat(send("PUT", "/api/v1/user-update", profile, ana.token()).status()).isEqualTo(200);
    }

    @Test
    void actualizar_conElDocumentoDeOtro_da409() {
        Map<String, Object> profile = profile();
        send("PUT", "/api/v1/user-update", profile, registerUser().token());

        assertProblem(send("PUT", "/api/v1/user-update", profile, registerUser().token()), 409);
    }

    @ParameterizedTest
    @CsvSource({"firstName, A", "lastName, ''", "noIdentidad, 12a", "phone, 12", "birthday, 2999-01-01"})
    void actualizar_conUnDatoInvalido_da400(String field, String value) {
        Map<String, Object> profile = profile();
        profile.put(field, value);

        Response response = send("PUT", "/api/v1/user-update", profile, registerUser().token());

        assertProblem(response, 400);
        assertThat(response.json().get("errors").fieldNames()).toIterable().containsExactly(field);
    }

    private static Map<String, Object> profile() {
        return new HashMap<>(Map.of(
                "firstName", "Ana", "lastName", "Gómez", "phone", "1155550123", "birthday", "1995-04-12",
                "country", "Argentina",
                "noIdentidad", String.valueOf(ThreadLocalRandom.current().nextLong(10_000_000_000L, 99_999_999_999L))));
    }
}
