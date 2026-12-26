package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PaymentRequestDTO;
import org.nocountry.walam.main.service.PaymentRequestService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Cobrar y pagar con QR. */
@RestController
@RequestMapping("/api/v1/payment-requests")
@RequiredArgsConstructor
public class PaymentRequestController {

    private final PaymentRequestService paymentRequestService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentRequestDTO create(@Valid @RequestBody NewPaymentRequest request, Authentication authentication) {
        return paymentRequestService.create(authentication.getName(), request.amount(), request.note());
    }

    @GetMapping("/{code}")
    public PaymentRequestDTO get(@PathVariable String code, Authentication authentication) {
        return paymentRequestService.get(authentication.getName(), code);
    }

    @PostMapping("/{code}/pay")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDTO pay(@PathVariable String code,
                           @RequestHeader("Idempotency-Key") @Size(min = 8, max = 64) String key, Authentication authentication) {
        return paymentRequestService.pay(authentication.getName(), code, key);
    }
}
