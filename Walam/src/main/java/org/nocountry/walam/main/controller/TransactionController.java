package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.TransactionDTO;
import org.nocountry.walam.main.service.TransactionService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Movimientos de la cuenta del usuario con sesión. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/transfer")
    public String transfer(@Valid @RequestBody TransactionRequest request, Authentication authentication) {
        transactionService.transfer(authentication.getName(), request.getDestinyAccount(), request.getAmount());
        return "Transferencia exitosa";
    }

    @PostMapping("/withdraw")
    public String withdraw(@Valid @RequestBody WithdrawOrDepositRequest request, Authentication authentication) {
        transactionService.withdraw(authentication.getName(), request.getAmount());
        return "Withdraw Success";
    }

    @PostMapping("/deposit")
    public String deposit(@Valid @RequestBody WithdrawOrDepositRequest request, Authentication authentication) {
        transactionService.deposit(authentication.getName(), request.getAmount());
        return "Deposit Success";
    }

    @GetMapping("/transaction/{id}")
    public TransactionDTO getById(@PathVariable Integer id, Authentication authentication) {
        return transactionService.getTransaction(authentication.getName(), id);
    }
}
