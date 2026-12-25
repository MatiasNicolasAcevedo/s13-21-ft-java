package org.nocountry.walam.main.common.error;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.nocountry.walam.main.auth.service.JwtService;
import org.nocountry.walam.main.model.entity.User;
import org.nocountry.walam.main.model.repository.UserRepository;
import org.nocountry.walam.main.support.IntegrationTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.dao.DataAccessResourceFailureException;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

/** Con la base caída la API responde 500: nunca se confunde con una sesión vencida. */
class ServerFailureTest extends IntegrationTest {

    @MockitoBean
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void breakDatabase() {
        when(userRepository.findByUsername(anyString()))
                .thenThrow(new DataAccessResourceFailureException("connection refused"));
    }

    @Test
    void elLogin_da500() {
        Response response = post("/auth/login", Map.of("username", "ana", "password", PASSWORD), null);

        assertProblem(response, 500);
        assertThat(response.body()).doesNotContain("connection refused");
    }

    @Test
    void unPedidoConUnTokenValido_da500() {
        String token = jwtService.getToken(User.builder().username("ana").build());

        Response response = get("/api/v1/users", token);

        assertProblem(response, 500);
        assertThat(response.json().get("instance").asString()).isEqualTo("/api/v1/users");
    }
}
