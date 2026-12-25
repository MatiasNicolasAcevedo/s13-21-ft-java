package org.nocountry.walam.main.common.error;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ProblemDetail;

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
    void restriccionDeLaBase_da409SinNombrarla() {
        ProblemDetail problem = handler.handle(new DataIntegrityViolationException("uk_users_username"));

        assertThat(problem.getStatus()).isEqualTo(409);
        assertThat(problem.getDetail()).doesNotContain("uk_users_username");
    }
}
