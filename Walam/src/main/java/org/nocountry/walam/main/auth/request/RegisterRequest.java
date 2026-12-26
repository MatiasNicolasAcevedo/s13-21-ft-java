package org.nocountry.walam.main.auth.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotNull(message = "Elegí un nombre de usuario.")
        @Pattern(regexp = "[A-Za-z0-9._-]{3,20}",
                message = "Usá entre 3 y 20 letras, números, puntos o guiones, sin espacios.")
        String username,

        @NotNull(message = "Elegí una contraseña.")
        @Pattern(regexp = "(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{8,64}",
                message = "Usá entre 8 y 64 caracteres, con mayúscula, minúscula, número y símbolo.")
        @FitsBcrypt
        String password,

        @NotBlank(message = "Ingresá tu correo electrónico.")
        @Email(message = "Revisá el correo electrónico.")
        @Size(max = 75, message = "El correo puede tener hasta 75 caracteres.")
        String email) {
}
