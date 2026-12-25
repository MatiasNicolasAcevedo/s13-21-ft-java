package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TransactionRequest {

    @NotNull(message = "Ingresá la cuenta de destino.")
    @Pattern(regexp = "^WL\\d{8}$", message = "El número de cuenta empieza con WL y sigue con 8 dígitos.")
    String destinyAccount;

    @NotNull(message = "Ingresá un importe.")
    @Positive(message = "El importe tiene que ser mayor que cero.")
    @DecimalMax(value = "10000000", message = "El importe máximo por operación es $ 10.000.000.")
    Double amount;


}
