package org.nocountry.walam.main.common.error;

/** Lo pedido no existe o no es de quien lo pide: 404. */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
