package org.nocountry.walam.main.common.error;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ProblemDetail;

import java.sql.SQLException;

import static org.assertj.core.api.Assertions.assertThat;

class ApiExceptionHandlerTest {

    private final ApiExceptionHandler handler = new ApiExceptionHandler();

    @Test
    void errorNoPrevisto_da500SinDetallesInternos() {
        ProblemDetail problem = handler.handle(new IllegalStateException("clave interna"));

        assertThat(problem.getStatus()).isEqualTo(500);
        assertThat(problem.getDetail()).doesNotContain("clave interna");
    }

    @Test
    void datoRepetidoEnLaBase_da409SinNombrarla() {
        ProblemDetail problem = handler.handle(new DataIntegrityViolationException(
                "uk_users_username", new SQLException("uk_users_username", "23505")));

        assertThat(problem.getStatus()).isEqualTo(409);
        assertThat(problem.getDetail()).doesNotContain("uk_users_username");
    }

    @Test
    void otraRestriccionDeLaBase_da400() {
        ProblemDetail problem = handler.handle(new DataIntegrityViolationException(
                "valor inválido", new SQLException("invalid byte sequence", "22021")));

        assertThat(problem.getStatus()).isEqualTo(400);
        assertThat(problem.getDetail()).doesNotContain("inválido", "byte");
    }
}
