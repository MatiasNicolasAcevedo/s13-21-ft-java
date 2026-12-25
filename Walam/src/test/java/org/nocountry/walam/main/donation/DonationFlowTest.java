package org.nocountry.walam.main.donation;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.support.IntegrationTest;
import tools.jackson.databind.JsonNode;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Historia 5: donar a un proyecto y ver el impacto acumulado. */
class DonationFlowTest extends IntegrationTest {

    private TestUser ana;

    @BeforeEach
    void createUser() {
        ana = registerUser();
        topUp(ana, 10_000);
    }

    @Test
    void losProyectosTraenLoQueHaceFaltaParaMostrarSuImpacto() {
        JsonNode projects = get("/api/v1/projects", ana.token()).json();

        assertThat(projects.valueStream().map(p -> p.get("slug").asString()))
                .containsExactly("monte-nativo", "costa-limpia", "humedal-vivo", "escuela-solar");
        assertThat(projects.valueStream()).allSatisfy(p -> {
            assertThat(p.get("unitCost").asDouble()).isPositive();
            assertThat(p.get("description").asString()).isNotBlank();
        });
    }

    @Test
    void donar_bajaElSaldoYApareceEnElHistorialConElNombreDelProyecto() {
        Response receipt = donate("monte-nativo", 1500);

        assertThat(receipt.status()).as(receipt.body()).isEqualTo(201);
        assertThat(balance(ana)).isEqualTo(8500);
        JsonNode movement = get("/api/v1/movements?type=DONATION", ana.token()).json().at("/items/0");
        assertThat(movement.get("receipt")).isEqualTo(receipt.json().get("receipt"));
        assertThat(movement.get("counterparty").asString()).isEqualTo("Raíces del Monte");
        assertThat(movement.get("income").asBoolean()).isFalse();
    }

    @Test
    void elImpactoSumaPorProyecto_yCuentaSoloUnidadesCompletas() {
        donate("monte-nativo", 1000);
        donate("monte-nativo", 1999.99);
        donate("costa-limpia", 4000);

        JsonNode impact = impact(ana);

        assertThat(impact.get("total").asDouble()).isEqualTo(6999.99);
        assertProject(impact.at("/projects/0"), "costa-limpia", 4000, 1, 5, "kilos de residuos retirados");
        assertProject(impact.at("/projects/1"), "monte-nativo", 2999.99, 2, 1, "árbol nativo");
    }

    @Test
    void elImpactoEsSoloDeQuienDono() {
        donate("monte-nativo", 1500);

        JsonNode impact = impact(registerUser());

        assertThat(impact.get("total").asDouble()).isZero();
        assertThat(impact.get("projects").isEmpty()).isTrue();
    }

    @Test
    void repetirElPedido_donaUnaSolaVez() {
        Map<String, Object> body = Map.of("project", "monte-nativo", "amount", 1500);

        Response first = operate("donation", body, ana, "clave-repetida");

        assertThat(operate("donation", body, ana, "clave-repetida").body()).isEqualTo(first.body());
        assertThat(balance(ana)).isEqualTo(8500);
        assertProblem(operate("donation", Map.of("project", "costa-limpia", "amount", 1500), ana, "clave-repetida"), 409);
    }

    @Test
    void unaDonacionInvalida_noMueveDinero() {
        assertProblem(donate("no-existe", 100), 404);
        assertProblem(donate("monte-nativo", 10_001), 422);
        Map<String, Object> withoutProject = new HashMap<>(Map.of("amount", 100));
        assertThat(operate("donation", withoutProject, ana).json().at("/errors/project").asString()).isNotBlank();
        assertThat(donate("monte-nativo", 0).json().at("/errors/amount").asString()).isNotBlank();

        assertThat(balance(ana)).isEqualTo(10_000);
        assertThat(impact(ana).get("total").asDouble()).isZero();
    }

    private Response donate(String project, double amount) {
        return operate("donation", Map.of("project", project, "amount", amount), ana);
    }

    private JsonNode impact(TestUser user) {
        return get("/api/v1/impact", user.token()).json();
    }

    private static void assertProject(JsonNode project, String slug, double total, int donations, int units, String unit) {
        assertThat(project.get("slug").asString()).isEqualTo(slug);
        assertThat(project.get("total").asDouble()).isEqualTo(total);
        assertThat(project.get("donations").asInt()).isEqualTo(donations);
        assertThat(project.get("units").asInt()).isEqualTo(units);
        assertThat(project.get("unit").asString()).isEqualTo(unit);
    }
}
