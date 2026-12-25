package org.nocountry.walam.main.service.impl;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.CardDTO;
import org.nocountry.walam.main.model.entity.Card;
import org.nocountry.walam.main.model.entity.User;
import org.nocountry.walam.main.model.repository.CardRepository;
import org.nocountry.walam.main.service.CardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.nocountry.walam.main.utils.RandomText.digits;

@Service
@Transactional
@RequiredArgsConstructor
public class CardServiceImpl implements CardService {

    /** Ninguna marca usa este prefijo: el número no puede ser el de una tarjeta real. */
    private static final String NUMBER_PREFIX = "9990";
    private static final int YEARS_VALID = 3;

    private final CardRepository cardRepository;
    private final Ledger ledger;

    /** Con la cuenta bloqueada: dos pedidos a la vez no crean dos tarjetas. */
    @Override
    public CardDTO request(String username) {
        User user = ledger.lock(username).getUser();
        if (user.getCard() == null) {
            LocalDate today = LocalDate.now();
            user.setCard(cardRepository.save(Card.builder()
                    .cardNumber(newNumber())
                    .cvv(digits(3))
                    .creationDate(today)
                    .expirationDate(today.plusYears(YEARS_VALID))
                    .active(true)
                    .build()));
        }
        return CardDTO.of(user);
    }

    @Override
    @Transactional(readOnly = true)
    public CardDTO.Secrets getSecrets(String username) {
        Card card = find(username);
        return new CardDTO.Secrets(card.getCardNumber(), card.getCvv());
    }

    @Override
    public CardDTO setActive(String username, boolean active) {
        find(username).setActive(active);
        return CardDTO.of(ledger.lock(username).getUser());
    }

    private Card find(String username) {
        return cardRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("Todavía no pediste tu tarjeta."));
    }

    private String newNumber() {
        String number;
        do {
            number = NUMBER_PREFIX + digits(12);
        } while (cardRepository.existsByCardNumber(number));
        return number;
    }
}
