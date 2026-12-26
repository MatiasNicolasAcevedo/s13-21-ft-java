package org.nocountry.walam.main.card;

import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.support.IntegrationTest;
import tools.jackson.databind.JsonNode;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Historia 7: pedir la tarjeta, ver sus datos y pausarla. */
class CardFlowTest extends IntegrationTest {

    @Test
    void pedirlaDosVeces_devuelveLaMisma() {
        TestUser ana = registerUser();
        completeProfile(ana, "Ana", "Paz");

        JsonNode first = request(ana);
        String number = secrets(ana).get("number").asString();

        assertThat(request(ana)).isEqualTo(first);
        assertThat(secrets(ana).get("number").asString()).isEqualTo(number).matches("9990\\d{12}").endsWith(first.get("lastDigits").asString());
        assertThat(first.get("holder").asString()).isEqualTo("Ana Paz");
        assertThat(first.get("active").asBoolean()).isTrue();
        assertThat(first.get("expiration").asString()).matches("\\d{4}-\\d{2}");
    }

    @Test
    void variosPedidosALaVez_creanUnaSola() throws Exception {
        TestUser ana = registerUser();

        List<String> digits = Collections.synchronizedList(new ArrayList<>());
        atOnce(20, i -> {
            Response response = post("/api/v1/card", null, ana.token());
            digits.add(response.json().get("lastDigits").asString());
            return response;
        });

        assertThat(digits).hasSize(20).containsOnly(digits.getFirst());
    }

    @Test
    void sinDatosPersonales_elTitularEsSuAlias() {
        TestUser ana = registerUser();

        assertThat(request(ana).get("holder").asString()).isEqualTo(me(ana.token()).get("alias").asString());
    }

    @Test
    void elPerfilNuncaIncluyeElNumeroNiElCvv() {
        TestUser ana = registerUser();
        JsonNode summary = request(ana);

        JsonNode card = me(ana.token()).get("card");

        assertThat(card).isEqualTo(summary);
        assertThat(card.propertyNames()).containsExactlyInAnyOrder("lastDigits", "holder", "expiration", "active");
        assertThat(secrets(ana).get("cvv").asString()).matches("\\d{3}");
    }

    @Test
    void pausarYReactivar_seVeEnElPerfil() {
        TestUser ana = registerUser();
        request(ana);

        assertThat(setActive(ana, false).json().get("active").asBoolean()).isFalse();
        assertThat(me(ana.token()).at("/card/active").asBoolean()).isFalse();

        assertThat(setActive(ana, true).json().get("active").asBoolean()).isTrue();
        assertThat(me(ana.token()).at("/card/active").asBoolean()).isTrue();
    }

    @Test
    void sinTarjeta_noHayDatosNiNadaQuePausar() {
        TestUser ana = registerUser();

        assertThat(me(ana.token()).get("card").isNull()).isTrue();
        assertProblem(get("/api/v1/card/secrets", ana.token()), 404);
        assertProblem(setActive(ana, false), 404);
    }

    @Test
    void pausarSinDecirElEstado_da400() {
        TestUser ana = registerUser();
        request(ana);

        Response response = send("PATCH", "/api/v1/card", Map.of(), ana.token());

        assertProblem(response, 400);
        assertThat(response.json().at("/errors/active").asString()).isNotBlank();
    }

    private JsonNode request(TestUser user) {
        Response response = post("/api/v1/card", null, user.token());
        assertThat(response.status()).as(response.body()).isEqualTo(200);
        return response.json();
    }

    private JsonNode secrets(TestUser user) {
        return get("/api/v1/card/secrets", user.token()).json();
    }

    private Response setActive(TestUser user, boolean active) {
        return send("PATCH", "/api/v1/card", Map.of("active", active), user.token());
    }
}
