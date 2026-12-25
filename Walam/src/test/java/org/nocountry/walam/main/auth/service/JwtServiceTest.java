package org.nocountry.walam.main.auth.service;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final long ONE_HOUR = 3_600_000;

    private final JwtService service = new JwtService(new JwtProperties(secret('a', 32), ONE_HOUR));

    @Test
    void token_delUsuario_esValidoSoloParaEl() {
        String token = service.getToken(user("ana"));

        assertThat(service.getUsernameFromToken(token)).isEqualTo("ana");
        assertThat(service.isTokenValid(token, user("ana"))).isTrue();
        assertThat(service.isTokenValid(token, user("beto"))).isFalse();
    }

    @Test
    void token_firmadoConOtraClave_seRechaza() {
        JwtService other = new JwtService(new JwtProperties(secret('b', 32), ONE_HOUR));
        String token = other.getToken(user("ana"));

        assertThatThrownBy(() -> service.isTokenValid(token, user("ana")))
                .isInstanceOf(SignatureException.class);
    }

    @Test
    void token_vencido_seRechaza() {
        String token = service.issueToken("ana", Instant.now().minusMillis(ONE_HOUR + 1_000));

        assertThatThrownBy(() -> service.isTokenValid(token, user("ana")))
                .isInstanceOf(ExpiredJwtException.class);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", " "})
    void sinToken_noEsValido(String token) {
        assertThat(service.getUsernameFromToken(token)).isNull();
        assertThat(service.isTokenValid(token, user("ana"))).isFalse();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "no es base64 !!", "Y29ydGE="})
    void claveInvalida_noArranca_yElMensajeNombraLaVariableSinMostrarla(String secret) {
        assertThatThrownBy(() -> new JwtProperties(secret, ONE_HOUR))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("JWT_SECRET")
                .hasMessageNotContaining("Y29ydGE=");
    }

    @Test
    void propiedades_noMuestranLaClave() {
        String secret = secret('a', 32);

        assertThat(new JwtProperties(secret, ONE_HOUR).toString()).doesNotContain(secret);
    }

    private static String secret(char c, int bytes) {
        return Base64.getEncoder().encodeToString(String.valueOf(c).repeat(bytes).getBytes(StandardCharsets.UTF_8));
    }

    private static UserDetails user(String username) {
        return User.withUsername(username).password("x").authorities("USER").build();
    }
}
