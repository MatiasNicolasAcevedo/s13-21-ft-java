package org.nocountry.walam.main.controller;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class WithdrawOrDepositRequest {

    @NotNull(message = "Ingresá un importe.")
    @Positive(message = "El importe tiene que ser mayor que cero.")
    @DecimalMax(value = "10000000", message = "El importe máximo por operación es $ 10.000.000.")
    @Digits(integer = Integer.MAX_VALUE, fraction = 2, message = "El importe puede tener hasta dos decimales.")
    BigDecimal amount;


}