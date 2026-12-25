package org.nocountry.walam.main.common.error;

/** El saldo no alcanza: 422. */
public class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException() {
        super("Tu saldo no alcanza para esta operación.");
    }
}
