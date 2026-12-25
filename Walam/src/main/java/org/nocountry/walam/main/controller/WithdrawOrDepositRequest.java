package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class WithdrawOrDepositRequest {

    @NotNull(message = "Ingresá un importe.")
    @Positive(message = "El importe tiene que ser mayor que cero.")
    Double amount;


}