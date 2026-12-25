package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record TransferRequest(
        @NotBlank(message = "Ingresá un alias, CVU o número de cuenta.")
        @Size(max = 30, message = "Revisá el alias, CVU o número de cuenta.")
        @Pattern(regexp = "\\P{Cntrl}*", message = "Revisá el alias, CVU o número de cuenta.")
        String to,

        @Amount
        BigDecimal amount,

        @Size(max = 80, message = "Usá hasta 80 caracteres.")
        @Pattern(regexp = "\\P{Cntrl}*", message = "Usá solo letras, números y signos.")
        String note) {
}
