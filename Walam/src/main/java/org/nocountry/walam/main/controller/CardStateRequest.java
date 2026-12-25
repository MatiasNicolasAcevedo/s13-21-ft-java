package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotNull;

/** {@code active} en {@code false} pausa la tarjeta. */
public record CardStateRequest(@NotNull(message = "Decí si la tarjeta queda activa.") Boolean active) {
}
