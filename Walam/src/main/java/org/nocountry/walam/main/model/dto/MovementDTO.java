package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.Movement;
import org.nocountry.walam.main.model.entity.enums.MovementType;

import java.math.BigDecimal;
import java.time.Instant;

/** Un movimiento visto por el dueño de la cuenta. {@code income}: el dinero entró. */
public record MovementDTO(
        String receipt,
        MovementType type,
        boolean income,
        BigDecimal amount,
        String counterparty,
        String counterpartyAlias,
        String note,
        Instant createdAt) {

    public static MovementDTO from(Movement m) {
        return new MovementDTO(m.getReceipt(), m.getType(), m.getType().isIncome(), m.getAmount(),
                m.getCounterparty(), m.getCounterpartyAlias(), m.getNote(), m.getCreatedAt());
    }
}
