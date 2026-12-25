package org.nocountry.walam.main.auth.service;

import io.jsonwebtoken.io.DecodingException;
import io.jsonwebtoken.io.Decoders;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;

import java.time.Duration;

/**
 * Configuración del JWT. Falla al arrancar si la clave falta o no sirve para HS256.
 *
 * @param secret       clave en Base64, de 32 bytes o más ({@code JWT_SECRET})
 * @param expirationMs duración del token en milisegundos ({@code JWT_EXPIRATION_MS})
 */
@ConfigurationProperties("jwt")
public record JwtProperties(String secret, long expirationMs) {

    private static final int MIN_KEY_BYTES = 32;
    private static final String HELP = " Generá una con: openssl rand -base64 32";

    public JwtProperties {
        if (!StringUtils.hasText(secret)) {
            throw new IllegalArgumentException("Falta la variable JWT_SECRET." + HELP);
        }
        if (decode(secret).length < MIN_KEY_BYTES) {
            throw new IllegalArgumentException("JWT_SECRET tiene que tener 32 bytes o más." + HELP);
        }
        if (expirationMs <= 0) {
            throw new IllegalArgumentException("JWT_EXPIRATION_MS tiene que ser mayor que cero.");
        }
    }

    byte[] keyBytes() {
        return decode(secret);
    }

    Duration expiration() {
        return Duration.ofMillis(expirationMs);
    }

    /** El record no debe mostrar la clave si alguien lo escribe en un log. */
    @Override
    public String toString() {
        return "JwtProperties[secret=***, expirationMs=" + expirationMs + "]";
    }

    private static byte[] decode(String secret) {
        try {
            return Decoders.BASE64.decode(secret);
        } catch (DecodingException e) {
            throw new IllegalArgumentException("JWT_SECRET no es Base64 válido." + HELP);
        }
    }
}
