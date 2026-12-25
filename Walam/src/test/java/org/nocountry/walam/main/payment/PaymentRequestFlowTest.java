package org.nocountry.walam.main.payment;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.support.IntegrationTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/** Historia 8: cobrar y pagar con QR. */
class PaymentRequestFlowTest extends IntegrationTest {

    @Autowired
    private JdbcTemplate db;

    /** Cobra. */
    private TestUser ana;
    /** Paga. */
    private TestUser beto;

    @BeforeEach
    void createUsers() {
        ana = registerUser();
        completeProfile(ana, "Ana", "Paz");
        beto = registerUser();
        topUp(beto, 1000);
    }

    @Test
    void quienPagaVeAQuienYCuanto_antesDePagar() {
        String code = charge(250.5, " Feria ");

        JsonNode seen = find(code, beto).json();

        assertThat(code).matches("[0-9A-Z]{12}");
        assertThat(seen.get("amount").asDouble()).isEqualTo(250.5);
        assertThat(seen.get("note").asString()).isEqualTo("Feria");
        assertThat(seen.at("/to/name").asString()).isEqualTo("Ana Paz");
        assertThat(seen.at("/to").propertyNames()).containsExactlyInAnyOrder("name", "alias");
        assertThat(seen.get("status").asString()).isEqualTo("PENDING");
        assertThat(seen.get("mine").asBoolean()).isFalse();
        assertThat(find(code, ana).json().get("mine").asBoolean()).isTrue();
        assertThat(Duration.between(Instant.now(), Instant.parse(seen.get("expiresAt").asString()))).isBetween(Duration.ofMinutes(28), Duration.ofMinutes(30));
    }

    @Test
    void pagar_mueveElDineroYDejaElMismoComprobanteEnLasDosCuentas() {
        String code = charge(250, "Feria");

        Response paid = pay(code, beto);

        assertThat(paid.status()).as(paid.body()).isEqualTo(201);
        assertThat(balance(ana)).isEqualTo(250);
        assertThat(balance(beto)).isEqualTo(750);
        String receipt = paid.json().get("receipt").asString();
        assertMovement(receipt, beto, "QR_PAYMENT", "Ana Paz");
        assertMovement(receipt, ana, "QR_COLLECTION", me(beto.token()).get("alias").asString());
        assertThat(find(code, ana).json().get("status").asString()).isEqualTo("PAID");
    }

    @Test
    void unCobroYaPagado_noSeCobraDeNuevoYDicePorQue() {
        String code = charge(100, null);
        pay(code, beto);

        Response again = pay(code, beto);

        assertProblem(again, 409);
        assertThat(again.json().get("detail").asString()).contains("ya se pagó");
        assertThat(balance(beto)).isEqualTo(900);
    }

    @Test
    void repetirElMismoPago_devuelveElMismoComprobante() {
        String code = charge(100, null);
        String key = UUID.randomUUID().toString();
        Response first = pay(code, beto, key);

        Response again = pay(code, beto, key);

        assertThat(again.status()).isEqualTo(201);
        assertThat(again.body()).isEqualTo(first.body());
        assertThat(balance(beto)).isEqualTo(900);
        assertProblem(pay(charge(100, null), beto, key), 409);
    }

    @Test
    void unCobroVencido_noMueveDineroYDicePorQue() {
        String code = charge(100, null);
        db.update("update payment_request set expires_at = now() - interval '1 second' where code = ?", code);

        Response late = pay(code, beto);

        assertProblem(late, 409);
        assertThat(late.json().get("detail").asString()).contains("venció");
        assertThat(find(code, beto).json().get("status").asString()).isEqualTo("EXPIRED");
        assertThat(balance(beto)).isEqualTo(1000);
        assertThat(balance(ana)).isZero();
    }

    @Test
    void sinSaldo_elCobroSiguePendiente() {
        String code = charge(1000.01, null);

        assertProblem(pay(code, beto), 422);

        assertThat(balance(beto)).isEqualTo(1000);
        assertThat(find(code, beto).json().get("status").asString()).isEqualTo("PENDING");
    }

    @Test
    void dosPersonasALaVez_paganUnaSolaVez() throws Exception {
        TestUser caro = registerUser();
        topUp(caro, 1000);
        String code = charge(100, null);

        List<Integer> statuses = atOnce(20, i -> pay(code, i % 2 == 0 ? beto : caro));

        assertThat(statuses).containsOnly(201, 409).containsOnlyOnce(201);
        assertThat(balance(ana)).isEqualTo(100);
        assertThat(balance(beto) + balance(caro)).isEqualTo(1900);
    }

    @Test
    void elPropioCobro_noSePuedePagar() {
        String code = charge(100, null);
        topUp(ana, 100);

        assertProblem(pay(code, ana), 400);
        assertThat(balance(ana)).isEqualTo(100);
    }

    @Test
    void unCodigoQueNoExiste_da404() {
        assertProblem(find("AAAAAAAAAAAA", beto), 404);
        assertProblem(pay("AAAAAAAAAAAA", beto), 404);
    }

    @ParameterizedTest
    @ValueSource(doubles = {0, -1, 1.001})
    void unImporteInvalido_noCreaElCobro(double amount) {
        Response response = post("/api/v1/payment-requests", Map.of("amount", amount), ana.token());

        assertProblem(response, 400);
        assertThat(response.json().at("/errors/amount").asString()).isNotBlank();
    }

    private String charge(double amount, String note) {
        Response response = post("/api/v1/payment-requests",
                note == null ? Map.of("amount", amount) : Map.of("amount", amount, "note", note), ana.token());
        assertThat(response.status()).as(response.body()).isEqualTo(201);
        return response.json().get("code").asString();
    }

    private Response find(String code, TestUser user) {
        return get("/api/v1/payment-requests/" + code, user.token());
    }

    private Response pay(String code, TestUser user) {
        return pay(code, user, UUID.randomUUID().toString());
    }

    private Response pay(String code, TestUser user, String key) {
        return send("POST", "/api/v1/payment-requests/" + code + "/pay", null, user.token(), Map.of("Idempotency-Key", key));
    }

    private void assertMovement(String receipt, TestUser user, String type, String counterparty) {
        JsonNode movement = get("/api/v1/movements/" + receipt, user.token()).json();
        assertThat(movement.get("type").asString()).isEqualTo(type);
        assertThat(movement.get("counterparty").asString()).isEqualTo(counterparty);
        assertThat(movement.get("note").asString()).isEqualTo("Feria");
    }
}
