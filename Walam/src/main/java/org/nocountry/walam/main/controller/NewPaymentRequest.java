package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Cobro a crear. */
public record NewPaymentRequest(
        @Amount
        BigDecimal amount,

        @Size(max = 80, message = "Usá hasta 80 caracteres.")
        @Pattern(regexp = "\\P{Cntrl}*", message = "Usá solo letras, números y signos.")
        String note) {
}
