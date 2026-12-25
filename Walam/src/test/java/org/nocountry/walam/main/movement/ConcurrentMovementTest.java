package org.nocountry.walam.main.movement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.support.IntegrationTest;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

/** Varios pedidos a la vez sobre las mismas cuentas: no se pierde ni se crea dinero. */
class ConcurrentMovementTest extends IntegrationTest {

    private static final int THREADS = 10;

    private TestUser ana;
    private TestUser beto;

    @BeforeEach
    void createUsers() {
        ana = registerUser();
        beto = registerUser();
    }

    @Test
    void depositos_seSumanTodos() throws Exception {
        List<Integer> statuses = atOnce(40, i -> topUp(ana, 1));

        assertThat(statuses).containsOnly(201);
        assertThat(balance(ana)).isEqualTo(40);
    }

    @Test
    void extracciones_soloPasaLaQueTieneSaldo() throws Exception {
        topUp(ana, 100);

        List<Integer> statuses = atOnce(20, i -> withdraw(ana, 100));

        assertOnlyOneAccepted(statuses);
        assertThat(balance(ana)).isZero();
    }

    @Test
    void transferencias_soloPasaLaQueTieneSaldo() throws Exception {
        topUp(ana, 100);

        List<Integer> statuses = atOnce(20, i -> transfer(ana, beto.account(), 100));

        assertOnlyOneAccepted(statuses);
        assertThat(balance(ana)).isZero();
        assertThat(balance(beto)).isEqualTo(100);
    }

    /** Si cada una bloqueara primero su propia cuenta, se esperarían entre sí y la base cancelaría alguna. */
    @Test
    void transferenciasCruzadas_noSeTrabanYConservanElTotal() throws Exception {
        topUp(ana, 100);
        topUp(beto, 100);

        List<Integer> statuses = atOnce(40, i -> i % 2 == 0 ? transfer(ana, beto.account(), 3) : transfer(beto, ana.account(), 2));

        assertThat(statuses).containsOnly(201);
        assertThat(balance(ana)).isEqualTo(80);
        assertThat(balance(beto)).isEqualTo(120);
    }

    @Test
    void elMismoPedidoRepetido_mueveElDineroUnaSolaVez() throws Exception {
        String key = UUID.randomUUID().toString();
        Map<String, Object> body = Map.of("amount", 10, "entity", "Banco Demo");

        List<Integer> statuses = atOnce(20, i -> operate("top-up", body, ana, key));

        assertThat(statuses).containsOnly(201);
        assertThat(balance(ana)).isEqualTo(10);
    }

    private interface Operation {
        Response run(int index);
    }

    /** Manda {@code times} pedidos desde varios hilos y devuelve el código de cada respuesta. */
    private static List<Integer> atOnce(int times, Operation operation) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(THREADS);
        try {
            List<Callable<Integer>> calls = IntStream.range(0, times)
                    .<Callable<Integer>>mapToObj(i -> () -> operation.run(i).status())
                    .toList();
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> result : pool.invokeAll(calls)) {
                statuses.add(result.get());
            }
            return statuses;
        } finally {
            pool.shutdown();
        }
    }

    private static void assertOnlyOneAccepted(List<Integer> statuses) {
        assertThat(statuses).containsOnly(201, 422);
        assertThat(statuses).containsOnlyOnce(201);
    }
}
