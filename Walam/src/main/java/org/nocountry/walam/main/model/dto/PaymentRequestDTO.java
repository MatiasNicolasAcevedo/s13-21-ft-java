package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.PaymentRequest;
import org.nocountry.walam.main.model.entity.User;

import java.math.BigDecimal;
import java.time.Instant;

/** Un cobro, visto por quien lo creó o por quien lo va a pagar. {@code mine}: lo creó quien pregunta. */
public record PaymentRequestDTO(String code, PaymentRequest.Status status, BigDecimal amount, String note,
                                RecipientDTO to, boolean mine, Instant expiresAt) {

    public static PaymentRequestDTO from(PaymentRequest request, String username) {
        User owner = request.getAccount().getUser();
        return new PaymentRequestDTO(request.getCode(), request.statusAt(Instant.now()), request.getAmount(), request.getNote(),
                new RecipientDTO(owner.displayName(), owner.getAlias()), owner.getUsername().equals(username), request.getExpiresAt());
    }
}
