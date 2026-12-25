package org.nocountry.walam.main.controller;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

/** Importe de una operación. */
@NotNull(message = "Ingresá un importe.")
@Positive(message = "El importe tiene que ser mayor que cero.")
@DecimalMax(value = "10000000", message = "El importe máximo por operación es $ 10.000.000.")
@Digits(integer = Integer.MAX_VALUE, fraction = 2, message = "El importe puede tener hasta dos decimales.")
@Constraint(validatedBy = {})
@Target({FIELD, PARAMETER})
@Retention(RUNTIME)
public @interface Amount {
    String message() default "";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
