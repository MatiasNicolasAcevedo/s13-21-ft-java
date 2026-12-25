package org.nocountry.walam.main.common.error;

/** El pedido está bien escrito pero no tiene sentido: 400. */
public class InvalidRequestException extends RuntimeException {
    public InvalidRequestException(String message) {
        super(message);
    }
}
