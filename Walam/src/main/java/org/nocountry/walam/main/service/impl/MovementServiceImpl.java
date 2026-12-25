package org.nocountry.walam.main.service.impl;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.nocountry.walam.main.common.error.ConflictException;
import org.nocountry.walam.main.common.error.InsufficientFundsException;
import org.nocountry.walam.main.common.error.InvalidRequestException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PageDTO;
import org.nocountry.walam.main.model.dto.RecipientDTO;
import org.nocountry.walam.main.model.dto.SummaryDTO;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.entity.Movement;
import org.nocountry.walam.main.model.entity.enums.MovementType;
import org.nocountry.walam.main.model.repository.AccountRepository;
import org.nocountry.walam.main.model.repository.MovementRepository;
import org.nocountry.walam.main.model.repository.RecipientView;
import org.nocountry.walam.main.service.MovementFilter;
import org.nocountry.walam.main.service.MovementService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class MovementServiceImpl implements MovementService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");
    /** Sin I, L, O ni U, que se confunden al leer un comprobante en voz alta. */
    private static final String RECEIPT_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    private static final int RECEIPT_RANDOM_LENGTH = 10;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final MovementRepository movementRepository;
    private final AccountRepository accountRepository;
    /** Zona en la que empiezan y terminan los días y los meses. */
    private final ZoneId zone;

    public MovementServiceImpl(MovementRepository movementRepository, AccountRepository accountRepository,
                               @Value("${app.time-zone}") ZoneId zone) {
        this.movementRepository = movementRepository;
        this.accountRepository = accountRepository;
        this.zone = zone;
    }

    @Override
    public MovementDTO topUp(String username, BigDecimal amount, String entity, String key) {
        Movement movement = external(MovementType.TOP_UP, username, amount, entity, key);
        return previous(movement).orElseGet(() -> {
            add(movement.getAccount(), amount);
            return save(movement);
        });
    }

    @Override
    public MovementDTO withdraw(String username, BigDecimal amount, String entity, String key) {
        Movement movement = external(MovementType.WITHDRAWAL, username, amount, entity, key);
        return previous(movement).orElseGet(() -> {
            subtract(movement.getAccount(), amount);
            return save(movement);
        });
    }

    @Override
    public MovementDTO transfer(String username, String to, BigDecimal amount, String note, String key) {
        RecipientView recipient = recipient(to);
        List<Account> accounts = accountRepository.lockForTransfer(username, recipient.accountId());
        if (accounts.size() < 2) {
            throw new InvalidRequestException("No podés transferirte a tu propia cuenta.");
        }
        boolean recipientFirst = accounts.get(0).getId().equals(recipient.accountId());
        Account destiny = recipientFirst ? accounts.get(0) : accounts.get(1);
        Account origin = recipientFirst ? accounts.get(1) : accounts.get(0);

        String trimmedNote = StringUtils.hasText(note) ? note.strip() : null;
        Movement sent = movement(origin, MovementType.TRANSFER_OUT, amount)
                .counterparty(recipient.name())
                .counterpartyAlias(recipient.alias())
                .note(trimmedNote)
                .idempotencyKey(key)
                .build();
        return previous(sent).orElseGet(() -> {
            subtract(origin, amount);
            add(destiny, amount);
            movementRepository.save(movement(destiny, MovementType.TRANSFER_IN, amount)
                    .counterparty(origin.getUser().displayName())
                    .counterpartyAlias(origin.getUser().getAlias())
                    .note(trimmedNote)
                    .receipt(sent.getReceipt())
                    .createdAt(sent.getCreatedAt())
                    .build());
            return save(sent);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public RecipientDTO findRecipient(String query) {
        RecipientView recipient = recipient(query);
        return new RecipientDTO(recipient.name(), recipient.alias());
    }

    @Override
    @Transactional(readOnly = true)
    public MovementDTO getMovement(String username, String receipt) {
        return movementRepository.findByReceiptAndAccountUserUsername(receipt, username)
                .map(MovementDTO::from)
                .orElseThrow(() -> new NotFoundException("No encontramos ese movimiento."));
    }

    @Override
    @Transactional(readOnly = true)
    public PageDTO<MovementDTO> search(String username, MovementFilter filter, int page, int size) {
        return PageDTO.from(
                movementRepository.findAll(matching(username, filter), PageRequest.of(page, size, NEWEST_FIRST)),
                MovementDTO::from);
    }

    @Override
    @Transactional(readOnly = true)
    public SummaryDTO summary(String username, YearMonth month) {
        YearMonth chosen = month == null ? YearMonth.now(zone) : month;
        return SummaryDTO.of(chosen, movementRepository.totalsByType(
                username, startOf(chosen.atDay(1)), startOf(chosen.plusMonths(1).atDay(1))));
    }

    private Movement external(MovementType type, String username, BigDecimal amount, String entity, String key) {
        Account account = accountRepository.lockByUsername(username)
                .orElseThrow(() -> new NotFoundException("No encontramos tu cuenta."));
        return movement(account, type, amount).counterparty(entity.strip()).idempotencyKey(key).build();
    }

    private static Movement.MovementBuilder movement(Account account, MovementType type, BigDecimal amount) {
        return Movement.builder()
                .account(account)
                .type(type)
                .amount(amount.setScale(2))
                .receipt(newReceipt())
                .createdAt(Instant.now().truncatedTo(ChronoUnit.MICROS));
    }

    /**
     * El comprobante de esta misma operación, si ya se hizo. Se llama con la cuenta bloqueada: dos pedidos
     * a la vez con la misma clave pasan de a uno y el segundo encuentra el movimiento del primero.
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
                && Objects.equals(a.getCounterpartyAlias(), b.getCounterpartyAlias())
                // Con alias, el nombre pudo cambiar entre un intento y otro: sigue siendo la misma persona.
                && (a.getCounterpartyAlias() != null || a.getCounterparty().equals(b.getCounterparty()));
    }

    private MovementDTO save(Movement movement) {
        return MovementDTO.from(movementRepository.save(movement));
    }

    private static void add(Account account, BigDecimal amount) {
        account.setBalance(account.getBalance().add(amount));
    }

    private static void subtract(Account account, BigDecimal amount) {
        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException();
        }
        account.setBalance(account.getBalance().subtract(amount));
    }

    /** Coincidencia exacta: buscar por partes permitiría recorrer la lista de usuarios. */
    private RecipientView recipient(String query) {
        return accountRepository.findRecipient(clean(query))
                .orElseThrow(() -> new NotFoundException("No encontramos esa cuenta. Revisá el alias, CVU o número."));
    }

    private Specification<Movement> matching(String username, MovementFilter filter) {
        return (movement, query, cb) -> {
            List<Predicate> all = new ArrayList<>();
            all.add(cb.equal(movement.get("account").get("user").get("username"), username));
            if (filter.types() != null && !filter.types().isEmpty()) {
                all.add(movement.get("type").in(filter.types()));
            }
            if (StringUtils.hasText(filter.text())) {
                String pattern = "%" + clean(filter.text()).toLowerCase(Locale.ROOT).replaceAll("([\\\\%_])", "\\\\$1") + "%";
                all.add(cb.or(List.of("counterparty", "counterpartyAlias", "note", "receipt").stream()
                        .map(field -> {
                            Expression<String> value = cb.lower(movement.get(field));
                            return cb.like(value, pattern, '\\');
                        })
                        .toArray(Predicate[]::new)));
            }
            if (filter.from() != null) {
                all.add(cb.greaterThanOrEqualTo(movement.get("createdAt"), startOf(filter.from())));
            }
            if (filter.to() != null) {
                all.add(cb.lessThan(movement.get("createdAt"), startOf(filter.to()).plus(1, ChronoUnit.DAYS)));
            }
            return cb.and(all.toArray(Predicate[]::new));
        };
    }

    private Instant startOf(LocalDate day) {
        if (day.getYear() < 1 || day.getYear() > 9999) {
            throw new InvalidRequestException("Revisá las fechas.");
        }
        return day.atStartOfDay(zone).toInstant();
    }

    /** Sin espacios alrededor ni caracteres de control, que PostgreSQL no acepta en un texto. */
    private static String clean(String text) {
        return text.replaceAll("\\p{Cntrl}", "").strip();
    }

    private static String newReceipt() {
        return "EP" + RANDOM.ints(RECEIPT_RANDOM_LENGTH, 0, RECEIPT_ALPHABET.length())
                .mapToObj(i -> String.valueOf(RECEIPT_ALPHABET.charAt(i)))
                .collect(Collectors.joining());
    }
}
