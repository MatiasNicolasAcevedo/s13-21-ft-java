package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PaymentRequestDTO;

import java.math.BigDecimal;

/** Cobros con QR. El código QR lleva a la app con el {@code code} del cobro. */
public interface PaymentRequestService {
    PaymentRequestDTO create(String username, BigDecimal amount, String note);
    PaymentRequestDTO get(String username, String code);
    MovementDTO pay(String username, String code, String key);
}
