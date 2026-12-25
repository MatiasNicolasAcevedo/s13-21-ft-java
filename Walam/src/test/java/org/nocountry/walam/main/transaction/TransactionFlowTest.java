package org.nocountry.walam.main.transaction;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Depósito, extracción y transferencia: qué responden, cómo queda el saldo y qué se registra. */
class TransactionFlowTest extends IntegrationTest {

    private TestUser ana;
    private TestUser beto;

    @BeforeEach
    void createUsers() {
        ana = registerUser();
        beto = registerUser();
    }

    @Test
    void deposito_sumaAlSaldoYQuedaRegistrado() {
        Response response = deposit(ana, 100.5);

        assertThat(response.status()).isEqualTo(200);
        assertThat(balance(ana)).isEqualTo(100.5);
        JsonNode movements = movements(ana);
        assertThat(movements).hasSize(1);
        assertThat(movements.get(0).get("type").asText()).isEqualTo("DEPOSIT");
        assertThat(movements.get(0).get("amount").asDouble()).isEqualTo(100.5);
    }

    @Test
    void extraccion_restaDelSaldoYQuedaRegistrada() {
        deposit(ana, 100);

        Response response = withdraw(ana, 30);

        assertThat(response.status()).isEqualTo(200);
        assertThat(balance(ana)).isEqualTo(70);
        assertThat(movements(ana)).extracting(m -> m.get("type").asText()).containsExactlyInAnyOrder("DEPOSIT", "WITHDRAW");
    }

    @Test
    void extraccion_deTodoElSaldo_loDejaEnCero() {
        deposit(ana, 100);

        assertThat(withdraw(ana, 100).status()).isEqualTo(200);

        assertThat(balance(ana)).isZero();
    }

    @Test
    void extraccion_mayorAlSaldo_seRechazaSinTocarNada() {
        deposit(ana, 100);

        Response response = withdraw(ana, 100.01);

        assertProblem(response, 422);
        assertThat(balance(ana)).isEqualTo(100);
        assertThat(movements(ana)).hasSize(1);
    }

    @Test
    void transferencia_mueveElDineroYQuedaRegistradaEnLasDosCuentas() {
        deposit(ana, 100);

        Response response = transfer(ana, beto.account(), 40);

        assertThat(response.status()).isEqualTo(200);
        assertThat(balance(ana)).isEqualTo(60);
        assertThat(balance(beto)).isEqualTo(40);
        assertThat(movements(ana)).extracting(m -> m.get("type").asText() + " " + m.get("amount").asDouble())
                .containsExactlyInAnyOrder("DEPOSIT 100.0", "WITHDRAW 40.0");
        assertThat(movements(beto)).hasSize(1);
        assertThat(movements(beto).get(0).get("type").asText()).isEqualTo("DEPOSIT");
    }

    @Test
    void transferencia_deTodoElSaldo_seAcepta() {
        deposit(ana, 100);

        assertThat(transfer(ana, beto.account(), 100).status()).isEqualTo(200);

        assertThat(balance(ana)).isZero();
        assertThat(balance(beto)).isEqualTo(100);
    }

    @Test
    void transferencia_sinSaldoSuficiente_seRechazaSinTocarNada() {
        deposit(ana, 10);

        assertProblem(transfer(ana, beto.account(), 10.01), 422);

        assertThat(balance(ana)).isEqualTo(10);
        assertThat(balance(beto)).isZero();
        assertThat(movements(beto)).isEmpty();
    }

    @Test
    void transferencia_aLaPropiaCuenta_seRechaza() {
        deposit(ana, 10);

        assertProblem(transfer(ana, ana.account(), 5), 400);

        assertThat(balance(ana)).isEqualTo(10);
    }

    @ParameterizedTest
    @ValueSource(strings = {"WL00000000x", "cualquiera", ""})
    void transferencia_aUnaCuentaMalEscrita_seRechaza(String account) {
        deposit(ana, 10);

        assertProblem(transfer(ana, account, 5), 400);

        assertThat(balance(ana)).isEqualTo(10);
    }

    @Test
    void transferencia_aUnaCuentaInexistente_seRechaza() {
        deposit(ana, 10);

        assertProblem(transfer(ana, "WL99999999", 5), 404);

        assertThat(balance(ana)).isEqualTo(10);
    }

    @ParameterizedTest
    @CsvSource({"deposit,0", "deposit,-5", "deposit,null", "withdraw,0", "withdraw,-5", "withdraw,null",
            "deposit,1e999", "deposit,10000000.01", "withdraw,1e999",
            "deposit,1.001", "withdraw,0.005"})
    void importeInvalido_seRechazaConElMotivo(String operation, String amount) {
        Response response = post("/api/v1/" + operation, "{\"amount\":" + amount + "}", ana.token());

        assertProblem(response, 400);
        assertThat(response.json().get("errors").fieldNames()).toIterable().containsExactly("amount");
        assertThat(balance(ana)).isZero();
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "-5", "null", "1e999", "1.001", "\"NaN\""})
    void transferencia_conImporteInvalido_seRechazaSinTocarNada(String amount) {
        deposit(ana, 10);
        deposit(beto, 10);

        Response response = post("/api/v1/transfer",
                "{\"destinyAccount\":\"" + beto.account() + "\",\"amount\":" + amount + "}", ana.token());

        assertThat(response.status()).isEqualTo(400);
        assertThat(balance(ana)).isEqualTo(10);
        assertThat(balance(beto)).isEqualTo(10);
    }

    @Test
    void importeQueNoEsUnNumero_seRechaza() {
        assertProblem(post("/api/v1/deposit", "{\"amount\":\"NaN\"}", ana.token()), 400);

        assertThat(balance(ana)).isZero();
    }

    @Test
    void losCentavos_seSumanSinErrorDeRedondeo() {
        deposit(ana, 0.10);
        deposit(ana, 0.20);

        assertThat(me(ana.token()).at("/account/balance").toString()).isEqualTo("0.3");
        assertThat(withdraw(ana, 0.30).status()).isEqualTo(200);
        assertThat(balance(ana)).isZero();
    }

    private Response deposit(TestUser user, double amount) {
        return post("/api/v1/deposit", Map.of("amount", amount), user.token());
    }

    private Response withdraw(TestUser user, double amount) {
        return post("/api/v1/withdraw", Map.of("amount", amount), user.token());
    }

    private Response transfer(TestUser from, String account, double amount) {
        return post("/api/v1/transfer", Map.of("destinyAccount", account, "amount", amount), from.token());
    }

    private double balance(TestUser user) {
        return me(user.token()).at("/account/balance").asDouble();
    }

    private JsonNode movements(TestUser user) {
        return me(user.token()).at("/account/transactions");
    }
}
