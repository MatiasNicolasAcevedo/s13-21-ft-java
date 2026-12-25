package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.Transaction;
import org.nocountry.walam.main.model.entity.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionDTO(
        Integer id,
        BigDecimal amount,
        LocalDateTime date,
        TransactionType type,
        String originAccount,
        String destinyAccount) {

    public static TransactionDTO from(Transaction t) {
        return new TransactionDTO(
                t.getId(), t.getAmount(), t.getDate(), t.getType(), t.getOriginAccount(), t.getDestinyAccount());
    }
}
