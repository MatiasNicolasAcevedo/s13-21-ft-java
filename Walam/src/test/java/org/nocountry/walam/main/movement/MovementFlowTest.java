package org.nocountry.walam.main.movement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.support.IntegrationTest;
import tools.jackson.databind.JsonNode;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/** Cargar, retirar y transferir: qué responden, cómo queda el saldo y qué se registra. */
class MovementFlowTest extends IntegrationTest {

    private TestUser ana;
    private TestUser beto;

    @BeforeEach
    void createUsers() {
        ana = registerUser();
        beto = registerUser();
    }

    @Test
    void carga_sumaAlSaldoYDevuelveElComprobante() {
        Response response = topUp(ana, 100.5);

        assertThat(response.status()).isEqualTo(201);
        assertThat(balance(ana)).isEqualTo(100.5);
        JsonNode receipt = response.json();
        assertThat(receipt.get("receipt").asString()).matches("EP[0-9A-Z]{10}");
        assertThat(receipt.get("type").asString()).isEqualTo("TOP_UP");
        assertThat(receipt.get("income").asBoolean()).isTrue();
        assertThat(receipt.get("amount").asDouble()).isEqualTo(100.5);
        assertThat(receipt.get("counterparty").asString()).isEqualTo("Banco Demo");
        assertThat(get("/api/v1/movements/" + receipt.get("receipt").asString(), ana.token()).json()).isEqualTo(receipt);
    }

    @Test
    void retiro_restaDelSaldo() {
        topUp(ana, 100);

        Response response = withdraw(ana, 30);

        assertThat(response.status()).isEqualTo(201);
        assertThat(response.json().get("income").asBoolean()).isFalse();
        assertThat(balance(ana)).isEqualTo(70);
        assertThat(types(ana)).containsExactly("WITHDRAWAL", "TOP_UP");
    }

    @Test
    void retiro_deTodoElSaldo_loDejaEnCero() {
        topUp(ana, 100);

        assertThat(withdraw(ana, 100).status()).isEqualTo(201);

        assertThat(balance(ana)).isZero();
    }

    @Test
    void retiro_mayorAlSaldo_seRechazaSinTocarNada() {
        topUp(ana, 100);

        assertProblem(withdraw(ana, 100.01), 422);

        assertThat(balance(ana)).isEqualTo(100);
        assertThat(types(ana)).containsExactly("TOP_UP");
    }

    @Test
    void transferencia_quedaEnLasDosCuentasConElMismoComprobante() {
        completeProfile(ana, "Ana", "Gómez");
        topUp(ana, 100);

        Response response = operate("transfer",
                Map.of("to", beto.account(), "amount", 40, "note", "  Cena  "), ana);

        assertThat(response.status()).isEqualTo(201);
        assertThat(balance(ana)).isEqualTo(60);
        assertThat(balance(beto)).isEqualTo(40);
        JsonNode sent = response.json();
        JsonNode received = movements(beto).get(0);
        assertThat(sent.get("type").asString()).isEqualTo("TRANSFER_OUT");
        assertThat(sent.get("counterparty").asString()).as("sin perfil se muestra el alias").isEqualTo(alias(beto));
        assertThat(sent.get("note").asString()).isEqualTo("Cena");
        assertThat(received.get("type").asString()).isEqualTo("TRANSFER_IN");
        assertThat(received.get("counterparty").asString()).isEqualTo("Ana Gómez");
        assertThat(received.get("counterpartyAlias").asString()).isEqualTo(alias(ana));
        assertThat(received.get("note").asString()).isEqualTo("Cena");
        assertThat(received.get("receipt")).isEqualTo(sent.get("receipt"));
        assertThat(received.toString()).doesNotContain(ana.username());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/alias", "/account/cvu", "/account/numberAccount"})
    void transferencia_aceptaAliasCvuONumeroDeCuenta(String field) {
        topUp(ana, 100);
        String to = me(beto.token()).at(field).asString();

        assertThat(transfer(ana, " " + to.toUpperCase() + " ", 100).status()).isEqualTo(201);

        assertThat(balance(ana)).isZero();
        assertThat(balance(beto)).isEqualTo(100);
    }

    @Test
    void transferencia_sinSaldoSuficiente_seRechazaSinTocarNada() {
        topUp(ana, 10);

        assertProblem(transfer(ana, beto.account(), 10.01), 422);

        assertThat(balance(ana)).isEqualTo(10);
        assertThat(balance(beto)).isZero();
        assertThat(movements(beto)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"/alias", "/account/cvu", "/account/numberAccount"})
    void transferencia_aLaPropiaCuenta_seRechaza(String field) {
        topUp(ana, 10);

        assertProblem(transfer(ana, me(ana.token()).at(field).asString(), 5), 400);

        assertThat(balance(ana)).isEqualTo(10);
    }

    @ParameterizedTest
    @CsvSource({"WL99999999,404", "no.existe.eco,404", "'',400", "'   ',400"})
    void transferencia_aUnaCuentaQueNoExiste_seRechaza(String to, int status) {
        topUp(ana, 10);

        assertProblem(transfer(ana, to, 5), status);

        assertThat(balance(ana)).isEqualTo(10);
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "-5", "null", "1e999", "10000000.01", "1.001", "0.005"})
    void importeInvalido_seRechazaConElMotivoYSinTocarNada(String amount) {
        topUp(ana, 10);

        for (String body : new String[]{
                "top-up|{\"entity\":\"Banco\",\"amount\":%s}",
                "withdrawal|{\"entity\":\"Banco\",\"amount\":%s}",
                "transfer|{\"to\":\"" + beto.account() + "\",\"amount\":%s}"}) {
            String[] parts = body.split("\\|");
            Response response = operate(parts[0], parts[1].formatted(amount), ana);

            assertProblem(response, 400);
            assertThat(response.json().get("errors").propertyNames()).as(parts[0]).containsExactly("amount");
        }
        assertThat(balance(ana)).isEqualTo(10);
        assertThat(balance(beto)).isZero();
    }

    @Test
    void importeQueNoEsUnNumero_seRechaza() {
        assertProblem(operate("top-up", "{\"entity\":\"Banco\",\"amount\":\"NaN\"}", ana), 400);

        assertThat(balance(ana)).isZero();
    }

    @Test
    void textoConCaracteresDeControl_seRechaza() {
        assertProblem(operate("top-up", "{\"entity\":\"a\\u0000b\",\"amount\":1}", ana), 400);
        assertProblem(operate("transfer",
                "{\"to\":\"" + beto.account() + "\",\"amount\":1,\"note\":\"a\\u0000b\"}", ana), 400);
    }

    @Test
    void losCentavos_seSumanSinErrorDeRedondeo() {
        topUp(ana, 0.10);
        topUp(ana, 0.20);

        assertThat(balance(ana)).isEqualTo(0.3);
        assertThat(withdraw(ana, 0.30).status()).isEqualTo(201);
        assertThat(balance(ana)).isZero();
    }

    @Test
    void repetirConLaMismaClave_devuelveElMismoComprobanteAunqueYaNoAlcanceElSaldo() {
        topUp(ana, 100);
        String key = UUID.randomUUID().toString();
        Map<String, Object> body = Map.of("to", beto.account(), "amount", 100, "note", "Alquiler");
        Response first = operate("transfer", body, ana, key);

        completeProfile(beto, "Beto", "Paz");
        Response second = operate("transfer", body, ana, key);

        assertThat(second.status()).isEqualTo(201);
        assertThat(second.json()).isEqualTo(first.json());
        assertThat(balance(beto)).isEqualTo(100);
    }

    @Test
    void laMismaClaveConOtrosDatos_da409() {
        topUp(ana, 100);
        String key = UUID.randomUUID().toString();
        operate("transfer", Map.of("to", beto.account(), "amount", 10), ana, key);

        assertProblem(operate("transfer", Map.of("to", beto.account(), "amount", 11), ana, key), 409);
        assertProblem(operate("transfer", Map.of("to", registerUser().account(), "amount", 10), ana, key), 409);
        assertProblem(operate("transfer", Map.of("to", beto.account(), "amount", 10, "note", "x"), ana, key), 409);
        assertProblem(operate("withdrawal", Map.of("entity", "Banco Demo", "amount", 10), ana, key), 409);

        assertThat(balance(ana)).isEqualTo(90);
    }

    @Test
    void laClaveEsDeCadaCuenta() {
        String key = UUID.randomUUID().toString();
        Map<String, Object> body = Map.of("entity", "Banco Demo", "amount", 10);

        assertThat(operate("top-up", body, ana, key).status()).isEqualTo(201);
        assertThat(operate("top-up", body, beto, key).status()).isEqualTo(201);

        assertThat(balance(beto)).isEqualTo(10);
    }

    @Test
    void sinClaveOConUnaMuyCorta_da400() {
        Map<String, Object> body = Map.of("entity", "Banco Demo", "amount", 10);

        assertProblem(post("/api/v1/movements/top-up", body, ana.token()), 400);
        assertProblem(operate("top-up", body, ana, "corta"), 400);

        assertThat(balance(ana)).isZero();
    }

    @Test
    void destinatario_muestraSoloNombreYAlias() {
        completeProfile(beto, "Beto", "Paz");

        Response response = get("/api/v1/recipients?q=" + beto.account(), ana.token());

        assertThat(response.status()).isEqualTo(200);
        assertThat(response.json().propertyNames()).containsExactlyInAnyOrder("name", "alias");
        assertThat(response.json().get("name").asString()).isEqualTo("Beto Paz");
    }

    @Test
    void destinatario_noSeEncuentraConUnaParteDelAlias() {
        assertProblem(get("/api/v1/recipients?q=" + alias(beto).substring(0, 5), ana.token()), 404);
        assertProblem(get("/api/v1/recipients?q=%25", ana.token()), 404);
        assertProblem(get("/api/v1/recipients?q=" + beto.username(), ana.token()), 404);
    }

    private Iterable<String> types(TestUser user) {
        return movements(user).valueStream().map(m -> m.get("type").asString()).toList();
    }

    private JsonNode movements(TestUser user) {
        return get("/api/v1/movements", user.token()).json().get("items");
    }

    private String alias(TestUser user) {
        return me(user.token()).get("alias").asString();
    }
}
