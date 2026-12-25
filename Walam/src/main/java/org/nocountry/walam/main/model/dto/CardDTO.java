package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.Card;
import org.nocountry.walam.main.model.entity.User;

import java.time.YearMonth;

/** Lo que se ve de la tarjeta sin pedir sus datos. */
public record CardDTO(String lastDigits, String holder, YearMonth expiration, boolean active) {

    /** Los datos para usarla: van solo en su propio pedido. */
    public record Secrets(String number, String cvv) {
    }

    /** @return {@code null} si todavía no la pidió */
    public static CardDTO of(User user) {
        Card card = user.getCard();
        return card == null ? null : new CardDTO(
                card.getCardNumber().substring(card.getCardNumber().length() - 4),
                user.displayName(), YearMonth.from(card.getExpirationDate()), card.isActive());
    }
}
