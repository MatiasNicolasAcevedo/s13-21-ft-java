package org.nocountry.walam.main.auth.request;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Ingresá tu usuario.") String username,
        @NotBlank(message = "Ingresá tu contraseña.") String password) {
}
