package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PageDTO;
import org.nocountry.walam.main.model.dto.RecipientDTO;
import org.nocountry.walam.main.model.dto.SummaryDTO;
import org.nocountry.walam.main.model.entity.enums.MovementType;
import org.nocountry.walam.main.service.MovementFilter;
import org.nocountry.walam.main.service.MovementService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

/** Movimientos de la cuenta del usuario con sesión. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MovementController {

    private static final String KEY = "Idempotency-Key";

    private final MovementService movementService;

    @PostMapping("/movements/top-up")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDTO topUp(@Valid @RequestBody ExternalMovementRequest request,
                             @RequestHeader(KEY) @Size(min = 8, max = 64) String key, Authentication authentication) {
        return movementService.topUp(authentication.getName(), request.amount(), request.entity(), key);
    }

    @PostMapping("/movements/withdrawal")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDTO withdraw(@Valid @RequestBody ExternalMovementRequest request,
                                @RequestHeader(KEY) @Size(min = 8, max = 64) String key, Authentication authentication) {
        return movementService.withdraw(authentication.getName(), request.amount(), request.entity(), key);
    }

    @PostMapping("/movements/transfer")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDTO transfer(@Valid @RequestBody TransferRequest request,
                                @RequestHeader(KEY) @Size(min = 8, max = 64) String key, Authentication authentication) {
        return movementService.transfer(
                authentication.getName(), request.to(), request.amount(), request.note(), key);
    }

    @GetMapping("/movements")
    public PageDTO<MovementDTO> search(
            @RequestParam(required = false) List<MovementType> type,
            @RequestParam(required = false) @Size(max = 60) String q,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") @Min(0) @Max(10_000) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(50) int size,
            Authentication authentication) {
        return movementService.search(authentication.getName(), new MovementFilter(type, q, from, to), page, size);
    }

    @GetMapping("/movements/summary")
    public SummaryDTO summary(@RequestParam(required = false) YearMonth month, Authentication authentication) {
        return movementService.summary(authentication.getName(), month);
    }

    @GetMapping("/movements/{receipt}")
    public MovementDTO getByReceipt(@PathVariable String receipt, Authentication authentication) {
        return movementService.getMovement(authentication.getName(), receipt);
    }

    @GetMapping("/recipients")
    public RecipientDTO findRecipient(@RequestParam @Size(max = 30) String q) {
        return movementService.findRecipient(q);
    }
}
