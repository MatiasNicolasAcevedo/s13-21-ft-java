package org.nocountry.walam.main.utils;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

class UtilsAccountTest {

    /** Son muchos para que siempre haya alguno que se completa con ceros. */
    @Test
    void numeroDeCuenta_siempreTieneOchoDigitos() {
        assertThat(Stream.generate(UtilsAccount::generateAccountNumber).limit(5_000))
                .allMatch(number -> number.matches("WL\\d{8}"));
    }

    @Test
    void cvu_tieneVeintidosDigitosYNoSeRepite() {
        List<String> generated = Stream.generate(UtilsAccount::generateCvu).limit(5_000).toList();

        assertThat(generated).allMatch(cvu -> cvu.matches("\\d{22}")).doesNotHaveDuplicates();
    }
}
