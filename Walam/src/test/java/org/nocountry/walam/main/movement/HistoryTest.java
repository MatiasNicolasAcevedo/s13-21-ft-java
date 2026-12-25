package org.nocountry.walam.main.movement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.nocountry.walam.main.support.IntegrationTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.JsonNode;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Historial con filtros y páginas, y resumen del mes. */
class HistoryTest extends IntegrationTest {

    @Autowired
    private JdbcTemplate db;

    private TestUser ana;

    /** Noviembre: carga de 1000 y retiro de 100. Diciembre: carga de 50 y transferencia de 30 a Beto Paz. */
    @BeforeEach
    void createHistory() {
        ana = registerUser();
        TestUser beto = registerUser();
        completeProfile(beto, "Beto", "Paz");
        at("2026-11-30T23:59:59-03:00", topUp(ana, 1000));
        at("2026-11-10T12:00:00-03:00", withdraw(ana, 100));
        at("2026-12-01T00:00:00-03:00", topUp(ana, 50));
        at("2026-12-24T21:30:00-03:00",
                operate("transfer", Map.of("to", beto.account(), "amount", 30, "note", "Cena 50%"), ana));
    }

    @Test
    void sinFiltros_vieneDelMasNuevoAlMasViejo() {
        assertThat(amounts("")).containsExactly(30.0, 50.0, 1000.0, 100.0);
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "type=TOP_UP                    | 50,1000",
            "type=TOP_UP,WITHDRAWAL         | 50,1000,100",
            "q=BETO                         | 30",
            "q=cena                         | 30",
            "q=50%25                        | 30",
            "q=%25                          | 30",
            "q=_                            | ''",
            "q=%00                          | 30,50,1000,100",
            "q=banco&type=WITHDRAWAL        | 100",
            "from=2026-12-01                | 30,50",
            "to=2026-11-30                  | 1000,100",
            "from=2026-12-24&to=2026-12-24  | 30",
            "from=2026-12-25&to=2026-12-01  | ''"})
    void losFiltrosSeCombinan(String query, String expected) {
        List<Double> amounts = expected.isEmpty() ? List.of()
                : Arrays.stream(expected.split(",")).map(Double::valueOf).toList();

        assertThat(amounts(query)).isEqualTo(amounts);
    }

    @Test
    void vieneEnPaginas() {
        JsonNode page = get("/api/v1/movements?size=3&page=1", ana.token()).json();

        assertThat(page.get("items")).hasSize(1);
        assertThat(page.get("page").asInt()).isEqualTo(1);
        assertThat(page.get("totalPages").asInt()).isEqualTo(2);
        assertThat(page.get("totalItems").asInt()).isEqualTo(4);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "?type=OTRO", "?from=ayer", "?to=%2B999999999-12-31", "?page=-1", "?page=2147483647", "?size=0", "?size=51",
            "/summary?month=2026-13", "/summary?month=%2B999999999-12"})
    void unFiltroInvalido_da400(String query) {
        assertProblem(get("/api/v1/movements" + query, ana.token()), 400);
    }

    @Test
    void elResumen_cuentaSoloEseMesYSeparaPorTipo() {
        JsonNode december = summary("2026-12");
        JsonNode november = summary("2026-11");

        assertThat(december.get("income").asDouble()).isEqualTo(50);
        assertThat(december.get("expense").asDouble()).isEqualTo(30);
        assertThat(november.get("income").asDouble()).isEqualTo(1000);
        assertThat(november.get("expense").asDouble()).isEqualTo(100);
        assertThat(december.get("byType").valueStream()
                .map(t -> t.get("type").asString() + " " + t.get("total").asDouble() + " " + t.get("count").asInt()))
                .containsExactly("TOP_UP 50.0 1", "TRANSFER_OUT 30.0 1");
    }

    @Test
    void elResumenDeUnMesSinMovimientos_esCero() {
        JsonNode empty = summary("2020-01");

        assertThat(empty.get("income").asDouble()).isZero();
        assertThat(empty.get("expense").asDouble()).isZero();
        assertThat(empty.get("byType")).isEmpty();
    }

    @Test
    void sinMes_resumeElActual() {
        topUp(ana, 7);

        JsonNode summary = get("/api/v1/movements/summary", ana.token()).json();

        assertThat(summary.get("month").asString()).matches("\\d{4}-\\d{2}");
        assertThat(summary.get("income").asDouble()).isGreaterThanOrEqualTo(7);
    }

    /** La fecha la pone el servidor: para probar los filtros se cambia en la base. */
    private void at(String date, Response created) {
        db.update("update movement set created_at = cast(? as timestamptz) where receipt = ?",
                date, created.json().get("receipt").asString());
    }

    private List<Double> amounts(String query) {
        return get("/api/v1/movements?" + query, ana.token()).json().get("items").valueStream()
                .map(m -> m.get("amount").asDouble()).toList();
    }

    private JsonNode summary(String month) {
        return get("/api/v1/movements/summary?month=" + month, ana.token()).json();
    }
}
