package org.nocountry.walam.main.service.impl;

import org.nocountry.walam.main.common.error.ConflictException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PaymentRequestDTO;
import org.nocountry.walam.main.model.entity.PaymentRequest;
import org.nocountry.walam.main.model.entity.enums.MovementType;
import org.nocountry.walam.main.model.repository.PaymentRequestRepository;
import org.nocountry.walam.main.service.PaymentRequestService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.nocountry.walam.main.utils.RandomText.code;

@Service
@Transactional
public class PaymentRequestServiceImpl implements PaymentRequestService {

    private static final int CODE_LENGTH = 12;

    private final PaymentRequestRepository paymentRequestRepository;
    private final Ledger ledger;
    private final Duration validity;

    public PaymentRequestServiceImpl(PaymentRequestRepository paymentRequestRepository, Ledger ledger,
                                     @Value("${app.payment-request-validity}") Duration validity) {
        this.paymentRequestRepository = paymentRequestRepository;
        this.ledger = ledger;
        this.validity = validity;
    }

    @Override
    public PaymentRequestDTO create(String username, BigDecimal amount, String note) {
        Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
        return PaymentRequestDTO.from(paymentRequestRepository.save(PaymentRequest.builder()
                .code(code(CODE_LENGTH))
                .account(ledger.lock(username))
                .amount(amount.setScale(2))
                .note(StringUtils.hasText(note) ? note.strip() : null)
                .createdAt(now)
                .expiresAt(now.plus(validity))
                .build()), username);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentRequestDTO get(String username, String code) {
        return PaymentRequestDTO.from(find(code), username);
    }

    /** Todo pago de un cobro bloquea la cuenta de quien cobra: dos a la vez pasan de a uno y el segundo lo ve pagado. */
    @Override
    public MovementDTO pay(String username, String code, String key) {
        Integer collector = paymentRequestRepository.findAccountIdByCode(code).orElseThrow(PaymentRequestServiceImpl::notFound);
        Ledger.Pair pair = ledger.lockBoth(username, collector, "Este cobro es tuyo: lo tiene que pagar otra persona.");
        PaymentRequest request = find(code);
        return ledger.recordTransfer(pair, new Ledger.Transfer(MovementType.QR_PAYMENT, MovementType.QR_COLLECTION,
                request.getAmount(), request.getNote(), request.getId(), key), () -> {
            Instant now = Instant.now();
            switch (request.statusAt(now)) {
                case PAID -> throw new ConflictException("Este cobro ya se pagó.");
                case EXPIRED -> throw new ConflictException("Este código venció. Pedí uno nuevo.");
                case PENDING -> request.markPaid(now);
            }
        });
    }

    private PaymentRequest find(String code) {
        return paymentRequestRepository.findByCode(code).orElseThrow(PaymentRequestServiceImpl::notFound);
    }

    private static NotFoundException notFound() {
        return new NotFoundException("No encontramos ese cobro. Revisá el código.");
    }
}
