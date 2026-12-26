package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record DonationRequest(
        @Amount
        BigDecimal amount,

        @NotNull(message = "Elegí un proyecto.")
        @Pattern(regexp = "[a-z-]{1,40}", message = "Elegí un proyecto.")
        String project) {
}
