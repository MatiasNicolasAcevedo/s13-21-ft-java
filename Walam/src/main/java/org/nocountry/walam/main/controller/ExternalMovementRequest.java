package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Carga o retiro. {@code entity} es el banco o la billetera simulada del otro lado. */
public record ExternalMovementRequest(
        @Amount
        BigDecimal amount,

        @NotBlank(message = "Elegí una entidad.")
        @Size(max = 60, message = "Usá hasta 60 caracteres.")
        @Pattern(regexp = "\\P{Cntrl}*", message = "Usá solo letras, números y signos.")
        String entity) {
}
