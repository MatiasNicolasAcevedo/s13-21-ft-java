package org.nocountry.walam.main.service.impl;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.common.error.ConflictException;
import org.nocountry.walam.main.common.error.InsufficientFundsException;
import org.nocountry.walam.main.common.error.InvalidRequestException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.entity.Movement;
import org.nocountry.walam.main.model.entity.User;
import org.nocountry.walam.main.model.entity.enums.MovementType;
import org.nocountry.walam.main.model.repository.AccountRepository;
import org.nocountry.walam.main.model.repository.MovementRepository;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import static org.nocountry.walam.main.utils.RandomText.code;

/**
 * Único lugar que cambia saldos. Siempre en este orden, dentro de una transacción: bloquear las cuentas,
 * buscar si la operación ya se hizo, cambiar el saldo y guardar el movimiento.
 */
@Component
@RequiredArgsConstructor
class Ledger {

    private final AccountRepository accountRepository;
    private final MovementRepository movementRepository;

    /** La cuenta del usuario y la de la otra persona, las dos bloqueadas. */
    record Pair(Account own, Account other) {
    }

    Account lock(String username) {
        return accountRepository.lockByUsername(username)
                .orElseThrow(() -> new NotFoundException("No encontramos tu cuenta."));
    }

    /** @param sameAccount qué decir si las dos cuentas son la misma */
    Pair lockBoth(String username, Integer otherId, String sameAccount) {
        List<Account> accounts = accountRepository.lockForTransfer(username, otherId);
        if (accounts.size() < 2) {
            throw new InvalidRequestException(sameAccount);
        }
        return accounts.get(0).getId().equals(otherId)
                ? new Pair(accounts.get(1), accounts.get(0))
                : new Pair(accounts.get(0), accounts.get(1));
    }

    static Movement.MovementBuilder movement(Account account, MovementType type, BigDecimal amount) {
        return Movement.builder()
                .account(account)
                .type(type)
                .amount(amount.setScale(2))
                .receipt("EP" + code(10))
                .createdAt(Instant.now().truncatedTo(ChronoUnit.MICROS));
    }

    /** Movimiento de una sola cuenta. */
    MovementDTO record(Movement movement) {
        return previous(movement).orElseGet(() -> apply(movement));
    }

    /**
     * Pasa dinero de {@code pair.own()} a {@code pair.other()}: un movimiento en cada cuenta, con el mismo comprobante.
     *
     * @param check se corre solo si la operación no se había hecho
     */
    MovementDTO recordTransfer(Pair pair, Transfer transfer, Runnable check) {
        String note = StringUtils.hasText(transfer.note()) ? transfer.note().strip() : null;
        Movement sent = with(movement(pair.own(), transfer.out(), transfer.amount()), pair.other().getUser())
                .note(note).paymentRequest(transfer.paymentRequest()).idempotencyKey(transfer.key()).build();
        return previous(sent).orElseGet(() -> {
            check.run();
            MovementDTO receipt = apply(sent);
            apply(with(movement(pair.other(), transfer.in(), transfer.amount()), pair.own().getUser())
                    .note(note).paymentRequest(transfer.paymentRequest())
                    .receipt(sent.getReceipt()).createdAt(sent.getCreatedAt()).build());
            return receipt;
        });
    }

    /** {@code paymentRequest}: el cobro con QR que se paga, o {@code null}. */
    record Transfer(MovementType out, MovementType in, BigDecimal amount, String note, Long paymentRequest, String key) {
    }

    private static Movement.MovementBuilder with(Movement.MovementBuilder movement, User counterparty) {
        return movement.counterparty(counterparty.displayName()).counterpartyAlias(counterparty.getAlias());
    }

    private MovementDTO apply(Movement movement) {
        Account account = movement.getAccount();
        BigDecimal balance = movement.getType().isIncome()
                ? account.getBalance().add(movement.getAmount())
                : account.getBalance().subtract(movement.getAmount());
        if (balance.signum() < 0) {
            throw new InsufficientFundsException();
        }
        account.setBalance(balance);
        return MovementDTO.from(movementRepository.save(movement));
    }

    /**
     * El comprobante de esta misma operación, si ya se hizo. Dos pedidos a la vez con la misma clave
     * pasan de a uno, por el bloqueo, y el segundo encuentra el movimiento del primero.
     */
    private Optional<MovementDTO> previous(Movement wanted) {
        Optional<Movement> done = movementRepository.findByAccountAndIdempotencyKey(wanted.getAccount(), wanted.getIdempotencyKey());
        if (done.isPresent() && !sameOperation(done.get(), wanted)) {
            throw new ConflictException("Esa operación ya se hizo con otros datos. Empezá una nueva.");
        }
        return done.map(MovementDTO::from);
    }

    private static boolean sameOperation(Movement a, Movement b) {
        return a.getType() == b.getType()
                && a.getAmount().compareTo(b.getAmount()) == 0
                && Objects.equals(a.getNote(), b.getNote())
                && Objects.equals(a.getPaymentRequest(), b.getPaymentRequest())
                && Objects.equals(a.getCounterpartyAlias(), b.getCounterpartyAlias())
                // Con alias, el nombre pudo cambiar entre un intento y otro: sigue siendo la misma persona.
                && (a.getCounterpartyAlias() != null || a.getCounterparty().equals(b.getCounterparty()));
    }
}
