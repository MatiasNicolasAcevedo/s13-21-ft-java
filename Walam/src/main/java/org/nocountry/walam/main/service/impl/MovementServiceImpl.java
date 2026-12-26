package org.nocountry.walam.main.service.impl;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.nocountry.walam.main.common.error.InvalidRequestException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PageDTO;
import org.nocountry.walam.main.model.dto.RecipientDTO;
import org.nocountry.walam.main.model.dto.SummaryDTO;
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
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class MovementServiceImpl implements MovementService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

    private final MovementRepository movementRepository;
    private final AccountRepository accountRepository;
    private final Ledger ledger;
    /** Zona en la que empiezan y terminan los días y los meses. */
    private final ZoneId zone;

    public MovementServiceImpl(MovementRepository movementRepository, AccountRepository accountRepository,
                               Ledger ledger, @Value("${app.time-zone}") ZoneId zone) {
        this.movementRepository = movementRepository;
        this.accountRepository = accountRepository;
        this.ledger = ledger;
        this.zone = zone;
    }

    @Override
    public MovementDTO topUp(String username, BigDecimal amount, String entity, String key) {
        return external(MovementType.TOP_UP, username, amount, entity, key);
    }

    @Override
    public MovementDTO withdraw(String username, BigDecimal amount, String entity, String key) {
        return external(MovementType.WITHDRAWAL, username, amount, entity, key);
    }

    @Override
    public MovementDTO transfer(String username, String to, BigDecimal amount, String note, String key) {
        Ledger.Pair pair = ledger.lockBoth(username, recipient(to).accountId(), "No podés transferirte a tu propia cuenta.");
        return ledger.recordTransfer(pair, new Ledger.Transfer(
                MovementType.TRANSFER_OUT, MovementType.TRANSFER_IN, amount, note, null, key), () -> { });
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

    private MovementDTO external(MovementType type, String username, BigDecimal amount, String entity, String key) {
        return ledger.record(Ledger.movement(ledger.lock(username), type, amount)
                .counterparty(entity.strip()).idempotencyKey(key).build());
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
}
