package org.nocountry.walam.main.card;

import org.junit.jupiter.api.RepeatedTest;
import org.nocountry.walam.main.support.IntegrationTest;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Guardar el perfil y pedir la tarjeta a la vez: los dos escriben en el mismo usuario y ninguno pisa al otro. */
class ConcurrentProfileTest extends IntegrationTest {

    @RepeatedTest(20)
    void quedanElPerfilYLaTarjeta() throws Exception {
        TestUser ana = registerUser();
        Map<String, Object> profile = profile();

        List<Integer> statuses = atOnce(6, i -> i % 3 == 0
                ? post("/api/v1/card", null, ana.token())
                : send("PUT", "/api/v1/me", profile, ana.token()));

        assertThat(statuses).containsOnly(200);
        JsonNode me = me(ana.token());
        assertThat(me.get("card").isNull()).as("se perdió la tarjeta").isFalse();
        assertThat(me.get("firstName").asString()).isEqualTo("Ana");
    }
}
