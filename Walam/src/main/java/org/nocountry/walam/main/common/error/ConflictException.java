package org.nocountry.walam.main.common.error;

/** El dato ya lo usa otro usuario: 409. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
